/* ثبت‌نام، ورود، مهمان، تغییر رمز و مدیریت نشست */

import { config } from "../config/index.js";
import { conflict, forbidden, unauthorized } from "../utils/errors.js";
import { hashPassword, randomPassword, signToken, verifyPassword } from "../utils/security.js";

export function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isGuest: user.role === "GUEST",
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

export async function register(store, input) {
  const email = String(input.email).toLowerCase();
  const existing = await store.users.findByEmail(email);
  if (existing) throw conflict("این ایمیل قبلاً ثبت شده است. وارد شوید یا ایمیل دیگری بگذارید.", "email_taken");

  const total = await store.users.count();
  const isOwner = total === 0 && !config.admin.email;
  const isConfiguredAdmin = Boolean(config.admin.email && config.admin.email === email);
  const role = isOwner || isConfiguredAdmin ? "ADMIN" : "USER";

  const user = await store.users.create({
    name: input.name,
    email,
    passwordHash: await hashPassword(input.password),
    role
  });
  await store.usage.log({ userId: user.id, action: "auth.register", meta: { role } });
  return { user: publicUser(user), token: signToken(user) };
}

export async function login(store, input) {
  const user = await store.users.findByEmail(input.email);
  const ok = user ? await verifyPassword(input.password, user.passwordHash) : false;
  if (!user || !ok) throw unauthorized("ایمیل یا رمز عبور درست نیست.", "invalid_credentials");
  if (!user.active) throw forbidden("این حساب غیرفعال شده است. با پشتیبانی تماس بگیرید.", "account_disabled");
  if (user.role === "GUEST") throw unauthorized("حساب مهمان قابل ورود نیست؛ یک حساب واقعی بسازید.", "guest_login");
  await store.usage.log({ userId: user.id, action: "auth.login" });
  return { user: publicUser(user), token: signToken(user), mode: store.kind };
}

export async function guest(store, input = {}) {
  const passwordHash = await hashPassword(randomPassword());
  const user = await store.users.create({
    name: String(input.name || "کاربر مهمان").slice(0, 60),
    email: `guest_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}@guest.local`,
    passwordHash,
    role: "GUEST"
  });
  await store.usage.log({ userId: user.id, action: "auth.guest" });
  return {
    user: publicUser(user),
    token: signToken(user, { guest: true }),
    limits: { maxProjects: config.security.maxProjectsPerGuest }
  };
}

export async function me(store, user) {
  const projects = await store.projects.countByUser(user.id);
  const uploads = await store.uploads.countByUser(user.id);
  return {
    user: publicUser(user),
    stats: { projects, uploads },
    mode: store.kind
  };
}

export async function changePassword(store, user, input) {
  const row = await store.users.findById(user.id);
  if (!row) throw unauthorized();
  const ok = await verifyPassword(input.currentPassword, row.passwordHash);
  if (!ok) throw unauthorized("رمز فعلی درست نیست.", "wrong_password");
  const updated = await store.users.update(row.id, {
    passwordHash: await hashPassword(input.newPassword),
    tokenVersion: Number(row.tokenVersion || 0) + 1
  });
  await store.usage.log({ userId: user.id, action: "auth.change_password" });
  return { user: publicUser(updated), token: signToken(updated) };
}

export async function logout(store, user) {
  const row = await store.users.findById(user.id);
  if (row) {
    await store.users.update(row.id, { tokenVersion: Number(row.tokenVersion || 0) + 1 });
    await store.usage.log({ userId: user.id, action: "auth.logout" });
  }
  return { success: true };
}
