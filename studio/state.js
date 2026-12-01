/* وضعیت فرم، تولید سایت، تصاویر، تاریخچه و دانلودها */

import { buildSite, recommendTemplates, findTemplate } from "../engine/index.js";
import { TEMPLATES } from "../engine/catalog.js";
import { PAGE_LIBRARY, FEATURE_LIBRARY, COLOR_PALETTES } from "../engine/content.js";
import { buildSiteZipBlob } from "../engine/zip.js";
import * as API from "./api.js";
import { currentUser } from "./auth.js";

const KEY = "qadam-studio-v1";
const HISTORY = "qadam-projects-v1";

export const ALL_SECTIONS = [
  ["services", "خدمات"],
  ["products", "محصولات"],
  ["categories", "دسته‌بندی"],
  ["about", "درباره ما"],
  ["stats", "آمار سایت"],
  ["features", "مزایا"],
  ["gallery", "گالری"],
  ["menu", "منو"],
  ["testimonials", "نظرات"],
  ["faq", "سوالات متداول"],
  ["blog", "وبلاگ"],
  ["booking", "رزرو"],
  ["cta", "دعوت به اقدام"],
  ["newsletter", "خبرنامه"]
];

function blankData() {
  return {
    businessType: "corporate",
    notes: "",
    brand: { siteName: "", brandName: "", slogan: "", shortDesc: "", field: "", audience: "", goal: "" },
    design: {
      primary: "#1d4ed8",
      accent: "#0ea5e9",
      background: "#ffffff",
      text: "#111827",
      font: "vazir",
      theme: "light",
      style: "modern",
      header: "",
      footer: ""
    },
    pages: ["home", "about", "services", "contact"],
    customPages: [],
    features: ["contact-form", "social", "mobile-menu"],
    content: {
      about: "",
      services: "",
      products: "",
      phone: "",
      email: "",
      address: "",
      instagram: "",
      telegram: "",
      whatsapp: "",
      extra: ""
    },
    images: { logo: "", hero: "", products: [], services: [], portfolio: [] },
    products: [],
    menu: [],
    sections: null
  };
}

/* منوی شروع برای قالب رستوران و کافه؛ کاربر دسته‌ها و آیتم‌ها را آزادانه تغییر می‌دهد */
function starterMenu() {
  return [
    {
      name: "بار گرم",
      items: [
        { name: "اسپرسو", text: "قهوهٔ فشرده با کرمای غلیظ", price: "۹۵٬۰۰۰ تومان", image: "" },
        { name: "لاته", text: "اسپرسو با شیر بخارپز", price: "۱۲۰٬۰۰۰ تومان", image: "" },
        { name: "چای ماسالا", text: "چای شیر و ادویهٔ هندی", price: "۸۵٬۰۰۰ تومان", image: "" }
      ]
    },
    {
      name: "بار سرد",
      items: [
        { name: "آیس لاته", text: "لاته با یخ و شیر سرد", price: "۱۳۵٬۰۰۰ تومان", image: "" },
        { name: "لیموناد", text: "لیموی تازه با نعناع", price: "۹۰٬۰۰۰ تومان", image: "" }
      ]
    },
    {
      name: "کیک و دسر",
      items: [
        { name: "چیزکیک", text: "چیزکیک نیویورکی با سس توت", price: "۱۵۰٬۰۰۰ تومان", image: "" },
        { name: "براونی", text: "براونی شکلاتی گردویی", price: "۱۱۰٬۰۰۰ تومان", image: "" }
      ]
    }
  ];
}

export const S = {
  step: 0,
  data: blankData(),
  templateId: "corporate-modern",
  result: null,
  projectId: "",
  localProjectId: "",
  device: "desktop",
  error: "",
  lastSaved: 0,
  previews: { logo: "", hero: "", products: [], services: [], portfolio: [] },
  uploadIds: { logo: "", hero: "", products: [], services: [], portfolio: [] },
  loading: false
};

export function blankForm() {
  S.step = 0;
  S.data = blankData();
  S.templateId = "corporate-modern";
  S.result = null;
  S.projectId = "";
  S.localProjectId = "";
  S.previews = { logo: "", hero: "", products: [], services: [], portfolio: [] };
  S.uploadIds = { logo: "", hero: "", products: [], services: [], portfolio: [] };
  saveState();
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== "object") return;
    S.step = Math.min(6, Math.max(0, Number(saved.step) || 0));
    S.templateId = findTemplate(saved.templateId) ? saved.templateId : S.templateId;
    S.projectId = typeof saved.projectId === "string" ? saved.projectId : "";
    S.data = Object.assign(blankData(), saved.data || {});
    S.data.brand = Object.assign(blankData().brand, saved.data?.brand || {});
    S.data.design = Object.assign(blankData().design, saved.data?.design || {});
    S.data.content = Object.assign(blankData().content, saved.data?.content || {});
    S.data.images = Object.assign(blankData().images, saved.data?.images || {});
    S.data.products = Array.isArray(S.data.products) ? S.data.products : [];
    S.data.menu = Array.isArray(S.data.menu) ? S.data.menu : [];
    S.localProjectId = typeof saved.localProjectId === "string" ? saved.localProjectId : "";
    /* تصاویر از دادهٔ خود پروژه بازیابی می‌شوند تا یک نسخه در حافظه ذخیره شود */
    const images = S.data.images || {};
    S.previews = {
      logo: images.logo || "",
      hero: images.hero || "",
      products: Array.isArray(images.products) ? images.products : [],
      services: Array.isArray(images.services) ? images.services : [],
      portfolio: Array.isArray(images.portfolio) ? images.portfolio : []
    };
    S.uploadIds = Object.assign({ logo: "", hero: "", products: [], services: [], portfolio: [] }, saved.uploadIds || {});
    S.result = saved.result || null;
    if (S.result) S.result.needsLoad = !S.result.preview;
    S.device = ["desktop", "tablet", "mobile"].includes(saved.device) ? saved.device : "desktop";
  } catch (error) {
    /* فرم خالی */
  }
}

let saveTimer = null;
export function saveState(immediate = false) {
  clearTimeout(saveTimer);
  const write = () => {
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({
          step: S.step,
          data: S.data,
          templateId: S.templateId,
          projectId: S.projectId,
          localProjectId: S.localProjectId,
          uploadIds: S.uploadIds,
          result: S.result
            ? {
                version: S.result.version,
                warnings: S.result.warnings,
                template: S.result.template,
                pages: S.result.pages,
                projectId: S.result.projectId,
                needsLoad: !S.result.preview
              }
            : null,
          device: S.device
        })
      );
      S.lastSaved = Date.now();
    } catch (error) {
      try {
        const light = { ...S.data, images: blankData().images };
        localStorage.setItem(KEY, JSON.stringify({ step: S.step, data: light, templateId: S.templateId, projectId: S.projectId }));
        S.lastSaved = Date.now();
      } catch (second) {
        /* بدون ذخیره هم فرم کار می‌کند */
      }
    }
  };
  if (immediate) return write();
  saveTimer = setTimeout(write, 400);
  return undefined;
}

export function setValue(path, value) {
  const parts = String(path).split(".");
  let target = S.data;
  for (let i = 0; i < parts.length - 1; i += 1) {
    if (!target[parts[i]] || typeof target[parts[i]] !== "object") target[parts[i]] = {};
    target = target[parts[i]];
  }
  target[parts[parts.length - 1]] = value;
  saveState();
}

export function toggleArray(path, value) {
  const parts = String(path).split(".");
  let target = S.data;
  for (let i = 0; i < parts.length - 1; i += 1) target = target[parts[i]];
  const key = parts[parts.length - 1];
  const list = Array.isArray(target[key]) ? target[key].slice() : [];
  const index = list.indexOf(value);
  if (index === -1) list.push(value);
  else list.splice(index, 1);
  target[key] = list;
  saveState();
}

export function template() {
  return findTemplate(S.templateId) || TEMPLATES[0];
}

export function sections() {
  if (Array.isArray(S.data.sections) && S.data.sections.length) return S.data.sections.slice();
  return template().layout.sections.slice();
}

export function setSections(list) {
  S.data.sections = list;
  saveState();
}

/* انتخاب قالب: موضوع، صفحه‌ها، امکانات، بخش‌ها و پالت قالب روی فرم اعمال می‌شود */
export function applyTemplate(templateId) {
  const tpl = findTemplate(templateId);
  if (!tpl) return;
  S.templateId = tpl.id;
  S.data.businessType = (tpl.businessTypes && tpl.businessTypes[0]) || S.data.businessType;
  S.data.pages = ["home", ...(tpl.pages || []).filter((id) => id !== "home")];
  S.data.features = (tpl.features || []).slice();
  S.data.sections = (tpl.layout.sections || []).slice();
  const palette = tpl.palette || {};
  if (palette.primary) {
    S.data.design.primary = palette.primary;
    S.data.design.accent = palette.accent || S.data.design.accent;
    S.data.design.background = palette.background || S.data.design.background;
    S.data.design.text = palette.text || S.data.design.text;
  }
  if (tpl.styles && tpl.styles[0]) S.data.design.style = tpl.styles[0];
  /* قالب‌های منو با چند دستهٔ آماده شروع می‌شوند تا ساختار منو در همان مرحله دیده شود */
  if ((tpl.layout.sections || []).includes("menu") && !(Array.isArray(S.data.menu) && S.data.menu.length)) {
    S.data.menu = starterMenu();
  }
  saveState(true);
}

export function localImages() {
  return {
    logo: S.previews.logo || "",
    hero: S.previews.hero || "",
    products: (S.previews.products || []).filter(Boolean),
    services: (S.previews.services || []).filter(Boolean),
    portfolio: (S.previews.portfolio || []).filter(Boolean)
  };
}

export function engineProject(overrides = {}) {
  return {
    projectName: S.data.brand.siteName || "سایت من",
    businessType: S.data.businessType,
    description: S.data.brand.shortDesc || S.data.notes || "",
    templateId: overrides.templateId || S.templateId,
    data: {
      brand: S.data.brand,
      design: S.data.design,
      pages: S.data.pages,
      customPages: (S.data.customPages || []).map((title) => ({ title })),
      features: S.data.features,
      sections: overrides.sections || sections(),
      content: S.data.content,
      products: Array.isArray(S.data.products) ? S.data.products : [],
      menu: Array.isArray(S.data.menu) ? S.data.menu : [],
      images: localImages()
    }
  };
}

export function branding() {
  return { siteUrl: API.CFG.siteUrl, velnixUrl: API.CFG.velnixUrl };
}

export function localBuild(templateId) {
  const project = engineProject({ templateId });
  if (templateId) project.templateId = templateId;
  return buildSite(project, { branding: branding() });
}

export function apiPayload() {
  return {
    brand: S.data.brand,
    design: S.data.design,
    pages: { selected: S.data.pages, custom: (S.data.customPages || []).map((title) => ({ title })) },
    features: S.data.features,
    content: { ...S.data.content, sections: sections() },
    products: Array.isArray(S.data.products) ? S.data.products : [],
    menu: Array.isArray(S.data.menu) ? S.data.menu : [],
    images: S.data.images
  };
}

/* ---------- اعتبارسنجی ---------- */

export function validateStep(step) {
  const d = S.data;
  if (step === 1) {
    if (!String(d.brand.siteName).trim() || String(d.brand.siteName).trim().length < 2) {
      return "نام سایت را وارد کنید (حداقل ۲ حرف).";
    }
  }
  if (step === 5) {
    if (d.content.email && !/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(d.content.email)) {
      return "ایمیل واردشده معتبر نیست.";
    }
    if (d.content.instagram && !/^https?:\/\/|^@/.test(d.content.instagram)) {
      return "لینک اینستاگرام باید با https:// شروع شود یا با @ نوشته شود.";
    }
  }
  return "";
}

/* ---------- پروژه در بک‌اند ---------- */

export async function saveProject() {
  if (!API.apiMode()) return S.projectId;
  await API.ensureSession();
  const body = {
    projectName: S.data.brand.siteName || "سایت بدون نام",
    businessType: S.data.businessType,
    description: S.data.brand.shortDesc || S.data.notes || "",
    templateId: S.templateId,
    data: apiPayload()
  };
  if (S.projectId) {
    await API.apiJson(`/api/projects/${S.projectId}`, { method: "PUT", body });
    saveState(true);
    return S.projectId;
  }
  const created = await API.apiJson("/api/projects", { method: "POST", body });
  S.projectId = created.project.id;
  saveState(true);
  return S.projectId;
}

export async function generateWebsite() {
  const project = engineProject();
  if (!String(S.data.brand.siteName || "").trim()) throw new Error("نام سایت را وارد کنید.");
  S.loading = true;
  try {
    if (!API.apiMode()) {
      const site = buildSite(project, { branding: branding() });
      const version = Math.max(1, Number(S.result?.version || 0) + 1);
      S.result = {
        version,
        preview: site.singleHtml,
        pages: site.pages.map((page) => ({ file: page.file, title: page.title })),
        warnings: site.warnings,
        template: site.template,
        local: true
      };
      saveHistory(version, site.template);
      saveState(true);
      return S.result;
    }
    await ensureProject();
    const response = await API.apiJson(`/api/projects/${S.projectId}/generate`, {
      method: "POST",
      body: { templateId: S.templateId }
    });
    S.result = {
      version: response.version,
      preview: response.preview,
      pages: response.pages,
      warnings: response.warnings || [],
      template: response.template,
      projectId: S.projectId,
      local: false
    };
    saveState(true);
    return S.result;
  } finally {
    S.loading = false;
  }
}

export async function ensureProject() {
  if (!API.apiMode()) return "";
  return saveProject();
}

/* ---------- تصاویر ---------- */

export async function compressImage(file) {
  if (file.size > 8 * 1024 * 1024) throw new Error("حجم تصویر باید کمتر از ۸ مگابایت باشد.");
  if (file.type === "image/svg+xml") throw new Error("برای آپلود، از PNG، JPG یا WebP استفاده کنید.");
  if (!/^image\//.test(file.type)) throw new Error("فقط فایل تصویری مجاز است.");
  const bitmap = await createImageBitmap(file);
  /* تصاویر به اندازهٔ کافی کوچک نگه داشته می‌شوند تا تعداد بالای تصویر هم در مرورگر جا شود */
  const max = 1000;
  const ratio = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
  canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  let dataUrl = canvas.toDataURL("image/webp", 0.8);
  if (dataUrl.indexOf("data:image/webp") !== 0) dataUrl = canvas.toDataURL("image/jpeg", 0.85);
  return dataUrl;
}

function dataUrlToBlob(dataUrl) {
  const [head, body] = String(dataUrl).split(",");
  const mime = (head.match(/data:([^;]+)/) || [])[1] || "image/webp";
  const binary = atob(body);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

function extFor(mime) {
  if (mime.includes("jpeg")) return "jpg";
  if (mime.includes("png")) return "png";
  return "webp";
}

export async function addImage(slot, file, index) {
  const dataUrl = await compressImage(file);
  const listSlots = ["products", "services", "portfolio"];
  if (listSlots.includes(slot)) {
    const list = (S.previews[slot] || []).slice();
    const ids = (S.uploadIds[slot] || []).slice();
    const position = Number.isInteger(index) && index >= 0 ? Math.min(index, list.length) : list.length;
    list.splice(position, 0, dataUrl);
    ids.splice(position, 0, "");
    S.previews[slot] = list;
    S.uploadIds[slot] = ids;
  } else {
    S.previews[slot] = dataUrl;
    S.uploadIds[slot] = "";
  }
  saveState();

  if (API.apiMode()) {
    await API.ensureSession();
    const blob = dataUrlToBlob(dataUrl);
    const form = new FormData();
    form.append("file", blob, `image-${Date.now()}.${extFor(blob.type)}`);
    if (S.projectId) form.append("projectId", S.projectId);
    const result = await API.apiJson("/api/uploads", { method: "POST", form });
    const id = result.upload.id;
    if (listSlots.includes(slot)) {
      const ids = (S.uploadIds[slot] || []).slice();
      const list = S.previews[slot] || [];
      const at = list.indexOf(dataUrl);
      ids[at >= 0 ? at : list.length - 1] = id;
      S.uploadIds[slot] = ids;
      S.data.images[slot] = ids.filter(Boolean);
    } else {
      S.uploadIds[slot] = id;
      S.data.images[slot] = id;
    }
    saveState(true);
  } else {
    if (listSlots.includes(slot)) S.data.images[slot] = S.previews[slot];
    else S.data.images[slot] = S.previews[slot];
  }
  return dataUrl;
}

export function removeImage(slot, index) {
  const listSlots = ["products", "services", "portfolio"];
  if (listSlots.includes(slot)) {
    S.previews[slot] = (S.previews[slot] || []).filter((_, i) => i !== index);
    S.uploadIds[slot] = (S.uploadIds[slot] || []).filter((_, i) => i !== index);
    S.data.images[slot] = API.apiMode() ? S.uploadIds[slot].filter(Boolean) : S.previews[slot];
  } else {
    S.previews[slot] = "";
    S.uploadIds[slot] = "";
    S.data.images[slot] = "";
  }
  saveState();
}

export async function hydrateImages(uploadedAssets) {
  const source = uploadedAssets || {};
  const roles = ["logo", "hero", "products", "services", "portfolio"];
  for (const role of roles) {
    if (["products", "services", "portfolio"].includes(role)) {
      const ids = Array.isArray(source[role]) ? source[role] : [];
      const list = [];
      for (const ref of ids) {
        const id = typeof ref === "string" ? ref : ref && ref.id;
        if (!id) continue;
        list.push((await uploadPreview(id)) || "");
      }
      S.previews[role] = list;
      S.uploadIds[role] = ids.map((ref) => (typeof ref === "string" ? ref : ref?.id)).filter(Boolean);
    } else {
      const id = typeof source[role] === "string" ? source[role] : source[role]?.id || "";
      S.uploadIds[role] = id;
      S.previews[role] = id ? (await uploadPreview(id)) || "" : "";
    }
  }
}

const previewCache = new Map();
async function uploadPreview(id) {
  if (!id || !API.apiMode()) return "";
  if (previewCache.has(id)) return previewCache.get(id);
  try {
    const response = await API.apiResponse(`/api/uploads/${id}`);
    if (!response.ok) return "";
    const blob = await response.blob();
    const url = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    previewCache.set(id, url);
    return url;
  } catch (error) {
    return "";
  }
}

/* ---------- تاریخچهٔ محلی ---------- */

export function localHistory() {
  try {
    const rows = JSON.parse(localStorage.getItem(HISTORY) || "[]");
    return Array.isArray(rows) ? rows : [];
  } catch (error) {
    return [];
  }
}

function saveHistory(version, templateInfo) {
  if (!S.localProjectId) S.localProjectId = `local-${Date.now()}`;
  const rows = localHistory().filter((row) => row.id !== S.localProjectId);
  rows.unshift({
    id: S.localProjectId,
    owner: (currentUser() || {}).phone || "",
    name: S.data.brand.siteName || "سایت من",
    description: S.data.brand.shortDesc || "",
    businessType: S.data.businessType,
    templateId: S.templateId,
    templateName: templateInfo?.nameFa || templateInfo?.name || "",
    version,
    at: new Date().toISOString(),
    data: S.data
  });
  try {
    localStorage.setItem(HISTORY, JSON.stringify(rows.slice(0, 30)));
  } catch (error) {
    try {
      localStorage.setItem(HISTORY, JSON.stringify(rows.slice(0, 5)));
    } catch (second) {
      /* بدون تاریخچه هم می‌شود */
    }
  }
}

export function openLocalProject(id) {
  const row = localHistory().find((item) => item.id === id);
  if (!row) return false;
  S.data = Object.assign(blankData(), row.data);
  S.data.products = Array.isArray(S.data.products) ? S.data.products : [];
  S.data.menu = Array.isArray(S.data.menu) ? S.data.menu : [];
  S.templateId = findTemplate(row.templateId) ? row.templateId : S.templateId;
  S.projectId = "";
  S.localProjectId = row.id;
  S.result = null;
  /* تصاویر ذخیره‌شدهٔ همین پروژه دوباره به فرم برمی‌گردند */
  const savedImages = S.data.images || {};
  S.previews = {
    logo: savedImages.logo || "",
    hero: savedImages.hero || "",
    products: Array.isArray(savedImages.products) ? savedImages.products : [],
    services: Array.isArray(savedImages.services) ? savedImages.services : [],
    portfolio: Array.isArray(savedImages.portfolio) ? savedImages.portfolio : []
  };
  S.uploadIds = { logo: "", hero: "", products: [], services: [], portfolio: [] };
  saveState(true);
  return true;
}

export function deleteLocalProject(id) {
  const rows = localHistory().filter((item) => item.id !== id);
  localStorage.setItem(HISTORY, JSON.stringify(rows));
}

export async function openApiProject(id) {
  await API.ensureSession();
  const data = await API.apiJson(`/api/projects/${id}`);
  const project = data.project;
  S.projectId = project.id;
  S.templateId = findTemplate(project.templateId) ? project.templateId : S.templateId;
  S.data = blankData();
  S.data.businessType = project.businessType || "corporate";
  S.data.brand = Object.assign(S.data.brand, project.brand || {});
  S.data.design = Object.assign(S.data.design, project.design || {});
  S.data.pages = Array.isArray(project.pages) && project.pages.length ? project.pages : ["home"];
  S.data.customPages = (project.customPages || []).map((item) => (typeof item === "string" ? item : item.title));
  S.data.features = project.features || [];
  const content = project.content || {};
  S.data.content = Object.assign(blankData().content, content);
  S.data.sections = Array.isArray(content.sections) ? content.sections : null;
  S.data.images = project.images || {};
  await hydrateImages(project.images);
  S.result = project.hasOutput
    ? { version: project.latestVersion, preview: "", projectId: project.id, template: project.template, local: false, needsLoad: true }
    : null;
  saveState(true);
  return project;
}

/* ---------- دانلود ---------- */

/* ذخیرهٔ فایل: اول پنجرهٔ «ذخیرهٔ فایل» مرورگر، بعد روش لینک دانلود (برای موبایل و مرورگرهای قدیمی) */
export async function downloadBlob(name, blob) {
  if (window.isSecureContext && typeof window.showSaveFilePicker === "function") {
    try {
      const handle = await window.showSaveFilePicker({ suggestedName: name });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return true;
    } catch (error) {
      if (error && error.name === "AbortError") return false;
      /* اگر مرورگر اجازه نداد، از روش لینک دانلود استفاده می‌کنیم */
    }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.rel = "noopener";
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    link.remove();
    URL.revokeObjectURL(url);
  }, 30000);
  return true;
}

function fileBase(name) {
  return String(name || S.data.brand.siteName || "website").replace(/[\\/:*?"<>|\s]+/g, "-").slice(0, 40) || "website";
}

export async function downloadHtml() {
  if (API.apiMode() && S.result && S.result.projectId) {
    const response = await API.apiResponse(`/api/projects/${S.result.projectId}/download/html`);
    if (!response.ok) throw new Error("دانلود HTML انجام نشد.");
    await downloadBlob("index.html", await response.blob());
    return;
  }
  const site = localBuild();
  await downloadBlob("index.html", new Blob([site.singleHtml], { type: "text/html;charset=utf-8" }));
}

export async function downloadZip() {
  if (API.apiMode() && S.result && S.result.projectId) {
    const response = await API.apiResponse(`/api/projects/${S.result.projectId}/download/zip`);
    if (!response.ok) throw new Error("دانلود ZIP انجام نشد.");
    await downloadBlob(`${fileBase()}.zip`, await response.blob());
    return;
  }
  if (!window.JSZip) throw new Error("کتابخانهٔ ZIP بارگذاری نشده است؛ صفحه را دوباره باز کنید.");
  const project = engineProject();
  const site = buildSite(project, { branding: branding() });
  const blob = await buildSiteZipBlob(site, project, window.JSZip, branding());
  await downloadBlob(`${fileBase()}.zip`, blob);
}

/* دانلود مستقیم از «پروژه‌های من» بدون باز کردن پروژه در فرم */
export async function downloadProjectHtml(id) {
  if (API.apiMode()) {
    const response = await API.apiResponse(`/api/projects/${id}/download/html`);
    if (!response.ok) throw new Error("دانلود HTML انجام نشد.");
    await downloadBlob("index.html", await response.blob());
    return;
  }
  const row = localHistory().find((item) => item.id === id);
  if (!row) throw new Error("پروژه پیدا نشد.");
  const site = buildSite(
    { projectName: row.name, businessType: row.businessType || "corporate", templateId: row.templateId, data: row.data },
    { branding: branding() }
  );
  await downloadBlob("index.html", new Blob([site.singleHtml], { type: "text/html;charset=utf-8" }));
}

export async function downloadProjectZip(id) {
  if (API.apiMode()) {
    const response = await API.apiResponse(`/api/projects/${id}/download/zip`);
    if (!response.ok) throw new Error("دانلود ZIP انجام نشد.");
    await downloadBlob(`${fileBase()}.zip`, await response.blob());
    return;
  }
  const row = localHistory().find((item) => item.id === id);
  if (!row) throw new Error("پروژه پیدا نشد.");
  if (!window.JSZip) throw new Error("کتابخانهٔ ZIP بارگذاری نشده است؛ صفحه را دوباره باز کنید.");
  const project = { projectName: row.name, businessType: row.businessType || "corporate", templateId: row.templateId, data: row.data };
  const site = buildSite(project, { branding: branding() });
  const blob = await buildSiteZipBlob(site, project, window.JSZip, branding());
  await downloadBlob(`${fileBase(row.name)}.zip`, blob);
}

export async function openPreviewTab() {
  let html = S.result && S.result.preview;
  if (API.apiMode() && S.result && S.result.projectId) {
    const response = await API.apiResponse(`/api/projects/${S.result.projectId}/preview`);
    const data = await response.json();
    html = data.html;
  }
  if (!html) html = localBuild().singleHtml;
  const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
  window.open(url, "_blank", "noopener");
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

/* ---------- پیشنهاد و پیش‌نمایش قالب ---------- */

export function recommendations() {
  return recommendTemplates(
    {
      businessType: S.data.businessType,
      features: S.data.features,
      pages: S.data.pages,
      style: S.data.design.style
    },
    3
  );
}

export async function templatePreview(templateId) {
  if (API.apiMode()) {
    try {
      const response = await fetch(`${API.apiBase()}/api/templates/${templateId}/preview`, { cache: "force-cache" });
      if (response.ok) return await response.text();
    } catch (error) {
      /* افتادن به موتور محلی */
    }
  }
  return buildSite(
    {
      projectName: "نمونه",
      businessType: (findTemplate(templateId)?.businessTypes || ["corporate"])[0],
      templateId,
      data: {
        brand: { siteName: findTemplate(templateId)?.nameFa || "نمونه", slogan: "پیش‌نمایش قالب", field: "پیش‌نمایش" },
        design: { ...(findTemplate(templateId)?.palette || {}), font: "vazir", theme: "light" },
        pages: ["home", ...(findTemplate(templateId)?.pages || [])],
        features: findTemplate(templateId)?.features || [],
        images: {}
      }
    },
    { branding: branding() }
  ).singleHtml;
}

export function palettePresets() {
  return COLOR_PALETTES;
}

export function applyPalette(palette) {
  S.data.design = { ...S.data.design, primary: palette.primary, accent: palette.accent, background: palette.background, text: palette.text };
  saveState();
}

export function pageLabel(id) {
  return (PAGE_LIBRARY.find((item) => item.id === id) || {}).label || id;
}

export function featureLabel(id) {
  return FEATURE_LIBRARY.find((item) => item.id === id) || { id, label: id };
}

export { PAGE_LIBRARY, FEATURE_LIBRARY, TEMPLATES, findTemplate };

export function userHistory() {
  const user = currentUser();
  const rows = localHistory();
  if (!user) return rows;
  return rows.filter((row) => !row.owner || row.owner === user.phone);
}
