/* همگام‌سازی قالب‌ها و ساخت مدیر اولیه: npm run db:seed */

import { getStore, closeStore } from "./index.js";
import { config } from "../config/index.js";

const store = await getStore();
console.log(`[seed] store=${store.kind}`);
console.log(`[seed] templates=${await store.templates.count()}`);
console.log(`[seed] users=${await store.users.count()}`);
console.log(`[seed] adminEmail=${config.admin.email || "(not set)"}`);
await closeStore();
