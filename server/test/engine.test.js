/* تست موتور تولید سایت — همهٔ ۲۰ قالب، escaping، فوتر برند و پیشنهاد قالب */
import { test } from "node:test";
import assert from "node:assert/strict";
import { TEMPLATES, recommendTemplates, buildSite, normalizeProject } from "../../engine/index.js";

const PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

function sample(templateId) {
  return {
    projectName: "کافه باران",
    businessType: "restaurant",
    templateId,
    data: {
      brand: {
        siteName: "کافه باران",
        slogan: "هر روز تازه",
        shortDesc: "کافه‌ای کوچک با منوی تازه و فضایی آرام.",
        field: "کافه و رستوران",
        audience: "ساکنان محله",
        goal: "گرفتن سفارش"
      },
      design: { primary: "#7c2d12", accent: "#f59e0b", background: "#fffbf3", text: "#2a1a12", font: "vazir", theme: "light", style: "classic" },
      pages: ["home", "about", "services", "products", "contact", "faq", "gallery", "blog", "booking"],
      customPages: ["گالری رویدادها"],
      features: ["contact-form", "gallery", "booking", "whatsapp", "social", "map", "testimonials", "cart", "search", "product-filter"],
      content: { about: "ما از سال گذشته در محله کار می‌کنیم.\n\nقهوهٔ تازه.", phone: "02112345678", email: "hi@example.com", address: "تهران، خیابان نمونه", instagram: "https://instagram.com/example" },
      images: { logo: PNG, products: [PNG, PNG], services: [PNG], portfolio: [PNG] }
    }
  };
}

test("هر ۲۰ قالب بدون خطا ساخته می‌شود", () => {
  assert.equal(TEMPLATES.length, 20);
  const structures = new Set();
  for (const template of TEMPLATES) {
    const site = buildSite(sample(template.id));
    assert.equal(site.template.id, template.id);
    assert.ok(site.pages.length >= 9, `${template.id}: صفحه‌ها ساخته نشدند`);
    assert.match(site.pages[0].html, /<!doctype html>/i);
    assert.match(site.pages[0].html, /qadam-credit/);
    assert.match(site.pages[0].html, /Powered by <a href="https:\/\/velnix\.com"[^>]*>Velnix<\/a>/);
    assert.match(site.pages[0].html, /طراحی‌شده با/);
    assert.match(site.singleHtml, /data-view="home"/);
    assert.ok(site.css.includes("--p:#7c2d12"));
    assert.ok(site.css.length > 3000);
    assert.equal(site.images.length, 5);
    structures.add(`${template.layout.header}|${template.layout.hero}|${template.layout.sections.join(",")}`);
  }
  assert.ok(structures.size > 12, "چیدمان قالب‌ها باید متنوع باشد");
});

test("اطلاعات کاربر در خروجی جایگزین می‌شود و تصاویر استفاده می‌شوند", () => {
  const site = buildSite(sample("restaurant-cafe"), { branding: { siteUrl: "https://q.example", velnixUrl: "https://v.example" } });
  const html = site.pages[0].html;
  assert.match(html, /کافه باران/);
  assert.match(html, /هر روز تازه/);
  assert.match(html, /images\/image-1\.png/);
  assert.match(html, /https:\/\/q\.example/);
  assert.match(site.singleHtml, /data:image\/png;base64/);
  assert.ok(site.pages.every((page) => page.html.includes("کافه باران")));
});

test("کاربر نمی‌تواند HTML یا javascript: تزریق کند", () => {
  const project = sample("corporate-modern");
  project.data.brand.siteName = '<script>alert(1)</script>';
  project.data.content.about = '<img src=x onerror="alert(2)">';
  project.data.content.instagram = "javascript:alert(3)";
  project.data.customPages = ['<b>bad</b>'];
  const site = buildSite(project);
  const html = site.pages.map((page) => page.html).join("\n") + site.singleHtml;
  assert.ok(!html.includes("<script>alert(1)</script>"));
  assert.ok(!html.includes('onerror="alert(2)"'));
  assert.ok(!html.includes("javascript:alert(3)"));
  assert.ok(html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));
  assert.ok(!/<b>bad<\/b>/.test(html));
});

test("پیشنهاد قالب بر اساس موضوع امتیازدهی می‌کند", () => {
  const list = recommendTemplates({ businessType: "restaurant", features: ["gallery", "booking"], pages: ["booking", "about"], style: "classic" });
  assert.equal(list.length, 3);
  assert.equal(list[0].id, "restaurant-cafe");
  const shop = recommendTemplates({ businessType: "shop", features: ["cart", "product-filter"], pages: ["products"], style: "minimal" });
  assert.ok(shop.some((item) => item.id === "fashion-store"));
  assert.ok(["grocery", "fashion-store", "general-ecommerce", "electronics-store"].includes(shop[0].id));
  const corporate = recommendTemplates({ businessType: "corporate", pages: ["services", "about"], style: "formal", features: ["contact-form"] });
  assert.ok(["corporate-classic", "corporate-modern", "business-premium", "consulting-services"].includes(corporate[0].id));
});

test("صفحه‌های سفارشی و نبود تصویر مدیریت می‌شود", () => {
  const project = normalizeProject({ businessType: "custom", data: { pages: ["about"], customPages: ["صفحه همکاری"] } });
  assert.deepEqual(project.pages, ["home", "about", "custom-1"]);
  const site = buildSite({ businessType: "custom", data: { pages: ["about"], customPages: ["صفحه همکاری"] } });
  assert.equal(site.pages.length, 3);
  assert.ok(site.pages[2].html.includes("صفحه همکاری"));
  assert.ok(site.notes.some((note) => note.includes("تصویری آپلود نشده")));
});
