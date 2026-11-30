/* آپلود امن تصویر: بررسی نوع واقعی فایل، نام امن، ارتباط با کاربر و پروژه */

import { config } from "../config/index.js";
import { badRequest, forbidden, notFound, tooLarge } from "../utils/errors.js";

const SIGNATURES = [
  { mime: "image/png", ext: "png", test: (b) => b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  { mime: "image/jpeg", ext: "jpg", test: (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  {
    mime: "image/webp",
    ext: "webp",
    test: (b) => b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP"
  }
];

/** نوع فایل از روی امضای بایت‌ها، نه پسوند یا هدر کلاینت */
export function sniffImage(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
  return SIGNATURES.find((signature) => signature.test(buffer)) || null;
}

export async function saveUpload({ store, storage, user, file, projectId }) {
  const kind = sniffImage(file.buffer);
  if (!kind) throw badRequest("فایل تصویری معتبر نیست (فقط PNG، JPG یا WebP).", "invalid_image");
  if (file.size > config.security.maxUploadMb * 1024 * 1024) {
    throw tooLarge(`حجم تصویر باید کمتر از ${config.security.maxUploadMb} مگابایت باشد.`);
  }
  const count = await store.uploads.countByUser(user.id);
  if (count >= config.security.maxUploadsPerUser) {
    throw forbidden("تعداد تصاویر آپلودشده به سقف رسیده است. تصویرهای قدیمی را حذف کنید.", "upload_limit");
  }
  if (projectId) {
    const project = await store.projects.findById(projectId);
    if (!project || project.userId !== user.id) throw notFound("پروژه پیدا نشد.", "project_not_found");
  }

  const saved = await storage.saveUpload({ userId: user.id, buffer: file.buffer, ext: kind.ext });
  const row = await store.uploads.create({
    userId: user.id,
    projectId: projectId || null,
    filename: saved.filename,
    originalName: String(file.originalname || "image").slice(0, 120),
    mime: kind.mime,
    size: file.size,
    path: saved.relative
  });
  await store.usage.log({ userId: user.id, action: "upload.create", projectId: projectId || null });
  return { id: row.id, mime: row.mime, size: row.size, createdAt: row.createdAt, url: `/api/uploads/${row.id}` };
}

export async function deleteUpload({ store, storage, user, id }) {
  const row = await store.uploads.findById(id);
  if (!row) throw notFound("این تصویر پیدا نشد.", "upload_not_found");
  if (row.userId !== user.id) throw forbidden("این تصویر به شما تعلق ندارد.", "upload_forbidden");
  await storage.removeUpload(row.path);
  await store.uploads.remove(row.id);
  await store.usage.log({ userId: user.id, action: "upload.delete" });
  return { deleted: true };
}

export async function uploadToDataUrl(storage, upload) {
  const buffer = await storage.readUpload(upload.path);
  return `data:${upload.mime};base64,${buffer.toString("base64")}`;
}

export function listUserUploads(store, user) {
  return store.uploads.listByUser(user.id, { take: 100 });
}
