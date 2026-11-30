/* دریافت فایل آپلود در حافظه — نوع واقعی فایل در سرویس بررسی می‌شود */

import multer from "multer";
import { config } from "../config/index.js";
import { badRequest } from "../utils/errors.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: config.security.maxUploadMb * 1024 * 1024,
    files: config.security.maxUploadsPerRequest,
    fields: 8,
    parts: 12
  },
  fileFilter(req, file, callback) {
    if (!/^image\/(png|jpe?g|webp)$/i.test(String(file.mimetype || ""))) {
      return callback(badRequest("فقط تصویر PNG، JPG یا WebP مجاز است.", "unsupported_type"));
    }
    return callback(null, true);
  }
});

export const singleUpload = (req, res, next) => {
  upload.single("file")(req, res, (error) => {
    if (error) return next(error);
    if (!req.file) return next(badRequest("فایلی ارسال نشده است.", "missing_file"));
    return next();
  });
};
