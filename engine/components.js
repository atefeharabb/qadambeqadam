/* اجزای HTML قالب‌ها — همهٔ متن‌ها escape می‌شوند و لینک‌ها فیلتر می‌شوند. */

import { esc, paragraphs, safeUrl, telHref, waHref, faNumber } from "./util.js";

const ICON_FALLBACK = "◆";

const ICON_SUN = `<svg class="ico ico-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`;
const ICON_MOON = `<svg class="ico ico-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
const ICON_BAG = `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>`;

export function brandName(ctx) {
  return ctx.brand.siteName || ctx.brand.brandName || "سایت من";
}

function logoMark(ctx, size = "normal") {
  const logo = ctx.assets.get("logo");
  if (logo) {
    return `<img class="logo-img ${size}" src="${esc(logo.url)}" alt="${esc(brandName(ctx))}" width="40" height="40">`;
  }
  const initial = brandName(ctx).trim().slice(0, 1) || "ق";
  return `<span class="logo-mark ${size}" aria-hidden="true">${esc(initial)}</span>`;
}

function navLinks(ctx, extraClass = "") {
  return `<nav class="site-nav ${extraClass}" aria-label="منوی اصلی">${ctx.nav
    .map(
      (item) =>
        `<a href="${esc(item.href)}"${item.page === ctx.currentPage ? ' aria-current="page"' : ""}>${esc(item.label)}</a>`
    )
    .join("")}</nav>`;
}

function headerCta(ctx) {
  const phone = telHref(ctx.content.phone);
  const booking = ctx.pages.includes("booking") ? ctx.href("booking") : "";
  if (booking && ctx.hasFeature("booking")) {
    return `<a class="btn btn-primary sm" href="${esc(booking)}">رزرو نوبت</a>`;
  }
  if (phone) return `<a class="btn btn-primary sm" href="${esc(phone)}">تماس</a>`;
  return `<a class="btn btn-primary sm" href="${esc(ctx.href("contact"))}">تماس با ما</a>`;
}

function searchBox(ctx, placeholder = "جستجو…") {
  if (!ctx.hasFeature("search")) return "";
  return `<form class="search-box" data-search-form role="search" onsubmit="return false">
    <input type="search" data-search placeholder="${esc(placeholder)}" aria-label="جستجو">
    <span class="search-count" data-search-count aria-live="polite"></span>
  </form>`;
}

function mobileDrawer(ctx) {
  const cta = headerCta(ctx);
  const phone = ctx.content.phone;
  return `<div class="nav-drawer" data-nav-drawer hidden>
    <div class="nav-scrim" data-nav-close></div>
    <aside class="nav-panel" id="site-nav-drawer" aria-label="منوی موبایل" role="dialog" aria-modal="true">
      <div class="nav-panel-head">
        <div class="brand">${logoMark(ctx)}<span class="brand-text"><b>${esc(brandName(ctx))}</b><small>${esc(
    ctx.brand.slogan || ctx.brand.shortDesc || ctx.brand.field || ""
  )}</small></span></div>
        <button class="nav-close" type="button" data-nav-close aria-label="بستن منو"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      </div>
      <nav class="nav-list" aria-label="منوی اصلی">
        ${ctx.nav
          .map(
            (item) =>
              `<a href="${esc(item.href)}"${item.page === ctx.currentPage ? ' aria-current="page"' : ""}>${esc(item.label)}</a>`
          )
          .join("")}
      </nav>
      <div class="nav-panel-foot">
        ${phone ? `<a class="nav-phone" href="${esc(telHref(phone) || "#")}" dir="ltr">${esc(phone)}</a>` : ""}
        ${cta ? `<div class="nav-cta">${cta}</div>` : ""}
      </div>
    </aside>
  </div>`;
}

export function renderHeader(ctx) {
  const variant = ctx.t.layout.header;
  const brand = `<a class="brand" href="${esc(ctx.href("home"))}" aria-label="${esc(brandName(ctx))}">
      ${logoMark(ctx)}<span class="brand-text"><b>${esc(brandName(ctx))}</b><small>${esc(
    ctx.brand.slogan || ctx.brand.shortDesc || ctx.brand.field || ""
  )}</small></span></a>`;
  const menuBtn = `<button class="menu-toggle" type="button" data-menu-toggle aria-expanded="false" aria-controls="site-nav-drawer" aria-label="باز کردن منو"><span></span><span></span><span></span></button>`;

  if (variant === "centered") {
    return `<header class="site-head head-centered">
      <div class="head-top">${brand}<div class="head-top-actions">${headerCta(ctx)}${menuBtn}</div></div>
      <div class="head-nav" id="site-nav">${navLinks(ctx)}</div>
    </header>${mobileDrawer(ctx)}`;
  }
  if (variant === "minimal") {
    return `<header class="site-head head-minimal"><div class="wrap">${brand}${navLinks(ctx, "desk-only")}${
      searchBox(ctx) || headerCta(ctx)
    }${menuBtn}</div></header>${mobileDrawer(ctx)}`;
  }
  if (variant === "pill") {
    return `<header class="site-head head-pill"><div class="wrap head-pill-in">
      ${brand}${navLinks(ctx)}${searchBox(ctx)}${headerCta(ctx)}${menuBtn}</div></header>${mobileDrawer(ctx)}`;
  }
  if (variant === "topbar") {
    const phone = ctx.content.phone;
    return `<header class="site-head head-topbar">
      <div class="topbar-line"><div class="wrap"><span>${esc(
        ctx.brand.field || "خدمات و مشاوره"
      )}</span><span class="topbar-links">${
        phone ? `<a href="${esc(telHref(phone) || "#")}">${esc(phone)}</a>` : ""
      }${ctx.content.email ? `<a href="mailto:${esc(ctx.content.email)}">${esc(ctx.content.email)}</a>` : ""}</span></div></div>
      <div class="wrap head-row">${brand}${navLinks(ctx)}${menuBtn}</div>
    </header>${mobileDrawer(ctx)}`;
  }
  /* split */
  return `<header class="site-head head-split"><div class="wrap">${brand}${navLinks(ctx, "desk-only")}${menuBtn}${
    searchBox(ctx) || headerCta(ctx)
  }</div></header>${mobileDrawer(ctx)}`;
}

export function renderFooter(ctx) {
  const variant = ctx.t.layout.footer;
  const credit = ctx.credit;
  const links = ctx.nav
    .slice(0, 6)
    .map((item) => `<a href="${esc(item.href)}">${esc(item.label)}</a>`)
    .join("");
  const contactBits = [
    ctx.content.phone ? `<a href="${esc(telHref(ctx.content.phone) || "#")}" dir="ltr">${esc(ctx.content.phone)}</a>` : "",
    ctx.content.email ? `<a href="mailto:${esc(ctx.content.email)}" dir="ltr">${esc(ctx.content.email)}</a>` : "",
    ctx.content.address ? `<span>${esc(ctx.content.address)}</span>` : ""
  ]
    .filter(Boolean)
    .join("");
  const socials = renderSocials(ctx);

  if (variant === "compact") {
    return `<footer class="site-foot foot-compact"><div class="wrap foot-line">
      <div class="foot-brand">${logoMark(ctx)}<b>${esc(brandName(ctx))}</b></div>
      ${links}
      ${socials}
    </div>${credit}</footer>`;
  }
  if (variant === "mega") {
    return `<footer class="site-foot foot-mega"><div class="wrap foot-grid">
      <div class="foot-col foot-about">${logoMark(ctx)}<b>${esc(brandName(ctx))}</b><p>${esc(
      ctx.brand.shortDesc || ctx.copy.footer.note
    )}</p>${socials}</div>
      <div class="foot-col"><b class="foot-title">صفحه‌ها</b>${links}</div>
      <div class="foot-col"><b class="foot-title">ارتباط</b>${contactBits || `<a href="${esc(
      ctx.href("contact")
    )}">تماس با ما</a>`}</div>
      <div class="foot-col"><b class="foot-title">دربارهٔ سایت</b><p>${esc(
        ctx.brand.field || ctx.brand.audience || "وب‌سایت رسمی"
      )}</p></div>
    </div>${credit}</footer>`;
  }
  return `<footer class="site-foot foot-columns"><div class="wrap foot-grid">
      <div class="foot-col foot-about">${logoMark(ctx)}<b>${esc(brandName(ctx))}</b><p>${esc(
    ctx.brand.shortDesc || ctx.copy.footer.note
  )}</p></div>
      <div class="foot-col"><b class="foot-title">صفحه‌ها</b>${links}</div>
      <div class="foot-col"><b class="foot-title">تماس</b>${contactBits || `<a href="${esc(ctx.href("contact"))}">تماس با ما</a>`}</div>
      <div class="foot-col"><b class="foot-title">شبکه‌های اجتماعی</b>${socials || "<span>—</span>"}</div>
    </div>${credit}</footer>`;
}

function renderSocials(ctx) {
  const items = [];
  const ig = safeUrl(ctx.content.instagram);
  const tg = safeUrl(ctx.content.telegram);
  const wa = waHref(ctx.content.whatsapp);
  if (ig) items.push(`<a href="${esc(ig)}" target="_blank" rel="noopener" aria-label="اینستاگرام">Instagram</a>`);
  if (tg) items.push(`<a href="${esc(tg)}" target="_blank" rel="noopener" aria-label="تلگرام">Telegram</a>`);
  if (wa) items.push(`<a href="${esc(wa)}" target="_blank" rel="noopener" aria-label="واتساپ">WhatsApp</a>`);
  return items.length ? `<div class="socials">${items.join("")}</div>` : "";
}

function heroImage(ctx) {
  const asset = ctx.assets.get("hero");
  if (asset) return `<img src="${esc(asset.url)}" alt="${esc(brandName(ctx))}" loading="eager">`;
  return `<div class="ph ph-hero" aria-hidden="true"><span>${esc(brandName(ctx).slice(0, 1))}</span></div>`;
}

function heroBadge(ctx) {
  const text = ctx.brand.field || ctx.copy.hero.badge;
  return text ? `<span class="badge">${esc(text)}</span>` : "";
}

function heroTitle(ctx) {
  return ctx.heroTitle || ctx.copy.hero.title || brandName(ctx);
}

function heroLead(ctx) {
  return ctx.brand.shortDesc || ctx.copy.hero.lead;
}

function heroCtas(ctx) {
  const primary = renderPrimaryCta(ctx);
  const secondary = ctx.pages.includes("about")
    ? `<a class="btn btn-ghost" href="${esc(ctx.href("about"))}">${esc(ctx.copy.hero.secondary || "بیشتر بدانید")}</a>`
    : "";
  return `<div class="hero-cta">${primary}${secondary}</div>`;
}

export function renderPrimaryCta(ctx) {
  const label = ctx.copy.hero.cta || "تماس با ما";
  const target = ctx.pages.includes("contact") ? ctx.href("contact") : "";
  if (!target) return "";
  return `<a class="btn btn-primary lg" href="${esc(target)}">${esc(label)}</a>`;
}

export function renderHero(ctx) {
  const variant = ctx.t.layout.hero;
  const title = heroTitle(ctx);
  const lead = heroLead(ctx);
  const mini = `<ul class="hero-points">${ctx.heroPoints
    .slice(0, 3)
    .map((item) => `<li>${esc(item)}</li>`)
    .join("")}</ul>`;

  if (variant === "overlay") {
    return `<section class="hero hero-overlay">
      <div class="hero-bg">${heroImage(ctx)}</div>
      <div class="wrap hero-inner">
        ${heroBadge(ctx)}
        <h1>${esc(title)}</h1>
        <p class="lead">${esc(lead)}</p>
        ${heroCtas(ctx)}
        ${mini}
      </div>
    </section>`;
  }
  if (variant === "centered") {
    return `<section class="hero hero-centered"><div class="wrap">
      ${heroBadge(ctx)}<h1>${esc(title)}</h1><p class="lead">${esc(lead)}</p>${heroCtas(ctx)}${mini}
    </div></section>`;
  }
  if (variant === "magazine") {
    return `<section class="hero hero-magazine"><div class="wrap mag-grid">
      <div class="mag-text">${heroBadge(ctx)}<h1>${esc(title)}</h1><p class="lead">${esc(lead)}</p>${heroCtas(ctx)}${mini}</div>
      <div class="mag-media">${heroImage(ctx)}</div>
    </div></section>`;
  }
  if (variant === "boxed") {
    return `<section class="hero hero-boxed"><div class="wrap">
      <div class="hero-box">${heroBadge(ctx)}<h1>${esc(title)}</h1><p class="lead">${esc(lead)}</p>${heroCtas(ctx)}${mini}</div>
      <div class="hero-box-media">${heroImage(ctx)}</div>
    </div></section>`;
  }
  if (variant === "card") {
    return `<section class="hero hero-card"><div class="wrap">
      <div class="hero-panel">${heroBadge(ctx)}<h1>${esc(title)}</h1><p class="lead">${esc(lead)}</p>${heroCtas(ctx)}${mini}</div>
    </div></section>`;
  }
  return `<section class="hero hero-split"><div class="wrap split-grid">
    <div class="split-text">${heroBadge(ctx)}<h1>${esc(title)}</h1><p class="lead">${esc(lead)}</p>${heroCtas(ctx)}${mini}</div>
    <div class="split-media">${heroImage(ctx)}</div>
  </div></section>`;
}

function sectionHead(ctx, title, intro, extra = "") {
  return `<div class="sec-head"><div><h2>${esc(title)}</h2>${intro ? `<p>${esc(intro)}</p>` : ""}</div>${extra}</div>`;
}

function serviceCard(ctx, item, index) {
  const asset = ctx.assets.get(`service-${index + 1}`);
  return `<article class="card service-card" data-filter-item data-text="${esc(item.title)} ${esc(item.text)}">
    ${asset ? `<img class="card-media" src="${esc(asset.url)}" alt="${esc(item.title)}" loading="lazy">` : ""}
    <span class="card-icon" aria-hidden="true">${esc(item.icon || ICON_FALLBACK)}</span>
    <h3>${esc(item.title)}</h3><p>${esc(item.text)}</p>
    <a class="card-link" href="${esc(ctx.href("services"))}">جزئیات</a>
  </article>`;
}

function productCard(ctx, item, index, { filterable = false } = {}) {
  const asset = item.image ? { url: item.image } : ctx.assets.get(`product-${index + 1}`) || ctx.assets.get("hero");
  const cart = ctx.hasFeature("cart") || ctx.hasFeature("buy-button");
  return `<article class="card product-card" data-filter-item data-text="${esc(item.name)} ${esc(item.text)}"${
    filterable ? ` data-category="${esc(item.tag || "عمومی")}"` : ""
  }>
    <div class="card-media-wrap">${
      asset
        ? `<img class="card-media" src="${esc(asset.url)}" alt="${esc(item.name)}" loading="lazy">`
        : `<div class="ph card-media" aria-hidden="true"><span>${esc(String(item.name).slice(0, 1))}</span></div>`
    }${item.tag ? `<span class="tag">${esc(item.tag)}</span>` : ""}</div>
    <div class="card-body"><h3>${esc(item.name)}</h3><p>${esc(item.text)}</p>
      <div class="card-foot">${
        item.price ? `<b class="price">${esc(item.price)}</b>` : `<span class="muted">قابل سفارش</span>`
      }${
        cart
          ? `<button class="btn btn-primary sm" type="button" data-add-cart data-name="${esc(item.name)}">افزودن</button>`
          : `<a class="btn btn-ghost sm" href="${esc(ctx.href("products"))}">بیشتر</a>`
      }</div>
    </div>
  </article>`;
}

function renderServices(ctx) {
  const items = ctx.copy.services.items;
  return `<section class="sec" id="services"><div class="wrap">
    ${sectionHead(ctx, ctx.copy.services.title, ctx.copy.services.intro)}
    <div class="grid grid-3">${items.map((item, i) => serviceCard(ctx, item, i)).join("")}</div>
  </div></section>`;
}

function renderAbout(ctx) {
  const asset = ctx.assets.get("hero") || ctx.assets.get("portfolio-1") || ctx.assets.get("service-1");
  const about = ctx.content.about || ctx.copy.about.intro;
  return `<section class="sec sec-tint" id="about"><div class="wrap about-grid">
    <div class="about-text">
      <span class="badge">${esc(ctx.brand.field || "دربارهٔ ما")}</span>
      <h2>${esc(ctx.copy.about.title)}</h2>
      ${paragraphs(about, 4)}
      <ul class="ticks">${(ctx.brand.audience ? [ctx.brand.audience] : [])
        .concat(ctx.copy.about.points)
        .slice(0, 4)
        .map((point) => `<li>${esc(point)}</li>`)
        .join("")}</ul>
      ${ctx.pages.includes("about") ? `<a class="btn btn-ghost" href="${esc(ctx.href("about"))}">بیشتر بدانید</a>` : ""}
    </div>
    <div class="about-media">${
      asset
        ? `<img src="${esc(asset.url)}" alt="${esc(ctx.copy.about.title)}" loading="lazy">`
        : `<div class="ph ph-tall" aria-hidden="true"><span>${esc(brandName(ctx).slice(0, 1))}</span></div>`
    }</div>
  </div></section>`;
}

function renderStats(ctx) {
  return `<section class="sec sec-dark stats-band"><div class="wrap stat-grid">${ctx.stats
    .map(
      (item) =>
        `<div class="stat"><b>${faNumber(item.value)}</b><span>${esc(item.label)}</span></div>`
    )
    .join("")}</div></section>`;
}

function renderFeatures(ctx) {
  return `<section class="sec" id="features"><div class="wrap">
    ${sectionHead(ctx, ctx.copy.features.title, ctx.copy.features.intro)}
    <div class="grid grid-3 feature-grid">${ctx.copy.features.items
      .map(
        (item) => `<div class="card feature-card"><span class="card-icon" aria-hidden="true">${esc(
          item.icon || "✓"
        )}</span><h3>${esc(item.title)}</h3><p>${esc(item.text)}</p></div>`
      )
      .join("")}</div></div></section>`;
}

function renderProducts(ctx) {
  const items = ctx.copy.products.items;
  const cats = [...new Set(items.map((item) => item.tag).filter(Boolean))];
  const filterable = ctx.hasFeature("product-filter") && cats.length > 1;
  const controls = `<div class="filters" data-filters>${["همه", ...cats]
    .map(
      (cat, i) =>
        `<button type="button" class="chip${i === 0 ? " on" : ""}" data-filter="${esc(
          cat === "همه" ? "*" : cat
        )}">${esc(cat)}</button>`
    )
    .join("")}</div>`;
  return `<section class="sec" id="products"><div class="wrap">
    ${sectionHead(ctx, ctx.copy.products.title, ctx.copy.products.intro, searchBox(ctx, "جستجوی محصول…"))}
    ${filterable ? controls : ""}
    <div class="grid grid-3" data-filter-list>${items
      .map((item, i) => productCard(ctx, item, i, { filterable }))
      .join("")}</div>
    ${ctx.pages.includes("products") ? `<a class="btn btn-primary" href="${esc(ctx.href("products"))}">همهٔ محصولات</a>` : ""}
  </div></section>`;
}

function renderCategories(ctx) {
  return `<section class="sec sec-tint"><div class="wrap">
    ${sectionHead(ctx, ctx.copy.categories.title, "دسته‌بندی‌ها را برای پیدا کردن سریع‌تر انتخاب کنید.")}
    <div class="cat-grid">${ctx.copy.categories.items
      .map(
        (cat, i) =>
          `<a class="cat-card" href="${esc(ctx.href("products"))}"><span class="cat-num">${faNumber(
            i + 1
          )}</span><b>${esc(cat)}</b><span class="cat-arrow">←</span></a>`
      )
      .join("")}</div></div></section>`;
}

function menuItem(item) {
  return `<li>${item.image ? `<img class="menu-thumb" src="${esc(item.image)}" alt="${esc(item.name)}" loading="lazy">` : ""}
    <div><b>${esc(item.name)}</b><span>${esc(item.desc || item.text || "")}</span></div>
    <span class="dots" aria-hidden="true"></span><b class="menu-price">${esc(item.price || "—")}</b></li>`;
}

function renderMenu(ctx) {
  const menu = ctx.copy.menu || ctx.copy.products;
  const groups = Array.isArray(menu.groups) ? menu.groups : [];
  const body = groups.length
    ? `<div class="menu-groups">${groups
        .map(
          (group) => `<div class="menu-group"><h3 class="menu-group-title">${esc(group.name)}</h3>
          <ul class="menu-list">${group.items.map(menuItem).join("")}</ul></div>`
        )
        .join("")}</div>`
    : `<ul class="menu-list">${(menu.items || []).map(menuItem).join("")}</ul>`;
  return `<section class="sec" id="menu"><div class="wrap menu-wrap">
    ${sectionHead(ctx, menu.title, menu.intro)}
    ${body}
  </div></section>`;
}

function renderGallery(ctx) {
  const assets = ctx.assets.list().filter((item) => item.role.startsWith("portfolio") || item.role.startsWith("service") || item.role.startsWith("product") || item.role === "hero");
  const tiles = assets.length
    ? assets.slice(0, 8)
    : Array.from({ length: 6 }, (_, i) => ({ role: `placeholder-${i}` }));
  return `<section class="sec" id="gallery"><div class="wrap">
    ${sectionHead(ctx, ctx.copy.gallery.title, ctx.copy.gallery.intro,
      ctx.pages.includes("portfolio") ? `<a class="btn btn-ghost" href="${esc(ctx.href("portfolio"))}">همهٔ نمونه‌کارها</a>` : ""
    )}
    <div class="gallery-grid${ctx.hasFeature("slider") ? " is-slider" : ""}">${tiles
      .map((tile) =>
        tile.url
          ? `<figure class="shot"><img src="${esc(tile.url)}" alt="تصویر گالری" loading="lazy"></figure>`
          : `<figure class="shot ph"><span>${esc(brandName(ctx).slice(0, 1))}</span></figure>`
      )
      .join("")}</div></div></section>`;
}

function renderTestimonials(ctx) {
  return `<section class="sec sec-tint" id="testimonials"><div class="wrap">
    ${sectionHead(ctx, "نظر مشتریان", "نظرهای واقعی خود را در ویرایشگر جایگزین کنید؛ متن‌های زیر نمونه‌اند.")}
    <div class="grid grid-2">${ctx.copy.testimonials
      .map(
        (item) => `<figure class="card quote"><blockquote>${esc(item.text)}</blockquote>
        <figcaption><b>${esc(item.name)}</b><span>${esc(item.role)}</span></figcaption></figure>`
      )
      .join("")}</div></div></section>`;
}

function renderFaq(ctx) {
  return `<section class="sec" id="faq"><div class="wrap faq-wrap">
    ${sectionHead(ctx, "سوالات متداول", "پاسخ پرسش‌های پرتکرار مشتریان.")}
    <div class="faq-list">${ctx.copy.faq
      .map(
        (item, i) => `<details class="faq-item"${i === 0 ? " open" : ""}><summary>${esc(item.q)}</summary><p>${esc(
          item.a
        )}</p></details>`
      )
      .join("")}</div></div></section>`;
}

function renderBlog(ctx) {
  const posts = ctx.copy.blog.items;
  return `<section class="sec" id="blog"><div class="wrap">
    ${sectionHead(ctx, ctx.copy.blog.title, ctx.copy.blog.intro, searchBox(ctx, "جستجوی مطلب…"))}
    <div class="grid grid-3">${posts
      .map(
        (post, i) => `<article class="card post-card" data-filter-item data-text="${esc(post.title)} ${esc(post.text)}">
        <div class="post-cover ph"><span>${esc(post.tag || "مطلب")}</span></div>
        <div class="card-body"><span class="tag">${esc(post.tag || "یادداشت")}</span><h3>${esc(post.title)}</h3>
        <p>${esc(post.text)}</p><a class="card-link" href="${esc(ctx.href("blog-post"))}">ادامهٔ مطلب</a></div>
      </article>`
      )
      .join("")}</div></div></section>`;
}

function renderCta(ctx) {
  return `<section class="sec cta-band"><div class="wrap cta-inner">
    <div><h2>${esc(ctx.copy.cta.title)}</h2><p>${esc(ctx.copy.cta.text)}</p></div>
    <div class="cta-actions">${renderPrimaryCta(ctx)}${
      ctx.hasFeature("whatsapp") && ctx.content.whatsapp
        ? `<a class="btn btn-ghost" href="${esc(waHref(ctx.content.whatsapp) || "#")}" target="_blank" rel="noopener">واتساپ</a>`
        : ""
    }</div></div></section>`;
}

export function renderContactBlock(ctx, { form = true } = {}) {
  const items = [];
  if (ctx.content.phone) items.push(`<li><b>تلفن</b><a href="${esc(telHref(ctx.content.phone) || "#")}" dir="ltr">${esc(ctx.content.phone)}</a></li>`);
  if (ctx.content.email) items.push(`<li><b>ایمیل</b><a href="mailto:${esc(ctx.content.email)}" dir="ltr">${esc(ctx.content.email)}</a></li>`);
  if (ctx.content.address) items.push(`<li><b>نشانی</b><span>${esc(ctx.content.address)}</span></li>`);
  const map = ctx.hasFeature("map") && ctx.content.address
    ? `<a class="map-card" href="https://maps.google.com/?q=${encodeURIComponent(ctx.content.address)}" target="_blank" rel="noopener">
        <span class="map-pin" aria-hidden="true">◎</span><b>${esc(ctx.content.address)}</b><small>نمایش روی نقشه ↗</small></a>`
    : "";
  return `<section class="sec" id="contact"><div class="wrap contact-grid">
    <div class="contact-info">${sectionHead(ctx, ctx.copy.contact.title, ctx.copy.contact.intro)}
      ${items.length ? `<ul class="contact-list">${items.join("")}</ul>` : `<p class="muted">شماره تماس و ایمیل خود را در فرم سایت وارد کنید.</p>`}
      ${renderSocials(ctx)}${map}</div>
    ${form && ctx.hasFeature("contact-form") ? contactForm(ctx) : ""}
  </div></section>`;
}

function contactForm(ctx) {
  return `<form class="card form-card" data-demo-form novalidate>
    <h3>فرم تماس</h3>
    <label>نام<input type="text" name="name" required autocomplete="name"></label>
    <label>ایمیل یا تلفن<input type="text" name="contact" required autocomplete="email"></label>
    <label>پیام<textarea name="message" rows="4" required></textarea></label>
    <button class="btn btn-primary" type="submit">ارسال پیام</button>
    <p class="form-msg" data-form-msg aria-live="polite"></p>
    <p class="demo-note">این فرم نمایشی است و پیام را جایی ارسال نمی‌کند؛ برای دریافت پیام‌ها به سرویس فرم یا ایمیل نیاز دارید.</p>
  </form>`;
}

function renderNewsletter(ctx) {
  if (!ctx.hasFeature("newsletter")) return "";
  return `<section class="sec newsletter"><div class="wrap nl-inner">
    <div><h2>عضویت در خبرنامه</h2><p>خبرهای تازه را در ایمیل خود دریافت کنید.</p></div>
    <form class="nl-form" data-demo-form><label class="sr-only" for="nl-email">ایمیل</label>
      <input id="nl-email" type="email" placeholder="ایمیل شما" required>
      <button class="btn btn-primary" type="submit">عضویت</button>
      <p class="form-msg" data-form-msg aria-live="polite"></p>
    </form>
    <p class="demo-note">ثبت‌نام واقعی در خبرنامه به سرویس ایمیل نیاز دارد؛ این فرم نمایشی است.</p>
  </div></section>`;
}

function renderBooking(ctx) {
  if (!ctx.hasFeature("booking")) return "";
  return `<section class="sec sec-tint" id="booking"><div class="wrap booking-grid">
    <div>${sectionHead(ctx, "رزرو نوبت", "زمان دلخواه خود را انتخاب کنید؛ برای تأیید با شما تماس می‌گیریم.")}
      <ul class="ticks"><li>انتخاب خدمت و زمان</li><li>تأیید تلفنی</li><li>یادآوری پیش از نوبت</li></ul>
      <p class="demo-note">فرم رزرو نمایشی است؛ ثبت رزرو واقعی به بک‌اند و تقویم نیاز دارد.</p></div>
    <form class="card form-card" data-demo-form novalidate>
      <label>نام<input type="text" name="name" required></label>
      <div class="row2"><label>تلفن<input type="tel" name="phone" required></label><label>تاریخ<input type="date" name="date"></label></div>
      <label>خدمت موردنظر<input type="text" name="service"></label>
      <button class="btn btn-primary" type="submit">ثبت درخواست رزرو</button>
      <p class="form-msg" data-form-msg aria-live="polite"></p>
    </form>
  </div></section>`;
}

const SECTION_RENDERERS = {
  services: renderServices,
  about: renderAbout,
  stats: renderStats,
  features: renderFeatures,
  products: renderProducts,
  categories: renderCategories,
  menu: renderMenu,
  gallery: renderGallery,
  testimonials: renderTestimonials,
  faq: renderFaq,
  blog: renderBlog,
  cta: renderCta,
  newsletter: renderNewsletter,
  booking: renderBooking
};

function sectionAllowed(key, ctx) {
  if (key === "gallery") return ctx.hasFeature("gallery") || ctx.pages.includes("portfolio");
  if (key === "testimonials") return ctx.hasFeature("testimonials") || ctx.pages.includes("testimonials");
  if (key === "blog") return ctx.pages.includes("blog") || ctx.businessType === "blog";
  if (key === "products") return (ctx.products && ctx.products.length) || ctx.pages.includes("products") || ["shop", "realestate", "education", "startup"].includes(ctx.businessType);
  if (key === "categories") return ctx.hasFeature("categories");
  if (key === "menu") return ctx.businessType === "restaurant" || Boolean(ctx.copy.menu);
  if (key === "booking") return ctx.hasFeature("booking") && ctx.pages.includes("booking");
  if (key === "newsletter") return ctx.hasFeature("newsletter");
  return true;
}

export function renderSections(ctx, list) {
  return list
    .filter((key) => SECTION_RENDERERS[key] && sectionAllowed(key, ctx))
    .map((key) => SECTION_RENDERERS[key](ctx))
    .join("\n");
}

export function pageHero(ctx, title, intro, extra = "") {
  return `<section class="page-hero"><div class="wrap">
    <span class="badge">${esc(ctx.brand.field || "قدم‌به‌قدم")}</span>
    <h1>${esc(title)}</h1>${intro ? `<p class="lead">${esc(intro)}</p>` : ""}${extra}
  </div></section>`;
}

function detailProduct(ctx) {
  const item = ctx.copy.products.items[0] || { name: "محصول", text: "", tag: "" };
  const asset = ctx.assets.get("product-1") || ctx.assets.get("hero");
  return `<section class="sec"><div class="wrap detail-grid">
    <div class="detail-media">${
      asset
        ? `<img src="${esc(asset.url)}" alt="${esc(item.name)}">`
        : `<div class="ph ph-tall"><span>${esc(String(item.name).slice(0, 1))}</span></div>`
    }</div>
    <div class="detail-body"><span class="tag">${esc(item.tag || "محصول")}</span><h1>${esc(item.name)}</h1>
      <p class="price lg">${esc(item.price || "قیمت را در ویرایشگر وارد کنید")}</p>
      <p>${esc(item.text)}</p>
      <ul class="ticks"><li>ارسال و شرایط را در ویرایشگر بنویسید</li><li>پاسخ به سوال‌ها پیش از خرید</li><li>امکان هماهنگی تلفنی</li></ul>
      <div class="hero-cta"><button class="btn btn-primary lg" type="button" data-add-cart data-name="${esc(item.name)}">افزودن به سبد</button>
      <a class="btn btn-ghost" href="${esc(ctx.href("products"))}">بازگشت به محصولات</a></div>
    </div></div></section>`;
}

function articlePage(ctx) {
  const post = ctx.copy.blog.items[0] || { title: "مقاله", text: "", tag: "" };
  return `<section class="sec"><div class="wrap article">
    <span class="tag">${esc(post.tag || "یادداشت")}</span>
    <h1>${esc(post.title)}</h1>
    ${paragraphs(post.text + "\n\n" + (ctx.content.about || ""), 6)}
    <a class="btn btn-ghost" href="${esc(ctx.href("blog"))}">بازگشت به وبلاگ</a>
  </div></section>`;
}

function customPage(ctx) {
  const page = ctx.customPage || { title: "صفحه اختصاصی" };
  return `${pageHero(ctx, page.title, "این صفحه را خودتان ساختید؛ متن آن را در ویرایشگر تغییر دهید.")}
    ${renderSections(ctx, ["about", "features", "cta"])}`;
}

/** بدنهٔ هر صفحه بدون هدر و فوتر */
export function renderPageBody(ctx, pageId) {
  if (pageId === "home") {
    const list = ctx.sections;
    return `${renderHero(ctx)}${renderSections(ctx, list)}${renderContactBlock(ctx)}`;
  }
  if (pageId === "about") {
    return `${pageHero(ctx, "درباره ما", ctx.brand.shortDesc || ctx.copy.about.intro)}
      ${renderSections(ctx, ["about", "stats", "features", "testimonials", "cta"])}`;
  }
  if (pageId === "services") {
    return `${pageHero(ctx, ctx.copy.services.title, ctx.copy.services.intro)}
      ${renderSections(ctx, ["services", "features", "faq", "cta"])}`;
  }
  if (pageId === "products") {
    return `${pageHero(ctx, ctx.copy.products.title, ctx.copy.products.intro)}
      ${renderSections(ctx, ["categories", "products", "faq"])}`;
  }
  if (pageId === "product-detail") {
    return `${pageHero(ctx, "جزئیات محصول", "")}${detailProduct(ctx)}`;
  }
  if (pageId === "contact") {
    return `${pageHero(ctx, "تماس با ما", ctx.copy.contact.intro)}${renderContactBlock(ctx)}${renderSections(ctx, ["faq"])}`;
  }
  if (pageId === "portfolio") {
    return `${pageHero(ctx, "نمونه‌کارها", "مجموعه‌ای از کارهای انجام‌شده.")}${renderSections(ctx, ["gallery", "testimonials", "cta"])}`;
  }
  if (pageId === "blog") {
    return `${pageHero(ctx, "وبلاگ", ctx.copy.blog.intro)}${renderSections(ctx, ["blog", "newsletter"])}`;
  }
  if (pageId === "blog-post") {
    return articlePage(ctx);
  }
  if (pageId === "faq") {
    return `${pageHero(ctx, "سوالات متداول", "پاسخ پرسش‌های رایج مشتریان.")}${renderSections(ctx, ["faq", "cta"])}`;
  }
  if (pageId === "testimonials") {
    return `${pageHero(ctx, "نظرات مشتریان", "تجربهٔ کسانی که با ما کار کرده‌اند.")}${renderSections(ctx, ["testimonials", "cta"])}`;
  }
  if (pageId === "booking") {
    return `${pageHero(ctx, "رزرو نوبت", "زمان دلخواه خود را انتخاب کنید.")}${renderSections(ctx, ["booking"])}${renderContactBlock(ctx)}`;
  }
  return customPage(ctx);
}

export function renderShell(ctx, { title, body, isSingle = false }) {
  const css = isSingle ? `<style>${ctx.css}</style>` : `<link rel="stylesheet" href="css/site.css">`;
  const script = isSingle ? `<script>${ctx.script}</script>` : `<script src="js/site.js" defer></script>`;
  const desc = String(ctx.brand.shortDesc || ctx.copy.hero.lead || "").replace(/\s+/g, " ").slice(0, 160);
  return `<!doctype html>
<html lang="fa" dir="rtl" data-theme="${esc(ctx.design.theme)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta name="theme-color" content="${esc(ctx.design.primary)}">
${css}
</head>
<body class="tpl-${esc(ctx.t.id)} style-${esc(ctx.design.style)}" data-template="${esc(ctx.t.id)}" data-header="${esc(
    ctx.t.layout.header
  )}">
<a class="skip" href="#main">رفتن به محتوا</a>
${renderHeader(ctx)}
<main id="main">${body}</main>
${renderFooter(ctx)}
${ctx.hasFeature("cart") ? cartMarkup(ctx) : ""}
${ctx.hasFeature("dark-mode") ? `<button class="theme-toggle" type="button" data-theme-toggle aria-label="تغییر حالت روشن و تاریک">${ICON_SUN}${ICON_MOON}</button>` : ""}
${script}
</body>
</html>`;
}

function cartMarkup(ctx) {
  return `<div class="cart-panel" data-cart-panel hidden><div class="cart-head"><b>سبد خرید</b><button type="button" data-cart-close aria-label="بستن">×</button></div>
    <ul data-cart-list></ul><p class="demo-note">سبد خرید نمایشی است؛ پرداخت به درگاه نیاز دارد.</p>
    <button class="btn btn-primary" type="button" data-cart-checkout>ادامهٔ خرید</button></div>
    <button class="cart-fab" type="button" data-cart-open aria-label="سبد خرید">${ICON_BAG}<span class="cart-count" data-cart-count>۰</span></button>`;
}

export function creditFooter(ctx) {
  const fa = `<a href="${esc(ctx.branding.siteUrl)}" target="_blank" rel="noopener">قدم‌به‌قدم</a>`;
  const vel = `<a href="${esc(ctx.branding.velnixUrl)}" target="_blank" rel="noopener">ولنیکس</a>`;
  return `<div class="credit" id="qadam-credit" dir="rtl" lang="fa">
    <span>طراحی‌شده با ${fa} | توسعه‌یافته توسط ${vel}</span>
    <span class="credit-en" dir="ltr" lang="en">Designed with <a href="${esc(ctx.branding.siteUrl)}" target="_blank" rel="noopener">Qadam Be Qadam</a> | Powered by <a href="${esc(
    ctx.branding.velnixUrl
  )}" target="_blank" rel="noopener">Velnix</a></span>
  </div>`;
}
