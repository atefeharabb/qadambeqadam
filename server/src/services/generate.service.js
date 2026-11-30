/* تولید سایت: موتور مشترک + ذخیرهٔ نسخه‌ها + ZIP */

import fs from "node:fs/promises";
import JSZip from "jszip";
import { buildSite, buildSiteZipBuffer } from "../../../engine/index.js";
import { badRequest, notFound } from "../utils/errors.js";
import { brandingConfig, toEngineProject, getOwnedProject } from "./project.service.js";
import { uploadToDataUrl } from "./upload.service.js";
import { findTemplate } from "../../../engine/catalog.js";

const idOf = (ref) => (typeof ref === "string" ? ref : ref && typeof ref.id === "string" ? ref.id : "");

/** تبدیل شناسه‌های آپلود به data URL برای موتور */
export async function resolveImages(store, storage, ownerId, assets) {
  const source = assets || {};
  const cache = new Map();

  async function one(ref) {
    const id = idOf(ref);
    if (!id) return "";
    if (cache.has(id)) return cache.get(id);
    const upload = await store.uploads.findById(id);
    let value = "";
    if (upload && upload.userId === ownerId) {
      try {
        value = await uploadToDataUrl(storage, upload);
      } catch (error) {
        value = "";
      }
    }
    cache.set(id, value);
    return value;
  }

  const list = async (refs) => {
    const out = [];
    for (const ref of Array.isArray(refs) ? refs.slice(0, 8) : []) {
      const value = await one(ref);
      if (value) out.push(value);
    }
    return out;
  };

  return {
    logo: await one(source.logo),
    hero: await one(source.hero || source.background),
    products: await list(source.products),
    services: await list(source.services),
    portfolio: await list(source.portfolio)
  };
}

export async function generateProject({ store, storage, user, project, templateId, reason = "generate" }) {
  const data = await store.projectData.get(project.id);
  if (!data) throw badRequest("اطلاعات این پروژه کامل نیست.", "project_data_missing");
  if (templateId) {
    const known = findTemplate(templateId);
    if (!known) throw badRequest("قالب انتخاب‌شده وجود ندارد.", "template_not_found");
    const row = await store.templates.findById(templateId);
    if (row && !row.isActive) throw badRequest("این قالب غیرفعال است.", "template_inactive");
  }

  const images = await resolveImages(store, storage, user.id, data.uploadedAssets);
  const engineProject = toEngineProject(project, data, images, { templateId });
  const branding = brandingConfig();
  const site = buildSite(engineProject, { branding });

  const version = (await store.websites.maxVersion(project.id)) + 1;
  const zipBuffer = await buildSiteZipBuffer(site, engineProject, JSZip, branding);
  const written = await storage.writeVersion({
    projectId: project.id,
    version,
    pages: site.pages,
    css: site.css,
    js: site.js,
    images: site.images,
    zipBuffer
  });

  const meta = {
    templateId: site.template.id,
    templateName: site.template.name,
    pages: site.pages.map((page) => page.file),
    features: site.features,
    warnings: site.warnings,
    bytes: site.bytes,
    reason
  };

  const website = await store.websites.create({
    projectId: project.id,
    version,
    htmlContent: site.singleHtml,
    filePath: `${written.relativeDir}/index.html`,
    zipPath: `${written.relativeDir}/website.zip`,
    meta
  });

  await store.revisions.create({
    projectId: project.id,
    version,
    changes: { reason, templateId: site.template.id, pages: meta.pages, at: new Date().toISOString() }
  });

  await store.projects.update(project.id, {
    status: "GENERATED",
    selectedTemplateId: site.template.id
  });
  await store.usage.log({
    userId: user.id,
    action: `website.${reason}`,
    projectId: project.id,
    meta: { version, bytes: site.bytes, templateId: site.template.id }
  });

  return {
    version,
    template: site.template,
    pages: site.pages.map((page) => ({ file: page.file, title: page.title, slug: page.slug })),
    warnings: site.warnings,
    notes: site.notes,
    bytes: site.bytes,
    preview: site.singleHtml,
    createdAt: website.createdAt
  };
}

export async function getLatestOrThrow(store, projectId) {
  const website = await store.websites.latest(projectId);
  if (!website) throw notFound("برای این پروژه هنوز سایتی ساخته نشده است.", "not_generated");
  return website;
}

export async function getPreview(store, user, id) {
  const project = await getOwnedProject(store, user, id);
  const website = await getLatestOrThrow(store, project.id);
  return {
    version: website.version,
    html: website.htmlContent,
    templateId: website.meta?.templateId || project.selectedTemplateId,
    pages: website.meta?.pages || [],
    warnings: website.meta?.warnings || []
  };
}

export async function getHtmlDownload(store, user, id) {
  const project = await getOwnedProject(store, user, id);
  const website = await getLatestOrThrow(store, project.id);
  return { html: website.htmlContent, version: website.version, projectName: project.projectName };
}

export async function getZipDownload(store, storage, user, id) {
  const project = await getOwnedProject(store, user, id);
  const website = await getLatestOrThrow(store, project.id);
  if (!website.zipPath) throw notFound("فایل ZIP این نسخه موجود نیست؛ سایت را دوباره بسازید.", "zip_missing");
  const absolute = storage.resolve(website.zipPath);
  const buffer = await fs.readFile(absolute);
  return { buffer, version: website.version, projectName: project.projectName };
}

export async function restoreVersion({ store, storage, user, project, version }) {
  const target = await store.websites.findByVersion(project.id, version);
  if (!target) throw notFound("این نسخه پیدا نشد.", "version_not_found");
  const nextVersion = (await store.websites.maxVersion(project.id)) + 1;
  const copied = await storage.copyVersion(project.id, version, nextVersion);
  const website = await store.websites.create({
    projectId: project.id,
    version: nextVersion,
    htmlContent: target.htmlContent,
    filePath: `${copied.relativeDir}/index.html`,
    zipPath: `${copied.relativeDir}/website.zip`,
    meta: { ...(target.meta || {}), restoredFrom: version, reason: "restore" }
  });
  await store.revisions.create({
    projectId: project.id,
    version: nextVersion,
    changes: { reason: "restore", restoredFrom: version }
  });
  await store.usage.log({
    userId: user.id,
    action: "website.restore",
    projectId: project.id,
    meta: { from: version, to: nextVersion }
  });
  return { version: website.version, restoredFrom: version, preview: website.htmlContent };
}
