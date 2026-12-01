/* صفحه‌های استودیو: ویزارد، قالب‌ها، نتیجه، ویرایشگر، پروژه‌ها، حساب و راهنماها */

import {
  S,
  ALL_SECTIONS,
  sections,
  template,
  recommendations,
  palettePresets,
  pageLabel,
  featureLabel,
  localBuild,
  PAGE_LIBRARY,
  FEATURE_LIBRARY,
  TEMPLATES,
  findTemplate
} from "./state.js";
import { TEMPLATE_CATEGORIES } from "../engine/catalog.js";
import { DESIGN_STYLES, FONT_CHOICES } from "../engine/content.js";
import { esc, faNumber as fa } from "../engine/util.js";
import * as API from "./api.js";
import { accountView, productsPanel, productsEditor, menuEditor, menuPanel } from "./profile.js";

export const STEPS = [
  { id: "template", title: "انتخاب قالب", hint: "قالب سایت خود را انتخاب کنید. سوال‌های مرحله‌های بعد بر اساس همین قالب ساخته می‌شوند." },
  { id: "details", title: "اطلاعات اصلی", hint: "این مرحله مخصوص قالب انتخابی شماست: سایت رزومه از تجربه و مهارت می‌پرسد، فروشگاه از محصولات و رستوران از منو." },
  { id: "look", title: "رنگ و ظاهر", hint: "پالت رنگی، فونت، حالت روشن یا تیره و سبک طراحی را انتخاب کنید." },
  { id: "pages", title: "صفحه‌ها و امکانات", hint: "صفحه‌های سایت را انتخاب کنید و امکانات لازم را روشن کنید." },
  { id: "media", title: "تصاویر", hint: "لوگو و تصاویر واقعی را بارگذاری کنید تا در سایت استفاده شوند." },
  { id: "contact", title: "راه‌های ارتباطی", hint: "شماره، ایمیل، نشانی و شبکه‌های اجتماعی. هر فیلدی خالی بماند در سایت نمایش داده نمی‌شود." },
  { id: "review", title: "بررسی و ساخت", hint: "خلاصه را ببینید و سایت خود را بسازید." }
];

const stepOf = () => STEPS[S.step] || STEPS[0];

/* ---------------- اجزای فرم ---------------- */

function field(label, path, options = {}) {
  const value = path.split(".").reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : ""), S.data) || "";
  const hint = options.hint ? `<small class="note">${esc(options.hint)}</small>` : "";
  if (options.textarea) {
    return `<label class="field"><span class="label">${esc(label)}${options.required ? " *" : ""}</span>
      <textarea class="textarea" rows="${options.rows || 4}" maxlength="${options.max || 1200}" data-sfield="${path}" placeholder="${esc(options.placeholder || "")}">${esc(value)}</textarea>${hint}</label>`;
  }
  return `<label class="field"><span class="label">${esc(label)}${options.required ? " *" : ""}</span>
    <input class="input" type="${options.type || "text"}" maxlength="${options.max || 200}" data-sfield="${path}" value="${esc(value)}" placeholder="${esc(options.placeholder || "")}"${options.inputmode ? ` inputmode="${options.inputmode}"` : ""}>${hint}</label>`;
}

function colorField(label, key) {
  const raw = S.data.design[key] || "";
  const value = /^#[0-9a-f]{3,6}$/i.test(raw) ? raw : "#ffffff";
  const auto = !raw;
  return `<label class="field color-field"><span class="label">${esc(label)}${auto ? " (خودکار)" : ""}</span>
    <span class="colorrow"><input type="color" data-sfield="design.${key}" data-color-out="${key}" value="${esc(value)}">
    <code data-color-code="${key}">${esc(auto ? "خودکار" : value)}</code>
    <button type="button" class="linkbtn" data-sact="auto-color" data-value="${key}">خودکار</button></span></label>`;
}

/* ---------------- مرحلهٔ ۱: انتخاب قالب ---------------- */

function paletteVars(item) {
  const palette = item.palette || {};
  return `--tp:${esc(palette.primary || "#1d4ed8")};--ta:${esc(palette.accent || "#0ea5e9")};--tb:${esc(
    palette.background || "#ffffff"
  )};--tt:${esc(palette.text || "#111827")}`;
}

function templateThumb(item) {
  return `<span class="tpl-mock" style="${paletteVars(item)}" aria-hidden="true">
    <span class="tm-top"><i></i><i></i><i></i></span>
    <span class="tm-hero"><b></b><u></u><u></u><em></em></span>
    <span class="tm-row"><i></i><i></i><i></i></span>
  </span>`;
}

function stepTemplate() {
  const groups = Object.keys(TEMPLATE_CATEGORIES).map((key) => ({
    key,
    label: TEMPLATE_CATEGORIES[key],
    items: TEMPLATES.filter((item) => item.category === key)
  }));
  return groups
    .map(
      (group) => `<section class="tpl-pick-group">
      <h2>${esc(group.label)} <small>${fa(group.items.length)} قالب</small></h2>
      <div class="tpl-pick-grid">${group.items
        .map((item) => {
          const active = S.templateId === item.id;
          return `<article class="tpl-pick${active ? " active" : ""}">
          ${templateThumb(item)}
          <div class="tpl-pick-body">
            <div class="tpl-pick-top"><b>${esc(item.nameFa)}</b></div>
            <small class="tpl-en" dir="ltr">${esc(item.name)}</small>
            <p>${esc(item.description)}</p>
            <div class="tpl-actions">
              <button type="button" class="button ${active ? "secondary" : "primary"} sm" data-sact="pick-template" data-value="${item.id}">${
                active ? "قالب انتخاب‌شده" : "انتخاب این قالب"
              }</button>
              <button type="button" class="linkbtn" data-sact="preview-template" data-value="${item.id}">پیش‌نمایش</button>
            </div>
          </div>
        </article>`;
        })
        .join("")}</div>
    </section>`
    )
    .join("");
}

/* ---------------- مرحلهٔ ۲: سوال‌های مخصوص هر قالب ---------------- */

const TEMPLATE_FORMS = {
  "corporate-classic": {
    nameLabel: "نام شرکت",
    fieldLabel: "حوزهٔ فعالیت",
    sloganLabel: "شعار شرکت",
    shortLabel: "معرفی کوتاه شرکت",
    aboutLabel: "دربارهٔ شرکت",
    aboutPlaceholder: "تاریخچه، ارزش‌ها و روش کار شرکت را بنویسید…",
    servicesLabel: "خدمات شرکت",
    extraLabel: "افتخارات و گواهی‌ها",
    note: "قالب شرکتی کلاسیک روی اعتماد، سابقه و خدمات شرکت تمرکز دارد."
  },
  "corporate-modern": {
    nameLabel: "نام شرکت",
    fieldLabel: "صنعت",
    sloganLabel: "پیام اصلی",
    shortLabel: "شرکت چه کاری انجام می‌دهد؟",
    aboutLabel: "دربارهٔ ما",
    servicesLabel: "راهکارها و خدمات",
    extraLabel: "مشتریان و همکاران",
    note: "قالب شرکتی مدرن برای معرفی سریع و روشن یک شرکت است."
  },
  "business-premium": {
    nameLabel: "نام برند",
    fieldLabel: "حوزهٔ تخصص",
    sloganLabel: "شعار برند",
    shortLabel: "معرفی کوتاه برند",
    aboutLabel: "داستان برند",
    servicesLabel: "خدمات ویژه",
    extraLabel: "رضایت مشتریان",
    note: "قالب پریمیوم برای برندهایی است که می‌خواهند حرفه‌ای و متمایز دیده شوند."
  },
  "fashion-store": {
    nameLabel: "نام فروشگاه",
    fieldLabel: "سبک پوشاک",
    sloganLabel: "شعار فروشگاه",
    shortLabel: "معرفی کوتاه فروشگاه",
    aboutLabel: "دربارهٔ فروشگاه",
    servicesLabel: "خدمات فروشگاه",
    servicesPlaceholder: "هر خط یک خدمت: ارسال سریع — تحویل ۲۴ ساعته",
    productsLabel: "محصولات و کالکشن‌ها",
    productsPlaceholder: "هر خط یک محصول: نام — توضیح کوتاه — قیمت",
    extraLabel: "شرایط ارسال و تعویض",
    note: "قالب فروشگاهی پوشاک روی تصاویر محصول و کالکشن‌ها کار می‌کند."
  },
  "electronics-store": {
    nameLabel: "نام فروشگاه",
    fieldLabel: "دستهٔ کالا",
    sloganLabel: "شعار فروشگاه",
    shortLabel: "معرفی کوتاه فروشگاه",
    aboutLabel: "دربارهٔ فروشگاه",
    productsLabel: "محصولات و مشخصات",
    productsPlaceholder: "هر خط یک محصول: نام — مشخصات کوتاه — قیمت",
    extraLabel: "گارانتی و پشتیبانی",
    note: "قالب فروشگاه دیجیتال برای نمایش مشخصات فنی و مقایسهٔ محصولات است."
  },
  "beauty-store": {
    nameLabel: "نام فروشگاه",
    fieldLabel: "دستهٔ محصول",
    sloganLabel: "شعار فروشگاه",
    shortLabel: "معرفی کوتاه",
    aboutLabel: "دربارهٔ برند",
    productsLabel: "محصولات آرایشی",
    productsPlaceholder: "هر خط یک محصول: نام — کاربرد — قیمت",
    extraLabel: "اصالت کالا و ارسال",
    note: "قالب فروشگاه زیبایی برای معرفی محصولات آرایشی و مراقبتی است."
  },
  "general-ecommerce": {
    nameLabel: "نام فروشگاه",
    fieldLabel: "دستهٔ اصلی کالا",
    sloganLabel: "شعار فروشگاه",
    shortLabel: "معرفی کوتاه فروشگاه",
    aboutLabel: "دربارهٔ فروشگاه",
    productsLabel: "محصولات",
    productsPlaceholder: "هر خط یک محصول: نام — توضیح کوتاه — قیمت",
    servicesLabel: "خدمات خرید",
    extraLabel: "روش‌های پرداخت و ارسال",
    note: "قالب فروشگاهی عمومی برای هر نوع کالا مناسب است."
  },
  "personal-portfolio": {
    nameLabel: "نام و نام خانوادگی",
    fieldLabel: "تخصص شما",
    sloganLabel: "جملهٔ معرفی",
    shortLabel: "خلاصهٔ معرفی",
    aboutLabel: "دربارهٔ من",
    servicesLabel: "خدمات و مهارت‌ها",
    servicesPlaceholder: "هر خط یک مهارت: عنوان — توضیح کوتاه",
    extraLabel: "همکاری‌ها و دستاوردها",
    note: "قالب نمونه‌کار شخصی دربارهٔ شما، تخصص و مهارت‌هایتان می‌پرسد."
  },
  "creative-portfolio": {
    nameLabel: "نام هنری یا برند",
    fieldLabel: "زمینهٔ کاری",
    sloganLabel: "شعار کوتاه",
    shortLabel: "معرفی سبک کاری",
    aboutLabel: "دربارهٔ من",
    servicesLabel: "خدمات خلاقانه",
    extraLabel: "جوایز و نمایشگاه‌ها",
    note: "قالب پورتفولیو خلاق برای طراحان و هنرمندان با متن‌های کوتاه و اثرگذار است."
  },
  "resume-website": {
    nameLabel: "نام و نام خانوادگی",
    fieldLabel: "عنوان شغلی",
    sloganLabel: "یک جملهٔ معرفی",
    shortLabel: "خلاصهٔ رزومه",
    aboutLabel: "سابقهٔ کاری",
    aboutPlaceholder: "هر خط: عنوان شغل — شرکت — مدت همکاری",
    servicesLabel: "مهارت‌ها",
    servicesPlaceholder: "هر خط یک مهارت: عنوان — سطح یا توضیح کوتاه",
    extraLabel: "تحصیلات، دوره‌ها و گواهی‌ها",
    extraPlaceholder: "هر خط: مدرک یا دوره — مؤسسه — سال",
    note: "این قالب رزومه است؛ محصول نمی‌پرسد و روی تجربهٔ کاری، مهارت و تحصیلات تمرکز دارد."
  },
  "education-platform": {
    nameLabel: "نام آموزشگاه",
    fieldLabel: "زمینهٔ آموزشی",
    sloganLabel: "شعار آموزشگاه",
    shortLabel: "معرفی کوتاه آموزشگاه",
    aboutLabel: "دربارهٔ آموزشگاه",
    servicesLabel: "دوره‌ها و کلاس‌ها",
    servicesPlaceholder: "هر خط یک دوره: عنوان — سطح — مدت",
    extraLabel: "شرایط ثبت‌نام و زمان‌بندی",
    note: "قالب آموزشگاه دربارهٔ دوره‌ها، مدرسان و شرایط ثبت‌نام می‌پرسد."
  },
  "online-courses": {
    nameLabel: "نام آکادمی",
    fieldLabel: "حوزهٔ آموزش",
    sloganLabel: "شعار آکادمی",
    shortLabel: "معرفی کوتاه",
    aboutLabel: "دربارهٔ آکادمی",
    servicesLabel: "دوره‌های آنلاین",
    servicesPlaceholder: "هر خط یک دوره: عنوان — سطح — مدت",
    productsLabel: "پکیج‌های آموزشی",
    extraLabel: "پشتیبانی و گواهی پایان دوره",
    note: "قالب دورهٔ آنلاین روی ساختار دوره‌ها و پکیج‌های آموزشی تمرکز دارد."
  },
  "digital-agency": {
    nameLabel: "نام آژانس",
    fieldLabel: "تخصص آژانس",
    sloganLabel: "شعار آژانس",
    shortLabel: "آژانس چه کاری انجام می‌دهد؟",
    aboutLabel: "دربارهٔ آژانس",
    servicesLabel: "خدمات آژانس",
    extraLabel: "پروژه‌ها و مشتریان",
    note: "قالب آژانس دیجیتال برای معرفی خدمات، فرایند کار و نمونه پروژه‌هاست."
  },
  "beauty-salon": {
    nameLabel: "نام سالن",
    fieldLabel: "نوع سالن",
    sloganLabel: "شعار سالن",
    shortLabel: "معرفی کوتاه سالن",
    aboutLabel: "دربارهٔ سالن",
    servicesLabel: "خدمات و تعرفه‌ها",
    servicesPlaceholder: "هر خط یک خدمت: عنوان — مدت — قیمت",
    extraLabel: "ساعت کاری و شرایط نوبت",
    note: "قالب سالن زیبایی دربارهٔ خدمات، تعرفه و نوبت‌دهی می‌پرسد."
  },
  "medical-clinic": {
    nameLabel: "نام کلینیک",
    fieldLabel: "تخصص پزشکی",
    sloganLabel: "شعار کلینیک",
    shortLabel: "معرفی کوتاه کلینیک",
    aboutLabel: "دربارهٔ کلینیک و تیم",
    servicesLabel: "خدمات درمانی",
    servicesPlaceholder: "هر خط یک خدمت: عنوان — توضیح کوتاه",
    extraLabel: "ساعت کاری و بیمه‌ها",
    note: "قالب کلینیک دربارهٔ خدمات درمانی، پزشکان و نوبت‌دهی است."
  },
  "consulting-services": {
    nameLabel: "نام مجموعه",
    fieldLabel: "حوزهٔ مشاوره",
    sloganLabel: "شعار مجموعه",
    shortLabel: "معرفی کوتاه مجموعه",
    aboutLabel: "دربارهٔ ما",
    servicesLabel: "خدمات مشاوره",
    extraLabel: "فرایند همکاری",
    note: "قالب مشاوره دربارهٔ تخصص، خدمات و روش همکاری می‌پرسد."
  },
  "restaurant-cafe": {
    nameLabel: "نام رستوران یا کافه",
    fieldLabel: "نوع غذا و فضا",
    sloganLabel: "شعار کافه",
    shortLabel: "معرفی کوتاه",
    aboutLabel: "دربارهٔ کافه",
    servicesLabel: "خدمات کافه",
    servicesPlaceholder: "هر خط یک خدمت: رزرو میز — فضای بیرون",
    productsLabel: "منوی غذا و نوشیدنی",
    productsPlaceholder: "هر خط یک آیتم: نام — توضیح کوتاه — قیمت",
    extraLabel: "ساعت کاری و رزرو",
    note: "قالب رستوران و کافه دربارهٔ منو، فضا و رزرو میز می‌پرسد."
  },
  "real-estate": {
    nameLabel: "نام مشاور املاک",
    fieldLabel: "منطقهٔ فعالیت",
    sloganLabel: "شعار دفتر",
    shortLabel: "معرفی کوتاه دفتر",
    aboutLabel: "دربارهٔ ما",
    productsLabel: "فایل‌های ملکی",
    productsPlaceholder: "هر خط یک ملک: عنوان — متراژ و محله — قیمت",
    extraLabel: "مشاوره و بازدید",
    note: "قالب املاک دربارهٔ فایل‌های ملکی، منطقه و خدمات مشاوره است."
  },
  "startup-saas": {
    nameLabel: "نام محصول",
    fieldLabel: "دستهٔ محصول",
    sloganLabel: "پیام کوتاه محصول",
    shortLabel: "محصول چه مشکلی را حل می‌کند؟",
    aboutLabel: "داستان محصول",
    servicesLabel: "امکانات محصول",
    servicesPlaceholder: "هر خط یک امکان: عنوان — فایده برای کاربر",
    extraLabel: "نسخه‌ها و شرایط اشتراک",
    note: "قالب استارتاپ دربارهٔ مشکل، راه‌حل و امکانات محصول می‌پرسد."
  },
  "blog-magazine": {
    nameLabel: "نام وبلاگ یا مجله",
    fieldLabel: "حوزهٔ مطالب",
    sloganLabel: "شعار مجله",
    shortLabel: "معرفی کوتاه مجله",
    aboutLabel: "دربارهٔ نویسنده یا تیم",
    servicesLabel: "موضوع‌های اصلی",
    servicesPlaceholder: "هر خط یک موضوع: عنوان — توضیح کوتاه",
    extraLabel: "همکاری و ارسال مطلب",
    note: "قالب وبلاگ دربارهٔ موضوع‌ها، نویسنده و سبک مطالب می‌پرسد."
  }
};

function stepDetails() {
  const tpl = findTemplate(S.templateId);
  if (!tpl) return "";
  const form = TEMPLATE_FORMS[tpl.id] || {};
  const menuMode = tpl.layout.sections.includes("menu") || tpl.id === "restaurant-cafe";
  const hasProducts = !!form.productsLabel && (tpl.pages.includes("products") || tpl.layout.sections.includes("products"));
  const rows = [];
  rows.push(field(form.nameLabel || "نام سایت", "brand.siteName", { required: true, max: 80, placeholder: form.namePlaceholder || "مثلاً کافهٔ باران" }));
  if (form.fieldLabel) rows.push(field(form.fieldLabel, "brand.field", { max: 120, placeholder: form.fieldPlaceholder || "" }));
  rows.push(field(form.sloganLabel || "شعار یا عنوان اصلی", "brand.slogan", { max: 140, placeholder: form.sloganPlaceholder || "" }));
  rows.push(field(form.shortLabel || "معرفی کوتاه", "brand.shortDesc", { textarea: true, rows: 3, max: 400, placeholder: form.shortPlaceholder || "" }));
  rows.push(field(form.aboutLabel || "دربارهٔ ما", "content.about", { textarea: true, rows: 4, max: 4000, placeholder: form.aboutPlaceholder || "" }));
  if (form.servicesLabel) {
    rows.push(
      field(form.servicesLabel, "content.services", {
        textarea: true,
        rows: 4,
        max: 4000,
        placeholder: form.servicesPlaceholder || "هر خط یک مورد: عنوان — توضیح کوتاه"
      })
    );
  }
  if (hasProducts) {
    rows.push(`<div class="field"><span class="label">${esc(form.productsLabel || "محصولات")}</span>
      <small class="note">برای هر محصول عکس، نام، قیمت، دسته‌بندی و توضیح بگذارید. تعداد محصول‌ها و عکس‌ها محدود نیست.</small>
      <div class="inline-editor">${productsEditor()}</div></div>`);
  }
  if (menuMode) {
    rows.push(`<div class="field"><span class="label">${esc(form.productsLabel || "منوی کافه / رستوران")}</span>
      <small class="note">دسته‌بندی بسازید (مثل بار گرم، بار سرد، کیک و دسر) و آیتم‌های هر دسته را با نام، قیمت، توضیح و عکس اضافه کنید.</small>
      <div class="inline-editor">${menuEditor()}</div></div>`);
  }
  rows.push(
    field(form.extraLabel || "نکته‌های تکمیلی", "content.extra", {
      textarea: true,
      rows: 3,
      max: 3000,
      placeholder: form.extraPlaceholder || ""
    })
  );
  return `<div class="template-case"><span class="pill mint">${esc(tpl.nameFa)}</span>
    <p class="note">${esc(form.note || "سوال‌های این مرحله مخصوص همین قالب است.")}</p></div>
  <div class="template-questions">${rows.join("")}</div>`;
}

/* ---------------- مراحل دیگر ---------------- */

function stepLook() {
  return `<div class="field"><span class="label">پالت‌های آماده</span>
    <div class="palette-grid">${palettePresets()
      .map(
        (palette) => `<button type="button" class="palette" data-sact="palette" data-value="${palette.id}" title="${esc(palette.name)}">
        <i style="background:${palette.primary}"></i><i style="background:${palette.accent}"></i><i style="background:${palette.background}"></i>
        <span>${esc(palette.name)}</span></button>`
      )
      .join("")}</div></div>
  <div class="color-grid">
    ${colorField("رنگ اصلی", "primary")}
    ${colorField("رنگ مکمل", "accent")}
    ${colorField("رنگ پس‌زمینه", "background")}
    ${colorField("رنگ متن", "text")}
    ${colorField("رنگ هدر", "header")}
    ${colorField("رنگ فوتر", "footer")}
  </div>
  <p class="note">رنگ هدر و فوتر: اگر «خودکار» بماند، قالب رنگ پیش‌فرض خود را برای هدر/فوتر استفاده می‌کند. هدر بالای سایت و فوتر پایین سایت است؛ اگر نمی‌دانید چه رنگی بگذارید، خودکار را نگه دارید.</p>
  <div class="grid2">
    <label class="field"><span class="label">فونت</span>
      <select class="select" data-sfield="design.font">${FONT_CHOICES.map(
        (font) => `<option value="${font.id}"${S.data.design.font === font.id ? " selected" : ""}>${esc(font.label)}</option>`
      ).join("")}</select></label>
    <div class="field"><span class="label">حالت طراحی</span>
      <div class="choices">${[{ value: "light", label: "روشن" }, { value: "dark", label: "تیره" }]
        .map(
          (item) => `<button type="button" class="choice${S.data.design.theme === item.value ? " on" : ""}" data-sact="theme" data-value="${item.value}">${item.label}</button>`
        )
        .join("")}</div>
    </div>
  </div>
  <div class="field"><span class="label">سبک طراحی</span>
    <div class="choices">${DESIGN_STYLES.map(
      (style) => `<button type="button" class="choice${S.data.design.style === style.id ? " on" : ""}" data-sact="style" data-value="${style.id}">${esc(style.label)}</button>`
    ).join("")}</div></div>
  <div class="live-swatch" style="--sp:${esc(S.data.design.primary)};--sa:${esc(S.data.design.accent)};--sb:${esc(
    S.data.design.background
  )};--st:${esc(S.data.design.text)}">
    <div class="ls-bar"><b>${esc(S.data.brand.siteName || "نام سایت شما")}</b><span></span></div>
    <div class="ls-body"><h3>${esc(S.data.brand.slogan || "شعار یا عنوان اصلی")}</h3><p>${esc(
      S.data.brand.shortDesc || "این یک پیش‌نمایش سریع از ترکیب رنگ‌ها و فونت انتخابی است."
    )}</p><span class="ls-btn">دکمهٔ اصلی</span></div>
  </div>`;
}

function stepPages() {
  return `<div class="page-grid">${PAGE_LIBRARY.filter((page) => page.id !== "custom")
    .map((page) => {
      const on = S.data.pages.includes(page.id);
      const disabled = page.always;
      return `<button type="button" class="page-card${on ? " on" : ""}${disabled ? " locked" : ""}" data-pick="pages" data-value="${page.id}" data-multi="1" ${
        disabled ? 'aria-disabled="true"' : ""
      }>
        <span aria-hidden="true">${page.icon}</span><b>${esc(page.label)}</b>
        ${disabled ? "<small>همیشه ساخته می‌شود</small>" : `<small>${on ? "انتخاب شده" : "افزودن"}</small>`}
      </button>`;
    })
    .join("")}</div>
  <div class="custom-page-row">
    <label class="field"><span class="label">افزودن صفحهٔ اختصاصی</span>
      <input class="input" id="custom-page-title" maxlength="60" placeholder="مثلاً گالری رویدادها"></label>
    <button type="button" class="button outline" data-sact="add-custom-page">افزودن صفحه</button>
  </div>
  ${
    (S.data.customPages || []).length
      ? `<ul class="custom-list">${S.data.customPages
          .map(
            (title, index) => `<li><span>${esc(title)}</span><button type="button" class="linkbtn" data-sact="remove-page" data-index="${index}">حذف</button></li>`
          )
          .join("")}</ul>`
      : ""
  }
  <div class="field"><span class="label">امکانات سایت</span>
    <div class="choices feature-choices">${FEATURE_LIBRARY.map((item) => {
      const on = S.data.features.includes(item.id);
      return `<button type="button" class="choice${on ? " on" : ""}" data-pick="features" data-value="${item.id}" data-multi="1" aria-pressed="${on}">${esc(
        item.label
      )}</button>`;
    }).join("")}</div>
  </div>`;
}

function uploadBox(slot, label, hint, multi) {
  const list = multi ? S.previews[slot] || [] : S.previews[slot] ? [S.previews[slot]] : [];
  const thumbs = list
    .map(
      (src, index) => `<span class="thumb"><img src="${esc(src)}" alt="${esc(label)}">
        <button type="button" class="thumdel" data-sact="remove-image" data-slot="${slot}" data-index="${index}" aria-label="حذف تصویر">×</button></span>`
    )
    .join("");
  return `<div class="uploadcard">
    <div class="uphead"><b>${esc(label)}</b><small>${esc(hint)}</small></div>
    <div class="thumbs">${thumbs}</div>
    <label class="uploadbtn"><input type="file" accept="image/png,image/jpeg,image/webp" data-upload="${slot}" data-multi="${multi ? "1" : "0"}" hidden>افزودن تصویر</label>
  </div>`;
}

function mediaLabels() {
  const tpl = findTemplate(S.templateId) || {};
  if (tpl.id === "restaurant-cafe") {
    return { hero: "تصویر فضای کافه", products: "تصاویر غذا و نوشیدنی", services: "تصاویر فضا و خدمات", portfolio: "تصاویر گالری" };
  }
  if (tpl.category === "shop") {
    return { hero: "تصویر اصلی فروشگاه", products: "تصاویر محصولات", services: "تصاویر خدمات فروشگاه", portfolio: "تصاویر گالری" };
  }
  if (tpl.id === "resume-website" || tpl.category === "portfolio") {
    return { logo: "لوگو یا عکس پروفایل", hero: "تصویر صفحهٔ اصلی", products: "تصاویر نمونه‌کار", services: "تصاویر مهارت‌ها", portfolio: "تصاویر نمونه‌کارها" };
  }
  return { logo: "لوگو", hero: "تصویر اصلی صفحه", products: "تصاویر محصولات", services: "تصاویر خدمات", portfolio: "تصاویر نمونه‌کار" };
}

function stepMedia() {
  const labels = mediaLabels();
  return `<div class="uploader">
    ${uploadBox("logo", labels.logo, "PNG، JPG یا WebP — در هدر و فوتر")}
    ${uploadBox("hero", labels.hero, "تصویر بزرگ هدر صفحهٔ اصلی")}
    ${uploadBox("products", labels.products, "هر تعداد تصویر که بخواهید", true)}
    ${uploadBox("services", labels.services, "هر تعداد تصویر که بخواهید", true)}
    ${uploadBox("portfolio", labels.portfolio, "هر تعداد تصویر که بخواهید", true)}
  </div>`;
}

function stepContact() {
  return `<div class="grid2">
    ${field("شمارهٔ تماس", "content.phone", { max: 40, type: "tel", inputmode: "tel", placeholder: "۰۲۱۱۲۳۴۵۶۷۸" })}
    ${field("ایمیل", "content.email", { max: 120, type: "email", placeholder: "info@example.com" })}
  </div>
  ${field("نشانی", "content.address", { max: 300, placeholder: "تهران، خیابان…" })}
  <div class="grid2">
    ${field("لینک اینستاگرام", "content.instagram", { max: 300, type: "url", placeholder: "https://instagram.com/…" })}
    ${field("لینک تلگرام", "content.telegram", { max: 300, type: "url", placeholder: "https://t.me/…" })}
  </div>
  ${field("لینک واتساپ یا شمارهٔ واتساپ", "content.whatsapp", { max: 300, placeholder: "09121234567" })}`;
}

function stepReview() {
  const tpl = findTemplate(S.templateId) || {};
  const products = Array.isArray(S.data.products) ? S.data.products : [];
  const menuGroups = Array.isArray(S.data.menu) ? S.data.menu.filter((group) => group && group.name) : [];
  const menuItems = menuGroups.reduce((total, group) => total + (Array.isArray(group.items) ? group.items.length : 0), 0);
  const itemImages = products.filter((row) => row.image).length + menuGroups.reduce((total, group) => total + (group.items || []).filter((item) => item.image).length, 0);
  const rows = [
    ["قالب", 0, `${tpl.nameFa || "—"}`, tpl.description || ""],
    ["اطلاعات اصلی", 1, S.data.brand.siteName || "—", S.data.brand.slogan || S.data.brand.shortDesc || ""]
  ];
  const menuTemplate = (tpl.layout?.sections || []).includes("menu");
  if (menuTemplate && menuGroups.length) {
    rows.push(["منو", 1, `${fa(menuGroups.length)} دسته · ${fa(menuItems)} آیتم`, menuGroups.map((group) => group.name).join("، ")]);
  } else if (!menuTemplate && products.length) {
    rows.push(["محصولات", 1, `${fa(products.length)} محصول`, products.map((row) => row.name).filter(Boolean).join("، ")]);
  }
  rows.push(
    [
      "ظاهر",
      2,
      `${(DESIGN_STYLES.find((item) => item.id === S.data.design.style) || {}).label || "—"} · ${S.data.design.theme === "dark" ? "تیره" : "روشن"}`,
      `${S.data.design.primary} / ${S.data.design.accent}`
    ],
    ["صفحه‌ها", 3, `${fa(S.data.pages.length)} صفحه`, S.data.pages.map(pageLabel).join("، ")],
    ["امکانات", 3, `${fa(S.data.features.length)} مورد`, S.data.features.map((id) => featureLabel(id).label).join("، ")],
    [
      "تصاویر",
      4,
      `${fa([S.previews.logo, S.previews.hero, ...(S.previews.products || []), ...(S.previews.services || []), ...(S.previews.portfolio || [])].filter(Boolean).length + itemImages)} تصویر`,
      ""
    ],
    ["تماس", 5, S.data.content.phone || "بدون تلفن", S.data.content.email || S.data.content.instagram || "بدون راه تماس"]
  );
  return `${rows
    .map(
      (row) => `<div class="srow"><div><b>${esc(row[0])}</b><span>${esc(row[2])}</span>${row[3] ? `<small>${esc(row[3])}</small>` : ""}</div>
      <button type="button" class="linkbtn" data-sact="step" data-value="${row[1]}">ویرایش</button></div>`
    )
    .join("")}
  ${S.error ? `<div class="alert" role="alert"><b>${esc(S.error)}</b></div>` : ""}`;
}

function stepBody() {
  const id = stepOf().id;
  if (id === "template") return stepTemplate();
  if (id === "details") return stepDetails();
  if (id === "look") return stepLook();
  if (id === "pages") return stepPages();
  if (id === "media") return stepMedia();
  if (id === "contact") return stepContact();
  return stepReview();
}
export function wizardPage() {
  const percent = Math.round(((S.step + 1) / STEPS.length) * 100);
  const dots = STEPS.map((step, index) => {
    const state = index === S.step ? " now" : index < S.step ? " done" : "";
    return `<button type="button" class="wdot${state}" data-sact="step" data-value="${index}" aria-label="مرحلهٔ ${fa(index + 1)}: ${esc(step.title)}"${
      index === S.step ? ' aria-current="step"' : ""
    }>${index < S.step ? "✓" : fa(index + 1)}</button>`;
  }).join("");

  return `<div class="screen studio-screen">
    <div class="studio-head">
      <span class="eyebrow">ساخت وب‌سایت با قدم‌به‌قدم</span>
      <h1>${esc(stepOf().title)}</h1>
      <p class="intro">${esc(stepOf().hint)}</p>
    </div>
    <div class="wizard-progress" role="progressbar" aria-valuemin="1" aria-valuemax="${STEPS.length}" aria-valuenow="${S.step + 1}">
      <div class="wbar"><i style="width:${percent}%"></i></div>
      <div class="wdots">${dots}</div>
      <small class="note">مرحلهٔ ${fa(S.step + 1)} از ${fa(STEPS.length)} · ${fa(percent)}٪</small>
    </div>
    <form class="wizard-card" data-wizard autocomplete="off" novalidate>${stepBody()}</form>
    <div class="wizard-foot">
      <button type="button" class="button outline" data-sact="prev"${S.step === 0 ? " disabled" : ""}>مرحلهٔ قبل</button>
      ${
        S.step < STEPS.length - 1
          ? '<button type="button" class="button primary" data-sact="next">مرحلهٔ بعد ←</button>'
          : '<button type="button" class="button primary" data-sact="build-site">ساخت سایت ←</button>'
      }
    </div>
    ${S.error ? `<div class="alert" role="alert"><b>${esc(S.error)}</b></div>` : ""}
  </div>`;
}

/* ---------------- قالب‌ها ---------------- */

export let templateFilter = "all";
export function setTemplateFilter(value) {
  templateFilter = value;
}

function templateCard(item, options = {}) {
  const active = S.templateId === item.id;
  const recommended = options.recommended;
  return `<article class="tpl-card${active ? " active" : ""}">
    <div class="tpl-thumb-wrap"><iframe class="tpl-thumb" data-thumb="${item.id}" title="پیش‌نمایش ${esc(item.nameFa)}" sandbox="allow-scripts allow-forms allow-popups" loading="lazy"></iframe>
      ${recommended ? `<span class="tpl-score">${fa(item.score)} امتیاز</span>` : ""}
      <button type="button" class="tpl-zoom" data-sact="preview-template" data-value="${item.id}">مشاهدهٔ پیش‌نمایش</button>
    </div>
    <div class="tpl-meta">
      <div class="tpl-titlerow"><b>${esc(item.nameFa)}</b><span class="pill soft">${esc(TEMPLATE_CATEGORIES[item.category] || item.category)}</span></div>
      <small class="tpl-en" dir="ltr">${esc(item.name)}</small>
      <p>${esc(item.description)}</p>
      ${recommended && item.reasons && item.reasons.length ? `<small class="note">${esc(item.reasons.join(" · "))}</small>` : ""}
      <div class="tpl-actions">
        <button type="button" class="button ${active ? "secondary" : "primary"} sm" data-sact="choose-template" data-value="${item.id}">${active ? "قالب انتخاب‌شده" : "انتخاب این قالب"}</button>
        <button type="button" class="linkbtn" data-sact="preview-template" data-value="${item.id}">پیش‌نمایش</button>
      </div>
    </div>
  </article>`;
}

export function templatesPage() {
  const recs = recommendations();
  const recIds = recs.map((item) => item.id);
  const topAll = TEMPLATES.map((item) => {
    const rec = recs.find((entry) => entry.id === item.id);
    return { ...item, score: rec ? rec.score : 0, reasons: rec ? rec.reasons : [] };
  });
  const groups = Object.keys(TEMPLATE_CATEGORIES).map((key) => ({
    key,
    label: TEMPLATE_CATEGORIES[key],
    items: topAll.filter((item) => item.category === key)
  }));
  const visible = templateFilter === "all" ? groups : groups.filter((group) => group.key === templateFilter);
  return `<div class="screen studio-screen">
    <div class="studio-head">
      <span class="eyebrow">مرحلهٔ قالب</span>
      <h1>قالب مناسب وب‌سایت شما</h1>
      <p class="intro">این سه قالب با فرم شما هم‌خوانی بیشتری دارند. پیش‌نمایش هر قالب را ببینید و قالب دلخواه را انتخاب کنید.</p>
    </div>
    <section class="tpl-recommended">
      <div class="section-head"><div><h2>پیشنهاد قدم‌به‌قدم</h2></div><span class="pill mint">۳ قالب برتر</span></div>
      <div class="tpl-grid">${recs.map((item) => templateCard({ ...item, categoryLabel: item.categoryLabel }, { recommended: true })).join("")}</div>
    </section>
    <section>
      <div class="section-head"><div><h2>همهٔ ۲۰ قالب</h2><p>هر قالب چیدمان، هدر، بخش‌ها و کارت‌های مخصوص خودش را دارد.</p></div></div>
      <div class="filters">${[{ key: "all", label: "همه" }, ...groups.map((group) => ({ key: group.key, label: group.label }))]
        .map(
          (item) => `<button type="button" class="chip${templateFilter === item.key ? " on" : ""}" data-sact="filter-templates" data-value="${item.key}">${esc(item.label)}</button>`
        )
        .join("")}</div>
      ${visible
        .map(
          (group) => `<h3 class="tpl-group-title">${esc(group.label)} <small>${fa(group.items.length)} قالب</small></h3>
          <div class="tpl-grid">${group.items.map((item) => templateCard(item)).join("")}</div>`
        )
        .join("")}
    </section>
  </div>`;
}

/* ---------------- نتیجه ---------------- */

export function resultPage() {
  const result = S.result;
  if (!result) {
    return `<div class="screen studio-screen"><div class="empty"><h1>هنوز سایتی ساخته نشده است</h1>
      <p class="intro">فرم هفت‌مرحله‌ای را کامل کنید تا سایت شما ساخته شود.</p>
      <button class="button primary" data-page="build">شروع ساخت وب‌سایت من</button></div></div>`;
  }
  const pageCount = (result.pages || []).length;
  return `<div class="screen result-screen">
    <div class="result-head">
      <div>
        <span class="eyebrow">سایت شما آماده است</span>
        <h1>${esc(S.data.brand.siteName || "سایت شما")}</h1>
        <p class="intro">${esc(S.data.brand.shortDesc || "پیش‌نمایش زیر همان خروجی نهایی است.")}</p>
        <div class="resultmeta">
          <span class="pill soft">نسخهٔ ${fa(result.version)}</span>
          <span class="pill soft">قالب ${esc(result.template?.nameFa || result.template?.name || "")}</span>
          ${pageCount ? `<span class="pill soft">${fa(pageCount)} صفحه</span>` : ""}
        </div>
      </div>
      <div class="resultactions">
        <button type="button" class="button primary" data-sact="download-html">دانلود فایل HTML</button>
        <button type="button" class="button outline" data-sact="download-zip">دانلود ZIP کامل</button>
        <p class="download-hint">برای نمایش سایت‌تان، فایل HTML را دانلود کنید و باز کنید؛ همهٔ صفحه‌ها و استایل‌ها داخل همین یک فایل است. اگر چند صفحهٔ جدا می‌خواهید، ZIP کامل را بگیرید.</p>
      </div>
    </div>
    <div class="preview-shell">
      <div class="preview-toolbar">
        <div class="devices" role="group" aria-label="اندازهٔ پیش‌نمایش">
          ${["desktop", "tablet", "mobile"]
            .map(
              (device) =>
                `<button type="button" class="devicebtn${S.device === device ? " on" : ""}" data-sact="device" data-value="${device}" aria-pressed="${
                  S.device === device
                }">${device === "desktop" ? "دسکتاپ" : device === "tablet" ? "تبلت" : "موبایل"}</button>`
            )
            .join("")}
        </div>
        <div class="preview-tools">
          <button type="button" class="linkbtn" data-sact="open-tab">باز کردن در تب جدید</button>
        </div>
      </div>
      <div class="preview-frame ${esc(S.device)}">
        <iframe title="پیش‌نمایش سایت" sandbox="allow-scripts allow-forms allow-popups allow-modals allow-popups-to-escape-sandbox allow-same-origin" referrerpolicy="no-referrer" srcdoc="${esc(result.preview || "")}"></iframe>
      </div>
    </div>
    <div class="result-grid">
      <section class="panel">
        <h2>قدم بعدی</h2>
        <p class="note">سایت آماده است. فایل HTML یا ZIP را دانلود کنید یا با ویرایشگر داخلی تغییرش دهید.</p>
        <div class="stack">
          <button class="button primary" data-page="editor">ویرایش سایت</button>
          <button class="button outline" data-page="projects">پروژه‌های من</button>
          <button class="button outline" data-page="templates">تغییر قالب</button>
          <button class="button outline" data-page="build">بازگشت به فرم</button>
          <button class="button ghost" data-sact="new-site">شروع یک سایت جدید</button>
        </div>
      </section>
      <aside class="panel">
        <h2>انتشار سایت</h2>
        <p class="note">دو مسیر کامل و قدم‌به‌قدم برای آنلاین کردن سایت.</p>
        <div class="stack">
          <button class="button outline" data-page="publish">انتشار رایگان با GitHub Pages</button>
          <button class="button outline" data-page="hosting">خرید هاست و دامنه</button>
        </div>
        ${(result.pages || []).length ? `<h2>صفحه‌های ساخته‌شده</h2><ul class="plainlist">${result.pages
          .map((page) => `<li>${esc(page.title || page.file)}</li>`)
          .join("")}</ul>` : ""}
      </aside>
    </div>
  </div>`;
}

/* ---------------- ویرایشگر ---------------- */

function sectionRow(key, index, list) {
  const label = (ALL_SECTIONS.find((item) => item[0] === key) || [key, key])[1];
  return `<li class="sec-row"><span>${esc(label)}</span>
    <span class="sec-tools">
      <button type="button" data-sact="move-section" data-value="${index}" data-dir="-1" aria-label="بالا"${index === 0 ? " disabled" : ""}>↑</button>
      <button type="button" data-sact="move-section" data-value="${index}" data-dir="1" aria-label="پایین"${index === list.length - 1 ? " disabled" : ""}>↓</button>
      <button type="button" data-sact="remove-section" data-value="${key}" aria-label="حذف بخش">×</button>
    </span></li>`;
}

export function editorPage() {
  const list = sections();
  const available = ALL_SECTIONS.filter((item) => !list.includes(item[0]));
  const used = new Set(S.data.pages);
  const menuMode = (findTemplate(S.templateId)?.layout?.sections || []).includes("menu");
  return `<div class="screen studio-screen">
    <div class="studio-head">
      <span class="eyebrow">ویرایش سایت بدون هوش مصنوعی</span>
      <h1>ویرایشサイト</h1>
      <p class="intro">نام، شعار، رنگ، فونت، متن، تصویر، صفحه‌ها و ترتیب بخش‌ها را تغییر دهید. پیش‌نمایش در همان لحظه به‌روز می‌شود.</p>
    </div>
    <div class="editor-grid">
      <div class="editor-form">
        <section class="panel">
          <h2>برند</h2>
          ${field("نام سایت", "brand.siteName", { max: 80 })}
          ${field("شعار", "brand.slogan", { max: 140 })}
          ${field("توضیح کوتاه", "brand.shortDesc", { textarea: true, rows: 2, max: 400 })}
        </section>
        <section class="panel">
          <h2>رنگ و فونت</h2>
          <div class="color-grid">${colorField("رنگ اصلی", "primary")}${colorField("رنگ مکمل", "accent")}${colorField("پس‌زمینه", "background")}${colorField(
            "متن",
            "text"
          )}${colorField("رنگ هدر", "header")}${colorField("رنگ فوتر", "footer")}</div>
          <p class="note">رنگ هدر و فوتر اختیاری است؛ «خودکار» یعنی رنگ پیش‌فرض قالب استفاده شود. هدر بالای سایت، فوتر پایین سایت.</p>
          <div class="grid2">
            <label class="field"><span class="label">فونت</span>
              <select class="select" data-sfield="design.font">${FONT_CHOICES.map(
                (font) => `<option value="${font.id}"${S.data.design.font === font.id ? " selected" : ""}>${esc(font.label)}</option>`
              ).join("")}</select></label>
            <label class="field"><span class="label">حالت</span>
              <select class="select" data-sfield="design.theme"><option value="light"${S.data.design.theme === "light" ? " selected" : ""}>روشن</option>
              <option value="dark"${S.data.design.theme === "dark" ? " selected" : ""}>تیره</option></select></label>
          </div>
          <label class="field"><span class="label">قالب</span>
            <select class="select" data-sfield="__template">
              ${TEMPLATES.map((item) => `<option value="${item.id}"${S.templateId === item.id ? " selected" : ""}>${esc(item.nameFa)} (${esc(item.name)})</option>`).join("")}
            </select></label>
        </section>
        <section class="panel">
          <h2>متن‌ها</h2>
          ${field("معرفی", "content.about", { textarea: true, rows: 3, max: 4000 })}
          ${field("خدمات", "content.services", { textarea: true, rows: 3, max: 4000 })}
          ${field("محصولات", "content.products", { textarea: true, rows: 3, max: 4000 })}
          ${field("اطلاعات تکمیلی", "content.extra", { textarea: true, rows: 2, max: 3000 })}
        </section>
        ${menuMode ? menuPanel() : productsPanel()}
        <section class="panel">
          <h2>لینک‌ها و تماس</h2>
          <div class="grid2">
            ${field("تلفن", "content.phone", { max: 40 })}
            ${field("ایمیل", "content.email", { max: 120 })}
          </div>
          ${field("نشانی", "content.address", { max: 300 })}
          <div class="grid2">
            ${field("اینستاگرام", "content.instagram", { max: 300 })}
            ${field("تلگرام", "content.telegram", { max: 300 })}
          </div>
          ${field("واتساپ", "content.whatsapp", { max: 300 })}
        </section>
        <section class="panel">
          <h2>تصاویر</h2>
          <div class="uploader">
            ${uploadBox("logo", "لوگو", "در هدر و فوتر")}
            ${uploadBox("hero", "تصویر اصلی", "هدر صفحهٔ اصلی")}
            ${uploadBox("products", "محصولات", "هر تعداد تصویر", true)}
            ${uploadBox("services", "خدمات", "هر تعداد تصویر", true)}
            ${uploadBox("portfolio", "نمونه‌کار", "هر تعداد تصویر", true)}
          </div>
        </section>
        <section class="panel">
          <h2>صفحه‌ها</h2>
          <div class="page-grid compact">${PAGE_LIBRARY.filter((page) => page.id !== "custom")
            .map(
              (page) => `<button type="button" class="page-card${used.has(page.id) ? " on" : ""}${page.always ? " locked" : ""}" data-pick="pages" data-value="${
                page.id
              }" data-multi="1"${page.always ? ' aria-disabled="true"' : ""}><b>${esc(page.label)}</b></button>`
            )
            .join("")}</div>
          <div class="custom-page-row">
            <label class="field"><span class="label">صفحهٔ سفارشی</span><input class="input" id="custom-page-title" maxlength="60" placeholder="عنوان صفحه"></label>
            <button type="button" class="button outline" data-sact="add-custom-page">افزودن</button>
          </div>
          ${
            (S.data.customPages || []).length
              ? `<ul class="custom-list">${S.data.customPages
                  .map(
                    (title, index) => `<li><span>${esc(title)}</span><button type="button" class="linkbtn" data-sact="remove-page" data-index="${index}">حذف</button></li>`
                  )
                  .join("")}</ul>`
              : ""
          }
        </section>
        <section class="panel">
          <h2>ترتیب بخش‌ها</h2>
          <ul class="sec-list">${list.map((key, index) => sectionRow(key, index, list)).join("")}</ul>
          <div class="custom-page-row">
            <label class="field"><span class="label">افزودن بخش</span>
              <select class="select" id="add-section">
                ${available.length ? available.map((item) => `<option value="${item[0]}">${esc(item[1])}</option>`).join("") : '<option value="">همهٔ بخش‌ها اضافه شده‌اند</option>'}
              </select></label>
            <button type="button" class="button outline" data-sact="add-section"${available.length ? "" : " disabled"}>افزودن</button>
          </div>
        </section>
        <section class="panel">
          <h2>نسخه‌ها</h2>
          <div data-versions class="versions"><p class="note">${
            API.apiMode() ? (S.projectId ? "برای دیدن نسخه‌ها روی «ذخیره تغییرات» بزنید یا صفحه را تازه کنید." : "هنوز نسخه‌ای ذخیره نشده است.") : "هر ساخت یک نسخهٔ جدید ذخیره می‌کند."
          }</p></div>
        </section>
      </div>
      <aside class="editor-preview">
        <div class="preview-toolbar">
          <b>پیش‌نمایش زنده</b>
          <button type="button" class="linkbtn" data-sact="open-tab">باز کردن در تب جدید</button>
        </div>
        <iframe title="پیش‌نمایش زنده" sandbox="allow-scripts allow-forms allow-popups" data-live-preview></iframe>
        <div class="editor-actions">
          <button type="button" class="button primary" data-sact="save-edits">ذخیره تغییرات</button>
          <button type="button" class="button outline" data-sact="download-zip">دانلود نسخهٔ جدید (ZIP)</button>
          <button type="button" class="button ghost" data-page="result">دیدن نتیجهٔ کامل</button>
        </div>
      </aside>
    </div>
  </div>`;
}

export function livePreviewHtml() {
  try {
    return localBuild().singleHtml;
  } catch (error) {
    return `<div style="font-family:Tahoma;padding:24px">پیش‌نمایش در دسترس نیست.</div>`;
  }
}

export function versionsHtml(rows) {
  if (!rows || !rows.length) return '<p class="note">نسخه‌ای ثبت نشده است.</p>';
  return `<ul class="version-list">${rows
    .map(
      (row) => `<li><div><b>نسخهٔ ${fa(row.version)}</b><small>${esc(new Date(row.createdAt).toLocaleString("fa-IR"))}</small></div>
      <button type="button" class="linkbtn" data-sact="restore-version" data-value="${row.version}">بازیابی</button></li>`
    )
    .join("")}</ul>`;
}

/* ---------------- پروژه‌ها ---------------- */

export function projectsPage(localRows, apiRows) {
  const mode = API.apiMode();
  const rows = mode ? apiRows || [] : localRows || [];
  return `<div class="screen studio-screen">
    <div class="studio-head">
      <span class="eyebrow">تاریخچهٔ پروژه‌ها</span>
      <h1>پروژه‌های من</h1>
      <p class="intro">${mode ? "پروژه‌ها در حساب شما ذخیره می‌شوند و از هر دستگاهی قابل باز کردن هستند." : "پروژه‌های ساخته‌شده در این دستگاه."}</p>
    </div>
    <div class="projects-toolbar">
      <button class="button primary" data-sact="new-site">ساخت سایت جدید</button>
      ${mode && API.getAuth().user ? `<span class="pill soft">${esc(API.getAuth().user.phone)}</span>` : ""}
    </div>
    ${
      rows.length
        ? `<p class="note projects-note">هر سایت ساخته‌شده اینجا می‌ماند: ویرایشش کنید، فایل HTML یا ZIP را دانلود کنید یا با «ساخت سایت جدید» یک پروژهٔ تازه بسازید. برای دیدن سایت، فایل HTML را دانلود کنید و در مرورگر باز کنید.</p>
        <div class="projects-grid">${rows
            .map(
              (row) => `<article class="project-card">
            <div class="project-top"><b>${esc(mode ? row.projectName : row.name)}</b><span class="pill soft">${esc(
                mode ? row.template?.nameFa || "قالب" : row.templateName || "قالب"
              )}</span></div>
            <small class="note">${mode ? "آخرین تغییر: " + esc(new Date(row.updatedAt).toLocaleString("fa-IR")) : esc(new Date(row.at).toLocaleString("fa-IR"))}</small>
            ${mode && row.latestVersion ? `<span class="pill">نسخهٔ ${fa(row.latestVersion)}</span>` : ""}
            ${row.description ? `<p class="note">${esc(row.description)}</p>` : ""}
            <div class="tpl-actions">
              <button class="button primary sm" data-sact="open-project" data-value="${row.id}">ویرایش سایت</button>
              <button class="button outline sm" data-sact="download-project-html" data-value="${row.id}">دانلود HTML</button>
              <button class="button outline sm" data-sact="download-project-zip" data-value="${row.id}">دانلود ZIP</button>
              <button class="linkbtn" data-sact="delete-project" data-value="${row.id}">حذف</button>
            </div>
          </article>`
            )
            .join("")}</div>`
        : `<div class="empty"><h2>هنوز پروژه‌ای نساخته‌اید</h2><p class="intro">اولین سایت خود را در چند دقیقه بسازید.</p>
        <button class="button primary" data-page="build">شروع ساخت وب‌سایت من</button></div>`
    }
  </div>`;
}

/* ---------------- حساب ---------------- */

export function accountPage() {
  return accountView();
}

/* ---------------- پنل مدیریت ---------------- */

export function adminPage(data) {
  if (!API.isAdmin()) {
    return `<div class="screen studio-screen"><div class="empty"><h1>دسترسی محدود</h1>
      <p class="intro">این صفحه فقط برای مدیر سیستم است.</p><button class="button primary" data-page="account">ورود با حساب مدیر</button></div></div>`;
  }
  if (!data) {
    return `<div class="screen studio-screen"><div class="progresscard"><h1>در حال دریافت اطلاعات…</h1><div class="loadbar"><i></i></div></div></div>`;
  }
  const overview = data.overview || {};
  const cards = [
    ["کاربران", overview.users?.total ?? 0, `${overview.users?.guests ?? 0} مهمان`],
    ["پروژه‌ها", overview.projects ?? 0, "کل پروژه‌های ثبت‌شده"],
    ["سایت‌های تولیدشده", overview.generatedWebsites ?? 0, "نسخه‌های ذخیره‌شده"],
    ["قالب‌های فعال", `${overview.templates?.active ?? 0} / ${overview.templates?.engine ?? 20}`, "از ۲۰ قالب"],
    ["تصاویر", overview.uploads ?? 0, "فایل آپلودشده"],
    ["فضای ذخیره‌سازی", `${Math.round((overview.storageBytes || 0) / 1024)} KB`, overview.mode === "prisma" ? "PostgreSQL" : "ذخیره‌سازی فایلی"]
  ];
  return `<div class="screen studio-screen">
    <div class="studio-head"><span class="eyebrow">مدیریت</span><h1>پنل مدیریت قدم‌به‌قدم</h1>
      <p class="intro">آمار سیستم، کاربران، قالب‌ها و گزارش استفاده.</p></div>
    <div class="stat-cards">${cards
      .map((card) => `<div class="stat-card"><b>${esc(String(card[1]))}</b><span>${esc(card[0])}</span><small>${esc(card[2])}</small></div>`)
      .join("")}</div>
    <section class="panel">
      <h2>کاربران</h2>
      <div class="table-wrap"><table class="table">
        <thead><tr><th>نام</th><th>ایمیل</th><th>نقش</th><th>پروژه</th><th>وضعیت</th><th>عملیات</th></tr></thead>
        <tbody>${(data.users || [])
          .map(
            (user) => `<tr><td>${esc(user.name)}</td><td dir="ltr">${esc(user.email)}</td><td>${esc(user.role)}</td><td>${fa(user.projects || 0)}</td>
            <td>${user.active ? "فعال" : "غیرفعال"}</td>
            <td><button class="linkbtn" data-sact="toggle-user" data-value="${user.id}" data-active="${user.active ? "1" : "0"}">${user.active ? "غیرفعال کن" : "فعال کن"}</button></td></tr>`
          )
          .join("")}</tbody></table></div>
    </section>
    <section class="panel">
      <h2>قالب‌ها</h2>
      <div class="admin-templates">${(data.templates || [])
        .map(
          (item) => `<div class="admin-tpl"><div><b>${esc(item.nameFa || item.name)}</b><small>${esc(item.category)}</small></div>
          <button class="linkbtn" data-sact="toggle-template" data-value="${item.id}" data-active="${item.isActive ? "1" : "0"}">${item.isActive ? "غیرفعال کن" : "فعال کن"}</button></div>`
        )
        .join("")}</div>
    </section>
    <section class="panel">
      <h2>گزارش استفاده</h2>
      <div class="table-wrap"><table class="table"><thead><tr><th>زمان</th><th>عمل</th><th>پروژه</th></tr></thead>
      <tbody>${(data.logs || [])
        .slice(0, 30)
        .map((row) => `<tr><td>${esc(new Date(row.createdAt).toLocaleString("fa-IR"))}</td><td dir="ltr">${esc(row.action)}</td><td dir="ltr">${esc(row.projectId || "—")}</td></tr>`)
        .join("")}</tbody></table></div>
    </section>
  </div>`;
}

/* ---------------- راهنماها ---------------- */

const PUBLISH_STEPS = [
  ["ورود به GitHub", "به github.com بروید. اگر حساب دارید وارد شوید؛ اگر نه مرحلهٔ بعد."],
  ["ساخت حساب", "روی Sign up بزنید و نام کاربری، ایمیل و یک رمز قوی انتخاب کنید."],
  ["تأیید ایمیل", "ایمیل تأیید GitHub را باز کنید و روی لینک آن بزنید."],
  ["ساخت مخزن (Repository)", "از دکمهٔ + بالا، New repository را انتخاب کنید."],
  ["انتخاب نام مخزن", "یک نام کوتاه انگلیسی مثل my-site انتخاب کنید؛ در آدرس سایت می‌آید."],
  ["عمومی کردن مخزن", "گزینهٔ Public را انتخاب کنید؛ GitHub Pages رایگان برای مخزن عمومی است."],
  ["آپلود فایل‌ها", "Add file → Upload files را بزنید و index.html و پوشه‌های css، js و images را آپلود کنید."],
  ["مطمئن شدن از index.html", "فایل اصلی باید در ریشه با نام index.html باشد."],
  ["ورود به Settings", "از تب‌های مخزن، Settings را باز کنید."],
  ["انتخاب Pages", "در منوی سمت چپ Pages را پیدا کنید."],
  ["Deploy from a branch", "در بخش Build and deployment، گزینهٔ Deploy from a branch را انتخاب کنید."],
  ["انتخاب شاخه main", "Branch را main (یا master) بگذارید."],
  ["انتخاب پوشه Root", "Folder را روی / (root) قرار دهید."],
  ["ذخیره", "Save را بزنید و یک تا دو دقیقه صبر کنید."],
  ["دریافت لینک", "آدرس به شکل username.github.io/my-site نمایش داده می‌شود."],
  ["بررسی انتشار", "لینک را باز کنید و همهٔ صفحه‌ها و تصاویر را بررسی کنید."]
];

export function publishPage() {
  return `<div class="screen studio-screen">
    <button class="back" data-page="result">→ بازگشت به سایت ساخته‌شده</button>
    <span class="eyebrow">انتشار رایگان</span>
    <h1>سایت را رایگان روی GitHub Pages منتشر کنید</h1>
    <p class="intro">GitHub Pages میزبانی رایگان فایل‌های استاتیک است. فایل ZIP سایت را دانلود کنید و در ۱۶ قدم زیر منتشرش کنید.</p>
    <div class="callout"><b>قبل از شروع</b><span>از صفحهٔ نتیجه، ZIP کامل را دانلود کنید. داخل آن index.html و پوشه‌های css، js و images هست.</span></div>
    <div class="gsteps">${PUBLISH_STEPS.map(
      (step, index) => `<div class="gstep"><span class="gnum">${fa(index + 1)}</span><div><b>${esc(step[0])}</b><p>${esc(step[1])}</p></div></div>`
    ).join("")}</div>
    <div class="panel"><h2>محدودیت‌های این روش</h2><ul class="plainlist">
      <li>سایت استاتیک است؛ فرم‌ها اطلاعات را به جایی نمی‌فرستند.</li>
      <li>سبد خرید واقعی، پرداخت، ثبت‌نام و پنل مدیریت ندارد.</li>
      <li>برای دامنهٔ اختصاصی می‌توانید در همان Settings → Pages گزینهٔ Custom domain را اضافه کنید.</li>
    </ul>
    <button class="button outline" data-page="hosting">مسیر دامنهٔ اختصاصی</button></div>
  </div>`;
}

export function hostingPage() {
  return `<div class="screen studio-screen">
    <button class="back" data-page="result">→ بازگشت به سایت ساخته‌شده</button>
    <span class="eyebrow">مسیر حرفه‌ای</span>
    <h1>انتشار با دامنه و هاست اختصاصی</h1>
    <p class="intro">برای آدرس اختصاصی مثل mysite.ir به دو چیز نیاز دارید: دامنه (آدرس) و هاست (فضای نگهداری فایل‌ها).</p>
    <div class="result-grid">
      <section class="panel">
        <h2>دامنه، هاست و تفاوتشان</h2>
        <p><b>دامنه</b> آدرس سایت روی اینترنت است و سالانه اجاره می‌شود (.ir داخلی، .com بین‌المللی).</p>
        <p><b>هاست</b> فضایی روی سرور همیشه‌روشن است که فایل‌ها روی آن می‌مانند. برای سایت HTML ساده، هاست اشتراکی ارزان کافی است.</p>
        <p>دامنه آدرس است و هاست انبار فایل‌ها؛ می‌توانید دامنه را جدا بخرید و به هاست وصل کنید.</p>
        <h2>مراحل اتصال</h2>
        <ol class="plainlist ordered">
          <li>دامنه را انتخاب و ثبت کنید.</li>
          <li>هاست را بخرید و اطلاعات ورود (cPanel) را بگیرید.</li>
          <li>در پنل دامنه، Name Serverهای هاست را وارد کنید یا رکورد A را به IP هاست بدهید.</li>
          <li>فایل ZIP را در File Manager و در پوشهٔ public_html آپلود و استخراج کنید.</li>
          <li>مطمئن شوید index.html در همان پوشهٔ public_html است.</li>
          <li>در بخش SSL/TLS گزینهٔ Let's Encrypt را فعال کنید تا HTTPS شود.</li>
          <li>سایت را با دامنهٔ خودتان باز کنید و صفحه‌ها را بررسی کنید.</li>
        </ol>
      </section>
      <aside class="panel">
        <h2>کدام مسیر را انتخاب کنم؟</h2>
        <div class="compare">
          <div class="cmpcard"><b>GitHub Pages</b><span>رایگان · ساده · بدون بک‌اند · آدرس username.github.io</span>
            <button class="button outline" data-page="publish">آموزش رایگان</button></div>
          <div class="cmpcard"><b>هاست + دامنه</b><span>هزینهٔ سالانه · دامنهٔ اختصاصی · فضای بیشتر و ایمیل سازمانی</span></div>
        </div>
        <div class="tip"><b>یادآوری</b>سایت‌های ساخته‌شدهٔ این نسخه استاتیک‌اند. برای فروش واقعی، ثبت‌نام یا رزرو واقعی به بک‌اند و سرویس‌های جداگانه نیاز دارید.</div>
      </aside>
    </div>
  </div>`;
}

export function supportPage() {
  const email = API.CFG.supportEmail
    ? `<a class="button primary" href="mailto:${esc(API.CFG.supportEmail)}">ارسال ایمیل</a>`
    : '<span class="note">ایمیل پشتیبانی تنظیم نشده است؛ از GitHub Issues استفاده کنید.</span>';
  return `<div class="screen studio-screen">
    <span class="eyebrow">پشتیبانی</span><h1>ارتباط با قدم‌به‌قدم</h1>
    <p class="intro">سؤال، پیشنهاد یا اشکال فنی دارید؟ از یکی از راه‌های زیر پیام بدهید.</p>
    <div class="result-grid">
      <section class="panel"><h2>GitHub</h2><p>مشکل را در Issues ثبت کنید تا قابل پیگیری باشد.</p>
        <a class="button outline" href="${esc(API.CFG.githubUrl)}/issues" target="_blank" rel="noopener">ثبت Issue</a></section>
      <aside class="panel"><h2>ایمیل</h2><p>برای مکاتبهٔ مستقیم با تیم.</p>${email}</aside>
    </div>
  </div>`;
}

export { esc, fa };
