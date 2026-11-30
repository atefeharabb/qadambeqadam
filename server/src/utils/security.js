/* رمزنگاری رمز عبور و توکن JWT */

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import { config } from "../config/index.js";

export async function hashPassword(password) {
  return bcrypt.hash(password, config.security.bcryptRounds);
}

export async function verifyPassword(password, hash) {
  if (!hash) return false;
  try {
    return await bcrypt.compare(password, hash);
  } catch (error) {
    return false;
  }
}

export function signToken(user, { guest = false } = {}) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      tv: user.tokenVersion ?? 0,
      guest
    },
    config.jwt.secret,
    {
      expiresIn: guest ? config.jwt.guestExpiresIn : config.jwt.expiresIn,
      issuer: "qadam-be-qadam",
      audience: "qadam-api"
    }
  );
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, config.jwt.secret, { issuer: "qadam-be-qadam", audience: "qadam-api" });
  } catch (error) {
    return null;
  }
}

export function randomId(bytes = 16) {
  return crypto.randomBytes(bytes).toString("hex");
}

export function randomPassword() {
  return crypto.randomBytes(24).toString("base64url");
}

/** مقایسهٔ ثابت‌زمان برای رشته‌های حساس */
export function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}
