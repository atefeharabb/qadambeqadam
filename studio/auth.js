/* حساب‌های محلی بر پایهٔ شمارهٔ موبایل — بدون سرور و بدون سرویس خارجی */

const USERS = "qadam-users-v1";
const SESSION = "qadam-session-v1";
const DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function toEnglishDigits(value) {
  return String(value || "").replace(/[۰-۹]/g, (d) => String(DIGITS.indexOf(d)));
}

export function normalizePhone(value) {
  const digits = toEnglishDigits(value).replace(/[^0-9]/g, "");
  if (digits.startsWith("0098")) return "0" + digits.slice(4);
  if (digits.startsWith("98") && digits.length === 12) return "0" + digits.slice(2);
  if (digits.startsWith("9") && digits.length === 10) return "0" + digits;
  return digits;
}

export function validPhone(value) {
  return /^09[0-9]{9}$/.test(normalizePhone(value));
}

export function validNationalId(value) {
  const code = toEnglishDigits(value).replace(/[^0-9]/g, "");
  if (code.length !== 10) return false;
  if (new Set(code.split("")).size === 1) return false;
  const check = Number(code[9]);
  let sum = 0;
  for (let i = 0; i < 9; i += 1) sum += Number(code[i]) * (10 - i);
  const rest = sum % 11;
  return rest < 2 ? check === rest : check === 11 - rest;
}

function readUsers() {
  try {
    const rows = JSON.parse(localStorage.getItem(USERS) || "{}");
    return rows && typeof rows === "object" ? rows : {};
  } catch (error) {
    return {};
  }
}

export function accounts() {
  return readUsers();
}

export function currentUser() {
  try {
    const phone = localStorage.getItem(SESSION);
    if (!phone) return null;
    return readUsers()[phone] || null;
  } catch (error) {
    return null;
  }
}

export function registerAccount(input) {
  const phone = normalizePhone(input.phone);
  const users = readUsers();
  const firstName = String(input.firstName || "").trim().slice(0, 40);
  const lastName = String(input.lastName || "").trim().slice(0, 40);
  if (!validPhone(phone)) throw new Error("شمارهٔ موبایل باید ۱۱ رقم و با ۰۹ شروع شود.");
  if (!firstName || !lastName) throw new Error("نام و نام خانوادگی را کامل وارد کنید.");
  if (!validNationalId(input.nationalId)) throw new Error("کد ملی معتبر نیست.");
  if (users[phone]) throw new Error("این شماره قبلاً ثبت شده است؛ از بخش ورود با شماره وارد شوید.");
  users[phone] = {
    phone,
    firstName,
    lastName,
    nationalId: toEnglishDigits(input.nationalId).replace(/[^0-9]/g, ""),
    createdAt: new Date().toISOString()
  };
  localStorage.setItem(USERS, JSON.stringify(users));
  localStorage.setItem(SESSION, phone);
  return users[phone];
}

export function loginAccount(phoneValue) {
  const phone = normalizePhone(phoneValue);
  const users = readUsers();
  if (!validPhone(phone)) throw new Error("شمارهٔ موبایل معتبر نیست.");
  if (!users[phone]) throw new Error("با این شماره حسابی پیدا نشد؛ ابتدا ثبت‌نام کنید.");
  localStorage.setItem(SESSION, phone);
  return users[phone];
}

export function logoutAccount() {
  try {
    localStorage.removeItem(SESSION);
  } catch (error) {
    /* بی‌اثر */
  }
}

export function updateAccount(patch) {
  const user = currentUser();
  if (!user) return null;
  const users = readUsers();
  users[user.phone] = { ...user, ...patch, phone: user.phone };
  localStorage.setItem(USERS, JSON.stringify(users));
  return users[user.phone];
}

export function maskNationalId(value) {
  const code = String(value || "");
  if (code.length !== 10) return "—";
  return code.slice(0, 3) + "****" + code.slice(7);
}

export function displayName(user) {
  if (!user) return "کاربر مهمان";
  return `${user.firstName} ${user.lastName}`.trim();
}

export function userInitial(user) {
  return (user && (user.firstName || user.lastName || "").trim().slice(0, 1)) || "؟";
}
