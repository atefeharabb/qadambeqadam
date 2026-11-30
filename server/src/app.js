/* برنامهٔ Express — امنیت، CORS، محدودیت‌ها، API و سرو فایل‌های فرانت‌اند */

import express from "express";
import path from "node:path";
import helmet from "helmet";
import cors from "cors";
import { config } from "./config/index.js";
import { getStore } from "./db/index.js";
import { createStorage } from "./storage/index.js";
import { attachUser } from "./middleware/auth.js";
import { errorHandler, notFoundHandler } from "./middleware/error.js";
import apiRoutes from "./routes/index.js";

const FRONTEND_FILES = new Set([
  "index.html",
  "studio.css",
  "ai.css",
  "app.js",
  "styles.css",
  "config.js",
  "sw.js",
  "manifest.json",
  "icon.svg",
  "logo.svg",
  "logo-light.svg"
]);

function localOrigin(origin) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

export async function createApp({ store, storage } = {}) {
  const db = store || (await getStore());
  const disk = storage || createStorage(config.storagePath);
  await disk.ensure();

  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.locals.store = db;
  app.locals.storage = disk;
  app.locals.startedAt = Date.now();

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: "cross-origin" },
      crossOriginEmbedderPolicy: false
    })
  );

  const allowed = new Set(config.allowedOrigins);
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (localOrigin(origin) || allowed.has(origin.replace(/\/+$/, ""))) return callback(null, true);
        return callback(null, false);
      },
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
      exposedHeaders: ["X-Site-Version"],
      maxAge: 600
    })
  );

  app.use(express.json({ limit: config.security.jsonLimit }));
  app.use(express.urlencoded({ extended: false, limit: "64kb" }));

  app.use((req, res, next) => {
    req.store = db;
    req.storage = disk;
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });

  app.use(attachUser(db));

  app.use("/api", apiRoutes);
  app.use("/api", notFoundHandler);

  /* فایل‌های فرانت‌اند: فقط فایل‌های عمومی، بدون دسترسی به سورس سرور */
  const frontendDir = config.frontendDir;
  app.use("/engine", express.static(path.join(frontendDir, "engine"), { maxAge: "1h", fallthrough: true }));
  app.use("/studio", express.static(path.join(frontendDir, "studio"), { maxAge: "1h", fallthrough: true }));
  app.use("/vendor", express.static(path.join(frontendDir, "vendor"), { maxAge: "7d", fallthrough: true }));

  app.get("/", (req, res) => res.sendFile(path.join(frontendDir, "index.html")));

  app.get("/:file", (req, res, next) => {
    const file = String(req.params.file || "");
    if (!FRONTEND_FILES.has(file)) return next();
    res.setHeader("Cache-Control", "no-cache");
    return res.sendFile(path.join(frontendDir, file));
  });

  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.includes(".")) return next();
    return res.sendFile(path.join(frontendDir, "index.html"));
  });

  app.use((req, res) => {
    res.status(404).type("text/plain; charset=utf-8").send("صفحه پیدا نشد.");
  });

  app.use(errorHandler);
  return app;
}
