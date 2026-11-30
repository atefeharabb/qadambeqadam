/* پروژه‌ها: ساخت، فهرست، ویرایش، حذف و نسخه‌ها */

import { config } from "../config/index.js";
import { badRequest, forbidden, notFound } from "../utils/errors.js";
import { findTemplate, TEMPLATES, recommendTemplates } from "../../../engine/catalog.js";
import { DEFAULT_BRANDING } from "../../../engine/generate.js";

const CONTACT_KEYS = ["phone", "email", "address", "instagram", "telegram", "whatsapp"];

export function splitContent(input) {
  const content = {};
  const contactInfo = {};
  for (const [key, value] of Object.entries(input || {})) {
    if (CONTACT_KEYS.includes(key)) contactInfo[key] = value;
    else if (["about", "services", "products", "extra", "copy", "sections"].includes(key)) content[key] = value;
  }
  return { content, contactInfo };
}

function normalizeStoredPages(input, current) {
  if (input === undefined) return current || { selected: ["home"], custom: [] };
  if (Array.isArray(input)) {
    const selected = input.includes("home") ? input : ["home", ...input];
    return { selected, custom: current?.custom || [] };
  }
  const selected = Array.isArray(input.selected) ? input.selected : ["home"];
  return {
    selected: selected.includes("home") ? selected : ["home", ...selected],
    custom: Array.isArray(input.custom) ? input.custom : current?.custom || []
  };
}

async function resolveTemplateId(store, templateId, businessType) {
  if (templateId) {
    const known = findTemplate(templateId);
    if (!known) throw badRequest("قالب انتخاب‌شده وجود ندارد.", "template_not_found");
    const row = await store.templates.findById(templateId);
    if (row && !row.isActive) throw badRequest("این قالب در حال حاضر غیرفعال است.", "template_inactive");
    return templateId;
  }
  const suggestion = recommendTemplates({ businessType }, 1)[0];
  return suggestion ? suggestion.id : TEMPLATES[0].id;
}

export async function createProject(store, user, input) {
  const limit = user.isGuest ? config.security.maxProjectsPerGuest : config.security.maxProjectsPerUser;
  const count = await store.projects.countByUser(user.id);
  if (count >= limit) {
    throw forbidden(
      user.isGuest
        ? "حساب مهمان فقط چند پروژه می‌تواند بسازد. برای پروژه‌های بیشتر حساب بسازید."
        : "به سقف تعداد پروژه‌ها رسیده‌اید. یکی از پروژه‌های قبلی را حذف کنید.",
      "project_limit"
    );
  }

  const data = input.data || {};
  const templateId = await resolveTemplateId(store, input.templateId, input.businessType);
  const brandInfo = { siteName: input.projectName, ...(data.brand || {}) };
  const { content, contactInfo } = splitContent(data.content);

  const project = await store.projects.create({
    userId: user.id,
    projectName: input.projectName,
    businessType: input.businessType,
    description: input.description || "",
    selectedTemplateId: templateId
  });

  const projectData = await store.projectData.upsert(project.id, {
    brandInfo,
    designSettings: data.design || {},
    pages: normalizeStoredPages(data.pages),
    features: data.features || [],
    contactInfo,
    content,
    uploadedAssets: data.images || {}
  });

  await store.usage.log({ userId: user.id, action: "project.create", projectId: project.id });
  return serializeProject(project, projectData, null);
}

export async function getOwnedProject(store, user, id) {
  const project = await store.projects.findById(id);
  if (!project) throw notFound("این پروژه پیدا نشد.", "project_not_found");
  if (project.userId !== user.id) throw forbidden("این پروژه به شما تعلق ندارد.", "project_forbidden");
  return project;
}

export function serializeProject(project, data, website, template = null) {
  const pages = data?.pages || { selected: ["home"], custom: [] };
  const content = { ...(data?.content || {}), ...(data?.contactInfo || {}) };
  return {
    id: project.id,
    projectName: project.projectName,
    businessType: project.businessType,
    description: project.description,
    templateId: project.selectedTemplateId,
    status: project.status,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
    brand: data?.brandInfo || {},
    design: data?.designSettings || {},
    pages: Array.isArray(pages) ? pages : pages.selected || ["home"],
    customPages: Array.isArray(pages) ? [] : pages.custom || [],
    features: data?.features || [],
    content,
    images: data?.uploadedAssets || {},
    latestVersion: website ? website.version : 0,
    hasOutput: Boolean(website),
    template: template
      ? { id: template.id, name: template.name, nameFa: template.configuration?.nameFa || template.name }
      : null,
    previewPath: website ? `/api/projects/${project.id}/preview` : null
  };
}

export async function listProjects(store, user) {
  const rows = await store.projects.listByUser(user.id, { take: 100 });
  const out = [];
  for (const project of rows) {
    const data = await store.projectData.get(project.id);
    const website = await store.websites.latest(project.id);
    out.push(serializeProject(project, data, website));
  }
  return out;
}

export async function getProjectDetails(store, user, id) {
  const project = await getOwnedProject(store, user, id);
  const data = await store.projectData.get(project.id);
  const website = await store.websites.latest(project.id);
  const template = project.selectedTemplateId ? await store.templates.findById(project.selectedTemplateId) : null;
  return serializeProject(project, data, website, template);
}

export async function updateProject(store, user, id, input) {
  const project = await getOwnedProject(store, user, id);
  const current = await store.projectData.get(project.id);
  const patch = {};

  if (input.projectName !== undefined) patch.projectName = input.projectName;
  if (input.businessType !== undefined) patch.businessType = input.businessType;
  if (input.description !== undefined) patch.description = input.description;
  if (input.templateId !== undefined) {
    patch.selectedTemplateId = await resolveTemplateId(store, input.templateId, input.businessType || project.businessType);
  }

  const data = input.data || {};
  const dataPatch = {};
  if (data.brand) dataPatch.brandInfo = { ...(current?.brandInfo || {}), ...data.brand };
  if (data.design) dataPatch.designSettings = { ...(current?.designSettings || {}), ...data.design };
  if (data.pages !== undefined) dataPatch.pages = normalizeStoredPages(data.pages, current?.pages);
  if (data.features !== undefined) dataPatch.features = data.features;
  if (data.images !== undefined) dataPatch.uploadedAssets = { ...(current?.uploadedAssets || {}), ...data.images };
  if (data.content) {
    const { content, contactInfo } = splitContent(data.content);
    if (Object.keys(content).length) {
      dataPatch.content = {
        ...(current?.content || {}),
        ...content,
        ...(content.copy ? { copy: { ...(current?.content?.copy || {}), ...content.copy } } : {})
      };
    }
    if (Object.keys(contactInfo).length) {
      dataPatch.contactInfo = { ...(current?.contactInfo || {}), ...contactInfo };
    }
  }

  const updated = Object.keys(patch).length ? await store.projects.update(project.id, patch) : project;
  const savedData = Object.keys(dataPatch).length
    ? await store.projectData.upsert(project.id, dataPatch)
    : current;
  await store.usage.log({ userId: user.id, action: "project.update", projectId: project.id });
  const website = await store.websites.latest(project.id);
  const template = updated.selectedTemplateId ? await store.templates.findById(updated.selectedTemplateId) : null;
  return serializeProject(updated, savedData, website, template);
}

export async function deleteProject(store, storage, user, id) {
  const project = await getOwnedProject(store, user, id);
  await store.projects.remove(project.id);
  await storage.removeProject(project.id);
  await store.usage.log({ userId: user.id, action: "project.delete", projectId: project.id });
  return { deleted: true };
}

export async function listVersions(store, user, id) {
  await getOwnedProject(store, user, id);
  const [websites, revisions] = await Promise.all([
    store.websites.listByProject(id, { take: 50 }),
    store.revisions.listByProject(id, { take: 50 })
  ]);
  return websites.map((site) => {
    const revision = revisions.find((item) => item.version === site.version);
    return {
      version: site.version,
      createdAt: site.createdAt,
      size: site.htmlContent ? site.htmlContent.length : 0,
      templateId: site.meta?.templateId || null,
      pages: site.meta?.pages || [],
      changes: revision ? revision.changes : {}
    };
  });
}

/** ورودی موتور تولید از روی دادهٔ ذخیره‌شده */
export function toEngineProject(project, data, images, overrides = {}) {
  const pages = data?.pages || { selected: ["home"], custom: [] };
  const selected = Array.isArray(pages) ? pages : pages.selected || ["home"];
  const custom = Array.isArray(pages) ? [] : pages.custom || [];
  return {
    projectName: project.projectName,
    businessType: project.businessType,
    description: project.description,
    templateId: overrides.templateId || project.selectedTemplateId || TEMPLATES[0].id,
    data: {
      brand: { ...(data?.brandInfo || {}) },
      design: { ...(data?.designSettings || {}) },
      pages: selected,
      customPages: custom,
      features: data?.features || [],
      content: { ...(data?.content || {}), ...(data?.contactInfo || {}) },
      sections: data?.content?.sections || data?.designSettings?.sections || [],
      copy: data?.content?.copy || {},
      images: images || data?.uploadedAssets || {}
    }
  };
}

export const brandingConfig = () => ({ ...DEFAULT_BRANDING, ...config.branding });
