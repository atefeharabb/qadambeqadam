/* محیط تست: ذخیره‌سازی موقت و تنظیمات امن */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const dir = path.join(os.tmpdir(), `qadam-test-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
fs.mkdirSync(dir, { recursive: true });

process.env.NODE_ENV = "test";
process.env.LOG_LEVEL = "silent";
process.env.DATA_FILE = path.join(dir, "db.json");
process.env.STORAGE_PATH = path.join(dir, "storage");
process.env.DATABASE_URL = "";
process.env.JWT_SECRET = "test-secret-please-change-0123456789abcdef";
process.env.BCRYPT_ROUNDS = "4";
process.env.RATE_LIMIT_PER_MINUTE = "10000";
process.env.AUTH_RATE_LIMIT_PER_MINUTE = "10000";
process.env.ADMIN_EMAIL = "";
process.env.ADMIN_PASSWORD = "";
process.env.UPLOAD_TEST_DIR = dir;
