/* موتور تولید سایت: داده‌های پروژه → صفحات HTML، CSS و JS */

import { TEMPLATES, findTemplate } from "./catalog.js";
import { defaultCopy, mergeCopy, FONT_CHOICES, BUSINESS_TYPES, PAGE_LIBRARY, FEATURE_LIBRARY } from "./content.js";
import { esc, safeColor, luminance, slugify, dataUrlInfo } from "./util.js";
import { buildTokens, buildSiteCss } from "./styles.js";
import { renderPageBody, renderShell, creditFooter } from "./components.js";
import { SITE_SCRIPT } from "./script.js";

export const DEFAULT_BRANDING = {
  siteUrl: "https://atefeharabb.github.io/qadambeqadam/",
  velnixUrl: "https://velnix.com",
  labelFa: "قدم‌به‌قدم",
  labelEn: "Qadam Be Qadam"
};

export function pageLabel(pageId) {
  const found = PAGE_LIBRARY.find((item) => item.id === pageId);
  return found ? found.label : "صفحه";
}

function normalizeFeatures(input) {
  const list = Array.isArray(input) ? input : [];
  return FEATURE_LIBRARY.filter((item) => list.includes(item.id)).map((item) => item.id);
}

export function normalizePages(input, customPages) {
  const list = Array.isArray(input) ? input.filter((id) => PAGE_LIBRARY.some((p) => p.id === id)) : [];
  const pages = [];
  if (!list.includes("home")) pages.push("home");
  for (const id of list) if (id !== "custom" && !pages.includes(id)) pages.push(id);

  const customs = [];
  const rawCustom = Array.isArray(customPages) ? customPages : [];
  rawCustom
    .map((item) => (typeof item === "string" ? { title: item } : item || {}))
    .map((item) => String(item.title || "").trim())
    .filter(Boolean)
    .slice(0, 6)
    .forEach((title, index) => {
      const id = `custom-${index + 1}`;
      customs.push({ id, title, slug: slugify(title, `page-${index + 1}`) });
      pages.push(id);
    });

  return { pages: pages.length ? pages : ["home"], customs };
}

export function normalizeDesign(input, template) {
  const design = input || {};
  const palette = template.palette;
  const theme = design.theme === "dark" ? "dark" : "light";
  let background = safeColor(design.background, theme === "dark" ? "#0b1020" : palette.background);
  let text = safeColor(design.text, theme === "dark" ? "#e7ecf7" : palette.text);
  if (theme === "dark" && luminance(background) > 0.3) {
    background = "#0b1020";
    text = "#e7ecf7";
  }
  if (theme === "light" && luminance(background) < 0.25) {
    background = "#ffffff";
    text = palette.text;
  }
  const font = FONT_CHOICES.some((f) => f.id === design.font) ? design.font : "sans";
  const heading = ["serif", "display"].includes(template.layout.heading) ? template.layout.heading : font;
  return {
    primary: safeColor(design.primary, palette.primary),
    accent: safeColor(design.accent, palette.accent),
    background,
    text,
    font,
    heading,
    theme,
    style: design.style || template.styles[0] || "modern",
    header: safeColor(design.header, ""),
    footer: safeColor(design.footer, "")
  };
}

/* ---------- تصاویر ---------- */

export function collectImages(images, limit = Infinity) {
  const source = images || {};
  const list = [];
  const push = (role, value) => {
    if (!value || list.length >= limit) return;
    const info = dataUrlInfo(value);
    if (!info) return;
    list.push({ role, dataUrl: value, ...info });
  };
  push("logo", source.logo);
  push("hero", source.hero || source.background || source.environment);
  (Array.isArray(source.products) ? source.products : []).forEach((src, i) => push(`product-${i + 1}`, src));
  (Array.isArray(source.services) ? source.services : []).forEach((src, i) => push(`service-${i + 1}`, src));
  (Array.isArray(source.portfolio) ? source.portfolio : []).forEach((src, i) => push(`portfolio-${i + 1}`, src));
  return list.map((item, index) => ({ ...item, name: `image-${index + 1}.${item.ext}` }));
}

/* ---------- داده‌های پروژه ---------- */

function projectProducts(input) {
  const rows = Array.isArray(input) ? input : [];
  return rows
    .filter((row) => row && String(row.name || "").trim())
    .map((row) => ({
      name: String(row.name).trim().slice(0, 90),
      price: String(row.price || "").trim().slice(0, 40),
      text: String(row.text || "").trim().slice(0, 300),
      tag: String(row.tag || "").trim().slice(0, 40),
      image: String(row.image || "")
    }));
}

/* دسته‌بندی‌های منو: هر دسته (مثلاً «بار گرم») آیتم‌های خودش را دارد */
function projectMenu(input) {
  const groups = Array.isArray(input) ? input : [];
  return groups
    .map((group, index) => ({
      name: String((group && group.name) || `دستهٔ ${index + 1}`).trim().slice(0, 60),
      items: (Array.isArray(group && group.items) ? group.items : [])
        .filter((item) => item && String(item.name || "").trim())
        .map((item) => ({
          name: String(item.name).trim().slice(0, 90),
          text: String(item.text || item.desc || "").trim().slice(0, 300),
          price: String(item.price || "").trim().slice(0, 40),
          image: String(item.image || "")
        }))
    }))
    .filter((group) => group.items.length);
}

/* هر خط از متن کاربر یک آیتم است: «عنوان — توضیح» یا «عنوان: توضیح» */
function parseLines(text, limit = Infinity) {
  return String(text || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, limit)
    .map((line) => {
      const parts = line
        .split(/\s+[—–-]\s+|\s*[:：]\s*/)
        .map((part) => part.trim())
        .filter(Boolean);
      const first = parts.shift() || line;
      const rest = parts.join(" — ");
      return { title: first, name: first, text: rest, desc: rest, price: "", tag: "" };
    });
}

export function normalizeProject(project) {
  const raw = project || {};
  const data = raw.data || raw.projectData || raw;
  const brand = data.brand || {};
  const content = data.content || {};
  const template = findTemplate(raw.templateId || data.templateId) || TEMPLATES[0];
  const businessType = raw.businessType || data.businessType || "custom";
  const pagesInfo = normalizePages(data.pages, data.customPages);
  const sectionKeys = Array.isArray(data.sections)
    ? data.sections.filter((key) => typeof key === "string" && /^[a-z-]{2,24}$/.test(key)).slice(0, 24)
    : [];
  const features = normalizeFeatures(data.features);
  const design = normalizeDesign(data.design || {}, template);
  const businessLabel = (BUSINESS_TYPES.find((item) => item.id === businessType) || {}).label || "سایت";

  /* متن‌های نوشته‌شده در ویزارد جای متن‌های پیش‌فرض را می‌گیرند */
  const customCopy = { ...(data.copy || {}) };
  const aboutText = String(content.about || "").trim();
  if (aboutText && !customCopy.about) customCopy.about = aboutText;
  const serviceRows = parseLines(content.services);
  const productRows = parseLines(content.products);
  const products = projectProducts(data.products);
  const menuGroups = projectMenu(data.menu);
  if (serviceRows.length && !customCopy.services) customCopy.services = serviceRows;
  if (productRows.length && !customCopy.products) customCopy.products = productRows;
  const copy = mergeCopy(defaultCopy(businessType), customCopy);
  if (productRows.length && copy.menu && Array.isArray(copy.menu.items)) {
    copy.menu.items = productRows.map((row) => ({ name: row.name, desc: row.text, price: row.price }));
  }
  if (menuGroups.length) {
    copy.menu = {
      title: copy.menu?.title || "منوی ما",
      intro: copy.menu?.intro || "دسته‌بندی‌های منو را ببینید.",
      groups: menuGroups
    };
    copy.categories = { title: "دسته‌بندی منو", items: menuGroups.map((group) => group.name) };
  } else {
    const tags = [...new Set(products.map((item) => item.tag).filter(Boolean))];
    if (tags.length) copy.categories = { title: copy.categories?.title || "دسته‌بندی محصولات", items: tags };
  }
  if (businessType === "blog" && serviceRows.length) {
    /* موضوع‌های مجله در بخش دسته‌بندی‌ها نمایش داده می‌شوند */
    copy.categories = { title: copy.categories?.title || "موضوع‌ها", items: serviceRows.map((row) => row.title) };
  } else if (serviceRows.length && !sectionKeys.includes("services") && copy.features && Array.isArray(copy.features.items)) {
    copy.features.items = serviceRows.map((row) => ({ icon: "◆", title: row.title, text: row.text }));
  }

  /* بخش دسته‌بندی فقط با فعال بودن امکانش نمایش داده می‌شود؛ اگر دسته‌ای وجود دارد، روشنش می‌کنیم */
  if ((copy.categories?.items || []).length && !features.includes("categories")) features.push("categories");

  /* هر متنی که کاربر نوشته باید در سایت دیده شود: اگر قالب بخش مربوط را ندارد، اضافه می‌شود */
  const finalSections = (sectionKeys.length ? sectionKeys : template.layout.sections).slice();
  const hasPlace = (key) => finalSections.includes(key) || pagesInfo.pages.includes(key);
  if (aboutText && !hasPlace("about")) finalSections.push("about");
  if (serviceRows.length && businessType !== "blog" && !hasPlace("services")) finalSections.push("services");

  return {
    id: raw.id || "",
    projectName: raw.projectName || raw.name || brand.siteName || "سایت من",
    businessType,
    businessLabel,
    templateId: template.id,
    template,
    design,
    features,
    products,
    sections: finalSections,
    pages: pagesInfo.pages,
    customs: pagesInfo.customs,
    brand: {
      siteName: String(brand.siteName || raw.projectName || "").trim().slice(0, 80) || "سایت من",
      brandName: String(brand.brandName || brand.siteName || "").trim().slice(0, 80),
      slogan: String(brand.slogan || "").trim().slice(0, 140),
      shortDesc: String(brand.shortDesc || raw.description || "").trim().slice(0, 400),
      field: String(brand.field || "").trim().slice(0, 120),
      audience: String(brand.audience || "").trim().slice(0, 200),
      goal: String(brand.goal || "").trim().slice(0, 200)
    },
    content: {
      about: String(content.about || "").trim().slice(0, 4000),
      services: String(content.services || "").trim().slice(0, 4000),
      products: String(content.products || "").trim().slice(0, 4000),
      phone: String(content.phone || "").trim().slice(0, 40),
      email: String(content.email || "").trim().slice(0, 120),
      address: String(content.address || "").trim().slice(0, 300),
      instagram: String(content.instagram || "").trim().slice(0, 300),
      telegram: String(content.telegram || "").trim().slice(0, 300),
      whatsapp: String(content.whatsapp || "").trim().slice(0, 300),
      extra: String(content.extra || "").trim().slice(0, 3000)
    },
    copy,
    images: collectImages(data.images || raw.images)
  };
}

function buildNav(project, mode) {
  return project.pages.map((pageId) => {
    if (pageId.startsWith("custom-")) {
      const custom = project.customs.find((item) => item.id === pageId) || { title: "صفحه", slug: "page-1" };
      return {
        page: pageId,
        label: custom.title,
        href: mode === "single" ? `#page-${custom.slug}` : `${custom.slug}.html`,
        file: `${custom.slug}.html`,
        slug: custom.slug
      };
    }
    const lib = PAGE_LIBRARY.find((item) => item.id === pageId) || PAGE_LIBRARY[0];
    const home = pageId === "home";
    return {
      page: pageId,
      label: lib.label,
      href: mode === "single" ? `#page-${lib.slug}` : home ? "index.html" : `${lib.slug}.html`,
      file: home ? "index.html" : `${lib.slug}.html`,
      slug: lib.slug
    };
  });
}

function buildStats(project) {
  const contactCount = ["phone", "email", "address", "instagram", "telegram", "whatsapp"].filter(
    (key) => project.content[key]
  ).length;
  return [
    { label: "خدمات معرفی‌شده", value: project.copy.services.items.length },
    { label: "صفحه‌های سایت", value: project.pages.length },
    { label: "امکانات فعال", value: project.features.length },
    { label: "راه‌های ارتباطی", value: contactCount }
  ];
}

function buildCtx(project, mode, branding, images) {
  const assetMap = new Map(
    images.map((image) => [
      image.role,
      { url: mode === "single" ? image.dataUrl : `images/${image.name}`, dataUrl: image.dataUrl, name: image.name, role: image.role }
    ])
  );
  const nav = buildNav(project, mode);
  const stats = buildStats(project);
  const ctx = {
    mode,
    t: project.template,
    design: project.design,
    brand: project.brand,
    content: project.content,
    copy: project.copy,
    features: project.features,
    businessType: project.businessType,
    pages: project.pages,
    nav,
    stats,
    sections: project.sections || project.template.layout.sections,
    branding: { ...DEFAULT_BRANDING, ...(branding || {}) },
    assetBase: "",
    assets: {
      get: (role) => assetMap.get(role) || null,
      list: () => [...assetMap.values()]
    },
    hasFeature: (id) => project.features.includes(id),
    href: (pageId) => {
      const found = nav.find((item) => item.page === pageId);
      return found ? found.href : nav[0].href;
    },
    currentPage: "home",
    heroPoints: [project.brand.audience, project.copy.about.points[0], project.copy.about.points[1]].filter(Boolean),
    heroTitle: project.copy.hero.title || project.brand.siteName
  };
  ctx.products = project.products || [];
  if (ctx.products.length) {
    const base = ctx.copy.products || {};
    ctx.copy.products = {
      title: base.title || "محصولات",
      intro: base.intro || "محصول‌های منتخب ما را ببینید.",
      items: ctx.products.map((row) => ({ name: row.name, text: row.text, price: row.price, tag: row.tag, image: row.image }))
    };
  }
  ctx.credit = creditFooter(ctx);
  return ctx;
}

function pageTitle(project, pageId) {
  if (pageId === "home") {
    const suffix = project.brand.slogan || project.brand.shortDesc || project.businessLabel;
    return `${project.brand.siteName} | ${String(suffix).slice(0, 90)}`;
  }
  if (pageId.startsWith("custom-")) {
    const custom = project.customs.find((item) => item.id === pageId);
    return `${custom ? custom.title : "صفحه"} | ${project.brand.siteName}`;
  }
  return `${pageLabel(pageId)} | ${project.brand.siteName}`;
}

/** ساخت کامل سایت: صفحات چندفایلی + نسخهٔ تک‌فایل */
export function buildSite(projectInput, options = {}) {
  const project = normalizeProject(projectInput);
  const branding = { ...DEFAULT_BRANDING, ...(options.branding || {}) };
  const images = project.images;
  const tokens = buildTokens(project.design, project.template);
  const css = buildSiteCss(project.design, project.template, tokens);
  const js = SITE_SCRIPT;
  const warnings = [];

  const multiCtx = buildCtx(project, "multi", branding, images);
  multiCtx.css = css;
  multiCtx.script = js;

  const pages = multiCtx.nav.map((item) => {
    const ctx = { ...multiCtx, currentPage: item.page };
    if (item.page.startsWith("custom-")) {
      ctx.customPage = project.customs.find((custom) => custom.id === item.page);
    }
    const body = renderPageBody(ctx, item.page);
    return {
      id: item.page,
      slug: item.slug,
      title: pageTitle(project, item.page),
      file: item.file,
      html: renderShell(ctx, { title: pageTitle(project, item.page), body })
    };
  });

  /* نسخهٔ تک‌فایل: همهٔ صفحه‌ها در یک HTML */
  const singleCtx = buildCtx(project, "single", branding, images);
  singleCtx.css = css;
  singleCtx.script = js;
  const bodies = singleCtx.nav
    .map((item) => {
      const ctx = { ...singleCtx, currentPage: item.page };
      if (item.page.startsWith("custom-")) {
        ctx.customPage = project.customs.find((custom) => custom.id === item.page);
      }
      const hidden = item.page === "home" ? "" : " is-hidden";
      return `<div class="view${hidden}" data-view="${esc(item.page)}">${renderPageBody(ctx, item.page)}</div>`;
    })
    .join("\n");
  const singleHtml = renderShell(singleCtx, {
    title: pageTitle(project, "home"),
    body: bodies,
    isSingle: true
  });

  for (const featureId of project.features) {
    const feature = FEATURE_LIBRARY.find((item) => item.id === featureId);
    if (feature && feature.demo) warnings.push(`${feature.label}: ${feature.demo}`);
  }

  const notes = [];
  if (!project.images.length) notes.push("تصویری آپلود نشده است؛ جای‌نگهدارهای طراحی‌شده استفاده شدند.");
  if (!project.content.phone && !project.content.email) notes.push("راه تماس ثبت نشده است؛ شماره و ایمیل را اضافه کنید.");

  return {
    template: {
      id: project.template.id,
      name: project.template.name,
      nameFa: project.template.nameFa,
      category: project.template.category,
      description: project.template.description
    },
    projectName: project.projectName,
    siteName: project.brand.siteName,
    description: project.brand.shortDesc || project.copy.hero.lead,
    businessType: project.businessType,
    design: project.design,
    features: project.features,
    pages,
    css,
    js,
    images: images.map(({ name, dataUrl, role, ext, mime, base64 }) => ({ name, dataUrl, role, ext, mime, base64 })),
    singleHtml,
    singleFile: "index.html",
    warnings,
    notes,
    stats: buildStats(project),
    bytes: pages.reduce((total, page) => total + page.html.length, 0) + css.length + js.length,
    generatedAt: new Date().toISOString()
  };
}

/** فهرست فایل‌های ZIP (بدون فشرده‌سازی) */
export function siteFileList(site) {
  const files = site.pages.map((page) => ({ path: page.file, content: page.html }));
  files.push({ path: "css/site.css", content: site.css });
  files.push({ path: "js/site.js", content: site.js });
  return files;
}

export function siteReadme(site, project, branding = DEFAULT_BRANDING) {
  const brand = { ...DEFAULT_BRANDING, ...branding };
  const siteName = site.siteName || project?.brand?.siteName || project?.data?.brand?.siteName || "سایت من";
  return [
    `وب‌سایت: ${siteName}`,
    `قالب: ${site.template.nameFa} (${site.template.name})`,
    "",
    "فایل index.html را باز کنید یا کل پوشه را روی هاست / GitHub Pages آپلود کنید.",
    "پوشه‌های css، js و images باید کنار فایل‌های HTML بمانند.",
    "",
    "صفحه‌ها:",
    ...site.pages.map((page) => `- ${page.file}`),
    "",
    "نکته‌ها:",
    ...(site.warnings.length ? site.warnings.map((note) => `- ${note}`) : ["- بدون هشدار"]),
    "",
    `طراحی‌شده با ${brand.labelFa} | توسعه‌یافته توسط ولنیکس`,
    `Designed with ${brand.labelEn} | Powered by Velnix`,
    brand.siteUrl,
    brand.velnixUrl,
    ""
  ].join("\n");
}
