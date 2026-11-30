/* سرور قدم‌به‌قدم — Express، مسیرهای API و سرو کردن فرانت‌اند استاتیک */

import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadConfig, publicHealth } from "./config.js";
import { createRateLimiter, createStore } from "./store.js";
import { AIError, probeProvider, runJson } from "./ai.js";
import { generateMessages, refineMessages } from "./prompt.js";
import {
  ensureCredit,
  extractTitle,
  htmlBytes,
  substituteAssets,
  validateAsset,
  validateHtml
} from "./html.js";

const config = loadConfig();
const store = createStore({
  generatePerSession: config.limits.generatePerSession,
  refinePerSession: config.limits.refinePerSession,
  generatePerIp: config.limits.generatePerIp,
  refinePerIp: config.limits.refinePerIp,
  windowHours: config.limits.windowHours
});

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);

const here = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(here, "..", "..");

/* ---------- ابزارها ---------- */

function log(level, message, extra) {
  if (config.logLevel === "silent") return;
  const line = `[${new Date().toISOString()}] ${level.toUpperCase()} ${message}`;
  if (extra) console.log(line, extra);
  else console.log(line);
}

function sessionId(req) {
  const raw = String(req.header("x-qadam-session") || "").trim();
  return /^[A-Za-z0-9_-]{8,64}$/.test(raw) ? raw : "";
}

function clientIp(req) {
  return String(req.ip || req.socket?.remoteAddress || "");
}

function fail(res, status, code, message, detail) {
  const payload = { success: false, error: { code, message } };
  if (detail) payload.error.detail = String(detail).slice(0, 300);
  return res.status(status).json(payload);
}

function originAllowed(origin) {
  if (!origin) return true;
  if (config.origins.length === 0) {
    // به‌صورت پیش‌فرض فقط همان دامنه و localhost
    return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  }
  return config.origins.includes(origin);
}

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");

  const origin = req.header("origin");
  if (origin && originAllowed(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Qadam-Session");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Max-Age", "600");
  }
  if (req.method === "OPTIONS") return res.status(204).end();
  return next();
});

app.use(express.json({ limit: config.limits.bodyBytes }));

/* ---------- API ---------- */

app.get("/api/health", async (req, res) => {
  const health = publicHealth(config);
  if (String(req.query.probe || "") === "1") {
    health.provider = await probeProvider(config);
  }
  res.setHeader("Cache-Control", "no-store");
  res.json(health);
});

app.get("/api/quota", (req, res) => {
  const id = sessionId(req);
  res.setHeader("Cache-Control", "no-store");
  res.json({
    success: true,
    generate: store.remaining("generate", id, "") ,
    refine: store.remaining("refine", id, ""),
    windowHours: config.limits.windowHours
  });
});

app.use("/api", createRateLimiter(config.limits.requestsPerMinute));

function normalizeAssets(input) {
  const list = Array.isArray(input) ? input : [];
  if (list.length > config.limits.maxAssets) {
    throw new AIError(
      "too_many_images",
      `حداکثر ${config.limits.maxAssets} تصویر می‌توانی بارگذاری کنی.`,
      413
    );
  }
  return list.map((item) => {
    const role = String(item?.role || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 32);
    const dataUrl = String(item?.dataUrl || "");
    if (!role) throw new AIError("bad_asset", "نقش تصویر نامعتبر است.", 400);
    const check = validateAsset(dataUrl, config.limits.maxAssetKb);
    if (!check.ok) throw new AIError("bad_asset", check.message, 400);
    return { role, name: String(item?.name || role).slice(0, 80), dataUrl };
  });
}

app.post("/api/generate", async (req, res) => {
  const brief = req.body?.brief;
  if (!brief || typeof brief !== "object") {
    return fail(res, 400, "missing_brief", "اطلاعات فرم ارسال نشد.");
  }
  const siteName = String(brief.siteName || brief.brandName || "").trim();
  const subject = String(brief.subject || "").trim();
  if (siteName.length < 2 && subject.length < 3) {
    return fail(res, 400, "invalid_brief", "نام سایت و موضوع سایت را کامل کن.");
  }
  if (JSON.stringify(brief).length > 40000) {
    return fail(res, 413, "brief_too_large", "اطلاعات فرم بیش از حد بزرگ است.");
  }
  if (!config.ai.configured) {
    return fail(res, 503, "ai_not_configured", "سرویس هوش مصنوعی هنوز روی سرور تنظیم نشده است.");
  }

  const id = sessionId(req);
  const ip = clientIp(req);
  const quota = store.check("generate", id, ip);
  if (!quota.allowed) {
    const message =
      quota.reason === "ip-quota"
        ? "سهمیهٔ ساخت سایت از این شبکه تمام شده است. بعداً تلاش کن."
        : "سهمیهٔ ساخت سایتت برای این بازهٔ زمانی تمام شده است.";
    return fail(res, 429, "quota_exceeded", message);
  }

  let assets;
  try {
    assets = normalizeAssets(req.body?.images);
  } catch (error) {
    return fail(res, error.status || 400, error.code || "bad_asset", error.message);
  }

  const started = Date.now();
  store.consume("generate", id, ip);

  try {
    const { result, usage, truncated } = await runJson(config, generateMessages({ ...brief, assets }));
    let html = substituteAssets(result.html, assets);
    const check = validateHtml(html, config.limits.maxHtmlKb);
    if (!check.ok) {
      throw new AIError(check.code, check.message, truncated ? 502 : 422);
    }
    html = ensureCredit(html, config.branding);
    const finalCheck = validateHtml(html, config.limits.maxHtmlKb + 20);
    if (!finalCheck.ok) throw new AIError(finalCheck.code, finalCheck.message, 502);

    log("info", "generate ok", {
      ms: Date.now() - started,
      bytes: htmlBytes(html),
      tokens: usage.total_tokens
    });

    res.setHeader("Cache-Control", "no-store");
    return res.json({
      success: true,
      siteName: result.siteName || siteName || extractTitle(html) || "سایت من",
      description: result.description || "",
      html,
      suggestions: result.suggestions || [],
      meta: {
        bytes: finalCheck.bytes,
        tokens: usage.total_tokens || null,
        ms: Date.now() - started,
        remaining: store.remaining("generate", id, ip)
      }
    });
  } catch (error) {
    // در صورت خطا سهمیهٔ مصرف‌شده برمی‌گردد
    store.consume("generate", id, ip, -1);
    const status = error instanceof AIError ? error.status : 500;
    log("error", "generate failed", { code: error.code, message: error.message });
    return fail(
      res,
      status,
      error.code || "internal_error",
      error.message || "ساخت سایت ناموفق بود.",
      error.detail
    );
  }
});

app.post("/api/refine", async (req, res) => {
  const html = String(req.body?.html || "");
  const request = String(req.body?.request || "").trim();
  const brief = req.body?.brief && typeof req.body.brief === "object" ? req.body.brief : {};

  if (!html) return fail(res, 400, "missing_html", "نسخهٔ فعلی سایت ارسال نشد.");
  if (htmlBytes(html) > config.limits.maxHtmlKb * 1024) {
    return fail(res, 413, "html_too_large", "حجم سایت فعلی بیش از حد مجاز است.");
  }
  if (request.length < 3) {
    return fail(res, 400, "empty_request", "تغییر موردنظرت را بنویس (حداقل ۳ حرف).");
  }
  if (request.length > 2000) {
    return fail(res, 413, "request_too_long", "درخواست خیلی طولانی است؛ آن را کوتاه‌تر کن.");
  }
  if (!config.ai.configured) {
    return fail(res, 503, "ai_not_configured", "سرویس هوش مصنوعی هنوز روی سرور تنظیم نشده است.");
  }

  const id = sessionId(req);
  const ip = clientIp(req);
  const quota = store.check("refine", id, ip);
  if (!quota.allowed) {
    return fail(res, 429, "quota_exceeded", "سهمیهٔ اصلاح سایت برای این بازهٔ زمانی تمام شده است.");
  }

  const started = Date.now();
  store.consume("refine", id, ip);

  try {
    const { result } = await runJson(config, refineMessages(html, request, brief));
    let next = substituteAssets(result.html || html, []);
    const check = validateHtml(next, config.limits.maxHtmlKb);
    if (!check.ok) throw new AIError(check.code, check.message, 422);
    next = ensureCredit(next, config.branding);

    log("info", "refine ok", { ms: Date.now() - started, bytes: htmlBytes(next) });
    res.setHeader("Cache-Control", "no-store");
    return res.json({
      success: true,
      html: next,
      description: result.description || "",
      suggestions: result.suggestions || [],
      meta: { bytes: htmlBytes(next), ms: Date.now() - started, remaining: store.remaining("refine", id, ip) }
    });
  } catch (error) {
    store.consume("refine", id, ip, -1);
    const status = error instanceof AIError ? error.status : 500;
    log("error", "refine failed", { code: error.code, message: error.message });
    return fail(res, status, error.code || "internal_error", error.message || "اصلاح سایت ناموفق بود.");
  }
});

app.use("/api", (req, res) => fail(res, 404, "not_found", "این مسیر API وجود ندارد."));

/* ---------- فرانت‌اند استاتیک (فقط فایل‌های مجاز) ---------- */

const STATIC_FILES = new Set([
  "/index.html",
  "/app.js",
  "/ai.js",
  "/config.js",
  "/styles.css",
  "/ai.css",
  "/sw.js",
  "/manifest.json",
  "/icon.svg"
]);

app.get("/", (req, res) => res.sendFile(path.join(frontendDir, "index.html")));

app.get("*", (req, res, next) => {
  if (!STATIC_FILES.has(req.path)) return next();
  const type = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml"
  }[path.extname(req.path)];
  if (type) res.setHeader("Content-Type", type);
  res.setHeader("Cache-Control", "no-cache");
  return res.sendFile(path.join(frontendDir, req.path));
});

app.use((req, res) => {
  res.status(404).send("صفحه پیدا نشد.");
});

app.use((error, req, res, next) => {
  if (error?.type === "entity.too.large") {
    return fail(res, 413, "payload_too_large", "حجم درخواست بیش از حد مجاز است.");
  }
  if (error instanceof SyntaxError && "body" in error) {
    return fail(res, 400, "invalid_json", "ساختار JSON درخواست معتبر نیست.");
  }
  log("error", "unhandled", { message: error?.message });
  return fail(res, 500, "internal_error", "خطای غیرمنتظره در سرور.");
});

const server = app.listen(config.port, "0.0.0.0", () => {
  log("info", `Qadam server on :${config.port}`, {
    aiConfigured: config.ai.configured,
    provider: config.ai.baseUrl
  });
});

setInterval(() => store.sweep(), 10 * 60 * 1000).unref();

function shutdown(signal) {
  log("info", `shutting down (${signal})`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 5000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

export { app, server, store };
