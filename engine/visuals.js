/* ظاهر و انیمیشن اختصاصی هر قالب: هدر متفاوت + ورود بخش‌ها */

const HEADERS = [
  [
    "corporate-classic",
    `.site-head{border-bottom:3px solid var(--p)}.site-head .wrap{min-height:84px}.site-nav a{position:relative}.site-nav a:after{content:"";position:absolute;inset-inline:0;bottom:-6px;height:2px;background:var(--p);transform:scaleX(0);transform-origin:right;transition:transform .3s}.site-nav a:hover:after,.site-nav a[aria-current="page"]:after{transform:scaleX(1)}`
  ],
  [
    "corporate-modern",
    `.site-head{background:color-mix(in srgb,var(--bg) 72%,transparent);backdrop-filter:blur(18px) saturate(140%);border-bottom:1px solid color-mix(in srgb,var(--p) 18%,transparent)}.site-head .wrap{min-height:76px}.brand .logo-mark,.brand .logo-img{box-shadow:0 10px 24px var(--p-soft)}.site-nav a{padding:7px 13px;border-radius:999px;transition:background .25s}.site-nav a:hover{background:var(--p-soft);border-bottom-color:transparent}`
  ],
  [
    "business-premium",
    `.site-head{background:var(--p-dark);border-bottom:0}.site-head .brand-text b{color:#fff;letter-spacing:.08em;font-weight:500}.site-head .brand-text small{color:rgba(255,255,255,.6)}.site-nav a{color:rgba(255,255,255,.8);font-size:.78rem;letter-spacing:.12em}.site-nav a:hover,.site-nav a[aria-current="page"]{color:#fff;border-bottom-color:var(--a)}.site-head .btn-ghost{color:#fff;border-color:rgba(255,255,255,.3)}`
  ],
  [
    "fashion-store",
    `.site-head{border-bottom:1px solid var(--line)}.site-head .wrap{min-height:92px}.brand-text b{font-size:1.35rem;letter-spacing:-.02em;max-width:none}.brand-text small{letter-spacing:.24em;font-size:.6rem}.site-nav a{font-size:.8rem;letter-spacing:.16em}.site-head .menu-toggle{border-radius:0}`
  ],
  [
    "electronics-store",
    `.site-head{background:var(--p-dark);color:#fff}.site-head .brand-text b{color:#fff}.site-nav a{color:rgba(255,255,255,.82);border-radius:8px;padding:6px 12px}.site-nav a:hover{background:rgba(255,255,255,.1)}.site-head .btn-primary{background:var(--a);color:#0b1020;box-shadow:none}.head-topbar .topbar-line{background:var(--a);color:#0b1020}.topbar-line a{color:#0b1020}`
  ],
  [
    "beauty-store",
    `.site-head{background:linear-gradient(90deg,var(--p-soft),var(--a-soft));border-bottom:0}.site-head .wrap{min-height:78px}.brand-text b{font-family:var(--body);letter-spacing:.04em}.site-nav a{border-radius:999px;padding:6px 14px}.site-nav a[aria-current="page"]{background:#fff;border-bottom-color:transparent}.site-head .btn-primary{border-radius:999px}`
  ],
  [
    "general-ecommerce",
    `.site-head{border-bottom:1px solid var(--line);background:var(--card)}.site-head .wrap{min-height:80px}.site-nav{gap:6px}.site-nav a{padding:8px 14px;border-radius:8px;border:1px solid transparent}.site-nav a:hover{border-color:var(--line);background:var(--bg);border-bottom-color:var(--line)}.site-nav a[aria-current="page"]{background:var(--p);color:#fff;border-radius:8px;border-bottom-color:transparent}`
  ],
  [
    "personal-portfolio",
    `.site-head{background:var(--bg);border-bottom:1px solid var(--line);position:sticky;top:0;backdrop-filter:blur(10px)}.site-head .wrap{min-height:88px}.site-nav{gap:26px}.site-nav a{color:var(--ink)}.site-nav a:hover{color:var(--p);border-bottom-color:var(--p)}.site-head .menu-toggle{border-color:var(--line)}.site-head .menu-toggle span{background:var(--ink)}`
  ],
  [
    "creative-portfolio",
    `.site-head{background:color-mix(in srgb,var(--bg) 78%,transparent);border-bottom:1px solid var(--line);backdrop-filter:blur(12px)}.site-head .wrap{min-height:96px}.brand-text b{font-size:1.4rem;letter-spacing:-.03em;max-width:none}.site-nav a{font-size:.95rem;font-weight:800}.site-nav a:hover{border-bottom-color:var(--a);border-bottom-width:3px}.site-head .btn-primary{border-radius:0;box-shadow:6px 6px 0 var(--a)}`
  ],
  [
    "resume-website",
    `.site-head{background:var(--card);border-bottom:1px dashed var(--line);box-shadow:none}.site-head .wrap{min-height:72px}.brand .logo-mark,.brand .logo-img{border-radius:50%}.site-nav a{font-size:.82rem}.site-nav a[aria-current="page"]{border-bottom:2px solid var(--a)}`
  ],
  [
    "education-platform",
    `.site-head{background:var(--p-soft);border-bottom:0}.site-head .wrap{min-height:80px}.site-nav a{border-radius:999px;padding:7px 15px;background:var(--card);font-size:.85rem}.site-nav a:hover,.site-nav a[aria-current="page"]{background:var(--p);color:#fff;border-bottom-color:transparent}.site-head .btn-primary{border-radius:999px}`
  ],
  [
    "online-courses",
    `.site-head{background:var(--card);border-bottom:2px solid var(--p)}.site-head .wrap{min-height:78px}.site-nav a{padding-inline:12px}.site-nav a[aria-current="page"]{border-bottom-color:var(--a);border-bottom-width:3px}.site-head .search-box{border-radius:10px}`
  ],
  [
    "digital-agency",
    `.site-head{background:rgba(12,17,33,.55);backdrop-filter:blur(16px);border-bottom:1px solid rgba(255,255,255,.1)}.site-head .wrap{min-height:80px}.site-head .brand-text b{color:#fff}.site-head .brand-text small{color:rgba(255,255,255,.55)}.site-nav a{color:rgba(255,255,255,.75);font-size:.82rem;letter-spacing:.04em}.site-nav a:hover,.site-nav a[aria-current="page"]{color:#fff;border-bottom-color:var(--a)}.site-head .btn-primary{background:var(--a);color:#0b1020}`
  ],
  [
    "beauty-salon",
    `.site-head{border-bottom:1px solid var(--line);background:var(--bg)}.site-head .head-top{padding-block:18px}.site-head .head-nav{gap:26px}.site-nav a{font-size:.84rem;letter-spacing:.08em}.site-nav a[aria-current="page"]{border-bottom-color:var(--a);border-bottom-width:3px}.brand .logo-mark{border-radius:0;transform:rotate(-4deg)}`
  ],
  [
    "medical-clinic",
    `.site-head{background:var(--card);border-bottom:3px solid var(--a-soft)}.site-head .wrap{min-height:82px}.brand .logo-mark{background:var(--a-soft);color:var(--p-dark)}.site-nav a{padding:7px 14px;border-radius:10px}.site-nav a[aria-current="page"]{background:var(--a-soft);border-bottom-color:transparent;color:var(--p-dark)}`
  ],
  [
    "consulting-services",
    `.site-head{background:var(--bg);border-bottom:1px solid var(--line);box-shadow:0 1px 0 var(--line)}.site-head .wrap{min-height:86px}.site-nav{gap:28px}.site-nav a{font-size:.85rem;font-weight:500}.site-head .btn-primary{border-radius:0}`
  ],
  [
    "restaurant-cafe",
    `.site-head{background:color-mix(in srgb,var(--bg) 92%,transparent);border-bottom:1px dashed var(--line)}.site-head .wrap{min-height:84px}.brand-text b{font-family:var(--head);font-size:1.2rem}.site-nav a{font-size:.84rem}.site-nav a:hover{border-bottom-color:var(--a)}.site-head .btn-primary{background:var(--a);color:#1a1207;border-radius:999px}`
  ],
  [
    "real-estate",
    `.site-head{background:var(--card);border-bottom:1px solid var(--line)}.site-head .wrap{min-height:78px}.site-head .brand .logo-mark{border-radius:8px}.site-nav a{padding:7px 13px;border-radius:8px;border-bottom:0}.site-nav a[aria-current="page"]{background:var(--p-soft);color:var(--p-dark)}.site-head .search-box{border-radius:8px;min-width:190px}`
  ],
  [
    "startup-saas",
    `.site-head{background:color-mix(in srgb,var(--bg) 62%,transparent);backdrop-filter:blur(20px);border-bottom:1px solid var(--p-soft)}.site-head .wrap{min-height:76px}.brand-text b{font-weight:800;letter-spacing:-.02em}.site-nav a{padding:7px 14px;border-radius:999px;font-size:.85rem}.site-nav a[aria-current="page"]{background:var(--p);color:#fff;border-bottom-color:transparent}.site-head .btn-primary{border-radius:999px;box-shadow:0 0 0 4px var(--p-soft)}`
  ],
  [
    "blog-magazine",
    `.site-head{border-bottom:3px double var(--ink);background:var(--bg)}.site-head .wrap{min-height:88px}.brand-text b{font-family:var(--head);font-size:1.35rem}.site-nav a{font-size:.82rem}.site-nav a[aria-current="page"]{border-bottom:0;font-weight:800;text-decoration:underline;text-underline-offset:6px}`
  ]
];

export function headerStyles() {
  const rules = HEADERS.map(([id, css]) => `[data-template="${id}"] ${css}`).join("\n");
  return `${rules}
@media(max-width:699px){
  [data-template] .site-head .wrap,[data-template] .head-row,[data-template] .head-top{min-height:64px!important;flex-wrap:nowrap!important;gap:10px!important}
  [data-template] .brand{flex:1 1 auto;min-width:0}
  [data-template] .brand-text b{max-width:none!important;white-space:nowrap;overflow:visible;text-overflow:clip}
  [data-template] .brand-text small{display:none!important}
  [data-template] .site-nav,[data-template] .head-nav{display:none!important}
  [data-template] .search-box{display:none!important}
  [data-template] .head-top-actions{display:flex;align-items:center;gap:8px;flex:none}
  [data-template] .menu-toggle{flex:none}
  [data-template] .site-head{backdrop-filter:none}
}
@media(max-width:430px){
  [data-template] .site-head .btn-primary.sm{display:none!important}
}
`;
}

export const ANIM_BASE = `
@keyframes qDrop{from{opacity:0;transform:translateY(-14px)}to{opacity:1;transform:none}}
@keyframes qUp{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:none}}
@keyframes qFade{from{opacity:0}to{opacity:1}}
@keyframes qRight{from{opacity:0;transform:translateX(34px)}to{opacity:1;transform:none}}
@keyframes qLeft{from{opacity:0;transform:translateX(-34px)}to{opacity:1;transform:none}}
@keyframes qZoom{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}}
@keyframes qClip{from{clip-path:inset(0 0 100% 0);opacity:.2}to{clip-path:inset(0 0 0 0);opacity:1}}
@keyframes qBlur{from{opacity:0;filter:blur(10px)}to{opacity:1;filter:blur(0)}}
@keyframes qRotate{from{opacity:0;transform:rotate(-3deg) translateY(24px)}to{opacity:1;transform:none}}
@keyframes qStep{from{opacity:0;transform:translateY(18px) scale(.98)}to{opacity:1;transform:none}}
[data-reveal]{opacity:0;will-change:opacity,transform}
[data-reveal].is-in{animation-duration:.85s;animation-fill-mode:both;animation-timing-function:cubic-bezier(.22,.61,.36,1);animation-delay:var(--rd,0ms)}
.hero h1,.hero .lead,.hero .badge,.hero .hero-cta,.hero .hero-points{animation:qUp .9s both cubic-bezier(.22,.61,.36,1)}
.hero .lead{animation-delay:.12s}.hero .hero-cta{animation-delay:.22s}.hero .hero-points{animation-delay:.3s}
.site-head{animation:qDrop .6s both}
.hero-split .split-media img,.hero-magazine .mag-media img,.hero-box-media img{animation:qZoom 1.2s both}
.card .card-media{transition:transform .45s cubic-bezier(.22,.61,.36,1)}
.card:hover .card-media{transform:scale(1.04)}
.menu-list li{transition:transform .18s ease,background .18s ease}
.menu-list li:hover{transform:translateX(-4px);background:var(--p-soft)}
.btn{position:relative;overflow:hidden}
.btn:after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.28),transparent 70%);transform:translateX(-130%);transition:transform .6s}
.btn:hover:after{transform:translateX(130%)}
@media(prefers-reduced-motion:reduce){[data-reveal],.hero h1,.hero .lead,.hero .badge,.hero .hero-cta,.hero .hero-points,.site-head,.card .card-media,.menu-list li{opacity:1!important;animation:none!important;transform:none!important}.btn:after{display:none}}`;

const ANIMS = {
  "corporate-classic": "qUp",
  "corporate-modern": "qClip",
  "business-premium": "qBlur",
  "fashion-store": "qLeft",
  "electronics-store": "qRight",
  "beauty-store": "qZoom",
  "general-ecommerce": "qStep",
  "personal-portfolio": "qFade",
  "creative-portfolio": "qRotate",
  "resume-website": "qUp",
  "education-platform": "qZoom",
  "online-courses": "qLeft",
  "digital-agency": "qBlur",
  "beauty-salon": "qFade",
  "medical-clinic": "qStep",
  "consulting-services": "qClip",
  "restaurant-cafe": "qRotate",
  "real-estate": "qRight",
  "startup-saas": "qUp",
  "blog-magazine": "qClip"
};

export function animStyles(templateId) {
  const name = ANIMS[templateId] || "qUp";
  return `[data-reveal].is-in{animation-name:${name}}`;
}
