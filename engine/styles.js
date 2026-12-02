/* تولید CSS اختصاصی هر قالب از پالت، فونت و چیدمان انتخابی */

import { mix, luminance, clamp } from "./util.js";
import { headerStyles, animStyles, ANIM_BASE } from "./visuals.js";

export const FONT_STACKS = {
  vazir: '"Vazirmatn","IRANSansX","Segoe UI",Tahoma,sans-serif',
  sans: '"Segoe UI",Tahoma,Arial,sans-serif',
  serif: '"Iowan Old Style","Palatino Linotype",Georgia,"Times New Roman",serif',
  display: '"Trebuchet MS","Segoe UI",Tahoma,sans-serif',
  mono: '"Consolas","Courier New",monospace'
};

export function buildTokens(design, template) {
  const primary = design.primary;
  const accent = design.accent;
  const bg = design.background;
  const text = design.text;
  const dark = design.theme === "dark" || luminance(bg) < 0.22;
  const card = dark ? mix(bg, "#ffffff", 0.08) : mix(bg, "#ffffff", 0.9);
  const radius = clamp(template.layout.radius, 0, 40, 12);
  return {
    dark,
    primary,
    primaryDark: mix(primary, "#000000", 0.22),
    primarySoft: mix(primary, bg, dark ? 0.78 : 0.9),
    accent,
    accentSoft: mix(accent, bg, dark ? 0.8 : 0.88),
    bg,
    card,
    text,
    muted: mix(text, bg, 0.42),
    line: mix(text, bg, dark ? 0.78 : 0.88),
    radius,
    shadow: dark ? `0 18px 40px ${mix(bg, "#000000", 0.4)}` : `0 14px 34px ${mix(primary, "#ffffff", 0.82)}`
  };
}

function cssVars(tokens, template, design) {
  const density = template.layout.density === "compact" ? 56 : 84;
  const headVar = design.header
    ? `--head-bg:${design.header};--head-ink:${luminance(design.header) < 0.5 ? "#fff" : "#111"};`
    : "";
  const footVar = design.footer
    ? `--foot-bg:${design.footer};--foot-ink:${luminance(design.footer) < 0.5 ? "#fff" : "#111"};`
    : "";
  return `--p:${tokens.primary};--p-dark:${tokens.primaryDark};--p-soft:${tokens.primarySoft};--a:${tokens.accent};--a-soft:${tokens.accentSoft};
  --bg:${tokens.bg};--card:${tokens.card};--ink:${tokens.text};--muted:${tokens.muted};--line:${tokens.line};
  --radius:${tokens.radius}px;--radius-sm:${Math.max(2, Math.round(tokens.radius * 0.55))}px;--gap:${density}px;
  --body:${FONT_STACKS[design.font] || FONT_STACKS.sans};--head:${FONT_STACKS[design.heading || design.font] || FONT_STACKS.sans};
  --shadow:${tokens.shadow};--maxw:1180px;--h:${clamp(template.layout.radius, 0, 40, 12)}px;${headVar}${footVar}`;
}

function siteSkin(design) {
  const out = [];
  if (design && design.header) {
    const ink = luminance(design.header) < 0.5 ? "#fff" : "#111";
    const muted = mix(ink, design.header, 0.3);
    const line = mix(design.header, ink, 0.85);
    out.push(`.site-head{background:${design.header}!important;border-bottom-color:${line}!important;backdrop-filter:none!important}`);
    out.push(`.site-head .wrap,.head-row,.head-top,.head-nav,.head-pill-in,.head-minimal .wrap{background:${design.header}!important}`);
    out.push(`.site-head .brand-text b,.site-head .brand-text small,.site-nav a,.site-head .menu-toggle span,.topbar-line{color:${ink}!important}`);
    out.push(`.site-nav a{color:${ink}!important;opacity:.9}`);
    out.push(`.topbar-line{background:${design.header}!important}`);
  }
  if (design && design.footer) {
    const ink = luminance(design.footer) < 0.5 ? "#fff" : "#111";
    const muted = mix(ink, design.footer, 0.3);
    out.push(`.site-foot{background:${design.footer}!important;color:${ink}!important}`);
    out.push(`.site-foot a,.foot-title,.site-foot .socials a,.foot-about p{color:${ink}!important;opacity:.92}`);
    out.push(`.foot-about .logo-mark{background:${mix(design.footer, ink, 0.85)}!important;color:${ink}!important}`);
  }
  return out.join("");
}

const TEMPLATE_EXTRAS = {
  "corporate-classic": `[data-template="corporate-classic"] .sec-head h2{font-size:clamp(1.5rem,2.4vw,2rem)}[data-template="corporate-classic"] .site-nav a{font-size:.92rem}[data-template="corporate-classic"] .hero-split .split-media img{border-radius:0}`,
  "corporate-modern": `[data-template="corporate-modern"] .stat b{font-size:2.4rem}[data-template="corporate-modern"] .hero h1{max-width:17ch}`,
  "business-premium": `[data-template="business-premium"] .hero h1{font-weight:400;letter-spacing:.01em}[data-template="business-premium"] .tag{border-radius:0}[data-template="business-premium"] .card{border-top:2px solid var(--a)}`,
  "fashion-store": `[data-template="fashion-store"] .hero h1{font-size:clamp(2.7rem,6.5vw,4.8rem);line-height:1.05;letter-spacing:-.03em}[data-template="fashion-store"] .card{border:0;border-bottom:1px solid var(--line);border-radius:0}[data-template="fashion-store"] .split-media{aspect-ratio:4/5}`,
  "electronics-store": `[data-template="electronics-store"] .product-card .price{font-variant-numeric:tabular-nums}[data-template="electronics-store"] .card-icon{background:var(--p);color:var(--a)}[data-template="electronics-store"] .head-topbar{border-bottom:2px solid var(--a)}`,
  "beauty-store": `[data-template="beauty-store"] .hero-overlay:after{background:linear-gradient(120deg,rgba(190,24,93,.75),rgba(249,168,212,.25))}[data-template="beauty-store"] .card{border-color:var(--a-soft)}[data-template="beauty-store"] .btn{border-radius:999px}`,
  "general-ecommerce": `[data-template="general-ecommerce"] .site-nav a{padding:6px 14px;border-radius:999px}[data-template="general-ecommerce"] .cat-card:nth-child(odd){background:var(--p-soft)}`,
  "personal-portfolio": `[data-template="personal-portfolio"] .hero h1{font-weight:700}[data-template="personal-portfolio"] .sec-head h2:after{content:"";display:block;width:44px;height:3px;background:var(--a);margin-top:10px}`,
  "creative-portfolio": `[data-template="creative-portfolio"] .hero h1{font-size:clamp(2.8rem,7vw,5.2rem);line-height:1.02}[data-template="creative-portfolio"] .gallery-grid{grid-template-columns:repeat(6,1fr)}[data-template="creative-portfolio"] .gallery-grid .shot:nth-child(1), [data-template="creative-portfolio"] .gallery-grid .shot:nth-child(4){grid-column:span 3}[data-template="creative-portfolio"] .gallery-grid .shot:nth-child(2), [data-template="creative-portfolio"] .gallery-grid .shot:nth-child(3){grid-column:span 3}`,
  "resume-website": `[data-template="resume-website"] .hero-points{font-size:.9rem}[data-template="resume-website"] .about-grid{grid-template-columns:.8fr 1.2fr}`,
  "education-platform": `[data-template="education-platform"] .stat{background:var(--card)}[data-template="education-platform"] .faq-item summary{background:var(--card)}`,
  "online-courses": `[data-template="online-courses"] .product-card .tag{background:var(--a);color:#111}[data-template="online-courses"] .feature-card{border-inline-start:3px solid var(--p)}`,
  "digital-agency": `[data-template="digital-agency"] body{background:var(--bg)}[data-template="digital-agency"] .card{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.14);backdrop-filter:blur(6px)}[data-template="digital-agency"] .sec-tint{background:rgba(255,255,255,.03)}[data-template="digital-agency"] .hero h1{background:linear-gradient(90deg,#fff,var(--a));-webkit-background-clip:text;background-clip:text;color:transparent}`,
  "beauty-salon": `[data-template="beauty-salon"] .head-centered .site-nav a{font-size:.9rem}[data-template="beauty-salon"] .menu-list li{border-bottom:1px solid var(--a-soft)}`,
  "medical-clinic": `[data-template="medical-clinic"] .card-icon{background:#e0f2fe;color:#0369a1}[data-template="medical-clinic"] .hero-split .split-media{border-radius:var(--radius);overflow:hidden}`,
  "consulting-services": `[data-template="consulting-services"] .hero-panel{border-top:4px solid var(--a)}[data-template="consulting-services"] .service-card:nth-child(2n){background:var(--bg)}`,
  "restaurant-cafe": `[data-template="restaurant-cafe"] .hero h1{font-style:normal}[data-template="restaurant-cafe"] .menu-list li{border-bottom:1px dashed var(--line)}[data-template="restaurant-cafe"] .menu-price{color:var(--a)}`,
  "real-estate": `[data-template="real-estate"] .product-card .card-media-wrap{aspect-ratio:16/10}[data-template="real-estate"] .hero-overlay:after{background:linear-gradient(90deg,rgba(15,23,42,.8),rgba(30,64,175,.35))}`,
  "startup-saas": `[data-template="startup-saas"] .hero h1{font-weight:800;letter-spacing:-.02em}[data-template="startup-saas"] .feature-card{background:var(--p-soft)}[data-template="startup-saas"] .stat b{color:var(--a)}`,
  "blog-magazine": `[data-template="blog-magazine"] .post-card{border:0;border-top:2px solid var(--ink);border-radius:0}[data-template="blog-magazine"] .hero h1{line-height:1.15}[data-template="blog-magazine"] .sec-head h2{border-bottom:2px solid var(--ink);display:inline-block;padding-bottom:6px}`
};

export function buildSiteCss(design, template, tokens) {
  const dark = tokens.dark;
  const darkBg = "#0b1020";
  const darkCard = "#141b31";
  return `/* قالب ${template.name} — تولیدشده با قدم‌به‌قدم */
:root{${cssVars(tokens, template, design)}
  --shadow-sm:0 6px 18px ${dark ? "rgba(0,0,0,.35)" : "rgba(15,23,42,.06)"};}
*,*::before,*::after{box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--body);font-size:16px;line-height:1.85;overflow-x:hidden}
h1,h2,h3,h4{font-family:var(--head);line-height:1.35;margin:0 0 .5em;letter-spacing:-.01em}
h1{font-size:clamp(1.9rem,4vw,3.1rem)}
h2{font-size:clamp(1.4rem,2.6vw,2rem)}
h3{font-size:1.08rem}
p{margin:0 0 1em}
a{color:inherit;text-decoration:none}
img{max-width:100%;display:block}
ul{margin:0;padding:0}
button{font:inherit;cursor:pointer}
input,textarea,select{font:inherit;color:inherit}
.wrap{width:100%;max-width:var(--maxw);margin-inline:auto;padding-inline:clamp(16px,4vw,32px)}
.skip{position:absolute;inset-inline-start:-9999px;top:8px;background:var(--p);color:#fff;padding:8px 14px;border-radius:8px;z-index:99}
.skip:focus{inset-inline-start:8px}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.muted{color:var(--muted)}
.demo-note{font-size:.76rem;line-height:1.9;color:var(--muted);border-inline-start:2px solid var(--a);padding-inline-start:10px;margin-top:14px}
.badge{display:inline-block;font-size:.74rem;font-weight:700;letter-spacing:.02em;padding:5px 12px;border-radius:999px;background:var(--p-soft);color:var(--p-dark);margin-bottom:14px}
[data-theme="dark"] .badge{color:var(--a)}
.tag{display:inline-block;font-size:.7rem;font-weight:700;padding:3px 9px;border-radius:999px;background:var(--a-soft);color:var(--ink);margin-bottom:8px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1px solid transparent;border-radius:var(--radius-sm);padding:11px 20px;font-weight:700;font-size:.92rem;line-height:1.2;transition:transform .18s ease,background .18s ease,border-color .18s ease;text-align:center}
.btn:hover{transform:translateY(-2px)}
.btn.sm{padding:8px 14px;font-size:.82rem}
.btn.lg{padding:14px 26px;font-size:1rem}
.btn-primary{background:var(--p);color:#fff;box-shadow:0 10px 24px var(--p-soft)}
.btn-primary:hover{background:var(--p-dark)}
.btn-ghost{background:transparent;border-color:var(--line);color:var(--ink)}
.btn-ghost:hover{border-color:var(--p);color:var(--p)}
@media(prefers-reduced-motion:reduce){.btn:hover{transform:none}}

/* ---------- هدر ---------- */
.site-head{position:sticky;top:0;z-index:40;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
.head-top-actions{display:flex;align-items:center;gap:10px;flex:none}
.site-head .wrap,.head-row{display:flex;align-items:center;gap:18px;justify-content:space-between;min-height:70px}
.brand{display:flex;align-items:center;gap:10px;min-width:0}
.brand-text{display:flex;flex-direction:column;line-height:1.25;min-width:0}
.brand-text b{font-family:var(--head);font-size:1.02rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:190px}
.brand-text small{font-size:.68rem;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:190px}
.logo-mark{width:40px;height:40px;flex:none;display:grid;place-items:center;border-radius:var(--radius-sm);background:var(--p);color:#fff;font-weight:800;font-size:1.15rem}
.logo-img{width:40px;height:40px;flex:none;object-fit:contain;border-radius:var(--radius-sm)}
.site-nav{display:none;gap:22px;align-items:center;flex-wrap:wrap}
.site-nav a{font-size:.9rem;font-weight:600;color:var(--ink);opacity:.85;padding:4px 0;border-bottom:2px solid transparent}
.site-nav a:hover,.site-nav a[aria-current="page"]{opacity:1;border-bottom-color:var(--p)}
.head-minimal .site-nav a{border-bottom-width:1px}
.head-pill .site-nav a,.head-split .site-nav a{padding:6px 10px;border-radius:999px}
.head-pill .site-nav a[aria-current="page"]{background:var(--p-soft);border-bottom-color:transparent}
.head-topbar{position:sticky}
.topbar-line{background:var(--p);color:#fff;font-size:.76rem}
.topbar-line .wrap{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:36px}
.topbar-line a{color:#fff;opacity:.92}
.head-row{display:flex;align-items:center;justify-content:space-between;gap:18px;min-height:64px;flex-wrap:wrap}
.head-centered{text-align:center}
.head-centered .head-top{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px clamp(16px,4vw,32px);max-width:var(--maxw);margin-inline:auto}
.head-centered .head-nav{display:flex;align-items:center;justify-content:center;gap:22px;border-top:1px solid var(--line);padding:10px clamp(16px,4vw,32px);flex-wrap:wrap}
.head-minimal .wrap{padding-block:10px}
.menu-toggle{display:inline-flex;flex-direction:column;justify-content:center;gap:4px;width:42px;height:38px;border:1px solid var(--line);border-radius:var(--radius-sm);background:var(--card);padding:0 10px}
.menu-toggle span{display:block;height:2px;background:var(--ink);border-radius:2px}
.search-box{display:flex;align-items:center;gap:8px;border:1px solid var(--line);border-radius:999px;padding:6px 14px;background:var(--card);min-width:150px}
.search-box input{border:0;background:none;outline:none;width:100%;font-size:.86rem}
.search-count{font-size:.7rem;color:var(--muted);white-space:nowrap}

/* ---------- هیرو ---------- */
.hero{position:relative;padding:clamp(38px,7vw,84px) 0;overflow:hidden}
.hero h1{margin-bottom:14px}
.hero .lead{font-size:clamp(1rem,1.5vw,1.18rem);color:var(--muted);max-width:56ch;margin-bottom:24px}
.hero-cta{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:18px}
.hero-points{display:flex;flex-wrap:wrap;gap:10px 22px;list-style:none;font-size:.85rem;color:var(--muted)}
.hero-points li{display:flex;align-items:center;gap:6px}
.hero-points li::before{content:"✓";color:var(--p);font-weight:800}
.split-grid{display:grid;gap:clamp(20px,4vw,48px);align-items:center}
.split-media{position:relative;border-radius:var(--radius);overflow:hidden;aspect-ratio:4/3;box-shadow:var(--shadow)}
.split-media img{width:100%;height:100%;object-fit:cover}
.hero-split .split-media{transform:rotate(-1deg)}
.hero-centered{text-align:center;padding-block:clamp(46px,8vw,96px)}
.hero-centered .lead{margin-inline:auto}
.hero-centered .hero-cta,.hero-centered .hero-points{justify-content:center}
.hero-magazine .mag-grid{display:grid;gap:clamp(20px,4vw,44px);align-items:end}
.hero-magazine h1{font-size:clamp(2.2rem,5vw,3.9rem)}
.mag-media{border-radius:var(--radius);overflow:hidden;aspect-ratio:16/11}
.mag-media img{width:100%;height:100%;object-fit:cover}
.hero-boxed .wrap{display:grid;gap:20px}
.hero-box{border:1px solid var(--line);background:var(--card);border-radius:var(--radius);padding:clamp(24px,4vw,46px);box-shadow:var(--shadow)}
.hero-box-media{border-radius:var(--radius);overflow:hidden;aspect-ratio:16/9;background:var(--p-soft)}
.hero-box-media img{width:100%;height:100%;object-fit:cover}
.hero-card .hero-panel{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:clamp(24px,4vw,44px);box-shadow:var(--shadow);max-width:820px}
.hero-overlay{color:#fff;padding-block:clamp(60px,10vw,120px);background:var(--p-dark)}
.hero-overlay:after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,rgba(10,12,22,.85) 15%,rgba(10,12,22,.35));z-index:1}
.hero-overlay .hero-bg{position:absolute;inset:0}
.hero-overlay .hero-bg img{width:100%;height:100%;object-fit:cover}
.hero-overlay .hero-inner{position:relative;z-index:2;max-width:var(--maxw);margin-inline:auto;padding-inline:clamp(16px,4vw,32px)}
.hero-overlay h1,.hero-overlay .lead{color:#fff}
.hero-overlay .lead{color:rgba(255,255,255,.86)}
.hero-overlay .badge{background:rgba(255,255,255,.16);color:#fff}
.hero-overlay .btn-ghost{border-color:rgba(255,255,255,.45);color:#fff}
.hero-overlay .hero-points{color:rgba(255,255,255,.85)}
.hero-overlay .hero-points li::before{color:var(--a)}
.ph{display:grid;place-items:center;background:linear-gradient(135deg,var(--p-soft),var(--a-soft));color:var(--p-dark);font-weight:800}
.ph span{font-size:clamp(2.2rem,6vw,4rem);opacity:.55}
.ph-hero{width:100%;height:100%;min-height:240px}
.ph-tall{width:100%;height:100%;min-height:300px;border-radius:var(--radius)}
.page-hero{padding:clamp(30px,5vw,64px) 0;background:linear-gradient(180deg,var(--p-soft),transparent)}
.page-hero h1{margin-bottom:8px}
.page-hero .lead{color:var(--muted);max-width:62ch}

/* ---------- بخش‌ها ---------- */
.sec{padding:var(--gap) 0}
.sec-tint{background:color-mix(in srgb,var(--p-soft) 42%,var(--bg))}
.sec-dark{background:var(--p-dark);color:#fff}
.sec-head{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-end;justify-content:space-between;margin-bottom:clamp(20px,3vw,34px)}
.sec-head h2{margin-bottom:6px}
.sec-head p{color:var(--muted);margin:0;max-width:62ch}
.sec-dark .sec-head p{color:rgba(255,255,255,.75)}
.grid{display:grid;gap:clamp(14px,2vw,22px)}
.grid-2,.grid-3{grid-template-columns:1fr}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:clamp(16px,2.2vw,24px);box-shadow:var(--shadow-sm)}
.card-icon{display:inline-grid;place-items:center;width:42px;height:42px;border-radius:var(--radius-sm);background:var(--p-soft);color:var(--p-dark);font-size:1.15rem;margin-bottom:12px}
.card h3{margin-bottom:6px}
.card p{color:var(--muted);margin-bottom:10px;font-size:.92rem}
.card-link{font-weight:700;font-size:.85rem;color:var(--p);display:inline-flex;gap:4px}
.card-link:after{content:"←"}
.card-media{width:100%;aspect-ratio:4/3;object-fit:cover}
.card-media-wrap{position:relative;margin:calc(clamp(16px,2.2vw,24px) * -1);margin-bottom:14px;overflow:hidden;border-start-start-radius:var(--radius);border-start-end-radius:var(--radius)}
.card-media-wrap .tag{position:absolute;top:10px;inset-inline-start:10px;margin:0}
.card-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.price{color:var(--ink);font-size:1.02rem}
.price.lg{font-size:1.3rem;color:var(--p)}
.about-grid,.contact-grid,.booking-grid,.detail-grid,.nl-inner{display:grid;gap:clamp(20px,4vw,44px)}
.about-media img,.gallery-grid img{border-radius:var(--radius)}
.ticks{list-style:none;display:grid;gap:8px;margin:0 0 18px;font-size:.9rem}
.ticks li{display:flex;gap:8px;align-items:flex-start}
.ticks li::before{content:"✓";color:var(--p);font-weight:800;flex:none}
.stats-band{padding:clamp(26px,4vw,44px) 0}
.stat-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:18px;text-align:center}
.stat b{display:block;font-family:var(--head);font-size:clamp(1.8rem,4vw,2.5rem);color:#fff}
.stat span{font-size:.82rem;color:rgba(255,255,255,.72)}
.feature-grid .card{border-top:2px solid var(--a)}
.filters{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}
.chip{border:1px solid var(--line);background:var(--card);color:var(--muted);border-radius:999px;padding:6px 14px;font-size:.82rem;font-weight:600}
.chip.on{background:var(--p);border-color:var(--p);color:#fff}
.cat-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
.cat-card{display:flex;align-items:center;gap:12px;background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:16px 18px;font-weight:700;transition:border-color .18s ease,transform .18s ease}
.cat-card:hover{border-color:var(--p);transform:translateY(-2px)}
.cat-num{width:28px;height:28px;flex:none;display:grid;place-items:center;border-radius:50%;background:var(--p-soft);color:var(--p-dark);font-size:.75rem}
.cat-arrow{margin-inline-start:auto;color:var(--muted)}
.menu-list{list-style:none;display:grid;gap:6px;max-width:820px}
.menu-list li{display:flex;align-items:baseline;gap:10px;padding:14px 0}
.menu-groups{display:grid;grid-template-columns:1fr;gap:26px}
@media(min-width:760px){.menu-groups{grid-template-columns:1fr 1fr;align-items:start}}
.menu-group-title{font-size:1.05rem;margin:0 0 4px;padding-bottom:8px;border-bottom:2px solid var(--a)}
.menu-list li img.menu-thumb{width:52px;height:52px;flex:none;border-radius:12px;object-fit:cover;align-self:center}
.menu-list li div b{display:block}
.menu-list li div span{font-size:.85rem;color:var(--muted)}
.menu-list .dots{flex:1;border-bottom:1px dotted var(--line)}
.menu-price{white-space:nowrap}
.gallery-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
.gallery-grid.is-slider{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:8px;gap:14px}
.gallery-grid.is-slider .shot{min-width:min(78vw,380px);scroll-snap-align:start}
.shot{margin:0;aspect-ratio:4/3;border-radius:var(--radius);overflow:hidden;background:var(--p-soft)}
.shot img{width:100%;height:100%;object-fit:cover}
.quote{margin:0}
.quote blockquote{margin:0 0 14px;font-size:.98rem;line-height:1.9}
.quote figcaption{display:flex;flex-direction:column;border-top:1px solid var(--line);padding-top:10px}
.quote figcaption span{font-size:.76rem;color:var(--muted)}
.faq-list{max-width:820px;display:grid;gap:10px}
.faq-item{border:1px solid var(--line);border-radius:var(--radius-sm);background:var(--card);padding:14px 18px}
.faq-item summary{cursor:pointer;font-weight:700;font-size:.95rem}
.faq-item p{margin:10px 0 0;color:var(--muted);font-size:.9rem}
.post-cover{aspect-ratio:16/9;background:var(--p-soft);border-radius:var(--radius) var(--radius) 0 0;margin:calc(clamp(16px,2.2vw,24px) * -1);margin-bottom:14px}
.post-cover span{background:var(--card);padding:4px 10px;border-radius:999px;font-size:.72rem;color:var(--p-dark);opacity:.9}
.post-card .card-body h3{margin:6px 0}
.cta-band{background:linear-gradient(120deg,var(--p),var(--p-dark));color:#fff}
.cta-band h2,.cta-band p{color:#fff}
.cta-band p{opacity:.82}
.cta-inner{display:grid;gap:18px;align-items:center}
.cta-actions{display:flex;flex-wrap:wrap;gap:10px}
.cta-band .btn-primary{background:#fff;color:var(--p-dark);box-shadow:none}
.cta-band .btn-ghost{border-color:rgba(255,255,255,.5);color:#fff}
.contact-list{list-style:none;display:grid;gap:12px;margin:0 0 18px}
.contact-list li{display:grid;gap:2px}
.contact-list b{font-size:.74rem;color:var(--muted);font-weight:700}
.contact-list a,.contact-list span{font-weight:600;word-break:break-word}
.socials{display:flex;flex-wrap:wrap;gap:10px}
.socials a{font-size:.78rem;border:1px solid var(--line);border-radius:999px;padding:5px 12px;color:var(--muted)}
.map-card{margin-top:18px;display:flex;flex-direction:column;gap:2px;padding:16px;border:1px dashed var(--p);border-radius:var(--radius);background:var(--p-soft)}
.map-card b{font-size:.9rem}
.map-card small{color:var(--muted)}
.map-pin{font-size:1.3rem}
.form-card{display:grid;gap:12px}
.form-card h3{margin:0}
.form-card label,.booking-grid label{display:grid;gap:6px;font-size:.82rem;font-weight:600;color:var(--muted)}
.form-card input,.form-card textarea,.nl-form input,.booking-grid input{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px;background:var(--bg);color:var(--ink);font-size:.92rem;width:100%}
.form-card input:focus,.form-card textarea:focus,.nl-form input:focus{outline:2px solid var(--p-soft)}
.form-msg{font-size:.8rem;margin:0;color:var(--p)}
.row2{display:grid;grid-template-columns:1fr;gap:12px}
.newsletter{background:var(--p-soft)}
.nl-inner{align-items:center}
.nl-form{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.nl-form input{flex:1 1 200px;min-width:0;background:var(--card)}
.nl-form .form-msg{flex:1 0 100%}
.newsletter .demo-note{grid-column:1/-1}
.article{max-width:820px}
.article h1{margin-top:10px}
.article p{font-size:1rem;color:var(--muted)}
.pull{margin:20px 0;padding:16px 20px;border-inline-start:3px solid var(--p);background:var(--p-soft);border-radius:var(--radius-sm);font-weight:600}
.detail-grid{align-items:start}
.detail-media img{width:100%;border-radius:var(--radius)}
.detail-body h1{margin-bottom:8px}
.booking-grid{align-items:start}
.booking-grid .ticks{margin-top:10px}

/* ---------- فوتر ---------- */
.site-foot{background:var(--foot-bg,var(--p-dark));color:var(--foot-ink,#fff);padding:clamp(30px,5vw,52px) 0 0;margin-top:var(--gap)}
.site-foot a{color:rgba(255,255,255,.82)}
.site-foot a:hover{color:#fff}
.foot-grid{display:grid;gap:26px;grid-template-columns:1fr}
.foot-col{display:flex;flex-direction:column;gap:8px;font-size:.86rem}
.foot-title{font-family:var(--head);font-size:.92rem;margin-bottom:4px;color:#fff}
.foot-about p{color:rgba(255,255,255,.7);margin:6px 0 0;font-size:.84rem}
.foot-about .logo-mark{background:rgba(255,255,255,.14);color:#fff}
.foot-line{display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between;padding-bottom:24px}
.foot-brand{display:flex;align-items:center;gap:8px}
.site-foot .socials a{border-color:rgba(255,255,255,.28);color:#fff}
.credit{border-top:1px solid rgba(255,255,255,.16);padding:16px clamp(16px,4vw,32px);display:flex;flex-wrap:wrap;gap:6px 16px;justify-content:center;text-align:center;font-size:.76rem;color:rgba(255,255,255,.72)}
.credit a{color:#fff;border-bottom:1px dotted rgba(255,255,255,.55)}
.credit-en{font-size:.7rem}
.foot-compact{padding-bottom:0}
.foot-compact .foot-line{padding-block:24px}

/* ---------- ابزارک‌ها ---------- */
.ico{width:18px;height:18px;flex:none}
.theme-toggle{position:fixed;inset-inline-start:14px;bottom:calc(14px + env(safe-area-inset-bottom));width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);box-shadow:var(--shadow-sm);z-index:45;display:grid;place-items:center;gap:0;padding:0;transition:transform .18s ease,box-shadow .18s ease}
.theme-toggle:hover{transform:translateY(-2px);box-shadow:0 10px 24px rgba(15,23,42,.18)}
.theme-toggle .ico-moon{display:none}
body.theme-dark .theme-toggle .ico-sun{display:none}
body.theme-dark .theme-toggle .ico-moon{display:block}
.cart-fab{position:fixed;inset-inline-end:14px;bottom:calc(14px + env(safe-area-inset-bottom));height:44px;border:0;border-radius:999px;background:var(--p);color:#fff;padding:0 14px;font-size:.85rem;font-weight:700;box-shadow:0 12px 30px rgba(15,23,42,.25);z-index:45;display:inline-flex;align-items:center;gap:6px;transition:transform .18s ease}
.cart-fab:hover{transform:translateY(-2px)}
.cart-count{display:inline-grid;place-items:center;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:rgba(255,255,255,.22);font-size:.68rem;font-weight:800}
.cart-panel{position:fixed;inset-inline-end:14px;bottom:calc(68px + env(safe-area-inset-bottom));width:min(320px,92vw);background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:16px;z-index:46;box-shadow:0 24px 60px rgba(15,23,42,.28)}
.cart-panel[hidden]{display:none}
.cart-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
.cart-head button{border:0;background:none;font-size:1.2rem;color:var(--muted)}
.cart-panel ul{list-style:none;display:grid;gap:6px;font-size:.85rem;margin:0 0 10px}
.cart-panel li{display:flex;justify-content:space-between;gap:8px;border-bottom:1px dashed var(--line);padding-bottom:6px}
.is-hidden{display:none !important}
.theme-dark{--bg:${darkBg};--card:${darkCard};--ink:#e7ecf7;--muted:#a5afc8;--line:#27314c;--p-soft:${mix(design.primary, darkBg, 0.8)};--a-soft:${mix(design.accent, darkBg, 0.82)}}
body.theme-dark{background:var(--bg);color:var(--ink)}
body.theme-dark .site-head{background:rgba(11,16,32,.86)}
body.theme-dark .card{box-shadow:none}

/* ---------- واکنش‌گرا ---------- */
@media(min-width:700px){
  .grid-2{grid-template-columns:repeat(2,1fr)}
  .grid-3{grid-template-columns:repeat(3,1fr)}
  .cat-grid{grid-template-columns:repeat(4,1fr)}
  .gallery-grid{grid-template-columns:repeat(3,1fr)}
  .stat-grid{grid-template-columns:repeat(4,1fr)}
  .row2{grid-template-columns:1fr 1fr}
  .foot-grid{grid-template-columns:repeat(2,1fr)}
  .foot-mega .foot-grid{grid-template-columns:1.4fr 1fr 1fr 1fr}
  .cta-inner{grid-template-columns:1.4fr auto}
  .nl-inner{grid-template-columns:1.1fr 1fr}
  .site-nav{display:flex}
  .menu-toggle{display:none}
}
@media(min-width:920px){
  .split-grid,.about-grid,.contact-grid,.booking-grid,.detail-grid{grid-template-columns:1.05fr .95fr}
  .split-grid{grid-template-columns:1.02fr .98fr}
  .hero-split{padding-block:clamp(50px,7vw,96px)}
  .gallery-grid{grid-template-columns:repeat(4,1fr)}
  .foot-grid,.foot-columns .foot-grid{grid-template-columns:1.4fr 1fr 1fr 1fr}
  .head-minimal .wrap,.head-split .wrap{flex-wrap:nowrap}
}
/* ---------- drawer موبایل ---------- */
.nav-drawer{position:fixed;inset:0;z-index:60}
.nav-drawer[hidden]{display:none}
.nav-scrim{position:absolute;inset:0;background:rgba(15,23,42,.45);opacity:0;transition:opacity .25s}
.nav-drawer.open .nav-scrim{opacity:1}
.nav-panel{position:fixed;top:0;right:0;bottom:0;width:min(320px,86vw);background:var(--bg);color:var(--ink);transform:translateX(102%);transition:transform .3s cubic-bezier(.22,.61,.36,1);display:flex;flex-direction:column;gap:14px;padding:18px 18px calc(18px + env(safe-area-inset-bottom));box-shadow:-20px 0 60px rgba(15,23,42,.25);overflow-y:auto}
.nav-drawer.open .nav-panel{transform:translateX(0)}
.nav-panel-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
.nav-close{width:40px;height:40px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);display:grid;place-items:center}
.nav-list{display:grid;gap:4px}
.nav-list a{display:block;padding:12px 14px;border-radius:12px;font-weight:700;font-size:1rem;color:var(--ink);background:transparent;transition:background .15s}
.nav-list a:hover,.nav-list a[aria-current="page"]{background:var(--p-soft);color:var(--p-dark)}
.nav-panel-foot{margin-top:auto;display:grid;gap:10px}
.nav-phone{display:block;text-align:center;padding:10px 14px;border:1px solid var(--line);border-radius:12px;font-weight:700;direction:ltr}
.nav-cta .btn{width:100%}
@media(min-width:700px){.nav-drawer{display:none}}
body.nav-open{overflow:hidden}

@media(max-width:699px){
  .hero-split .split-media{order:-1}
  .head-pill .head-pill-in{flex-wrap:wrap;row-gap:10px}
}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.site-nav,.nav-panel{transition:none}}
${headerStyles()}
${ANIM_BASE}
${animStyles(template.id)}
${TEMPLATE_EXTRAS[template.id] || ""}
${siteSkin(design)}
`;
}
