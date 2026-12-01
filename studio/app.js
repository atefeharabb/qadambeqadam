/* کنترلر استودیو: رندر صفحه‌ها، رخدادها و اتصال به روتر اصلی */

import * as API from "./api.js";
import { currentUser, registerAccount, loginAccount, logoutAccount } from "./auth.js";
import {
  S,
  loadState,
  saveState,
  setValue,
  toggleArray,
  blankForm,
  sections,
  setSections,
  validateStep,
  addImage,
  removeImage,
  generateWebsite,
  saveProject,
  openApiProject,
  openLocalProject,
  deleteLocalProject,
  downloadHtml,
  downloadZip,
  downloadProjectHtml,
  downloadProjectZip,
  openPreviewTab,
  applyPalette,
  palettePresets,
  templatePreview,
  localBuild,
  userHistory,
  compressImage,
  applyTemplate
} from "./state.js";
import * as P from "./pages.js";
import { findTemplate } from "../engine/catalog.js";
import { faNumber } from "../engine/util.js";

const main = document.getElementById("main");
const PAGES = ["build", "templates", "result", "editor", "projects", "account", "admin", "publish", "hosting", "support"];
let current = "home";
let liveTimer = null;
let modalEl = null;
let adminData = null;
let projectsApi = [];

function go(page) {
  if (typeof window.QadamGo === "function") {
    window.QadamGo(page);
    return;
  }
  render(page);
}

function ping(message) {
  if (typeof window.QadamToast === "function") {
    window.QadamToast(message);
    return;
  }
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(ping.timer);
  ping.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function syncNav() {
  const map = {
    build: "build",
    templates: "templates",
    result: "build",
    editor: "projects",
    projects: "projects",
    account: "account",
    admin: "account",
    publish: "build",
    hosting: "build",
    support: "support"
  };
  document.querySelectorAll(".dnav, .nav").forEach((button) => {
    const on = button.dataset.page === (map[current] || current);
    button.classList.toggle("active", on);
    if (on) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
}

function syncAvatar() {
  const user = currentUser();
  const avatar = document.querySelector(".avatar");
  if (!avatar) return;
  avatar.textContent = user ? (user.firstName || "؟").trim().slice(0, 1) : "؟";
  avatar.setAttribute("aria-label", user ? "پروفایل " + user.firstName : "ورود به حساب");
}

/* ---------------- رندر ---------------- */

export function render(page) {
  current = PAGES.indexOf(page) !== -1 ? page : "build";
  if (current === "build") main.innerHTML = P.wizardPage();
  else if (current === "templates") main.innerHTML = P.templatesPage();
  else if (current === "result") main.innerHTML = P.resultPage();
  else if (current === "editor") main.innerHTML = P.editorPage();
  else if (current === "projects") main.innerHTML = P.projectsPage(userHistory(), projectsApi);
  else if (current === "account") main.innerHTML = P.accountPage();
  else if (current === "admin") main.innerHTML = P.adminPage(adminData);
  else if (current === "publish") main.innerHTML = P.publishPage();
  else if (current === "hosting") main.innerHTML = P.hostingPage();
  else if (current === "support") main.innerHTML = P.supportPage();
  syncNav();
  afterRender();
  focusFieldAfterRender();
  try {
    main.focus({ preventScroll: true });
  } catch (error) {
    /* بی‌اثر */
  }
}

function afterRender() {
  if (current === "templates") mountThumbnails();
  if (current === "editor") {
    paintLivePreview();
    loadVersions();
    document.querySelectorAll("[data-live-preview]").forEach((frame) => {
      frame.srcdoc = P.livePreviewHtml();
    });
  }
  if (current === "account") syncAvatar();
  if (current === "admin") loadAdmin();
  if (current === "projects") loadProjects();
  if (current === "result" && S.result && (S.result.needsLoad || (!S.result.preview && !S.result.previewError))) loadResultPreview();
}

function mountThumbnails() {
  const frames = [...document.querySelectorAll("[data-thumb]")];
  const queue = [];
  let pumping = false;
  const mount = (frame) => {
    if (frame.dataset.mounted === "1") return;
    frame.dataset.mounted = "1";
    try {
      const site = localBuild(frame.getAttribute("data-thumb"));
      frame.srcdoc = site.singleHtml;
    } catch (error) {
      /* پیش‌نمایش یک قالب خراب، بقیه را متوقف نمی‌کند */
    }
  };
  /* پیش‌نمایش‌ها یکی‌یکی ساخته می‌شوند تا صفحه (خصوصاً در موبایل) قفل نشود */
  const pump = () => {
    if (pumping) return;
    const frame = queue.shift();
    if (!frame) return;
    pumping = true;
    mount(frame);
    setTimeout(() => {
      pumping = false;
      pump();
    }, 140);
  };
  if (!("IntersectionObserver" in window)) {
    frames.forEach((frame) => queue.push(frame));
    pump();
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        queue.push(entry.target);
        pump();
      });
    },
    { rootMargin: "180px 0px" }
  );
  frames.forEach((frame) => observer.observe(frame));
}

function paintLivePreview() {
  const frame = document.querySelector("[data-live-preview]");
  if (!frame) return;
  frame.srcdoc = P.livePreviewHtml();
}

function escapeAttr(value) {
  return String(value).replace(/["\\]/g, "\\$&");
}

function focusFieldAfterRender() {
  const active = document.activeElement;
  if (active && active.tagName === "INPUT" && !active.disabled && !active.readOnly && active.offsetParent) {
    const path = active.getAttribute && active.getAttribute("data-sfield");
    if (path) {
      const same = document.querySelector(`[data-sfield="${escapeAttr(path)}"]`);
      if (same) same.focus({ preventScroll: true });
    }
  }
}

/* بعد از رفتن به مرحلهٔ بعد، کاربر را به بالای همان مرحله می‌بریم (خصوصاً در موبایل) */
function scrollToStep() {
  const target = document.querySelector(".studio-head") || main.firstElementChild;
  if (!target) return;
  const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 8);
  try {
    window.scrollTo({ top, behavior: "smooth" });
  } catch (error) {
    window.scrollTo(0, top);
  }
  /* اگر مرورگر اسکرول نرم را اعمال نکرد، مستقیم به بالای مرحله می‌رویم */
  setTimeout(() => {
    const scroller = document.scrollingElement || document.documentElement;
    if (scroller && Math.abs(scroller.scrollTop - top) > 40) scroller.scrollTop = top;
  }, 500);
}

function scheduleLivePreview() {
  if (current !== "editor") return;
  clearTimeout(liveTimer);
  liveTimer = setTimeout(paintLivePreview, 350);
}

/* بعد از باز کردن دوبارهٔ سایت، پیش‌نمایش از روی داده‌های فرم ساخته می‌شود (نسخهٔ جدید ساخته نمی‌شود) */
async function loadResultPreview() {
  try {
    if (API.apiMode()) await generateWebsite();
    else if (S.result) S.result.preview = localBuild().singleHtml;
  } catch (error) {
    if (S.result) S.result.previewError = true;
    ping(error.message || "تولید پیش‌نمایش ناموفق بود.");
  }
  if (S.result && S.result.preview) S.result.previewError = false;
  if (S.result) S.result.needsLoad = false;
  if (current === "result") render("result");
}

async function loadProjects() {
  if (!API.apiMode()) return;
  try {
    const data = await API.apiJson("/api/projects");
    projectsApi = data.projects || [];
  } catch (error) {
    projectsApi = [];
  }
  if (current === "projects") render("projects");
}

async function loadVersions() {
  if (!API.apiMode() || !S.projectId) return;
  const box = document.querySelector("[data-versions]");
  if (!box) return;
  try {
    const data = await API.apiJson(`/api/projects/${S.projectId}/versions`);
    box.innerHTML = P.versionsHtml(data.versions || []);
  } catch (error) {
    /* فهرست نسخه‌ها اختیاری است */
  }
}

async function loadAdmin() {
  if (!API.isAdmin()) return;
  try {
    const [overview, users, templates, logs] = await Promise.all([
      API.apiJson("/api/admin/overview"),
      API.apiJson("/api/admin/users?take=50"),
      API.apiJson("/api/admin/templates"),
      API.apiJson("/api/admin/logs?take=50")
    ]);
    adminData = { overview, users: users.users || [], templates: templates.templates || [], logs: logs.logs || [] };
  } catch (error) {
    adminData = null;
    ping(API.friendly(error));
  }
  if (current === "admin") render("admin");
}

async function run(task, success) {
  try {
    await task();
    if (success) ping(success);
  } catch (error) {
    ping(error.message || "انجام این کار ممکن نشد.");
  }
}

/* ---------------- رخدادها ---------------- */

function moveSection(button) {
  const key = button.getAttribute("data-value");
  const dir = button.getAttribute("data-dir");
  const list = sections().slice();
  const index = list.indexOf(key);
  if (index === -1) return;
  const target = dir === "up" ? index - 1 : index + 1;
  if (target < 0 || target >= list.length) return;
  list.splice(target, 0, list.splice(index, 1)[0]);
  setSections(list);
  saveState(true);
  render("editor");
}

async function onAction(element) {
  const act = element.getAttribute("data-sact");
  const value = element.getAttribute("data-value");
  const index = Number(element.getAttribute("data-index"));

  if (act === "business") {
    setValue("businessType", value);
    render("build");
    return;
  }
  if (act === "palette") {
    const palette = palettePresets().find((item) => item.id === value);
    if (palette) {
      applyPalette(palette);
      render("build");
    }
    return;
  }
  if (act === "theme") {
    setValue("design.theme", value === "dark" ? "dark" : "light");
    render("build");
    return;
  }
  if (act === "style") {
    setValue("design.style", value);
    render("build");
    return;
  }
  if (act === "auto-color") {
    setValue(`design.${value}`, "");
    render(current);
    return;
  }
  if (act === "step") {
    S.step = Math.max(0, Math.min(P.STEPS.length - 1, Number(value) || 0));
    S.error = "";
    saveState(true);
    render("build");
    scrollToStep();
    return;
  }
  if (act === "pick-template") {
    const info = findTemplate(value);
    if (!info) return;
    applyTemplate(info.id);
    S.error = "";
    S.step = Math.max(S.step, 1);
    saveState(true);
    render("build");
    scrollToStep();
    return;
  }
  if (act === "build-site") {
    for (let i = 0; i < P.STEPS.length - 1; i += 1) {
      const error = validateStep(i);
      if (error) {
        S.step = i;
        saveState(true);
        render("build");
        scrollToStep();
        ping(error);
        return;
      }
    }
    S.error = "";
    element.setAttribute("disabled", "true");
    await run(async () => {
      if (API.apiMode()) {
        await API.ensureSession();
        await saveProject();
      }
      await generateWebsite();
      go("result");
    }, "سایت ساخته شد.");
    return;
  }
  if (act === "next") {
    const error = validateStep(S.step);
    if (error) {
      S.error = error;
      render("build");
      scrollToStep();
      ping(error);
      return;
    }
    S.error = "";
    S.step = Math.min(P.STEPS.length - 1, S.step + 1);
    saveState(true);
    render("build");
    scrollToStep();
    return;
  }
  if (act === "prev") {
    S.error = "";
    S.step = Math.max(0, S.step - 1);
    saveState(true);
    render("build");
    scrollToStep();
    return;
  }
  if (act === "filter-templates") {
    P.setTemplateFilter(value);
    render("templates");
    return;
  }
  if (act === "preview-template") {
    openTemplateModal(value);
    return;
  }
  if (act === "choose-template") {
    closeModal();
    const info = findTemplate(value);
    if (!info) return;
    applyTemplate(info.id);
    S.step = 1;
    S.error = "";
    saveState(true);
    go("build");
    scrollToStep();
    ping(`قالب «${info.nameFa}» انتخاب شد. سوال‌های این مرحله مخصوص همین قالب است.`);
    return;
  }
  if (act === "device") {
    S.device = ["desktop", "tablet", "mobile"].includes(value) ? value : "desktop";
    saveState();
    render(current);
    return;
  }
  if (act === "download-html") {
    await run(downloadHtml, "فایل HTML دانلود شد.");
    return;
  }
  if (act === "download-zip") {
    await run(downloadZip, "فایل ZIP آماده شد.");
    return;
  }
  if (act === "download-project-html") {
    await run(() => downloadProjectHtml(value), "فایل HTML پروژه ذخیره شد.");
    return;
  }
  if (act === "download-project-zip") {
    await run(() => downloadProjectZip(value), "فایل ZIP پروژه ذخیره شد.");
    return;
  }
  if (act === "open-tab") {
    await run(openPreviewTab);
    return;
  }
  if (act === "new-site") {
    blankForm();
    go("build");
    return;
  }
  if (act === "open-project") {
    await run(async () => {
      const ok = API.apiMode() ? await openApiProject(value) : openLocalProject(value);
      if (!ok) throw new Error("پروژه پیدا نشد.");
      go(S.result && S.result.needsLoad ? "editor" : "editor");
    });
    return;
  }
  if (act === "delete-project") {
    if (!window.confirm("این پروژه حذف شود؟")) return;
    if (API.apiMode()) {
      await run(async () => {
        await API.apiJson(`/api/projects/${value}`, { method: "DELETE" });
        if (S.projectId === value) S.projectId = "";
        await loadProjects();
      }, "پروژه حذف شد.");
      return;
    }
    deleteLocalProject(value);
    if (S.localProjectId === value) S.localProjectId = "";
    saveState(true);
    render("projects");
    ping("پروژه حذف شد.");
    return;
  }
  if (act === "save-edits") {
    await run(async () => {
      if (API.apiMode()) {
        await API.ensureSession();
        await saveProject();
      }
      await generateWebsite();
      saveState(true);
      paintLivePreview();
    }, "تغییرات ذخیره شد.");
    return;
  }
  if (act === "restore-version") {
    if (!S.projectId) {
      ping("در حالت محلی، نسخه‌ها در تاریخچهٔ مرورگر ذخیره می‌شوند.");
      return;
    }
    await run(async () => {
      await API.apiJson(`/api/projects/${S.projectId}/versions/${value}/restore`, { method: "POST" });
      await openApiProject(S.projectId);
      go("editor");
    }, "نسخه بازیابی شد.");
    return;
  }
  if (act === "add-section") {
    const select = document.getElementById("add-section");
    const key = select && select.value;
    if (!key) return;
    setSections([...sections(), key]);
    saveState(true);
    render("editor");
    return;
  }
  if (act === "remove-section") {
    setSections(sections().filter((key) => key !== value));
    saveState(true);
    render("editor");
    return;
  }
  if (act === "move-section") {
    moveSection(element);
    return;
  }
  if (act === "add-custom-page") {
    const input = document.getElementById("custom-page-title");
    const title = (input && input.value.trim()) || "";
    if (!title) {
      ping("عنوان صفحه را بنویسید.");
      return;
    }
    S.data.customPages = [...(S.data.customPages || []), title].slice(0, 6);
    S.data.pages = [...S.data.pages, `custom-${S.data.customPages.length}`];
    saveState(true);
    render(current);
    ping("صفحه اضافه شد.");
    return;
  }
  if (act === "remove-page") {
    const title = (S.data.customPages || [])[index];
    S.data.customPages = (S.data.customPages || []).filter((_, i) => i !== index);
    S.data.pages = S.data.pages.filter((id) => !id.startsWith("custom-"));
    if (title) S.data.pages = [...S.data.pages, ...S.data.customPages.map((_, i) => `custom-${i + 1}`)];
    saveState(true);
    render(current);
    return;
  }
  if (act === "remove-image") {
    const slot = element.getAttribute("data-slot");
    removeImage(slot, index);
    render(current);
    return;
  }
  if (act === "add-product") {
    if (!Array.isArray(S.data.products)) S.data.products = [];
    S.data.products.push({ name: "", price: "", tag: "", text: "", image: "" });
    saveState(true);
    render(current);
    return;
  }
  if (act === "remove-product") {
    if (Array.isArray(S.data.products) && S.data.products[index] !== undefined) {
      S.data.products.splice(index, 1);
      saveState(true);
      render(current);
    }
    return;
  }
  if (act === "add-menu-category") {
    if (!Array.isArray(S.data.menu)) S.data.menu = [];
    S.data.menu.push({ name: `دستهٔ ${faNumber(S.data.menu.length + 1)}`, items: [{ name: "", price: "", text: "", image: "" }] });
    saveState(true);
    render(current);
    return;
  }
  if (act === "remove-menu-category") {
    if (Array.isArray(S.data.menu) && S.data.menu[index]) {
      S.data.menu.splice(index, 1);
      saveState(true);
      render(current);
    }
    return;
  }
  if (act === "add-menu-item") {
    if (Array.isArray(S.data.menu) && S.data.menu[index]) {
      if (!Array.isArray(S.data.menu[index].items)) S.data.menu[index].items = [];
      S.data.menu[index].items.push({ name: "", price: "", text: "", image: "" });
      saveState(true);
      render(current);
    }
    return;
  }
  if (act === "remove-menu-item") {
    const itemIndex = Number(element.getAttribute("data-ii"));
    if (Array.isArray(S.data.menu) && S.data.menu[index] && Array.isArray(S.data.menu[index].items)) {
      S.data.menu[index].items.splice(itemIndex, 1);
      saveState(true);
      render(current);
    }
    return;
  }
  if (act === "account-logout") {
    logoutAccount();
    syncAvatar();
    render("account");
    ping("از حساب خارج شدید.");
    return;
  }
  if (act === "toggle-template" || act === "toggle-user") {
    await run(async () => {
      if (act === "toggle-template") {
        await API.apiJson(`/api/admin/templates/${value}`, { method: "PATCH", body: { isActive: element.dataset.active !== "true" } });
      } else {
        await API.apiJson(`/api/admin/users/${value}`, { method: "PATCH", body: { role: element.dataset.active === "true" ? "USER" : "ADMIN" } });
      }
      await loadAdmin();
    }, "به‌روزرسانی شد.");
  }
}

document.addEventListener("click", (event) => {
  const actionEl = event.target.closest("[data-sact]");
  if (actionEl) {
    event.preventDefault();
    onAction(actionEl);
    return;
  }
  const pick = event.target.closest("[data-pick]");
  if (pick) {
    event.preventDefault();
    const path = pick.getAttribute("data-pick");
    const value = pick.getAttribute("data-value");
    if (path === "pages" && pick.getAttribute("aria-disabled") === "true") return;
    if (pick.getAttribute("data-multi") === "1") toggleArray(path, value);
    else setValue(path, value);
    saveState(true);
    render(current);
    return;
  }
  if (event.target.closest("[data-modal-close]")) {
    closeModal();
    return;
  }
  const device = event.target.closest("[data-modal-device]");
  if (device) {
    const inner = modalEl && modalEl.querySelector(".modal-inner");
    if (inner) inner.setAttribute("data-device", device.getAttribute("data-modal-device"));
    modalEl.querySelectorAll("[data-modal-device]").forEach((item) => item.classList.toggle("on", item === device));
    return;
  }
  if (modalEl && event.target === modalEl) closeModal();
});

document.addEventListener("input", (event) => {
  const menuField = event.target.closest("[data-menu-field]");
  if (menuField) {
    const ci = Number(menuField.getAttribute("data-ci"));
    const ii = Number(menuField.getAttribute("data-ii"));
    const key = menuField.getAttribute("data-menu-field");
    const group = Array.isArray(S.data.menu) ? S.data.menu[ci] : null;
    if (group && Array.isArray(group.items) && group.items[ii]) {
      group.items[ii][key] = menuField.value;
      saveState();
      scheduleLivePreview();
    }
    return;
  }
  const menuCat = event.target.closest("[data-menu-cat]");
  if (menuCat) {
    const ci = Number(menuCat.getAttribute("data-menu-cat"));
    if (Array.isArray(S.data.menu) && S.data.menu[ci]) {
      S.data.menu[ci].name = menuCat.value;
      saveState();
      scheduleLivePreview();
    }
    return;
  }
  const productField = event.target.closest("[data-product-field]");
  if (productField) {
    const key = productField.getAttribute("data-product-field");
    const rowIndex = Number(productField.getAttribute("data-index"));
    if (Array.isArray(S.data.products) && S.data.products[rowIndex]) {
      S.data.products[rowIndex][key] = productField.value;
      saveState();
      scheduleLivePreview();
    }
    return;
  }
  const field = event.target.closest("[data-sfield]");
  if (!field) return;
  const path = field.getAttribute("data-sfield");
  if (path === "__template") {
    S.templateId = findTemplate(field.value) ? field.value : S.templateId;
    S.data.sections = findTemplate(S.templateId).layout.sections.slice();
    saveState(true);
    return;
  }
  setValue(path, field.value);
  const colorKey = field.getAttribute("data-color-out");
  if (colorKey) {
    const code = document.querySelector(`[data-color-code="${colorKey}"]`);
    if (code) code.textContent = field.value;
    const swatch = document.querySelector(".live-swatch");
    if (swatch) {
      const map = { primary: "--sp", accent: "--sa", background: "--sb", text: "--st" };
      swatch.style.setProperty(map[colorKey], field.value);
    }
  }
  scheduleLivePreview();
});

document.addEventListener("change", async (event) => {
  const productImage = event.target.closest("[data-product-image]");
  if (productImage) {
    const file = productImage.files && productImage.files[0];
    const rowIndex = Number(productImage.getAttribute("data-product-image"));
    productImage.value = "";
    if (!file || !Array.isArray(S.data.products) || !S.data.products[rowIndex]) return;
    try {
      S.data.products[rowIndex].image = await compressImage(file);
      saveState(true);
      ping("تصویر محصول ثبت شد.");
      render(current);
    } catch (error) {
      ping(error.message || "تصویر انتخاب نشد.");
    }
    return;
  }
  const menuImage = event.target.closest("[data-menu-image]");
  if (menuImage) {
    const file = menuImage.files && menuImage.files[0];
    const [ci, ii] = String(menuImage.getAttribute("data-menu-image") || "")
      .split(":")
      .map(Number);
    menuImage.value = "";
    const group = Array.isArray(S.data.menu) ? S.data.menu[ci] : null;
    if (!file || !group || !Array.isArray(group.items) || !group.items[ii]) return;
    try {
      group.items[ii].image = await compressImage(file);
      saveState(true);
      ping("عکس آیتم منو ثبت شد.");
      render(current);
    } catch (error) {
      ping(error.message || "تصویر انتخاب نشد.");
    }
    return;
  }
  const upload = event.target.closest("[data-upload]");
  if (upload) {
    const file = upload.files && upload.files[0];
    const slot = upload.getAttribute("data-upload");
    upload.value = "";
    if (!file) return;
    try {
      await addImage(slot, file);
      ping("تصویر اضافه شد.");
      render(current);
    } catch (error) {
      ping(API.friendly(error));
    }
    return;
  }
  const field = event.target.closest("[data-sfield]");
  if (field) {
    setValue(field.getAttribute("data-sfield"), field.value);
    scheduleLivePreview();
  }
});

document.addEventListener("submit", async (event) => {
  const accountForm = event.target.closest("[data-account-form]");
  if (accountForm) {
    event.preventDefault();
    const kind = accountForm.getAttribute("data-account-form");
    const values = Object.fromEntries(new FormData(accountForm).entries());
    const box = accountForm.querySelector("[data-account-error]");
    try {
      if (kind === "login") loginAccount(values.phone);
      else registerAccount(values);
      syncAvatar();
      render("account");
      ping(kind === "login" ? "خوش آمدید." : "حساب شما ساخته شد.");
    } catch (error) {
      if (box) {
        box.hidden = false;
        box.textContent = error.message;
      }
    }
    return;
  }
  const wizard = event.target.closest("[data-wizard]");
  if (wizard) event.preventDefault();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modalEl) closeModal();
});

async function openTemplateModal(templateId) {
  closeModal();
  const info = findTemplate(templateId);
  if (!info) return;
  modalEl = document.createElement("div");
  modalEl.className = "modal";
  modalEl.innerHTML = `<div class="modal-inner" data-device="desktop">
    <div class="modal-head"><b>${P.esc(info.nameFa)} <small dir="ltr">${P.esc(info.name)}</small></b>
      <div class="modal-actions"><button class="button primary sm" data-sact="choose-template" data-value="${info.id}">انتخاب این قالب</button>
      <button class="modal-close" data-modal-close aria-label="بستن">×</button></div></div>
    <iframe title="پیش‌نمایش ${P.esc(info.nameFa)}" sandbox="allow-scripts allow-forms allow-popups allow-same-origin"></iframe>
    <div class="modal-foot"><div class="devices">
      <button class="devicebtn on" data-modal-device="desktop">دسکتاپ</button>
      <button class="devicebtn" data-modal-device="tablet">تبلت</button>
      <button class="devicebtn" data-modal-device="mobile">موبایل</button>
    </div><span class="note">${P.esc(info.description)}</span></div>
  </div>`;
  document.body.appendChild(modalEl);
  const frame = modalEl.querySelector("iframe");
  frame.srcdoc = await templatePreview(templateId);
}

function closeModal() {
  if (modalEl) modalEl.remove();
  modalEl = null;
}

/* ---------------- اتصال به روتر اصلی ---------------- */

window.QadamStudio = { pages: PAGES, render, state: S };
window.QadamAI = { pages: PAGES, render, config: API.CFG };

try {
  loadState();
  const boot = JSON.parse(localStorage.getItem("qadam-v2") || "{}").page;
  if (!currentUser()) go("account");
  else if (boot && (PAGES.indexOf(boot) !== -1 || document.getElementById("main"))) render(PAGES.indexOf(boot) !== -1 ? boot : "build");
  syncAvatar();
} catch (error) {
  /* شروع از خانه هم اشکالی ندارد */
}
