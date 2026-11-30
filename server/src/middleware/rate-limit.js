/* محدودیت نرخ درخواست */

import rateLimit from "express-rate-limit";
import { config } from "../config/index.js";

const message = (text) => ({
  success: false,
  error: { code: "rate_limited", message: text }
});

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: config.security.rateLimitPerMinute,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (req, res) => res.status(429).json(message("تعداد درخواست‌ها زیاد بود. یک دقیقه بعد دوباره تلاش کنید."))
});

export const authLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: config.security.authRateLimitPerMinute,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: (req, res) => res.status(429).json(message("تلاش‌های ورود زیاد بود. چند دقیقه بعد تلاش کنید."))
});

export const generateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 12,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (req, res) => res.status(429).json(message("تعداد ساخت سایت زیاد بود. کمی صبر کنید."))
});
