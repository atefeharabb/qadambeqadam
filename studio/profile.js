/* پروفایل کاربر و پنل محصول‌ها — جدا از قالب صفحه‌ها */

import { S } from "./state.js";
import { faNumber as fa, esc } from "../engine/util.js";
import { currentUser, displayName, userInitial, maskNationalId } from "./auth.js";
import { userHistory } from "./state.js";

export function accountView() {
  const user = currentUser();
  const rows = userHistory();
  if (user) {
    return `<div class="screen studio-screen">
    <div class="studio-head">
      <span class="eyebrow">حساب کاربری</span>
      <h1>پروفایل ${esc(user.firstName)}</h1>
      <p class="intro">پروفایل، پروژه‌ها و سایت‌های ساخته‌شدهٔ شما.</p>
    </div>
    <div class="profile-grid">
      <section class="panel profile-card">
        <div class="profile-head"><span class="profile-avatar">${esc(userInitial(user))}</span>
          <div><b>${esc(displayName(user))}</b><small dir="ltr">${esc(user.phone)}</small></div></div>
        <ul class="plainlist">
          <li>شمارهٔ موبایل: <b dir="ltr">${esc(user.phone)}</b></li>
          <li>کد ملی: <b dir="ltr">${esc(maskNationalId(user.nationalId))}</b></li>
          <li>پروژه‌های ذخیره‌شده: <b>${fa(rows.length)}</b></li>
        </ul>
        <div class="stack">
          <button class="button primary" data-page="projects">پروژه‌های من</button>
          <button class="button outline" data-page="build">ادامهٔ ساخت سایت</button>
          <button class="button ghost" data-sact="account-logout">خروج از حساب</button>
        </div>
      </section>
      <section class="panel">
        <h2>تنظیمات</h2>
        <div class="setting-row"><div><b>اندازهٔ متن</b><small class="note">متن سایت را بزرگ‌تر یا کوچک‌تر کنید.</small></div>
          <button class="button outline sm" data-do="text-size" aria-label="تغییر اندازهٔ متن">A+</button></div>
      </section>
    </div>
  </div>`;
  }
  return `<div class="screen studio-screen">
    <div class="studio-head">
      <span class="eyebrow">حساب کاربری</span>
      <h1>ورود یا ثبت‌نام</h1>
      <p class="intro">برای دیدن پروژه‌هایتان و ادامهٔ ساخت، با شمارهٔ موبایل ثبت‌نام کنید یا وارد شوید. هیچ رمز و کد پیامکی لازم نیست.</p>
    </div>
    <div class="auth-grid">
      <section class="panel">
        <h2>ساخت حساب</h2>
        <p class="note">بار اول نام، نام خانوادگی، کد ملی و شمارهٔ موبایل را وارد کنید؛ دفعه‌های بعد فقط با شماره وارد می‌شوید.</p>
        <form data-account-form="register" class="auth-form">
          <div class="grid2">
            <label class="field"><span class="label">نام *</span><input class="input" name="firstName" autocomplete="given-name" required></label>
            <label class="field"><span class="label">نام خانوادگی *</span><input class="input" name="lastName" autocomplete="family-name" required></label>
          </div>
          <label class="field"><span class="label">کد ملی *</span><input class="input" name="nationalId" inputmode="numeric" maxlength="10" dir="ltr" required></label>
          <label class="field"><span class="label">شمارهٔ موبایل *</span><input class="input" name="phone" inputmode="tel" maxlength="11" dir="ltr" placeholder="09121234567" required></label>
          <button class="button primary" type="submit">ثبت‌نام و ورود</button>
          <div class="alert" hidden data-account-error></div>
        </form>
      </section>
      <section class="panel">
        <h2>قبلاً ثبت‌نام کرده‌اید؟</h2>
        <p class="note">فقط شمارهٔ موبایلی که قبلاً ثبت کرده‌اید را وارد کنید.</p>
        <form data-account-form="login" class="auth-form">
          <label class="field"><span class="label">شمارهٔ موبایل</span><input class="input" name="phone" inputmode="tel" maxlength="11" dir="ltr" placeholder="09121234567" required></label>
          <button class="button primary" type="submit">ورود به حساب</button>
          <div class="alert" hidden data-account-error></div>
        </form>
      </section>
    </div>
  </div>`;
}

/* ویرایشگر محصول: هر محصول عکس، نام، قیمت، دسته و توضیح جدا دارد و تعدادش محدود نیست */
export function productsEditor() {
  const rows = Array.isArray(S.data.products) ? S.data.products : [];
  const body = rows.length
    ? rows
        .map(
          (row, index) => `<div class="item-card">
        <div class="item-card-head"><b>${esc(row.name || "محصول " + fa(index + 1))}</b>
          <button type="button" class="linkbtn" data-sact="remove-product" data-index="${index}">حذف</button></div>
        <div class="item-card-body">
          <span class="item-thumb">${
            row.image
              ? `<img src="${esc(row.image)}" alt="${esc(row.name || "تصویر محصول")}">`
              : `<span class="thumb-letter" aria-hidden="true">${esc((row.name || "؟").trim().slice(0, 1))}</span>`
          }</span>
          <div class="item-fields">
            <div class="grid2">
              <label class="field"><span class="label">نام محصول</span><input class="input" maxlength="90" value="${esc(row.name || "")}" data-product-field="name" data-index="${index}" placeholder="مثلاً تیشرت کتان"></label>
              <label class="field"><span class="label">قیمت</span><input class="input" maxlength="40" placeholder="۲۵۰٬۰۰۰ تومان" value="${esc(row.price || "")}" data-product-field="price" data-index="${index}"></label>
            </div>
            <label class="field"><span class="label">دسته‌بندی</span><input class="input" maxlength="40" placeholder="مثلاً پوشاک مردانه" value="${esc(row.tag || "")}" data-product-field="tag" data-index="${index}"></label>
            <label class="field"><span class="label">توضیح کوتاه</span><textarea class="textarea" rows="2" maxlength="300" data-product-field="text" data-index="${index}" placeholder="جنس، ویژگی یا کاربرد محصول">${esc(row.text || "")}</textarea></label>
          </div>
        </div>
        <label class="uploadbtn sm item-upload"><input type="file" accept="image/png,image/jpeg,image/webp" data-product-image="${index}" hidden>${row.image ? "تغییر عکس محصول" : "افزودن عکس محصول"}</label>
      </div>`
        )
        .join("")
    : '<p class="note">هنوز محصولی اضافه نکرده‌اید؛ با دکمهٔ زیر اولین محصول را با عکس، نام، قیمت و توضیح اضافه کنید.</p>';
  return `<div class="product-list">${body}</div>
    <button type="button" class="button outline" data-sact="add-product">افزودن محصول</button>`;
}

export function productsPanel() {
  return `<section class="panel">
        <h2>محصول‌ها و آیتم‌ها</h2>
        <p class="note">هر محصول با عکس، نام، قیمت، دسته و توضیح در سایت نمایش داده می‌شود. تعداد محصول‌ها و تصاویر محدود نیست.</p>
        ${productsEditor()}
      </section>`;
}

/* ویرایشگر منو: دسته‌بندی‌های دلخواه (مثل بار گرم و بار سرد) و آیتم‌های هر دسته */
export function menuEditor() {
  const groups = Array.isArray(S.data.menu) ? S.data.menu : [];
  const body = groups.length
    ? groups
        .map(
          (group, ci) => `<div class="menu-cat-card">
        <div class="menu-cat-head">
          <label class="field"><span class="label">نام دسته‌بندی ${fa(ci + 1)}</span>
            <input class="input" maxlength="60" value="${esc(group.name || "")}" data-menu-cat="${ci}" placeholder="مثلاً بار گرم"></label>
          <button type="button" class="linkbtn" data-sact="remove-menu-category" data-index="${ci}">حذف دسته</button>
        </div>
        <div class="menu-item-list">${(group.items || [])
          .map(
            (item, ii) => `<div class="menu-item-edit">
          <span class="item-thumb sm">${
            item.image
              ? `<img src="${esc(item.image)}" alt="${esc(item.name || "تصویر آیتم")}">`
              : `<span class="thumb-letter" aria-hidden="true">${esc((item.name || "؟").trim().slice(0, 1))}</span>`
          }</span>
          <div class="menu-item-fields">
            <div class="grid2">
              <label class="field"><span class="label">نام آیتم</span><input class="input" maxlength="90" value="${esc(item.name || "")}" data-menu-field="name" data-ci="${ci}" data-ii="${ii}" placeholder="مثلاً آیس لاته"></label>
              <label class="field"><span class="label">قیمت</span><input class="input" maxlength="40" value="${esc(item.price || "")}" data-menu-field="price" data-ci="${ci}" data-ii="${ii}" placeholder="۱۲۰٬۰۰۰ تومان"></label>
            </div>
            <label class="field"><span class="label">توضیح</span><input class="input" maxlength="300" value="${esc(item.text || "")}" data-menu-field="text" data-ci="${ci}" data-ii="${ii}" placeholder="مواد اولیه یا توضیح کوتاه"></label>
          </div>
          <div class="menu-item-tools">
            <label class="uploadbtn sm"><input type="file" accept="image/png,image/jpeg,image/webp" data-menu-image="${ci}:${ii}" hidden>${item.image ? "تغییر عکس" : "عکس"}</label>
            <button type="button" class="linkbtn" data-sact="remove-menu-item" data-index="${ci}" data-ii="${ii}" aria-label="حذف آیتم">حذف</button>
          </div>
        </div>`
          )
          .join("")}</div>
        <button type="button" class="button outline sm" data-sact="add-menu-item" data-index="${ci}">افزودن آیتم به «${esc(group.name || "این دسته")}»</button>
      </div>`
        )
        .join("")
    : '<p class="note">هنوز دسته‌بندی‌ای ندارید؛ مثلاً «بار گرم»، «بار سرد» و «کیک و دسر» را اضافه کنید و برای هر دسته آیتم بگذارید.</p>';
  return `<div class="menu-editor">${body}</div>
    <button type="button" class="button outline" data-sact="add-menu-category">افزودن دسته‌بندی</button>`;
}

export function menuPanel() {
  return `<section class="panel">
        <h2>دسته‌بندی‌های منو</h2>
        <p class="note">هر دسته (مثلاً بار گرم، بار سرد، دسر) آیتم‌های خودش را دارد؛ هر آیتم نام، قیمت، توضیح و عکس دارد. تعداد دسته‌ها و آیتم‌ها محدود نیست.</p>
        ${menuEditor()}
      </section>`;
}
