/* خطاهای کنترل‌شدهٔ API — پیام فارسی، بدون افشای جزئیات داخلی */

export class AppError extends Error {
  constructor(message, { status = 400, code = "bad_request", details } = {}) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.details = details;
    this.expose = true;
  }
}

export const badRequest = (message, code = "bad_request", details) =>
  new AppError(message, { status: 400, code, details });
export const unauthorized = (message = "برای این کار باید وارد حساب خود شوید.", code = "unauthorized") =>
  new AppError(message, { status: 401, code });
export const forbidden = (message = "دسترسی به این بخش برای شما مجاز نیست.", code = "forbidden") =>
  new AppError(message, { status: 403, code });
export const notFound = (message = "موردی پیدا نشد.", code = "not_found") =>
  new AppError(message, { status: 404, code });
export const conflict = (message, code = "conflict") => new AppError(message, { status: 409, code });
export const tooMany = (message = "تعداد درخواست‌ها زیاد بود. کمی بعد تلاش کنید.", code = "rate_limited") =>
  new AppError(message, { status: 429, code });
export const tooLarge = (message = "حجم درخواست بیش از حد مجاز است.", code = "payload_too_large") =>
  new AppError(message, { status: 413, code });

/** پوشش خطاهای async — بدون نیاز به try/catch تکراری */
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
