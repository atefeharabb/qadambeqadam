/* انتخاب لایهٔ داده: PostgreSQL (Prisma) یا فایل محلی برای توسعه/تست */

import { config } from "../config/index.js";
import { createJsonStore } from "./json-store.js";
import { createPrismaStore } from "./prisma-store.js";
import { TEMPLATES } from "../../../engine/catalog.js";
import { hashPassword } from "../utils/security.js";

let storePromise = null;

export function templateRows() {
  return TEMPLATES.map((template) => ({
    id: template.id,
    name: template.name,
    slug: template.id,
    category: template.category,
    description: template.description,
    previewImage: null,
    configuration: {
      nameFa: template.nameFa,
      palette: template.palette,
      layout: template.layout,
      businessTypes: template.businessTypes,
      styles: template.styles,
      pages: template.pages,
      features: template.features
    },
    isActive: true
  }));
}

async function init() {
  const store = config.databaseUrl ? await createPrismaStore() : await createJsonStore(config.dataFile);
  await store.templates.upsertMany(templateRows());
  await ensureAdmin(store);
  return store;
}

async function ensureAdmin(store) {
  if (!config.admin.email || !config.admin.password) return;
  const email = config.admin.email;
  const existing = await store.users.findByEmail(email);
  if (existing) {
    if (existing.role !== "ADMIN") await store.users.update(existing.id, { role: "ADMIN", active: true });
    return;
  }
  await store.users.create({
    name: config.admin.name,
    email,
    passwordHash: await hashPassword(config.admin.password),
    role: "ADMIN"
  });
}

export function getStore() {
  if (!storePromise) storePromise = init();
  return storePromise;
}

export async function closeStore() {
  if (!storePromise) return;
  const store = await storePromise;
  storePromise = null;
  if (store.kind === "prisma" && store.disconnect) await store.disconnect();
}
