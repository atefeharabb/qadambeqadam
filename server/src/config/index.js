/* پیکربندی سرور — همهٔ مقادیر از Environment Variables خوانده می‌شود.
   هیچ کلید یا رمزی در سورس نیست. */

import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const serverRoot = path.resolve(here, "..", "..");

function toInt(value, fallback, min, max) {
  const n = Number.parseInt(String(value ?? ""), 10);
  if (!Number.isFinite(n)) return fallback;
  if (min !== undefined && n < min) return min;
  if (max !== undefined && n > max) return max;
  return n;
}

function originList(value) {
  return String(value || "")
    .split(",")
    .map((item) => item.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

export function loadConfig(env = process.env) {
  const storagePath = path.resolve(serverRoot, String(env.STORAGE_PATH || "storage"));
  return {
    env: String(env.NODE_ENV || "development"),
    port: toInt(env.PORT, 8080, 1, 65535),
    host: String(env.HOST || "0.0.0.0"),
    databaseUrl: String(env.DATABASE_URL || "").trim(),
    dataFile: path.resolve(serverRoot, String(env.DATA_FILE || "data/db.json")),
    jwt: {
      secret: String(env.JWT_SECRET || "dev-only-insecure-secret-change-me"),
      expiresIn: String(env.JWT_EXPIRES_IN || "7d"),
      guestExpiresIn: String(env.GUEST_EXPIRES_IN || "12h")
    },
    security: {
      bcryptRounds: toInt(env.BCRYPT_ROUNDS, 10, 4, 15),
      rateLimitPerMinute: toInt(env.RATE_LIMIT_PER_MINUTE, 120, 10, 2000),
      authRateLimitPerMinute: toInt(env.AUTH_RATE_LIMIT_PER_MINUTE, 20, 3, 200),
      jsonLimit: String(env.JSON_LIMIT || "4mb"),
      maxUploadMb: toInt(env.MAX_UPLOAD_MB, 5, 1, 20),
      maxUploadsPerUser: toInt(env.MAX_UPLOADS_PER_USER, 60, 5, 500),
      maxProjectsPerUser: toInt(env.MAX_PROJECTS_PER_USER, 40, 1, 500),
      maxProjectsPerGuest: toInt(env.MAX_PROJECTS_PER_GUEST, 2, 1, 20),
      maxUploadsPerRequest: toInt(env.MAX_UPLOADS_PER_REQUEST, 1, 1, 6)
    },
    storagePath,
    frontendDir: path.resolve(serverRoot, String(env.FRONTEND_DIR || "..")),
    allowedOrigins: originList(env.ALLOWED_ORIGINS || env.FRONTEND_URL),
    branding: {
      siteUrl: String(env.QADAM_SITE_URL || "https://atefeharabb.github.io/qadambeqadam/"),
      velnixUrl: String(env.VELNIX_SITE_URL || "https://velnix.com")
    },
    admin: {
      email: String(env.ADMIN_EMAIL || "").trim().toLowerCase(),
      password: String(env.ADMIN_PASSWORD || ""),
      name: String(env.ADMIN_NAME || "مدیر قدم‌به‌قدم")
    },
    logLevel: String(env.LOG_LEVEL || "info")
  };
}

export const config = loadConfig();
