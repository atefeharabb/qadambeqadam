import { asyncHandler } from "../utils/errors.js";
import { systemStatus } from "../services/admin.service.js";
import { TEMPLATES } from "../../../engine/catalog.js";

export const health = asyncHandler(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json({
    ok: true,
    service: "qadam-be-qadam-api",
    version: "2.0.0",
    ai: false,
    engine: { templates: TEMPLATES.length },
    database: { mode: req.store.kind },
    time: new Date().toISOString()
  });
});

export const status = asyncHandler(async (req, res) => {
  const stats = systemStatus(req.store, req.storage, req.app.locals.startedAt || Date.now());
  res.setHeader("Cache-Control", "no-store");
  res.json({ success: true, ...stats });
});
