/* اعتبارسنجی ورودی با Zod */

import { badRequest } from "../utils/errors.js";

function issues(error) {
  return error.issues.slice(0, 12).map((issue) => ({
    path: issue.path.join("."),
    message: issue.message
  }));
}

export function validateBody(schema) {
  return function validate(req, res, next) {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      return next(badRequest("اطلاعات ارسال‌شده معتبر نیست. فیلدهای مشخص‌شده را بررسی کنید.", "validation_error", issues(result.error)));
    }
    req.body = result.data;
    return next();
  };
}

export function validateQuery(schema) {
  return function validate(req, res, next) {
    const result = schema.safeParse(req.query ?? {});
    if (!result.success) {
      return next(badRequest("پارامترهای درخواست معتبر نیستند.", "validation_error", issues(result.error)));
    }
    req.validatedQuery = result.data;
    return next();
  };
}

export function validateId(param = "id") {
  return function check(req, res, next) {
    const value = String(req.params[param] || "");
    if (!/^[A-Za-z0-9_-]{6,80}$/.test(value)) {
      return next(badRequest("شناسهٔ درخواستی معتبر نیست.", "invalid_id"));
    }
    return next();
  };
}
