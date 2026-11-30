import { asyncHandler } from "../utils/errors.js";
import { listTemplates, getTemplate, recommendFor, templatePreviewHtml } from "../services/template.service.js";
import { findTemplate } from "../../../engine/catalog.js";
import { notFound } from "../utils/errors.js";

export const list = asyncHandler(async (req, res) => {
  const includeInactive = req.user?.role === "ADMIN" && req.query.includeInactive === "1";
  const templates = await listTemplates(req.store, { includeInactive });
  res.setHeader("Cache-Control", "public, max-age=120");
  res.json({ success: true, count: templates.length, templates });
});

export const detail = asyncHandler(async (req, res) => {
  const template = await getTemplate(req.store, req.params.id);
  res.json({ success: true, template });
});

export const recommend = asyncHandler(async (req, res) => {
  const result = await recommendFor(req.store, req.body);
  res.json({ success: true, ...result });
});

export const preview = asyncHandler(async (req, res) => {
  if (!findTemplate(req.params.id)) throw notFound("این قالب پیدا نشد.", "template_not_found");
  const html = templatePreviewHtml(req.params.id);
  res.setHeader("Cache-Control", "public, max-age=300");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.type("html").send(html);
});
