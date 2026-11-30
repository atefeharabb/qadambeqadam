import fs from "node:fs/promises";
import { asyncHandler, forbidden, notFound } from "../utils/errors.js";
import { saveUpload, deleteUpload, listUserUploads } from "../services/upload.service.js";

export const create = asyncHandler(async (req, res) => {
  const projectId = typeof req.body?.projectId === "string" ? req.body.projectId : "";
  const result = await saveUpload({
    store: req.store,
    storage: req.storage,
    user: req.user,
    file: req.file,
    projectId
  });
  res.status(201).json({ success: true, upload: result });
});

export const list = asyncHandler(async (req, res) => {
  const uploads = await listUserUploads(req.store, req.user);
  res.json({
    success: true,
    uploads: uploads.map((row) => ({
      id: row.id,
      mime: row.mime,
      size: row.size,
      url: `/api/uploads/${row.id}`,
      createdAt: row.createdAt
    }))
  });
});

export const serve = asyncHandler(async (req, res) => {
  const row = await req.store.uploads.findById(req.params.id);
  if (!row) throw notFound("تصویر پیدا نشد.", "upload_not_found");
  if (row.userId !== req.user.id) throw forbidden("دسترسی به این تصویر مجاز نیست.", "upload_forbidden");
  const absolute = req.storage.resolve(row.path);
  const buffer = await fs.readFile(absolute).catch(() => null);
  if (!buffer) throw notFound("فایل تصویر پیدا نشد.");
  res.setHeader("Content-Type", row.mime);
  res.setHeader("Content-Length", String(buffer.length));
  res.setHeader("Cache-Control", "private, max-age=600");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.send(buffer);
});

export const remove = asyncHandler(async (req, res) => {
  const result = await deleteUpload({ store: req.store, storage: req.storage, user: req.user, id: req.params.id });
  res.json({ success: true, ...result });
});
