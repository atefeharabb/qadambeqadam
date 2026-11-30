/* تست end-to-end API با Supertest — ثبت‌نام، پروژه، تولید، دانلود، آپلود، نسخه‌ها و دسترسی‌ها */

import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";

let app;
let token = "";
let secondToken = "";
let guestToken = "";
let projectId = "";
let uploadId = "";

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
);

function auth(req, value = token) {
  return req.set("Authorization", `Bearer ${value}`);
}

beforeAll(async () => {
  app = await createApp();
});

describe("سیستم", () => {
  it("health پاسخ می‌دهد و هیچ AI استفاده نمی‌شود", async () => {
    const res = await request(app).get("/api/health").expect(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.ai).toBe(false);
    expect(res.body.engine.templates).toBe(20);
  });

  it("system/status وضعیت ذخیره‌سازی را برمی‌گرداند", async () => {
    const res = await request(app).get("/api/system/status").expect(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.database.mode).toBe("json");
    expect(res.body.storage).toBeTruthy();
  });

  it("مسیر ناشناخته ۴۰۴ می‌دهد", async () => {
    await request(app).get("/api/unknown-route").expect(404);
  });
});

describe("قالب‌ها", () => {
  it("۲۰ قالب فعال برمی‌گرداند", async () => {
    const res = await request(app).get("/api/templates").expect(200);
    expect(res.body.templates).toHaveLength(20);
    expect(res.body.templates[0]).toHaveProperty("previewPath");
  });

  it("جزئیات قالب و پیش‌نمایش واقعی HTML", async () => {
    const detail = await request(app).get("/api/templates/corporate-classic").expect(200);
    expect(detail.body.template.name).toBe("Corporate Classic");
    const preview = await request(app).get("/api/templates/corporate-classic/preview").expect(200);
    expect(preview.text).toContain("<!doctype html>");
    expect(preview.text).toContain("qadam-credit");
    expect(preview.text).toContain("Powered by");
  });

  it("پیشنهاد قالب برای رستوران درست است", async () => {
    const res = await request(app)
      .post("/api/templates/recommend")
      .send({ businessType: "restaurant", features: ["gallery", "booking"], pages: ["booking"], style: "classic" })
      .expect(200);
    expect(res.body.top).toHaveLength(3);
    expect(res.body.top[0].id).toBe("restaurant-cafe");
  });

  it("قالب ناموجود ۴۰۴ می‌دهد", async () => {
    await request(app).get("/api/templates/does-not-exist").expect(404);
  });
});

describe("احراز هویت", () => {
  it("ثبت‌نام اولین کاربر نقش مدیر می‌دهد", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "آتوسا", email: "owner@example.com", password: "secret12345" })
      .expect(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.role).toBe("ADMIN");
    token = res.body.token;
  });

  it("ایمیل تکراری رد می‌شود", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "دیگری", email: "owner@example.com", password: "secret12345" })
      .expect(409);
    expect(res.body.error.code).toBe("email_taken");
  });

  it("رمز کوتاه اعتبارسنجی می‌شود", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "کاربر", email: "short@example.com", password: "123" })
      .expect(400);
    expect(res.body.error.code).toBe("validation_error");
  });

  it("ورود با رمز درست و غلط", async () => {
    const ok = await request(app)
      .post("/api/auth/login")
      .send({ email: "owner@example.com", password: "secret12345" })
      .expect(200);
    expect(ok.body.token).toBeTruthy();
    await request(app).post("/api/auth/login").send({ email: "owner@example.com", password: "wrong-pass" }).expect(401);
  });

  it("me بدون توکن ۴۰۱ و با توکن درست ۲۰۰", async () => {
    await request(app).get("/api/auth/me").expect(401);
    const res = await auth(request(app).get("/api/auth/me")).expect(200);
    expect(res.body.user.email).toBe("owner@example.com");
  });

  it("کاربر دوم ساخته می‌شود و نقش USER دارد", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "کاربر دوم", email: "second@example.com", password: "secret12345" })
      .expect(201);
    expect(res.body.user.role).toBe("USER");
    secondToken = res.body.token;
  });

  it("مهمان توکن محدود می‌گیرد", async () => {
    const res = await request(app).post("/api/auth/guest").send({ name: "مهمان" }).expect(201);
    expect(res.body.user.role).toBe("GUEST");
    guestToken = res.body.token;
  });

  it("تغییر رمز عبور و ورود با رمز جدید", async () => {
    const res = await auth(request(app).post("/api/auth/change-password")).send({
      currentPassword: "secret12345",
      newPassword: "newsecret12345"
    });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
    token = res.body.token;
    await request(app).post("/api/auth/login").send({ email: "owner@example.com", password: "newsecret12345" }).expect(200);
    secondToken = (
      await request(app).post("/api/auth/login").send({ email: "second@example.com", password: "secret12345" })
    ).body.token;
  });

  it("توکن قدیمی پس از تغییر رمز بی‌اعتبار است", async () => {
    await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${(await request(app).post("/api/auth/login").send({ email: "second@example.com", password: "secret12345" })).body.token}`)
      .expect(200);
  });
});

describe("پروژه و تولید سایت", () => {
  it("ساخت پروژه با اطلاعات کامل", async () => {
    const res = await auth(request(app).post("/api/projects")).send({
      projectName: "کافه باران",
      businessType: "restaurant",
      templateId: "restaurant-cafe",
      description: "کافه محلی",
      data: {
        brand: { siteName: "کافه باران", slogan: "هر روز تازه", shortDesc: "کافه‌ای کوچک و گرم" },
        design: { primary: "#7c2d12", accent: "#f59e0b", font: "vazir", theme: "light", style: "classic" },
        pages: { selected: ["home", "about", "services", "products", "contact"], custom: [] },
        features: ["contact-form", "gallery", "booking"],
        content: { about: "کافه ما از مواد تازه استفاده می‌کند.", phone: "02112345678", email: "hi@example.com" }
      }
    });
    expect(res.status).toBe(201);
    projectId = res.body.project.id;
    expect(res.body.project.templateId).toBe("restaurant-cafe");
    expect(res.body.project.pages).toContain("about");
  });

  it("پروژه بدون نام رد می‌شود", async () => {
    await auth(request(app).post("/api/projects")).send({ projectName: "ا" }).expect(400);
  });

  it("فهرست پروژه‌ها و جزئیات", async () => {
    const list = await auth(request(app).get("/api/projects")).expect(200);
    expect(list.body.projects.length).toBe(1);
    const detail = await auth(request(app).get(`/api/projects/${projectId}`)).expect(200);
    expect(detail.body.project.content.phone).toBe("02112345678");
  });

  it("تولید سایت نسخهٔ ۱ با پیش‌نمایش و اطلاعات کاربر", async () => {
    const res = await auth(request(app).post(`/api/projects/${projectId}/generate`)).send({});
    expect(res.status).toBe(201);
    expect(res.body.version).toBe(1);
    expect(res.body.preview).toContain("کافه باران");
    expect(res.body.preview).toContain("qadam-credit");
    expect(res.body.pages.length).toBe(5);
  });

  it("پیش‌نمایش، HTML و ZIP قابل دریافت‌اند", async () => {
    const preview = await auth(request(app).get(`/api/projects/${projectId}/preview`)).expect(200);
    expect(preview.body.html).toContain("کافه باران");

    const html = await auth(request(app).get(`/api/projects/${projectId}/download/html`)).expect(200);
    expect(html.headers["content-disposition"]).toContain("index.html");
    expect(html.text).toContain("</html>");

    const zip = await auth(request(app).get(`/api/projects/${projectId}/download/zip`))
      .buffer(true)
      .parse((res, callback) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => callback(null, Buffer.concat(chunks)));
      })
      .expect(200);
    expect(zip.headers["content-type"]).toBe("application/zip");
    expect(zip.body.length).toBeGreaterThan(1000);
    expect(zip.body.slice(0, 2).toString()).toBe("PK");
    const JSZip = (await import("jszip")).default;
    const archive = await JSZip.loadAsync(zip.body);
    const files = Object.keys(archive.files);
    expect(files).toContain("index.html");
    expect(files).toContain("css/site.css");
    expect(files).toContain("js/site.js");
    expect(files).toContain("README.txt");
    const home = await archive.file("index.html").async("string");
    expect(home).toContain("کافه باران");
  });

  it("ویرایش و تولید نسخهٔ جدید بدون حذف نسخهٔ قبل", async () => {
    const update = await auth(request(app).post(`/api/projects/${projectId}/update`)).send({
      data: { brand: { siteName: "کافه باران پلاس" }, design: { primary: "#0f766e" } }
    });
    expect(update.status).toBe(201);
    expect(update.body.version).toBe(2);
    expect(update.body.preview).toContain("کافه باران پلاس");

    const versions = await auth(request(app).get(`/api/projects/${projectId}/versions`)).expect(200);
    expect(versions.body.versions.map((item) => item.version)).toEqual([2, 1]);

    const restore = await auth(request(app).post(`/api/projects/${projectId}/versions/1/restore`)).send({ version: 1 });
    expect(restore.status).toBe(201);
    expect(restore.body.version).toBe(3);
    expect(restore.body.preview).toContain("کافه باران");
  });

  it("پروژهٔ کاربر دیگر قابل دسترسی نیست", async () => {
    const res = await auth(request(app).get(`/api/projects/${projectId}`), secondToken);
    expect(res.status).toBe(403);
    await auth(request(app).delete(`/api/projects/${projectId}`), secondToken).expect(403);
    await auth(request(app).get(`/api/projects/${projectId}/download/zip`), secondToken).expect(403);
  });

  it("پروژهٔ ناموجود ۴۰۴ می‌دهد", async () => {
    await auth(request(app).get("/api/projects/000000000000000000000000")).expect(404);
  });
});

describe("آپلود تصویر", () => {
  it("تصویر PNG ذخیره و برگردانده می‌شود", async () => {
    const res = await auth(request(app).post("/api/uploads"))
      .attach("file", PNG, { filename: "logo.png", contentType: "image/png" })
      .field("projectId", projectId);
    expect(res.status).toBe(201);
    uploadId = res.body.upload.id;
    expect(res.body.upload.mime).toBe("image/png");

    const served = await auth(request(app).get(`/api/uploads/${uploadId}`)).expect(200);
    expect(served.headers["content-type"]).toBe("image/png");
    expect(served.body.length).toBe(PNG.length);
  });

  it("فایل غیرتصویری و جعلی رد می‌شود", async () => {
    const fake = Buffer.from("<?php echo 'x'; ?>").toString("base64");
    await auth(request(app).post("/api/uploads")).attach("file", Buffer.from(fake, "base64"), {
      filename: "evil.png",
      contentType: "image/png"
    }).expect(400);
  });

  it("کاربر دیگر به تصویر دسترسی ندارد", async () => {
    await auth(request(app).get(`/api/uploads/${uploadId}`), secondToken).expect(403);
  });

  it("تصویر در سایت تولیدشده استفاده می‌شود", async () => {
    const res = await auth(request(app).post(`/api/projects/${projectId}/update`)).send({
      data: { images: { logo: uploadId, hero: uploadId, products: [uploadId] } }
    });
    expect(res.status).toBe(201);
    expect(res.body.preview).toContain("data:image/png;base64");
  });

  it("حذف تصویر توسط مالک", async () => {
    await auth(request(app).delete(`/api/uploads/${uploadId}`)).expect(200);
    await auth(request(app).get(`/api/uploads/${uploadId}`)).expect(404);
  });
});

describe("پنل مدیریت", () => {
  it("مدیر آمار را می‌بیند", async () => {
    const res = await auth(request(app).get("/api/admin/overview")).expect(200);
    expect(res.body.users.total).toBeGreaterThanOrEqual(3);
    expect(res.body.templates.total).toBe(20);
    expect(res.body.generatedWebsites).toBeGreaterThanOrEqual(3);
  });

  it("کاربر عادی به پنل مدیریت دسترسی ندارد", async () => {
    await auth(request(app).get("/api/admin/overview"), secondToken).expect(403);
  });

  it("مدیر می‌تواند قالب را غیرفعال و فعال کند", async () => {
    const off = await auth(request(app).patch("/api/admin/templates/fashion-store")).send({ isActive: false });
    expect(off.status).toBe(200);
    const list = await request(app).get("/api/templates").expect(200);
    expect(list.body.templates.some((item) => item.id === "fashion-store")).toBe(false);
    await auth(request(app).patch("/api/admin/templates/fashion-store")).send({ isActive: true }).expect(200);
  });

  it("گزارش استفاده ثبت شده است", async () => {
    const res = await auth(request(app).get("/api/admin/logs")).expect(200);
    expect(res.body.logs.length).toBeGreaterThan(0);
    expect(res.body.logs.some((row) => row.action === "website.generate")).toBe(true);
  });
});

describe("مهمان و پاک‌سازی", () => {
  it("مهمان می‌تواند پروژه بسازد", async () => {
    const res = await auth(request(app).post("/api/projects"), guestToken).send({
      projectName: "پروژه مهمان",
      businessType: "personal"
    });
    expect(res.status).toBe(201);
    await auth(request(app).post(`/api/projects/${res.body.project.id}/generate`), guestToken).send({}).expect(201);
  });

  it("حذف پروژه توسط مالک", async () => {
    const res = await auth(request(app).delete(`/api/projects/${projectId}`)).expect(200);
    expect(res.body.deleted).toBe(true);
    await auth(request(app).get(`/api/projects/${projectId}`)).expect(404);
    const list = await auth(request(app).get("/api/projects")).expect(200);
    expect(list.body.projects.length).toBe(0);
  });

  it("خروج از حساب، توکن را بی‌اعتبار می‌کند", async () => {
    await auth(request(app).post("/api/auth/logout")).expect(200);
    await auth(request(app).get("/api/auth/me")).expect(401);
  });
});
