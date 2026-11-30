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
      <p class="intro">اطلاعات حساب شما روی همین مرورگر ذخیره شده است؛ با شمارهٔ موبایل خود می‌توانید دوباره وارد شوید.</p>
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
        <div class="setting-row"><div><b>وضعیت ذخیره‌سازی</b><small class="note">پروژه‌ها و حساب شما روی همین مرورگر ذخیره می‌شوند.</small></div><span class="pill soft">محلی</span></div>
        <p class="note">اگر داده‌های مرورگر را پاک کنید، حساب محلی و پروژه‌ها هم پاک می‌شوند.</p>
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
        <h2>ثبت‌نام در همین مرورگر</h2>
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
        <p class="note">حساب شما روی همین مرورگر ذخیره می‌شود. برای ذخیره روی سرور و دسترسی از همهٔ دستگاه‌ها می‌توانید بک‌اند پروژه را جداگانه اجرا کنید.</p>
      </section>
    </div>
  </div>`;
}

export function productsPanel() {
  const rows = Array.isArray(S.data.products) ? S.data.products : [];
  const body = rows.length
    ? rows
        .map(
          (row, index) => `<div class="product-row">
        <div class="product-row-head"><b>${esc(row.name || "محصول " + fa(index + 1))}</b>
          <button type="button" class="linkbtn" data-sact="remove-product" data-index="${index}">حذف</button></div>
        <div class="grid2">
          <label class="field"><span class="label">نام</span><input class="input" maxlength="90" value="${esc(row.name || "")}" data-product-field="name" data-index="${index}"></label>
          <label class="field"><span class="label">قیمت</span><input class="input" maxlength="40" placeholder="۲۵۰٫۰۰۰ تومان" value="${esc(row.price || "")}" data-product-field="price" data-index="${index}"></label>
        </div>
        <div class="grid2">
          <label class="field"><span class="label">دسته</span><input class="input" maxlength="40" value="${esc(row.tag || "")}" data-product-field="tag" data-index="${index}"></label>
          <label class="field"><span class="label">تصویر محصول</span><input class="input" type="file" accept="image/png,image/jpeg,image/webp" data-product-image="${index}"></label>
        </div>
        <label class="field"><span class="label">توضیح</span><textarea class="textarea" rows="2" maxlength="300" data-product-field="text" data-index="${index}">${esc(row.text || "")}</textarea></label>
        ${row.image ? `<small class="note">تصویر انتخاب شده است.</small>` : ""}
      </div>`
        )
        .join("")
    : '<p class="note">هنوز محصولی اضافه نکرده‌اید؛ متن‌های نمونهٔ قالب نمایش داده می‌شوند.</p>';
  return `<section class="panel">
        <h2>محصول‌ها و آیتم‌ها</h2>
        <p class="note">هر محصول یا خدمتی که اینجا اضافه کنید با نام، قیمت، توضیح و تصویر در سایت نمایش داده می‌شود (مناسب قالب‌های فروشگاهی، خدماتی و رستورانی).</p>
        <div class="product-list">${body}</div>
        <button type="button" class="button outline" data-sact="add-product">افزودن محصول</button>
      </section>`;
}
