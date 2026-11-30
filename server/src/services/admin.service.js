/* پنل مدیریت: آمار، کاربران، قالب‌ها، گزارش‌ها و وضعیت سیستم */

import { config } from "../config/index.js";
import { badRequest, forbidden, notFound } from "../utils/errors.js";
import { TEMPLATES } from "../../../engine/catalog.js";

export async function overview(store, storage) {
  const [users, projects, generated, templates, activeTemplates, uploads, usage, storageBytes] = await Promise.all([
    store.users.count(),
    store.projects.count(),
    store.websites.count(),
    store.templates.count(),
    store.templates.countActive(),
    store.uploads.count(),
    store.usage.countByAction(),
    storage.size().catch(() => 0)
  ]);
  const guests = await store.users.countByRole("GUEST");
  return {
    users: { total: users, guests, registered: users - guests },
    projects,
    generatedWebsites: generated,
    templates: { total: templates, active: activeTemplates, engine: TEMPLATES.length },
    uploads,
    storageBytes,
    usage,
    mode: store.kind
  };
}

export async function listUsers(store, { take = 50, skip = 0, search = "" } = {}) {
  const rows = await store.users.list({ take, skip, search });
  const out = [];
  for (const user of rows) {
    out.push({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      active: user.active,
      createdAt: user.createdAt,
      projects: await store.projects.countByUser(user.id),
      uploads: await store.uploads.countByUser(user.id)
    });
  }
  return { users: out, total: await store.users.count() };
}

export async function updateUser(store, currentUser, id, patch) {
  const row = await store.users.findById(id);
  if (!row) throw notFound("کاربر پیدا نشد.", "user_not_found");
  if (row.id === currentUser.id && patch.role && patch.role !== "ADMIN") {
    throw badRequest("نمی‌توانید نقش مدیر خودتان را تغییر دهید.", "self_demote");
  }
  if (row.id === currentUser.id && patch.active === false) {
    throw badRequest("نمی‌توانید حساب خودتان را غیرفعال کنید.", "self_disable");
  }
  const updated = await store.users.update(id, patch);
  await store.usage.log({ userId: currentUser.id, action: "admin.user_update", meta: { target: id, patch } });
  return {
    id: updated.id,
    name: updated.name,
    email: updated.email,
    role: updated.role,
    active: updated.active
  };
}

export async function listLogs(store, { take = 100, skip = 0, action } = {}) {
  const rows = await store.usage.list({ take, skip, action });
  return rows.map((row) => ({
    id: row.id,
    userId: row.userId,
    action: row.action,
    projectId: row.projectId,
    meta: row.meta || null,
    createdAt: row.createdAt
  }));
}

export async function setTemplateActive(store, adminUser, id, isActive) {
  const row = await store.templates.findById(id);
  if (!row) throw notFound("قالب پیدا نشد.", "template_not_found");
  const updated = await store.templates.setActive(id, isActive);
  await store.usage.log({
    userId: adminUser.id,
    action: "admin.template_toggle",
    meta: { templateId: id, isActive: Boolean(isActive) }
  });
  return { id: updated.id, isActive: updated.isActive };
}

export function systemStatus(store, storage, startedAt) {
  const memory = process.memoryUsage();
  return {
    ok: true,
    version: "2.0.0",
    env: config.env,
    database: {
      mode: store.kind,
      configured: Boolean(config.databaseUrl)
    },
    storage: {
      path: "STORAGE_PATH",
      writable: true
    },
    engine: {
      templates: TEMPLATES.length,
      ai: false
    },
    uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
    memoryMb: Math.round(memory.rss / 1024 / 1024),
    node: process.version
  };
}

export async function adminStatsGuarded(store, adminUser) {
  if (adminUser.role !== "ADMIN") throw forbidden("این بخش فقط برای مدیر سیستم است.");
  return store.usage.count();
}
