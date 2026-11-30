/* مدیریت خطا — پیام عمومی برای خطاهای ناشناخته */

import { AppError } from "../utils/errors.js";
import { config } from "../config/index.js";

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: { code: "not_found", message: "این مسیر وجود ندارد." }
  });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof AppError) {
    return res.status(error.status).json({
      success: false,
      error: {
        code: error.code,
        message: error.message,
        ...(error.details ? { details: error.details } : {})
      }
    });
  }

  if (error?.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      error: { code: "payload_too_large", message: "حجم درخواست بیش از حد مجاز است." }
    });
  }

  if (error?.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      success: false,
      error: { code: "file_too_large", message: "حجم فایل بیش از حد مجاز است." }
    });
  }

  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({
      success: false,
      error: { code: "invalid_json", message: "ساختار JSON درخواست معتبر نیست." }
    });
  }

  if (config.logLevel !== "silent") {
    console.error(`[error] ${req.method} ${req.originalUrl}`, error?.stack || error);
  }
  return res.status(500).json({
    success: false,
    error: { code: "internal_error", message: "خطای غیرمنتظره در سرور. لطفاً بعداً تلاش کنید." }
  });
}
