/* قالب‌ها: فهرست، جزئیات، پیشنهاد و پیش‌نمایش واقعی */

import { TEMPLATES, findTemplate, recommendTemplates, TEMPLATE_CATEGORIES } from "../../../engine/catalog.js";
import { buildSite } from "../../../engine/index.js";
import { config } from "../config/index.js";
import { notFound } from "../utils/errors.js";

export async function listTemplates(store, { includeInactive = false } = {}) {
  const rows = await store.templates.list({ includeInactive });
  return rows
    .map((row) => {
      const known = findTemplate(row.id);
      return {
        id: row.id,
        name: row.name,
        nameFa: row.configuration?.nameFa || row.name,
        slug: row.slug,
        category: row.category,
        categoryLabel: TEMPLATE_CATEGORIES[row.category] || row.category,
        description: row.description,
        palette: row.configuration?.palette || known?.palette || null,
        layout: row.configuration?.layout?.header || null,
        isActive: row.isActive,
        previewPath: `/api/templates/${row.id}/preview`,
        previewImage: row.previewImage || null
      };
    })
    .sort((a, b) => a.id.localeCompare(b.id));
}

export async function getTemplate(store, id) {
  const row = await store.templates.findById(id);
  if (!row) throw notFound("این قالب پیدا نشد.", "template_not_found");
  const known = findTemplate(row.id);
  return {
    id: row.id,
    name: row.name,
    nameFa: row.configuration?.nameFa || row.name,
    slug: row.slug,
    category: row.category,
    categoryLabel: TEMPLATE_CATEGORIES[row.category] || row.category,
    description: row.description,
    configuration: row.configuration,
    palette: row.configuration?.palette || known?.palette || null,
    isActive: row.isActive,
    previewPath: `/api/templates/${row.id}/preview`
  };
}

export async function recommendFor(store, profile) {
  const rows = await store.templates.list({ includeInactive: false });
  const activeIds = new Set(rows.map((row) => row.id));
  const pages = Array.isArray(profile.pages)
    ? profile.pages
    : Array.isArray(profile.pages?.selected)
      ? profile.pages.selected
      : [];
  const all = recommendTemplates(
    { businessType: profile.businessType, features: profile.features, pages, style: profile.style },
    TEMPLATES.length
  ).filter((item) => activeIds.has(item.id));
  const limit = Math.min(20, Math.max(1, Number(profile.limit) || 3));
  return {
    total: all.length,
    top: all.slice(0, limit),
    all: all.slice(0, 20)
  };
}

export function sampleProjectFor(templateId) {
  const template = findTemplate(templateId) || TEMPLATES[0];
  const businessType = template.businessTypes[0] || "corporate";
  return {
    projectName: template.nameFa,
    businessType,
    templateId: template.id,
    data: {
      brand: {
        siteName: template.nameFa,
        slogan: "نمونهٔ پیش‌نمایش قالب",
        shortDesc: `پیش‌نمایش واقعی قالب ${template.nameFa} با داده‌های نمونه.`,
        field: TEMPLATE_CATEGORIES[template.category] || "سایت",
        audience: "مشتریان و بازدیدکنندگان",
        goal: "معرفی و ارتباط"
      },
      design: { ...template.palette, font: "vazir", theme: "light", style: template.styles[0] },
      pages: ["home", ...template.pages].filter((id, index, list) => list.indexOf(id) === index),
      features: template.features,
      content: {
        about: "این یک پیش‌نمایش زندهٔ قالب است. اطلاعات و تصاویر واقعی شما جای این نمونه‌ها را می‌گیرند.",
        phone: "02100000000",
        email: "info@example.com",
        address: "تهران، خیابان نمونه"
      },
      images: {}
    }
  };
}

export function templatePreviewHtml(templateId) {
  const site = buildSite(sampleProjectFor(templateId), { branding: config.branding });
  return site.singleHtml;
}
