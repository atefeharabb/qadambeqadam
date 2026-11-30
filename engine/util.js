/* ابزارهای مشترک موتور ساخت سایت — بدون وابستگی به Node یا مرورگر */

const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

/** همهٔ متن‌های کاربر پیش از قرار گرفتن در HTML از این تابع می‌گذرند. */
export function esc(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);
}

/** متن چندخطی → پاراگراف‌های امن */
export function paragraphs(value, limit = 12) {
  return String(value == null ? "" : value)
    .replace(/\r\n?/g, "\n")
    .split(/\n{2,}|\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, limit)
    .map((line) => `<p>${esc(line)}</p>`)
    .join("");
}

/** فهرست از متن چندخطی (هر خط یک آیتم، با «-» اختیاری) */
export function lines(value, limit = 12) {
  return String(value == null ? "" : value)
    .replace(/\r\n?/g, "\n")
    .split(/\n|؛|,|،/)
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean)
    .slice(0, limit);
}

export function slugify(value, fallback = "page") {
  const out = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\\/:*?"<>|#%&{}$!'@+`=~^;]+/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  const ascii = out.replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "");
  return (ascii || fallback).slice(0, 40);
}

export function faNumber(value) {
  return String(value).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

export function clamp(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
export function safeColor(value, fallback) {
  return HEX.test(String(value || "")) ? String(value) : fallback;
}

/** روشن/تیره کردن رنگ hex برای ساخت سایه و پس‌زمینه‌های ملایم */
export function mix(hex, target, amount = 0.5) {
  const parse = (h) => {
    let v = String(h || "").replace("#", "");
    if (v.length === 3) v = v.split("").map((c) => c + c).join("");
    if (!/^[0-9a-f]{6}$/i.test(v)) return [0, 0, 0];
    return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16));
  };
  const a = parse(hex);
  const b = parse(target);
  const mixOne = (i) => Math.round(a[i] + (b[i] - a[i]) * amount);
  return "#" + [0, 1, 2].map((i) => mixOne(i).toString(16).padStart(2, "0")).join("");
}

export function luminance(hex) {
  const n = String(hex || "").replace("#", "");
  const v = n.length === 3 ? n.split("").map((c) => c + c).join("") : n;
  if (!/^[0-9a-f]{6}$/i.test(v)) return 0;
  const rgb = [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255);
  const lin = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

/** آدرس‌های ناامن (javascript:, vbscript:) هرگز در خروجی نمی‌آیند. */
export function safeUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (/^(https?:\/\/|mailto:|tel:|#|\.\/|\/)/i.test(raw)) {
    if (/^https?:\/\//i.test(raw)) {
      try {
        const url = new URL(raw);
        if (!/^https?:$/.test(url.protocol)) return "";
        return url.toString();
      } catch (error) {
        return "";
      }
    }
    return raw;
  }
  return "";
}

/** شماره تلفن برای لینک tel: — فقط رقم و + */
export function telHref(value) {
  const digits = String(value || "").replace(/[^\d+]/g, "");
  return digits.length >= 5 ? `tel:${digits}` : "";
}

export function waHref(value, fallbackText = "") {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const digits = raw.replace(/[^\d]/g, "");
  if (digits.length >= 8) return `https://wa.me/${digits}${fallbackText ? `?text=${encodeURIComponent(fallbackText)}` : ""}`;
  return safeUrl(raw);
}

/** فقط data URL تصویری مجاز است */
export function isImageDataUrl(value) {
  return /^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=\s]+$/i.test(String(value || "").slice(0, 2000000));
}

export function dataUrlInfo(dataUrl) {
  const match = String(dataUrl || "").match(/^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,([A-Za-z0-9+/=]+)$/i);
  if (!match) return null;
  const subtype = match[1].toLowerCase().replace("jpeg", "jpg");
  const ext = subtype === "svg+xml" ? "svg" : subtype;
  const bytes = Math.floor((match[2].length * 3) / 4);
  return { mime: `image/${subtype}`, ext, bytes, base64: match[2] };
}
