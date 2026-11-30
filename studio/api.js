/* لایهٔ ارتباط با API و نشست کاربر */

export const CFG = Object.assign(
  {
    apiBase: "",
    supportEmail: "",
    githubUrl: "https://github.com/atefeharabb/qadambeqadam",
    siteUrl: "https://atefeharabb.github.io/qadambeqadam/",
    velnixUrl: "https://velnix.com"
  },
  window.QADAM_CONFIG || {}
);

const API_OVERRIDE = "qadam-api-base";
const AUTH_KEY = "qadam-auth-v1";

export function apiBase() {
  let override = "";
  try {
    override = localStorage.getItem(API_OVERRIDE) || "";
  } catch (error) {
    override = "";
  }
  return String(override || CFG.apiBase || "").trim().replace(/\/+$/, "");
}

export function setApiBase(value) {
  try {
    localStorage.setItem(API_OVERRIDE, String(value || "").trim().replace(/\/+$/, ""));
  } catch (error) {
    /* بدون ذخیره هم کار می‌کند */
  }
}

export function apiMode() {
  return Boolean(apiBase());
}

export function getAuth() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && parsed.token ? parsed : { token: "", user: null };
  } catch (error) {
    return { token: "", user: null };
  }
}

export function setAuth(token, user) {
  try {
    localStorage.setItem(AUTH_KEY, JSON.stringify({ token, user }));
  } catch (error) {
    /* بی‌اهمیت */
  }
}

export function clearAuth() {
  try {
    localStorage.removeItem(AUTH_KEY);
  } catch (error) {
    /* بی‌اهمیت */
  }
}

export function isAdmin() {
  const { user } = getAuth();
  return Boolean(user && user.role === "ADMIN");
}

export function isGuest() {
  const { user } = getAuth();
  return Boolean(user && user.role === "GUEST");
}

export class ApiError extends Error {
  constructor(message, status, code, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details || null;
  }
}

function networkMessage() {
  return apiBase()
    ? "اتصال به سرور برقرار نشد. آدرس سرور را در تنظیمات بررسی کنید یا بعداً تلاش کنید."
    : "حالت محلی فعال است؛ ساخت سایت روی همین دستگاه انجام می‌شود.";
}

async function request(path, { method = "GET", body, form, token, retry = true } = {}) {
  const headers = {};
  const session = token === undefined ? getAuth().token : token;
  if (session) headers.Authorization = `Bearer ${session}`;
  let payload;
  if (form) payload = form;
  else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(apiBase() + path, { method, headers, body: payload, cache: "no-store" });
  } catch (error) {
    throw new ApiError(networkMessage(), 0, "network");
  }

  if (response.status === 401 && retry && session) {
    clearAuth();
    throw new ApiError("نشست شما منقضی شد. دوباره وارد شوید.", 401, "session_expired");
  }

  let data = null;
  const type = response.headers.get("content-type") || "";
  if (type.includes("application/json")) {
    data = await response.json().catch(() => null);
  }

  if (!response.ok) {
    const info = data && data.error ? data.error : {};
    throw new ApiError(info.message || `خطای سرور (${response.status})`, response.status, info.code || "error", info.details);
  }
  return data;
}

export function apiJson(path, options) {
  return request(path, options);
}

export function apiResponse(path, options) {
  return fetch(apiBase() + path, {
    method: (options && options.method) || "GET",
    headers: { Authorization: `Bearer ${getAuth().token}` }
  });
}

export async function ensureSession() {
  if (!apiMode()) return null;
  const current = getAuth();
  if (current.token) return current.user;
  const data = await apiJson("/api/auth/guest", { method: "POST", body: { name: "کاربر مهمان" }, token: "" });
  setAuth(data.token, data.user);
  return data.user;
}

export async function refreshMe() {
  if (!apiMode() || !getAuth().token) return null;
  try {
    const data = await apiJson("/api/auth/me");
    if (data && data.user) setAuth(getAuth().token, data.user);
    return data;
  } catch (error) {
    return null;
  }
}

export function friendly(error) {
  if (error instanceof ApiError) return error.message;
  return (error && error.message) || "خطای نامشخص";
}
