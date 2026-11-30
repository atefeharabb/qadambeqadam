/* قدم‌به‌قدم — ویزارد ساخت سایت با هوش مصنوعی
   بخش اول: وضعیت، مراحل فرم، اعتبارسنجی و فرایند تولید */
(function () {
"use strict";

var CFG = Object.assign(
  {
    apiBase: "",
    supportEmail: "",
    githubUrl: "https://github.com/atefeharabb/qadambeqadam",
    siteUrl: "https://atefeharabb.github.io/qadambeqadam/",
    velnixUrl: "https://velnix.com"
  },
  window.QADAM_CONFIG || {}
);

var KEY = "qadam-ai-v1";
var SESSION_KEY = "qadam-ai-session";
var API_OVERRIDE_KEY = "qadam-api-base";
var PAGES = ["ai", "result", "publish", "hosting", "support"];
var main = document.querySelector("#main");
var toastEl = document.querySelector("#toast");

/* ---------------- ابزارها ---------------- */

function esc(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, function (character) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
  });
}

function fa(value) {
  return String(value).replace(/\d/g, function (digit) {
    return "۰۱۲۳۴۵۶۷۸۹"[Number(digit)];
  });
}

function slug(value) {
  return String(value || "")
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 40) || "my-website";
}

function ping(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(ping.timer);
  ping.timer = setTimeout(function () { toastEl.classList.remove("show"); }, 3400);
}

function go(page) {
  if (typeof window.QadamGo === "function") {
    window.QadamGo(page);
    return;
  }
  if (routeFallback) routeFallback(page);
}

var routeFallback = null;

function newId() {
  try {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  } catch (error) { /* ادامه */ }
  return "s-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
}

function session() {
  try {
    var stored = localStorage.getItem(SESSION_KEY);
    if (stored && /^[A-Za-z0-9_-]{8,64}$/.test(stored)) return stored;
    var created = newId().replace(/[^A-Za-z0-9_-]/g, "").slice(0, 60);
    localStorage.setItem(SESSION_KEY, created);
    return created;
  } catch (error) {
    return "guest-" + Date.now().toString(36);
  }
}

/* ---------------- وضعیت ---------------- */

function blank() {
  return {
    step: 0,
    brief: {
      subject: "",
      field: "",
      goal: "",
      audience: "",
      kind: "business",
      problem: "",
      notes: "",
      siteName: "",
      brandName: "",
      slogan: "",
      brandDesc: "",
      hasLogo: false,
      brandColor: "#2563eb",
      secondaryColor: "#0ea5e9",
      bgColor: "#ffffff",
      style: "modern",
      primary: "#2563eb",
      accent: "#0ea5e9",
      bg: "#ffffff",
      fontStyle: "vazir",
      theme: "light",
      lang: "fa",
      referenceUrl: "",
      siteType: "سایت شرکتی",
      pages: ["صفحه اصلی"],
      customPages: "",
      features: [],
      customFeatures: "",
      about: "",
      services: "",
      products: "",
      phone: "",
      email: "",
      address: "",
      instagram: "",
      social: "",
      extra: ""
    },
    images: { logo: "", product: [], environment: "", portfolio: [], inspiration: "" },
    result: null,
    chat: [],
    error: "",
    notice: "",
    busy: false,
    stage: 0,
    startedAt: 0,
    server: { state: "unknown" },
    device: "desktop"
  };
}

function load() {
  var fresh = blank();
  try {
    var raw = localStorage.getItem(KEY);
    if (!raw) return fresh;
    var saved = JSON.parse(raw);
    if (!saved || typeof saved !== "object") return fresh;
    fresh.step = Math.min(7, Math.max(0, Number(saved.step) || 0));
    fresh.brief = Object.assign(fresh.brief, saved.brief || {});
    fresh.images = Object.assign(fresh.images, saved.images || {});
    fresh.result = saved.result || null;
    fresh.chat = Array.isArray(saved.chat) ? saved.chat.slice(-20) : [];
    fresh.device = saved.device === "mobile" || saved.device === "tablet" ? saved.device : "desktop";
  } catch (error) {
    return fresh;
  }
  return fresh;
}

var s = load();

function save() {
  var snapshot = {
    step: s.step,
    brief: s.brief,
    images: s.images,
    result: s.result,
    chat: s.chat,
    device: s.device
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(snapshot));
  } catch (error) {
    try {
      var light = Object.assign({}, snapshot, { images: { logo: "", product: [], environment: "", portfolio: [], inspiration: "" } });
      localStorage.setItem(KEY, JSON.stringify(light));
      ping("حجم تصاویر زیاد است؛ فرم ذخیره شد ولی تصاویر فقط در همین نشست می‌مانند.");
    } catch (second) {
      /* بدون ذخیره هم فرم کار می‌کند */
    }
  }
}

/* ---------------- اتصال به سرور ---------------- */

function apiRoot() {
  var override = "";
  try {
    override = localStorage.getItem(API_OVERRIDE_KEY) || "";
  } catch (error) {
    override = "";
  }
  return String(override || CFG.apiBase || "").trim().replace(/\/+$/, "");
}

function apiUrl(path) {
  return apiRoot() + path;
}

function networkHint() {
  return apiRoot()
    ? "اتصال به سرور برقرار نشد. آدرس سرور را در بخش «اتصال سرور» بررسی کن."
    : "سرور هوش مصنوعی روی این دامنه فعال نیست. آدرس بک‌اند (Render) را در بخش «اتصال سرور» وارد کن یا سایت را از همان سرور باز کن.";
}

async function apiJson(path, body, options) {
  var settings = options || {};
  var url = apiUrl(path);
  var response;
  try {
    response = await fetch(url, {
      method: settings.method || "POST",
      headers: { "content-type": "application/json", "x-qadam-session": session() },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: settings.signal,
      cache: "no-store"
    });
  } catch (error) {
    throw new Error(networkHint());
  }

  var data = null;
  try {
    data = await response.json();
  } catch (error) {
    data = null;
  }

  if (response.status === 404) throw new Error(networkHint());
  if (!response.ok || (data && data.success === false)) {
    var message = (data && data.error && data.error.message) || "خطای سرور (" + fa(response.status) + ")";
    throw new Error(message);
  }
  return data;
}

async function checkHealth() {
  s.server = { state: "checking" };
  paintServer();
  try {
    var response = await fetch(apiUrl("/api/health"), { cache: "no-store" });
    if (!response.ok) throw new Error("HTTP " + response.status);
    var data = await response.json();
    s.server = {
      state: "ok",
      model: (data.ai && data.ai.model) || "",
      configured: Boolean(data.ai && data.ai.configured),
      limits: data.limits || {}
    };
  } catch (error) {
    s.server = { state: "error", message: networkHint() };
  }
  paintServer();
}

function paintServer() {
  var boxes = document.querySelectorAll("[data-server]");
  if (!boxes.length) return;
  var html;
  var state = s.server.state;
  if (state === "checking") {
    html = '<span class="pill soft">در حال بررسی اتصال…</span>';
  } else if (state === "ok") {
    html =
      '<span class="pill mint">✓ سرور متصل است</span>' +
      (s.server.configured
        ? '<span class="pill soft">مدل: ' + esc(s.server.model || "—") + "</span>"
        : '<span class="pill" style="background:#fff2d6;color:#8a5a00">کلید AI روی سرور تنظیم نشده</span>');
  } else {
    html =
      '<span class="pill" style="background:#ffe7ee;color:#a32b52">اتصال برقرار نشد</span>' +
      '<button class="linkbtn" type="button" data-ai="retry-health">تلاش دوباره</button>';
  }
  for (var i = 0; i < boxes.length; i += 1) boxes[i].innerHTML = html;
}

/* ---------------- داده‌های فرم ---------------- */

var fields = [
  "فناوری و نرم‌افزار", "سلامت و درمان", "آموزش", "خوراک و کافه", "مد و پوشاک",
  "زیبایی و مراقبت", "گردشگری", "املاک", "خدمات خانگی", "ورزش",
  "هنر و طراحی", "مالی و بیمه", "فروشگاه", "سایر"
];

var kinds = [
  ["personal", "شخصی"], ["business", "تجاری/کسب‌وکار"], ["corporate", "شرکتی"]
];

var styles = [
  ["minimal", "مینیمال"], ["modern", "مدرن"], ["luxury", "لوکس"],
  ["corporate", "رسمی و شرکتی"], ["creative", "خلاقانه"], ["fantasy", "فانتزی"],
  ["tech", "تکنولوژیک"], ["shop", "فروشگاهی"], ["classic", "کلاسیک"]
];

var fonts = [
  ["vazir", "خوانا و مدرن"], ["sans", "ساده و تمیز"], ["serif", "سریف و کلاسیک"],
  ["display", "تیتر درشت"], ["mono", "فنی و تک‌عرض"]
];

var siteTypes = [
  "سایت شرکتی", "فروشگاه اینترنتی", "سایت شخصی", "نمونه‌کار و پورتفولیو",
  "سایت آموزشی", "وبلاگ", "سایت خبری", "سایت خدماتی",
  "سایت رزرو و نوبت‌دهی", "لندینگ پیج", "سایت اختصاصی"
];

var pageOptions = [
  "صفحه اصلی", "درباره ما", "خدمات", "محصولات", "جزئیات محصول", "تماس با ما",
  "وبلاگ", "جزئیات مقاله", "نمونه‌کارها", "سوالات متداول", "نظرات مشتریان",
  "ورود و ثبت‌نام", "سایر صفحات اختصاصی"
];

var featureOptions = [
  ["فرم تماس", false], ["فرم ثبت‌نام", true], ["جستجو", false], ["فیلتر محصولات", false],
  ["سبد خرید", true], ["دکمه خرید", true], ["سیستم رزرو", true], ["گالری تصاویر", false],
  ["اسلایدر", false], ["چت آنلاین", true], ["لینک شبکه‌های اجتماعی", false],
  ["اتصال واتساپ", false], ["نقشه", true], ["پنل کاربری", true], ["پنل مدیریت", true],
  ["نمایش نظرات", false], ["دسته‌بندی محصولات", false], ["حالت Dark Mode", false],
  ["چندزبانه بودن", true], ["سایر امکانات اختصاصی", false]
];

var steps = [
  { id: "intro", title: "معرفی وب‌سایت", hint: "بگو سایتت دربارهٔ چیست و برای چه کسی است. هر چه روشن‌تر، خروجی دقیق‌تر." },
  { id: "brand", title: "اطلاعات برند", hint: "نام، شعار و رنگ‌های برند را وارد کن. اگر اطلاعاتی نداری، خالی بگذار تا پیشنهاد بسازیم." },
  { id: "look", title: "ظاهر و طراحی", hint: "سبک، رنگ و زبان سایت را انتخاب کن." },
  { id: "pages", title: "نوع و صفحات سایت", hint: "نوع سایت و صفحاتی که لازم داری را انتخاب کن." },
  { id: "features", title: "امکانات سایت", hint: "امکانات لازم را انتخاب کن. کنار هر موردی که به سرویس جداگانه نیاز دارد، برچسب می‌بینی." },
  { id: "content", title: "محتوا و اطلاعات تماس", hint: "متن‌ها و اطلاعات واقعی کسب‌وکارت را بنویس. هر چیزی که خالی بماند، هوش مصنوعی پیشنهاد حرفه‌ای می‌سازد." },
  { id: "media", title: "تصاویر و فایل‌ها", hint: "لوگو و تصاویر واقعی را آپلود کن تا داخل سایت استفاده شوند." },
  { id: "review", title: "بررسی نهایی", hint: "همه چیز را یک‌بار مرور کن، بعد سایتت را بساز." }
];

function colorField(label, key, note) {
  var value = s.brief[key] || "#ffffff";
  return (
    '<label class="field"><span class="label">' + esc(label) + "</span>" +
    '<span class="colorrow"><input type="color" data-field="' + key + '" value="' + esc(value) + '">' +
    '<code data-color-value="' + key + '">' + esc(value) + "</code></span>" +
    (note ? '<small class="note">' + esc(note) + "</small>" : "") +
    "</label>"
  );
}

function textField(key, label, placeholder, options) {
  var settings = options || {};
  var value = s.brief[key] || "";
  if (settings.textarea) {
    return (
      '<label class="field"><span class="label">' + esc(label) + (settings.required ? " *" : "") + "</span>" +
      '<textarea class="textarea" rows="' + (settings.rows || 4) + '" data-field="' + key + '" placeholder="' +
      esc(placeholder || "") + '"' + (settings.max ? ' maxlength="' + settings.max + '"' : "") + ">" +
      esc(value) + "</textarea>" +
      (settings.hint ? '<small class="note">' + esc(settings.hint) + "</small>" : "") +
      "</label>"
    );
  }
  return (
    '<label class="field"><span class="label">' + esc(label) + (settings.required ? " *" : "") + "</span>" +
    '<input class="input" type="' + (settings.type || "text") + '" data-field="' + key + '" value="' + esc(value) +
    '" placeholder="' + esc(placeholder || "") + '"' + (settings.max ? ' maxlength="' + settings.max + '"' : "") + ">" +
    (settings.hint ? '<small class="note">' + esc(settings.hint) + "</small>" : "") +
    "</label>"
  );
}

function selectField(key, label, options) {
  var value = s.brief[key] || "";
  var list = options
    .map(function (option) {
      var pair = Array.isArray(option) ? option : [option, option];
      return '<option value="' + esc(pair[0]) + '"' + (pair[0] === value ? " selected" : "") + ">" + esc(pair[1]) + "</option>";
    })
    .join("");
  return (
    '<label class="field"><span class="label">' + esc(label) + "</span>" +
    '<select class="select" data-field="' + key + '">' + list + "</select></label>"
  );
}

function chips(key, label, options, multiple) {
  var value = multiple ? s.brief[key] || [] : s.brief[key];
  if (key === "hasLogo") value = value ? "1" : "0";
  var list = options
    .map(function (option) {
      var pair = Array.isArray(option) ? option : [option, option];
      var on = multiple ? value.indexOf(pair[0]) !== -1 : value === pair[0];
      return (
        '<button type="button" class="choice' + (on ? " on" : "") + '" data-pick="' + key +
        '" data-value="' + esc(pair[0]) + '" data-multiple="' + (multiple ? "1" : "0") +
        '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(pair[1]) + "</button>"
      );
    })
    .join("");
  return '<div class="field"><span class="label">' + esc(label) + '</span><div class="choices">' + list + "</div></div>";
}

function featureChips() {
  var list = featureOptions
    .map(function (option) {
      var name = option[0];
      var needs = option[1];
      var on = s.brief.features.indexOf(name) !== -1;
      return (
        '<button type="button" class="choice' + (on ? " on" : "") + '" data-pick="features" data-value="' +
        esc(name) + '" data-multiple="1" aria-pressed="' + (on ? "true" : "false") + '">' +
        esc(name) + (needs ? ' <span class="tag">نیازمند سرویس</span>' : "") + "</button>"
      );
    })
    .join("");
  return (
    '<div class="field"><span class="label">امکانات</span><div class="choices">' + list + "</div>" +
    '<small class="note">موارد دارای برچسب «نیازمند سرویس» در خروجی به شکل رابط کاربری صادقانه ساخته می‌شوند و برای فعال‌سازی واقعی به بک‌اند، دیتابیس یا پرداخت نیاز دارند.</small></div>' +
    textField("customFeatures", "امکانات اختصاصی دیگر", "مثلاً محاسبه‌گر قیمت، تقویم رویدادها…", { max: 300 })
  );
}

/* ---------------- مراحل ---------------- */

function stepIntro() {
  return (
    '<div class="grid2">' +
    textField("subject", "موضوع اصلی سایت چیست؟", "مثلاً معرفی یک کافهٔ محلی و منوی روز", { required: true, max: 160 }) +
    selectField("field", "حوزهٔ فعالیت", fields) +
    "</div>" +
    textField("goal", "هدف اصلی سایت چیست؟", "مثلاً گرفتن سفارش، جذب مشتری، معرفی نمونه‌کار، فروش دوره", { textarea: true, required: true, rows: 3, max: 400 }) +
    '<div class="grid2">' +
    textField("audience", "مخاطبان هدف چه کسانی هستند؟", "مثلاً ساکنان محله، دانشجویان، مدیران شرکت‌ها", { max: 200 }) +
    textField("problem", "سایت چه مشکلی را برای مخاطب حل می‌کند؟", "مثلاً پیدا کردن سریع منو و ساعت کاری", { max: 240 }) +
    "</div>" +
    chips("kind", "سایت شخصی، تجاری یا شرکتی؟", kinds, false) +
    textField("notes", "توضیح آزاد", "هر نکتهٔ دیگری که باید بدانیم…", { textarea: true, rows: 3, max: 600 })
  );
}

function stepBrand() {
  return (
    '<div class="grid2">' +
    textField("siteName", "نام سایت", "مثلاً کافهٔ باران", { required: true, max: 80 }) +
    textField("brandName", "نام برند", "اگر با نام سایت یکی است خالی بگذار", { max: 80 }) +
    "</div>" +
    textField("slogan", "شعار برند", "مثلاً هر روز تازه، هر روز ساده", { max: 140 }) +
    textField("brandDesc", "توضیح کوتاه برند", "دو جمله دربارهٔ برند و کاری که انجام می‌دهد", { textarea: true, rows: 3, max: 400 }) +
    chips("hasLogo", "آیا لوگو داری؟", [["1", "بله، آپلود می‌کنم"], ["0", "نه، خودت بساز"]], false) +
    '<div class="grid3">' +
    colorField("رنگ سازمانی", "brandColor") +
    colorField("رنگ مکمل", "secondaryColor") +
    colorField("رنگ پس‌زمینه", "bgColor") +
    "</div>"
  );
}

function stepLook() {
  return (
    chips("style", "سبک طراحی", styles, false) +
    '<div class="grid3">' +
    colorField("رنگ اصلی", "primary") +
    colorField("رنگ مکمل", "accent") +
    colorField("رنگ پس‌زمینه", "bg") +
    "</div>" +
    '<div class="grid2">' +
    selectField("fontStyle", "سبک فونت", fonts) +
    selectField("theme", "حالت طراحی", [["light", "روشن"], ["dark", "تیره"]]) +
    "</div>" +
    '<div class="grid2">' +
    selectField("lang", "زبان سایت", [["fa", "فارسی و راست‌چین"], ["en", "انگلیسی و چپ‌چین"]]) +
    textField("referenceUrl", "سایت نمونهٔ موردعلاقه (اختیاری)", "https://example.com", { type: "url", max: 300, hint: "فقط حس‌وحال و سبک را الهام می‌گیریم؛ محتوای آن کپی نمی‌شود." }) +
    "</div>"
  );
}

function stepPages() {
  return (
    chips("siteType", "نوع سایت", siteTypes, false) +
    chips("pages", "صفحات موردنیاز", pageOptions, true) +
    textField("customPages", "صفحات اختصاصی دیگر", "مثلاً گالری رویدادها، صفحهٔ همکاری با ما", { max: 300, hint: "با ویرگول جدا کن." })
  );
}

function stepFeatures() {
  return featureChips();
}

function stepContent() {
  return (
    textField("about", "معرفی کامل کسب‌وکار", "چند جمله دربارهٔ کسب‌وکار، تاریخچه و ویژگی‌ها…", { textarea: true, rows: 4, max: 1200 }) +
    '<div class="grid2">' +
    textField("services", "توضیحات خدمات", "فهرست خدمات و توضیح کوتاه هر کدام", { textarea: true, rows: 4, max: 1200 }) +
    textField("products", "توضیحات محصولات", "محصولات، قیمت‌ها یا دسته‌بندی‌ها", { textarea: true, rows: 4, max: 1200 }) +
    "</div>" +
    '<div class="grid2">' +
    textField("phone", "شمارهٔ تلفن", "۰۲۱۱۲۳۴۵۶۷۸", { type: "tel", max: 40 }) +
    textField("email", "ایمیل", "info@example.com", { type: "email", max: 120 }) +
    "</div>" +
    textField("address", "آدرس", "نشانی دقیق کسب‌وکار", { max: 300 }) +
    '<div class="grid2">' +
    textField("instagram", "لینک اینستاگرام", "https://instagram.com/…", { type: "url", max: 300 }) +
    textField("social", "شبکه‌های اجتماعی دیگر", "تلگرام، واتساپ، لینکدین…", { max: 500 }) +
    "</div>" +
    textField("extra", "متن‌های اضافی سایت", "هر متن آماده‌ای که می‌خواهی استفاده شود", { textarea: true, rows: 3, max: 1200 }) +
    '<div class="tip"><b>صداقت محتوایی</b>هر اطلاعاتی که اینجا نگذاری، هوش مصنوعی از خودش نمی‌سازد؛ فقط متن پیشنهادی قابل ویرایش می‌نویسد.</div>'
  );
}

function stepMedia() {
  return (
    '<div class="uploader">' +
    uploadBox("logo", "لوگو", "یک تصویر (PNG/SVG/WebP)", 1) +
    uploadBox("product", "تصاویر محصولات", "حداکثر ۳ تصویر", 3) +
    uploadBox("environment", "تصویر محیط کسب‌وکار", "یک تصویر", 1) +
    uploadBox("portfolio", "تصاویر نمونه‌کار", "حداکثر ۲ تصویر", 2) +
    uploadBox("inspiration", "تصویر الهام‌بخش طراحی", "اختیاری — فقط برای هماهنگی رنگ و حس", 1) +
    "</div>" +
    '<div class="tip"><b>نکته</b>تصاویر به‌صورت data URL داخل فایل HTML نهایی قرار می‌گیرند تا بعد از دانلود هم نمایش داده شوند. تصویر بی‌ربط یا لینک خارجی استفاده نمی‌شود.</div>'
  );
}

function uploadBox(key, label, hint, max) {
  var images = s.images[key];
  var list = Array.isArray(images) ? images : images ? [images] : [];
  var thumbs = list
    .map(function (src, index) {
      return (
        '<span class="thumb"><img src="' + src + '" alt="' + esc(label) + '">' +
        '<button type="button" class="thumdel" data-ai="remove-image" data-key="' + key + '" data-index="' + index +
        '" aria-label="حذف تصویر">×</button></span>'
      );
    })
    .join("");
  var full = list.length >= max;
  return (
    '<div class="uploadcard">' +
    '<div class="uphead"><b>' + esc(label) + "</b><small>" + esc(hint) + "</small></div>" +
    '<div class="thumbs">' + thumbs + "</div>" +
    (full
      ? '<span class="note">حداکثر تعداد تصویر انتخاب شده است.</span>'
      : '<label class="uploadbtn"><input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" data-upload="' +
        key + '" hidden>افزودن تصویر</label>') +
    "</div>"
  );
}

/* ---------------- خلاصه و اعتبارسنجی ---------------- */

function labelOf(list, value) {
  for (var i = 0; i < list.length; i += 1) {
    var pair = Array.isArray(list[i]) ? list[i] : [list[i], list[i]];
    if (pair[0] === value) return pair[1];
  }
  return value || "—";
}

function summaryRows() {
  var b = s.brief;
  var rows = [
    ["معرفی", 0, b.subject || "—", b.goal || "—"],
    ["برند", 1, b.siteName || "—", b.slogan || "بدون شعار"],
    ["ظاهر", 2, labelOf(styles, b.style) + " · " + (b.theme === "dark" ? "تیره" : "روشن"), b.primary + " / " + b.accent],
    ["صفحات", 3, b.siteType, (b.pages || []).join("، ")],
    ["امکانات", 4, (b.features || []).length ? (b.features || []).join("، ") : "هیچ موردی", b.customFeatures || ""],
    ["محتوا", 5, b.phone || "بدون تلفن", b.email || b.instagram || "بدون راه تماس"],
    ["تصاویر", 6, countImages() ? fa(countImages()) + " تصویر" : "بدون تصویر", ""]
  ];
  return rows
    .map(function (row) {
      return (
        '<div class="srow"><div><b>' + esc(row[0]) + "</b><span>" + esc(row[2]) + "</span>" +
        (row[3] ? "<small>" + esc(row[3]) + "</small>" : "") + "</div>" +
        '<button type="button" class="linkbtn" data-ai="step" data-step="' + row[1] + '">ویرایش</button></div>'
      );
    })
    .join("");
}

function countImages() {
  var images = s.images;
  return (
    (images.logo ? 1 : 0) +
    (images.product || []).length +
    (images.environment ? 1 : 0) +
    (images.portfolio || []).length
  );
}

function assetList() {
  var list = [];
  if (s.images.logo) list.push({ role: "logo", name: "logo", dataUrl: s.images.logo });
  (s.images.product || []).forEach(function (dataUrl, index) {
    list.push({ role: "product-" + (index + 1), name: "product-" + (index + 1), dataUrl: dataUrl });
  });
  if (s.images.environment) list.push({ role: "environment", name: "environment", dataUrl: s.images.environment });
  (s.images.portfolio || []).forEach(function (dataUrl, index) {
    list.push({ role: "portfolio-" + (index + 1), name: "portfolio-" + (index + 1), dataUrl: dataUrl });
  });
  return list;
}

function firstInvalid() {
  var b = s.brief;
  if (!String(b.subject).trim() || String(b.subject).trim().length < 3) {
    return { step: 0, message: "موضوع سایت را بنویس (حداقل ۳ حرف)." };
  }
  if (!String(b.goal).trim() || String(b.goal).trim().length < 3) {
    return { step: 0, message: "هدف اصلی سایت را بنویس." };
  }
  if (!String(b.siteName).trim() || String(b.siteName).trim().length < 2) {
    return { step: 1, message: "نام سایت را وارد کن." };
  }
  if (!b.pages || b.pages.length === 0) {
    return { step: 3, message: "حداقل یک صفحه انتخاب کن." };
  }
  if (b.email && !/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(b.email)) {
    return { step: 5, message: "ایمیل واردشده معتبر نیست." };
  }
  return null;
}

/* ---------------- پوستهٔ ویزارد ---------------- */

function stepBody() {
  var id = steps[s.step].id;
  if (id === "intro") return stepIntro();
  if (id === "brand") return stepBrand();
  if (id === "look") return stepLook();
  if (id === "pages") return stepPages();
  if (id === "features") return stepFeatures();
  if (id === "content") return stepContent();
  if (id === "media") return stepMedia();
  return stepReview();
}

function stepReview() {
  return (
    summaryRows() +
    '<div class="serverbox" data-server><span class="pill soft">در حال بررسی اتصال…</span></div>' +
    '<details class="settingsbox"><summary>اتصال سرور (فقط اگر بک‌اند روی دامنهٔ دیگری است)</summary>' +
    '<label class="field"><span class="label">آدرس بک‌اند</span>' +
    '<input class="input" type="url" id="api-base" value="' + esc(apiRoot()) + '" placeholder="https://qadam-api.onrender.com">' +
    '<small class="note">اگر سایت را از همان سرور Express باز می‌کنی، خالی بگذار.</small></label>' +
    '<button type="button" class="button outline" data-ai="save-api">ذخیرهٔ آدرس و بررسی</button>' +
    "</details>" +
    (s.error ? '<div class="alert" role="alert"><b>ساخت سایت انجام نشد</b><span>' + esc(s.error) + "</span></div>" : "") +
    '<button type="button" class="button primary big generate" data-ai="generate">ساخت وب‌سایت من با هوش مصنوعی ✦</button>' +
    '<small class="note center">ساخت معمولاً ۳۰ تا ۹۰ ثانیه طول می‌کشد. صفحه را نبند.</small>'
  );
}

function progressView() {
  var seconds = Math.max(0, Math.round((Date.now() - s.startedAt) / 1000));
  return (
    '<div class="screen ai-screen">' +
    '<div class="progresscard">' +
    '<span class="eyebrow">✦ در حال ساخت</span>' +
    "<h1>سایتت در حال ساخته شدن است…</h1>" +
    '<p class="intro">هوش مصنوعی اطلاعات برند، رنگ‌ها، صفحات و تصاویر را کنار هم می‌گذارد. این مرحله بین ۳۰ تا ۹۰ ثانیه طول می‌کشد.</p>' +
    '<div class="loadbar"><i></i></div>' +
    '<div class="loadmeta"><span data-elapsed>ثانیهٔ ' + fa(seconds) + "</span><span>لطفاً صفحه را نبند</span></div>" +
    '<ul class="loadsteps"><li class="done">اطلاعات فرم بررسی شد</li><li class="active">طراحی و تولید HTML</li><li>آماده‌سازی پیش‌نمایش و دانلود</li></ul>' +
    "</div></div>"
  );
}

function renderWizard() {
  if (s.busy) {
    main.innerHTML = progressView();
    return;
  }
  var step = steps[s.step];
  var percent = Math.round(((s.step + 1) / steps.length) * 100);
  var dots = steps
    .map(function (item, index) {
      var state = index === s.step ? " now" : index < s.step ? " done" : "";
      return (
        '<button type="button" class="wdot' + state + '" data-ai="step" data-step="' + index +
        '" aria-label="مرحلهٔ ' + fa(index + 1) + " " + esc(item.title) + '"' +
        (index === s.step ? ' aria-current="step"' : "") + "><span>" + (index < s.step ? "✓" : fa(index + 1)) + "</span></button>"
      );
    })
    .join("");

  main.innerHTML =
    '<div class="screen ai-screen">' +
    '<div class="ai-head"><span class="eyebrow">✦ ساخت سایت با هوش مصنوعی</span>' +
    "<h1>" + esc(step.title) + "</h1><p class=\"intro\">" + esc(step.hint) + "</p></div>" +
    '<div class="serverline" data-server><span class="pill soft">در حال بررسی اتصال…</span></div>' +
    '<div class="wizard-progress" role="progressbar" aria-valuemin="1" aria-valuemax="8" aria-valuenow="' + (s.step + 1) + '" aria-label="پیشرفت فرم">' +
    '<div class="wbar"><i style="width:' + percent + '%"></i></div><div class="wdots">' + dots + "</div>" +
    '<small class="note">مرحلهٔ ' + fa(s.step + 1) + " از " + fa(steps.length) + " · " + fa(percent) + "٪</small></div>" +
    '<form class="wizard-card" novalidate autocomplete="off">' + stepBody() + "</form>" +
    '<div class="wizard-foot">' +
    '<button type="button" class="button outline" data-ai="prev"' + (s.step === 0 ? " disabled" : "") + ">مرحلهٔ قبل</button>" +
    '<span class="autosave">✓ ذخیرهٔ خودکار</span>' +
    (s.step < steps.length - 1
      ? '<button type="button" class="button primary" data-ai="next">مرحلهٔ بعد ←</button>'
      : '<button type="button" class="button primary" data-ai="generate">ساخت سایت ✦</button>') +
    "</div>" +
    (s.error ? '<div class="alert" role="alert"><b>خطا</b><span>' + esc(s.error) + "</span></div>" : "") +
    "</div>";

  paintServer();
  if (s.server.state === "unknown" || s.server.state === "error" || s.step === steps.length - 1) {
    checkHealth();
  }
}

/* ---------------- تولید ---------------- */

var generating = false;

async function generate() {
  if (generating) return;
  var invalid = firstInvalid();
  if (invalid) {
    s.step = invalid.step;
    save();
    renderWizard();
    ping(invalid.message);
    return;
  }
  generating = true;
  s.busy = true;
  s.stage = 0;
  s.error = "";
  s.startedAt = Date.now();
  renderWizard();
  var timer = setInterval(function () {
    var label = document.querySelector("[data-elapsed]");
    if (label) label.textContent = "ثانیهٔ " + fa(Math.round((Date.now() - s.startedAt) / 1000));
  }, 1000);

  var payload = {
    brief: Object.assign({}, s.brief, {
      assets: assetList().map(function (asset) {
        return { role: asset.role, name: asset.name };
      })
    }),
    images: assetList()
  };

  try {
    var data = await apiJson("/api/generate", payload);
    s.result = {
      html: data.html,
      siteName: data.siteName || s.brief.siteName,
      description: data.description || "",
      suggestions: data.suggestions || [],
      meta: data.meta || {},
      at: Date.now(),
      version: 1
    };
    s.chat = [];
    s.error = "";
    s.busy = false;
    generating = false;
    clearInterval(timer);
    save();
    go("result");
    ping("سایتت آماده شد.");
  } catch (error) {
    clearInterval(timer);
    generating = false;
    s.busy = false;
    s.error = error.message || "ساخت سایت ناموفق بود.";
    save();
    renderWizard();
    ping("ساخت سایت انجام نشد.");
  }
}

/* ---------------- صفحهٔ نتیجه ---------------- */

var deviceWidths = { desktop: 1100, tablet: 820, mobile: 390 };

function renderResult() {
  if (!s.result || !s.result.html) {
    main.innerHTML =
      '<div class="screen ai-screen"><div class="empty"><h1>هنوز سایتی ساخته نشده</h1>' +
      '<p class="intro">فرم هشت‌مرحله‌ای را پر کن تا هوش مصنوعی سایتت را بسازد.</p>' +
      '<button class="button primary" data-page="ai">شروع ساخت سایت</button></div></div>';
    return;
  }

  var result = s.result;
  var suggestions = (result.suggestions || [])
    .map(function (item) { return "<li>" + esc(item) + "</li>"; })
    .join("");
  var history = s.chat
    .map(function (message) {
      var tone = message.role === "user" ? "user" : message.role === "error" ? "error" : "system";
      return '<div class="msg ' + tone + '"><span>' + esc(message.text) + "</span></div>";
    })
    .join("");

  var deviceButtons = ["desktop", "tablet", "mobile"]
    .map(function (device) {
      var label = device === "desktop" ? "دسکتاپ" : device === "tablet" ? "تبلت" : "موبایل";
      return (
        '<button type="button" class="devicebtn' + (s.device === device ? " on" : "") + '" data-ai="device" data-device="' +
        device + '" aria-pressed="' + (s.device === device) + '">' + label + "</button>"
      );
    })
    .join("");

  main.innerHTML =
    '<div class="screen result-screen">' +
    '<div class="result-head">' +
    '<div><span class="eyebrow">✦ نتیجه</span><h1>' + esc(result.siteName || "سایت شما") + "</h1>" +
    '<p class="intro">' + esc(result.description || "سایت شما با موفقیت ساخته شد.") + "</p>" +
    '<div class="resultmeta">' +
    '<span class="pill soft">نسخهٔ ' + fa(result.version || 1) + "</span>" +
    (result.meta && result.meta.bytes ? '<span class="pill soft">' + fa(Math.round(result.meta.bytes / 1024)) + " کیلوبایت</span>" : "") +
    (result.meta && result.meta.tokens ? '<span class="pill soft">' + fa(result.meta.tokens) + " توکن</span>" : "") +
    "</div></div>" +
    '<div class="resultactions">' +
    '<button type="button" class="button primary" data-ai="download-html">دانلود وب‌سایت من</button>' +
    '<button type="button" class="button outline" data-ai="download-zip">دانلود ZIP</button>' +
    "</div></div>" +

    '<div class="preview-shell">' +
    '<div class="preview-toolbar">' +
    '<div class="devices" role="group" aria-label="اندازهٔ پیش‌نمایش">' + deviceButtons + "</div>" +
    '<div class="preview-tools">' +
    '<button type="button" class="linkbtn" data-ai="open-preview">باز کردن در تب جدید</button>' +
    '<button type="button" class="linkbtn" data-ai="copy-html">کپی کد</button>' +
    "</div></div>" +
    '<div class="preview-frame ' + esc(s.device) + '">' +
    '<iframe title="پیش‌نمایش سایت ساخته‌شده" sandbox="allow-scripts allow-forms allow-popups allow-modals allow-popups-to-escape-sandbox" referrerpolicy="no-referrer" srcdoc="' +
    esc(result.html) + '"></iframe>' +
    "</div></div>" +

    '<div class="result-grid">' +
    '<section class="panel"><h2>اصلاح سایت با هوش مصنوعی</h2>' +
    '<p class="note">مثلاً: «رنگ پس‌زمینه را سفید کن»، «بخش نظرات مشتریان اضافه کن»، «منوی موبایل را بهتر کن».</p>' +
    (history ? '<div class="chatlog">' + history + "</div>" : "") +
    '<label class="field"><span class="label">درخواست تغییر</span>' +
    '<textarea class="textarea" id="refine-text" rows="3" maxlength="2000" placeholder="چه چیزی را تغییر بدهم؟"></textarea></label>' +
    '<div class="rowbuttons"><button type="button" class="button primary" data-ai="refine"' + (s.busy ? " disabled" : "") + ">اعمال تغییر</button>" +
    '<button type="button" class="button outline" data-ai="regenerate">ساخت دوباره از فرم</button></div>' +
    (s.busy ? '<div class="loadbar small"><i></i></div><small class="note">در حال اصلاح سایت…</small>' : "") +
    '<small class="note">مصرف هر اصلاح از سهمیهٔ روزانهٔ تو کم می‌شود.</small>' +
    "</section>" +

    '<aside class="panel">' +
    (suggestions ? '<h2>پیشنهادهای توسعه</h2><ul class="plainlist">' + suggestions + "</ul>" : "") +
    '<h2>قدم بعدی</h2><p class="note">سایت آماده است؛ حالا آن را رایگان روی GitHub Pages منتشر کن یا با دامنهٔ اختصاصی بالا بیاور.</p>' +
    '<div class="stack"><button class="button outline" data-page="publish">آموزش انتشار رایگان</button>' +
    '<button class="button outline" data-page="hosting">آموزش هاست و دامنه</button>' +
    '<button class="button ghost" data-ai="new-site">شروع یک سایت جدید</button></div>' +
    "</aside></div></div>";
}

/* ---------------- اصلاح سایت ---------------- */

async function refine() {
  if (s.busy) return;
  var field = document.querySelector("#refine-text");
  var request = field ? field.value.trim() : "";
  if (request.length < 3) {
    ping("تغییر موردنظرت را بنویس.");
    return;
  }
  s.chat.push({ role: "user", text: request });
  s.busy = true;
  save();
  renderResult();
  try {
    var data = await apiJson("/api/refine", { html: s.result.html, request: request, brief: s.brief });
    s.result.html = data.html;
    s.result.version = (s.result.version || 1) + 1;
    s.result.suggestions = data.suggestions && data.suggestions.length ? data.suggestions : s.result.suggestions;
    s.result.meta = data.meta || s.result.meta;
    s.chat.push({ role: "system", text: "تغییر اعمال شد (نسخهٔ " + fa(s.result.version) + ")" });
    ping("تغییر اعمال شد.");
  } catch (error) {
    s.chat.push({ role: "error", text: error.message });
    ping("اصلاح انجام نشد.");
  }
  s.busy = false;
  save();
  renderResult();
}

/* ---------------- دانلود ---------------- */

function downloadBlob(name, blob) {
  var url = URL.createObjectURL(blob);
  var link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
}

function downloadHtml() {
  if (!s.result) return;
  var blob = new Blob([s.result.html], { type: "text/html;charset=utf-8" });
  downloadBlob(slug(s.result.siteName) + ".html", blob);
  ping("فایل HTML دانلود شد.");
}

function base64ToBytes(base64) {
  var binary = atob(base64);
  var bytes = new Uint8Array(binary.length);
  for (var i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function extractAssets(html) {
  var files = [];
  var counter = 0;
  var out = String(html).replace(
    /src=("|')(data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,([A-Za-z0-9+/=]+))\1/gi,
    function (match, quote, dataUrl, subtype, base64) {
      counter += 1;
      var ext = subtype === "jpeg" || subtype === "jpg" ? "jpg" : subtype === "svg+xml" ? "svg" : subtype;
      var name = "assets/image-" + counter + "." + ext;
      files.push({ name: name, data: base64ToBytes(base64) });
      return 'src="' + name + '"';
    }
  );
  return { html: out, files: files };
}

var crcTable = null;
function crc32(bytes) {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (var n = 0; n < 256; n += 1) {
      var c = n;
      for (var k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  var crc = 0xffffffff;
  for (var i = 0; i < bytes.length; i += 1) crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function zipBlob(files) {
  var encoder = new TextEncoder();
  var parts = [];
  var central = [];
  var offset = 0;
  var now = new Date();
  var dosTime = ((now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2)) & 0xffff;
  var dosDate = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xffff;

  files.forEach(function (file) {
    var nameBytes = encoder.encode(file.name);
    var data = file.data;
    var crc = crc32(data);

    var local = new Uint8Array(30 + nameBytes.length);
    var lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    local.set(nameBytes, 30);

    parts.push(local, data);

    var cd = new Uint8Array(46 + nameBytes.length);
    var cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    cd.set(nameBytes, 46);
    central.push(cd);

    offset += local.length + data.length;
  });

  var centralSize = central.reduce(function (total, item) { return total + item.length; }, 0);
  var end = new Uint8Array(22);
  var ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);

  return new Blob(parts.concat(central, [end]), { type: "application/zip" });
}

function downloadZip() {
  if (!s.result) return;
  var extracted = extractAssets(s.result.html);
  var encoder = new TextEncoder();
  var readme = [
    "وب‌سایت: " + (s.result.siteName || "سایت من"),
    "",
    "فایل index.html را باز کن یا آن را روی هاست / GitHub Pages آپلود کن.",
    "پوشهٔ assets شامل تصاویر است؛ آن را کنار index.html نگه دار.",
    "",
    "طراحی و ساخته‌شده با قدم‌به‌قدم | توسعه‌یافته توسط ولنیکس",
    "Designed with Qadam Be Qadam | Powered by Velnix",
    CFG.siteUrl,
    CFG.velnixUrl
  ].join("\n");

  var files = [
    { name: "index.html", data: encoder.encode(extracted.html) },
    { name: "README.txt", data: encoder.encode(readme) }
  ].concat(extracted.files);

  downloadBlob(slug(s.result.siteName) + ".zip", zipBlob(files));
  ping("فایل ZIP با " + fa(extracted.files.length) + " تصویر ساخته شد.");
}

function openPreview() {
  if (!s.result) return;
  var blob = new Blob([s.result.html], { type: "text/html;charset=utf-8" });
  var url = URL.createObjectURL(blob);
  window.open(url, "_blank", "noopener");
  setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
}

/* ---------------- راهنمای انتشار ---------------- */

var publishSteps = [
  { title: "وارد سایت GitHub شو", text: "به آدرس github.com برو. اگر حساب داری وارد شو، اگر نه مرحلهٔ بعد را ببین.", link: ["github.com", "https://github.com"] },
  { title: "حساب کاربری بساز", text: "روی Sign up بزن. نام کاربری، ایمیل و یک رمز قوی وارد کن.", link: ["ساخت حساب", "https://github.com/signup"] },
  { title: "ایمیلت را تأیید کن", text: "GitHub یک ایمیل تأیید می‌فرستد. روی لینک داخل آن کلیک کن تا حسابت فعال شود.", link: null },
  { title: "یک Repository جدید بساز", text: "از دکمهٔ + بالا سمت راست، New repository را انتخاب کن.", link: ["ساخت مخزن", "https://github.com/new"] },
  { title: "نام مخزن را انتخاب کن", text: "مثلاً my-site. این نام در آدرس سایت تو می‌آید؛ کوتاه و انگلیسی باشد.", link: null },
  { title: "مخزن را Public کن", text: "حتماً Public را انتخاب کن؛ برای سایت رایگان GitHub Pages باید مخزن عمومی باشد.", link: null },
  { title: "فایل HTML را آپلود کن", text: "داخل مخزن، Add file → Upload files را بزن و فایل دانلودشده را انتخاب کن.", link: null },
  { title: "نام فایل را index.html کن", text: "فایل اصلی باید index.html باشد. اگر اسم دیگری دارد، آن را rename کن.", link: null },
  { title: "به Settings برو", text: "از تب‌های بالای مخزن، Settings را باز کن.", link: null },
  { title: "Pages را انتخاب کن", text: "در منوی سمت چپ، Pages را پیدا کن.", link: ["تنظیمات Pages", "https://docs.github.com/en/pages"] },
  { title: "Deploy from a branch را بزن", text: "در بخش Source، گزینهٔ Deploy from a branch را انتخاب کن.", link: null },
  { title: "Branch را main انتخاب کن", text: "شاخهٔ main (یا master) را انتخاب کن.", link: null },
  { title: "پوشهٔ Root را انتخاب کن", text: "Folder را روی / (root) بگذار.", link: null },
  { title: "Save را بزن", text: "بعد از ذخیره، GitHub سایت را می‌سازد؛ ۱ تا ۲ دقیقه صبر کن.", link: null },
  { title: "لینک سایتت را بگیر", text: "آدرس به شکل username.github.io/my-site نمایش داده می‌شود.", link: null },
  { title: "سایت را در اینترنت ببین", text: "لینک را در مرورگر باز کن و مطمئن شو همه چیز درست است. هر تغییر بعدی، بعد از چند دقیقه اعمال می‌شود.", link: ["راهنمای رسمی", "https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site"] }
];

function publishPage() {
  var list = publishSteps
    .map(function (step, index) {
      return (
        '<div class="gstep"><span class="gnum">' + fa(index + 1) + "</span><div><b>" + esc(step.title) + "</b>" +
        "<p>" + esc(step.text) + "</p>" +
        (step.link ? '<a class="linkbtn" href="' + step.link[1] + '" target="_blank" rel="noopener">' + esc(step.link[0]) + " ↗</a>" : "") +
        "</div></div>"
      );
    })
    .join("");

  main.innerHTML =
    '<div class="screen ai-screen">' +
    '<button class="back" data-page="result">→ بازگشت به سایت ساخته‌شده</button>' +
    '<span class="eyebrow">انتشار رایگان</span><h1>چطور سایت خودم را رایگان در اینترنت منتشر کنم؟</h1>' +
    '<p class="intro">GitHub Pages یک میزبانی رایگان برای فایل‌های استاتیک است. فایل HTML سایتت را می‌گیری و در ۱۶ قدم ساده منتشر می‌کنی. هزینه‌اش صفر است.</p>' +
    '<div class="callout"><b>قبل از شروع</b><span>فایل HTML را از صفحهٔ نتیجه دانلود کن. اگر ZIP گرفته‌ای، داخل آن index.html هست و همان را باید آپلود کنی.</span></div>' +
    '<div class="gsteps">' + list + "</div>" +
    '<div class="panel"><h2>محدودیت‌های این روش</h2><ul class="plainlist">' +
    "<li>فقط سایت استاتیک است؛ فرم‌ها اطلاعات را به جایی نمی‌فرستند.</li>" +
    "<li>بدون پنل مدیریت، دیتابیس و پرداخت اینترنتی است.</li>" +
    "<li>برای دامنهٔ اختصاصی می‌توانی در همان Settings → Pages یک Custom domain اضافه کنی.</li></ul>" +
    '<button class="button primary" data-page="hosting">می‌خواهم دامنهٔ اختصاصی داشته باشم</button></div></div>';
}

function hostingPage() {
  main.innerHTML = (
    '<div class="screen ai-screen">' +
    '<button class="back" data-page="result">→ بازگشت به سایت ساخته‌شده</button>' +
    '<span class="eyebrow">مسیر حرفه‌ای</span><h1>انتشار با دامنهٔ اختصاصی: دامنه، هاست و SSL</h1>' +
    '<p class="intro">اگر می‌خواهی سایت با آدرس اختصاصی مثل mysite.ir باز شود، به دو چیز نیاز داری: دامنه (آدرس) و هاست (فضا و اجرا).</p>' +
    '<div class="result-grid"><section class="panel"><h2>دامنه چیست؟</h2><p>اسم و آدرس سایت روی اینترنت. دامنه را از یک «ثبت‌کنندهٔ دامنه» با پرداخت سالانه اجاره می‌کنی. پسوندهای .ir داخلی و .com بین‌المللی هستند.</p>' +
    '<h2>هاست چیست؟</h2><p>فضایی روی یک سرور همیشه‌روشن که فایل‌های سایت روی آن نگه داشته می‌شود. برای سایت HTML ساده، هاست اشتراکی ارزان کافی است.</p>' +
    '<h2>تفاوتشان</h2><p>دامنه آدرس است و هاست انبار فایل‌ها. دامنه را می‌توانی جدا از هاست بخری و به آن وصل کنی.</p></section>' +
    '<aside class="panel"><h2>مراحل اتصال</h2><ol class="plainlist ordered">' +
    "<li>دامنه را انتخاب و ثبت کن.</li><li>هاست را خریداری کن و اطلاعات ورودش (cPanel) را بگیر.</li>" +
    "<li>در پنل دامنه، Name Server های هاست را وارد کن یا رکورد A را به IP هاست بده.</li>" +
    "<li>فایل ZIP سایت را در File Manager هاست، داخل پوشهٔ public_html آپلود و باز کن.</li>" +
    "<li>در SSL/TLS گزینهٔ Let&#39;s Encrypt را فعال کن تا HTTPS شود.</li>" +
    "<li>حذف/جایگزینی index.html برای هر نسخهٔ جدید.</li></ol>" +
    '<div class="tip"><b>نکتهٔ مهم</b>این سایت‌ها استاتیک هستند. اگر سبد خرید واقعی، پرداخت، ثبت‌نام، پنل مدیریت یا دیتابیس می‌خواهی، به بک‌اند و سرویس جداگانه نیاز داری.</div></aside></div>' +
    '<div class="panel"><h2>SSL و HTTPS</h2><p>SSL ارتباط کاربر با سایت را رمزنگاری می‌کند و آدرس https می‌شود. بیشتر هاست‌ها گزینهٔ رایگان Let&#39;s Encrypt دارند و مرورگر بدون آن هشدار «ناامن» نشان می‌دهد.</p>' +
    '<h2>کدام مسیر را انتخاب کنم؟</h2><div class="compare"><div class="cmpcard"><b>GitHub Pages</b><span>رایگان · ساده · بدون بک‌اند · با آدرس username.github.io</span><button class="button outline" data-page="publish">آموزش رایگان</button></div>' +
    '<div class="cmpcard"><b>هاست + دامنه</b><span>هزینهٔ سالانه · دامنهٔ اختصاصی · امکان افزایش فضا و سرویس‌های بیشتر</span></div></div></div></div>'
  );
}

function supportPage() {
  var email = CFG.supportEmail
    ? '<a class="button primary" href="mailto:' + esc(CFG.supportEmail) + '">ارسال ایمیل به پشتیبانی</a>'
    : '<span class="note">ایمیل پشتیبانی هنوز تنظیم نشده؛ از GitHub Issues استفاده کن.</span>';
  main.innerHTML =
    '<div class="screen ai-screen"><span class="eyebrow">پشتیبانی</span><h1>ارتباط با پشتیبانی قدم‌به‌قدم</h1>' +
    '<p class="intro">سؤال، پیشنهاد یا اشکال فنی داری؟ از یکی از راه‌های زیر پیام بده.</p>' +
    '<div class="result-grid"><section class="panel"><h2>GitHub</h2><p>مسئله را در بخش Issues پروژه ثبت کن تا قابل پیگیری باشد.</p>' +
    '<a class="button outline" href="' + esc(CFG.githubUrl) + '/issues" target="_blank" rel="noopener">ثبت Issue در GitHub</a></section>' +
    '<aside class="panel"><h2>ایمیل</h2><p>برای مکاتبهٔ مستقیم با تیم.</p>' + email + "</aside></div>" +
    '<div class="panel"><h2>پیش از ارسال</h2><ul class="plainlist"><li>از سلامت اتصال سرور مطمئن شو (صفحهٔ بررسی نهایی).</li>' +
    "<li>متن خطا را کامل بفرست.</li><li>اگر درخواست ساخت سایت مشکل دارد، نام سایت را بگو (اطلاعات حساس نفرست).</li></ul></div></div>";
}

/* ---------------- رخدادها ---------------- */

async function compressImage(file, maxSide) {
  var size = maxSide || 1000;
  if (/svg\+xml/.test(file.type)) {
    return await new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(String(reader.result)); };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
  var bitmap = await createImageBitmap(file);
  var ratio = Math.min(1, size / Math.max(bitmap.width, bitmap.height));
  var canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * ratio);
  canvas.height = Math.round(bitmap.height * ratio);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  var dataUrl = canvas.toDataURL("image/webp", 0.85);
  if (dataUrl.indexOf("data:image/webp") !== 0) dataUrl = canvas.toDataURL("image/jpeg", 0.85);
  return dataUrl;
}

async function addUpload(key, input) {
  var file = input.files && input.files[0];
  input.value = "";
  if (!file) return;
  if (!/^image\//.test(file.type)) {
    ping("فقط فایل تصویری مجاز است.");
    return;
  }
  if (file.size > 6 * 1024 * 1024) {
    ping("حجم تصویر باید کمتر از ۶ مگابایت باشد.");
    return;
  }
  try {
    var dataUrl = await compressImage(file, key === "logo" ? 600 : 1100);
    if (key === "logo" || key === "environment" || key === "inspiration") {
      s.images[key] = dataUrl;
    } else {
      var max = key === "product" ? 3 : 2;
      var list = s.images[key] || [];
      if (list.length >= max) {
        ping("حداکثر " + fa(max) + " تصویر مجاز است.");
        return;
      }
      list.push(dataUrl);
      s.images[key] = list;
    }
    s.brief.hasLogo = Boolean(s.images.logo);
    save();
    renderWizard();
    ping("تصویر اضافه شد.");
  } catch (error) {
    ping("خواندن تصویر ممکن نشد.");
  }
}

function onClick(event) {
  var pick = event.target.closest("[data-pick]");
  if (pick) {
    var key = pick.dataset.pick;
    var value = pick.dataset.value;
    if (pick.dataset.multiple === "1") {
      var list = Array.isArray(s.brief[key]) ? s.brief[key].slice() : [];
      var index = list.indexOf(value);
      if (index === -1) list.push(value);
      else list.splice(index, 1);
      s.brief[key] = list;
    } else {
      s.brief[key] = key === "hasLogo" ? value === "1" : value;
    }
    save();
    renderWizard();
    return;
  }

  var actionEl = event.target.closest("[data-ai]");
  if (!actionEl) return;
  var action = actionEl.dataset.ai;

  if (action === "next") {
    var invalid = firstInvalid();
    if (invalid && invalid.step <= s.step) {
      ping(invalid.message);
      return;
    }
    s.step = Math.min(steps.length - 1, s.step + 1);
    s.error = "";
    save();
    renderWizard();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  if (action === "prev") {
    s.step = Math.max(0, s.step - 1);
    save();
    renderWizard();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  if (action === "step") {
    s.step = Math.min(steps.length - 1, Math.max(0, Number(actionEl.dataset.step) || 0));
    save();
    renderWizard();
    return;
  }
  if (action === "generate") { generate(); return; }
  if (action === "retry-health") { checkHealth(); return; }
  if (action === "save-api") {
    var field = document.querySelector("#api-base");
    var value = field ? field.value.trim().replace(/\/+$/, "") : "";
    try { localStorage.setItem(API_OVERRIDE_KEY, value); } catch (error) { /* بی‌اهمیت */ }
    ping(value ? "آدرس ذخیره شد." : "آدرس پاک شد.");
    checkHealth();
    return;
  }
  if (action === "remove-image") {
    var imageKey = actionEl.dataset.key;
    var imageIndex = Number(actionEl.dataset.index);
    if (Array.isArray(s.images[imageKey])) s.images[imageKey].splice(imageIndex, 1);
    else s.images[imageKey] = "";
    s.brief.hasLogo = Boolean(s.images.logo);
    save();
    renderWizard();
    return;
  }
  if (action === "device") {
    s.device = actionEl.dataset.device;
    save();
    renderResult();
    return;
  }
  if (action === "download-html") { downloadHtml(); return; }
  if (action === "download-zip") { downloadZip(); return; }
  if (action === "open-preview") { openPreview(); return; }
  if (action === "copy-html") {
    if (!s.result) return;
    navigator.clipboard.writeText(s.result.html).then(function () {
      ping("کد HTML کپی شد.");
    }).catch(function () {
      ping("کپی ممکن نشد؛ از دانلود استفاده کن.");
    });
    return;
  }
  if (action === "refine") { refine(); return; }
  if (action === "regenerate") {
    s.step = steps.length - 1;
    save();
    renderWizard();
    return;
  }
  if (action === "new-site") {
    if (!window.confirm("فرم و سایت فعلی پاک شود و از اول شروع کنی؟")) return;
    s = blank();
    save();
    renderWizard();
    window.scrollTo({ top: 0 });
    return;
  }
}

function onInput(event) {
  var field = event.target;
  if (field.dataset && field.dataset.field) {
    var key = field.dataset.field;
    s.brief[key] = field.value;
    if (field.type === "color") {
      var code = document.querySelector('[data-color-value="' + key + '"]');
      if (code) code.textContent = field.value;
    }
    save();
  }
}

function onChange(event) {
  var field = event.target;
  if (field.dataset && field.dataset.upload) {
    addUpload(field.dataset.upload, field);
    return;
  }
  if (field.dataset && field.dataset.field) {
    s.brief[field.dataset.field] = field.value;
    save();
  }
}

document.addEventListener("click", onClick);
document.addEventListener("input", onInput);
document.addEventListener("change", onChange);
document.addEventListener("keydown", function (event) {
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && event.target.id === "refine-text") {
    event.preventDefault();
    refine();
  }
});

/* ---------------- اتصال به روتر اصلی ---------------- */

function render(page) {
  if (page === "ai") renderWizard();
  else if (page === "result") renderResult();
  else if (page === "publish") publishPage();
  else if (page === "hosting") hostingPage();
  else if (page === "support") supportPage();
  else renderWizard();
}

window.QadamAI = { pages: PAGES, render: render, config: CFG };
window.QadamRouteFallback = function (fn) { routeFallback = fn; };

/* app.js قبل از بارگذاری این فایل رندر اولیه را انجام می‌دهد؛
   اگر صفحهٔ ذخیره‌شده یکی از صفحه‌های این ماژول بود، دوباره رندر می‌کنیم. */
try {
  var bootPage = JSON.parse(localStorage.getItem("qadam-v2") || "{}").page;
  if (bootPage && PAGES.indexOf(bootPage) !== -1 && typeof window.QadamGo === "function") {
    window.QadamGo(bootPage);
  }
} catch (error) {
  /* شروع از صفحهٔ خانه هم اشکالی ندارد */
}
})();
