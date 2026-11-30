/* پردازش و اعتبارسنجی HTML تولیدشده، تزریق اعتبار برند و جایگذاری تصاویر */

const CREDIT_MARK = "qadam-credit";

const PLACEHOLDER_SVG =
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">' +
      '<rect width="640" height="420" fill="#eef0f8"/>' +
      '<circle cx="320" cy="180" r="52" fill="#dfe3f3"/>' +
      '<path d="M188 360l92-118 62 76 46-56 92 98z" fill="#cfd6ee"/>' +
      '<text x="320" y="392" text-anchor="middle" font-family="Tahoma,sans-serif" font-size="22" fill="#6b7280">تصویر نمونه</text>' +
      "</svg>"
  );

export function cleanModelText(raw) {
  let text = String(raw || "").replace(/\u0000/g, "").trim();
  if (text.startsWith("\uFEFF")) text = text.slice(1);
  return text;
}

/* مدل گاهی HTML را داخل بلوک کد می‌گذارد */
export function unwrapHtml(html) {
  let value = cleanModelText(html);
  const fence = value.match(/```(?:html|HTML)?\s*([\s\S]*?)```/);
  if (fence && /<html[\s>]/i.test(fence[1])) value = fence[1].trim();
  if (!/^<!doctype/i.test(value) && /<html[\s>]/i.test(value)) {
    value = value.slice(value.search(/<html[\s>]/i));
    value = "<!doctype html>\n" + value;
  }
  return value;
}

export function looksLikeHtml(value) {
  return /<html[\s>]/i.test(String(value || "")) && /<\/html>/i.test(String(value || ""));
}

export function htmlBytes(html) {
  return Buffer.byteLength(String(html || ""), "utf8");
}

export function extractTitle(html) {
  const match = String(html).match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return match ? match[1].replace(/\s+/g, " ").trim().slice(0, 160) : "";
}

export function extractDescription(html) {
  const match = String(html).match(
    /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i
  );
  return match ? match[1].replace(/\s+/g, " ").trim().slice(0, 300) : "";
}

function escapeAttr(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
  });
}

/* Footer ثابت برند — سرور تضمین می‌کند حتی اگر مدل آن را حذف کند */
export function creditFooter(branding) {
  const site = escapeAttr(branding.siteUrl);
  const velnix = escapeAttr(branding.velnixUrl);
  return [
    `<footer id="${CREDIT_MARK}" lang="fa" dir="rtl" style="margin:0;padding:22px 16px;text-align:center;font-family:Tahoma,Vazirmatn,system-ui,sans-serif;font-size:13px;line-height:2;color:#5c6379;background:#f6f7fc;border-top:1px solid #e4e7f2">`,
    `<span>طراحی و ساخته‌شده با <a href="${site}" target="_blank" rel="noopener" style="color:#4c3ecf;font-weight:700;text-decoration:none">قدم‌به‌قدم</a> | توسعه‌یافته توسط <a href="${velnix}" target="_blank" rel="noopener" style="color:#4c3ecf;font-weight:700;text-decoration:none">ولنیکس</a></span>`,
    `<br><span style="font-size:11px;color:#8790a8">Designed with Qadam Be Qadam | Powered by Velnix</span>`,
    `</footer>`
  ].join("");
}

export function ensureCredit(html, branding) {
  const value = String(html || "");
  if (value.includes(CREDIT_MARK)) return value;
  if (/<\/body>/i.test(value)) return value.replace(/<\/body>/i, creditFooter(branding) + "\n</body>");
  return value + "\n" + creditFooter(branding);
}

export function substituteAssets(html, assets = []) {
  const map = new Map();
  for (const asset of assets) {
    if (!asset || !asset.role) continue;
    map.set(String(asset.role).toLowerCase(), asset.dataUrl);
  }
  let out = String(html || "").replace(/\{\{\s*ASSET:([a-z0-9_-]+)\s*\}\}/gi, (full, role) => {
    const found = map.get(String(role).toLowerCase());
    return found || PLACEHOLDER_SVG;
  });
  // اگر مدل توکن را داخل src نگذاشته باشد، فقط جای خالی را پر می‌کنیم
  out = out.replace(/src=["']{2}/gi, `src="${PLACEHOLDER_SVG}"`);
  return out;
}

export function validateHtml(html, maxKb) {
  const value = String(html || "").trim();
  if (!value) return { ok: false, code: "empty_html", message: "خروجی هوش مصنوعی خالی بود." };
  if (!/^<!doctype/i.test(value) && !/^<html[\s>]/i.test(value)) {
    return { ok: false, code: "not_html", message: "خروجی یک فایل HTML کامل نبود." };
  }
  if (!/<\/html>/i.test(value)) {
    return { ok: false, code: "incomplete_html", message: "فایل HTML کامل نشد (خروجی ناقص است)." };
  }
  if (!/<body[\s>]/i.test(value)) {
    return { ok: false, code: "no_body", message: "فایل HTML بدنهٔ صفحه ندارد." };
  }
  const bytes = htmlBytes(value);
  if (bytes > maxKb * 1024) {
    return {
      ok: false,
      code: "html_too_large",
      message: `حجم خروجی از حد مجاز (${maxKb} کیلوبایت) بیشتر شد. درخواست را کوتاه‌تر کن.`
    };
  }
  return { ok: true, bytes };
}

/* فقط اجازهٔ تصاویر data: و مسیرهای نسبی/https را می‌دهیم */
export function validateAsset(dataUrl, maxKb) {
  const value = String(dataUrl || "");
  const match = value.match(/^data:(image\/(png|jpeg|jpg|webp|gif|svg\+xml));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return { ok: false, message: "فرمت تصویر پشتیبانی نمی‌شود." };
  const bytes = Math.floor((match[3].length * 3) / 4);
  if (bytes > maxKb * 1024) {
    return { ok: false, message: `حجم تصویر بیشتر از ${Math.round(maxKb / 1024)} مگابایت است.` };
  }
  return { ok: true, mime: match[1], bytes };
}
