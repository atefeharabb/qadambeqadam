import { asyncHandler } from "../utils/errors.js";
import * as admin from "../services/admin.service.js";
import { listTemplates } from "../services/template.service.js";

export const overview = asyncHandler(async (req, res) => {
  const stats = await admin.overview(req.store, req.storage);
  res.setHeader("Cache-Control", "no-store");
  res.json({ success: true, ...stats });
});

export const users = asyncHandler(async (req, res) => {
  const take = Math.min(100, Math.max(1, Number(req.query.take) || 50));
  const skip = Math.max(0, Number(req.query.skip) || 0);
  const search = typeof req.query.search === "string" ? req.query.search.slice(0, 80) : "";
  const result = await admin.listUsers(req.store, { take, skip, search });
  res.json({ success: true, ...result });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await admin.updateUser(req.store, req.user, req.params.id, req.body);
  res.json({ success: true, user });
});

export const logs = asyncHandler(async (req, res) => {
  const take = Math.min(200, Math.max(1, Number(req.query.take) || 100));
  const skip = Math.max(0, Number(req.query.skip) || 0);
  const action = typeof req.query.action === "string" ? req.query.action.slice(0, 60) : undefined;
  const rows = await admin.listLogs(req.store, { take, skip, action });
  res.json({ success: true, logs: rows });
});

export const templates = asyncHandler(async (req, res) => {
  const rows = await listTemplates(req.store, { includeInactive: true });
  res.json({ success: true, templates: rows });
});

export const toggleTemplate = asyncHandler(async (req, res) => {
  const result = await admin.setTemplateActive(req.store, req.user, req.params.id, Boolean(req.body.isActive));
  res.json({ success: true, template: result });
});
