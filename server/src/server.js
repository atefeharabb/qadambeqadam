/* نقطهٔ شروع سرور */

import { createApp } from "./app.js";
import { config } from "./config/index.js";
import { closeStore } from "./db/index.js";

const log = (message) => {
  if (config.logLevel !== "silent") console.log(`[${new Date().toISOString()}] ${message}`);
};

const app = await createApp();
const server = app.listen(config.port, config.host, () => {
  log(`Qadam API on http://${config.host}:${config.port} — store=${app.locals.store.kind}`);
});

function shutdown(signal) {
  log(`shutting down (${signal})`);
  server.close(async () => {
    await closeStore().catch(() => {});
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 5000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

export { app, server };
