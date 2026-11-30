/* احراز هویت: توکن Bearer، بررسی نسخهٔ توکن و نقش */

import { verifyToken } from "../utils/security.js";
import { forbidden, unauthorized } from "../utils/errors.js";

function bearer(req) {
  const header = String(req.headers.authorization || "");
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : "";
}

export function attachUser(store) {
  return async function attach(req, res, next) {
    const token = bearer(req);
    if (!token) return next();
    const payload = verifyToken(token);
    if (!payload || !payload.sub) return next();
    const user = await store.users.findById(payload.sub).catch(() => null);
    if (!user || !user.active) return next();
    if (Number(payload.tv || 0) !== Number(user.tokenVersion || 0)) return next();
    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isGuest: user.role === "GUEST"
    };
    req.auth = payload;
    return next();
  };
}

export function requireUser(req, res, next) {
  if (!req.user) return next(unauthorized());
  return next();
}

export function requireAdmin(req, res, next) {
  if (!req.user) return next(unauthorized());
  if (req.user.role !== "ADMIN") return next(forbidden("این بخش فقط برای مدیر سیستم است.", "admin_only"));
  return next();
}

/** موضوع پروژه متعلق به کاربر جاری باشد */
export function ownsProject(project, user) {
  return Boolean(project && user && project.userId === user.id);
}
