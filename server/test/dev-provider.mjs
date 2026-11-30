/* ارائه‌دهندهٔ محلی برای تست رابط کاربری بدون کلید واقعی.
   اجرا: node test/dev-provider.mjs  (پورت 8787)
   سپس سرور را با AI_BASE_URL=http://127.0.0.1:8787/v1 بالا بیاور. */

import http from "node:http";

const PORT = Number(process.env.STUB_PORT || 8787);

const html = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>کافهٔ باران | قهوهٔ تازه هر روز</title>
<meta name="description" content="کافهٔ باران؛ قهوهٔ تازه، کیک خانگی و فضای آرام در قلب محله.">
<style>
:root{--p:#2563eb;--ink:#0f172a;--muted:#5b6577;--bg:#ffffff;--soft:#f2f6ff;--line:#e5eaf3}
*{box-sizing:border-box}body{margin:0;font-family:Tahoma,system-ui,sans-serif;background:var(--bg);color:var(--ink);line-height:1.9}
a{color:inherit;text-decoration:none}
header{position:sticky;top:0;background:#fffffff2;backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.wrap{max-width:1080px;margin:auto;padding:0 20px}
.bar{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:68px}
.brand{font-weight:800;font-size:1.1rem;color:var(--p)}
nav{display:none;gap:18px;font-size:.9rem;color:var(--muted)}
.menu{border:1px solid var(--line);background:#fff;border-radius:10px;padding:8px 12px;font-weight:700}
.hero{padding:56px 0;background:linear-gradient(180deg,#f7faff,#fff)}
.hero h1{font-size:clamp(1.7rem,5vw,2.7rem);margin:0 0 12px;line-height:1.4}
.hero p{color:var(--muted);max-width:52ch;margin:0 0 22px}
.btn{display:inline-flex;align-items:center;gap:8px;background:var(--p);color:#fff;border:0;border-radius:12px;padding:12px 20px;font-weight:800;font-size:.95rem;cursor:pointer}
.btn.ghost{background:#fff;color:var(--ink);border:1px solid var(--line)}
section{padding:48px 0}
h2{font-size:1.35rem;margin:0 0 18px}
.grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}
.card{border:1px solid var(--line);border-radius:16px;padding:18px;background:#fff;box-shadow:0 8px 24px #0f172a0a}
.card h3{margin:0 0 8px;font-size:1rem}
.card p{margin:0;color:var(--muted);font-size:.9rem}
footer{border-top:1px solid var(--line);background:var(--soft);padding:26px 0;color:var(--muted);font-size:.88rem}
form{display:grid;gap:10px;max-width:460px}
input,textarea{width:100%;border:1px solid var(--line);border-radius:10px;padding:10px 12px;font:inherit}
.tiny{font-size:.78rem;color:var(--muted)}
@media(min-width:760px){nav{display:flex}.menu{display:none}}
</style>
</head>
<body>
<header><div class="wrap bar">
<strong class="brand">کافهٔ باران</strong>
<nav><a href="#services">خدمات</a><a href="#menu">منو</a><a href="#contact">تماس</a></nav>
<button class="menu" aria-label="منو">☰</button>
</div></header>

<div class="hero"><div class="wrap">
<h1>قهوهٔ تازه، کیک خانگی، فضای آرام</h1>
<p>هر روز صبح دانه‌ها را تازه آسیاب می‌کنیم. منوی امروز را ببین و برای یک فنجان خوب سر بزن.</p>
<a class="btn" href="#menu">دیدن منوی امروز</a>
<a class="btn ghost" href="#contact">راه‌های تماس</a>
</div></div>

<section id="services"><div class="wrap">
<h2>چه چیزی برایت آماده کرده‌ایم؟</h2>
<div class="grid">
<article class="card"><h3>قهوهٔ تخصصی</h3><p>اسپرسو، فلت‌وایت و پوراُور با دانه‌های تازه.</p></article>
<article class="card"><h3>کیک خانگی</h3><p>هر روز یک کیک تازه، بدون رنگ و طعم مصنوعی.</p></article>
<article class="card"><h3>فضای کار</h3><p>میزهای آرام، برق و اینترنت برای کار و مطالعه.</p></article>
</div>
</div></section>

<section id="menu" style="background:var(--soft)"><div class="wrap">
<h2>منوی امروز</h2>
<div class="grid">
<article class="card"><h3>اسپرسو</h3><p>۷۰ هزار تومان</p></article>
<article class="card"><h3>فلت‌وایت</h3><p>۹۵ هزار تومان</p></article>
<article class="card"><h3>کیک هویج</h3><p>۸۰ هزار تومان</p></article>
</div>
</div></section>

<section id="contact"><div class="wrap">
<h2>تماس با ما</h2>
<form id="f">
<input type="text" required placeholder="نام شما" aria-label="نام">
<input type="tel" placeholder="شماره تماس" aria-label="شماره تماس">
<textarea rows="3" placeholder="پیام شما" aria-label="پیام"></textarea>
<button class="btn" type="submit">ارسال پیام</button>
<p class="tiny" id="ok" hidden>پیام شما در همین صفحه ثبت شد؛ این فرم به سرور ارسال نمی‌شود.</p>
</form>
</div></section>

<footer><div class="wrap">کافهٔ باران · نمونهٔ ساخته‌شده با قدم‌به‌قدم</div></footer>
<script>
document.querySelectorAll('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){var t=document.querySelector(a.getAttribute('href'));if(t){e.preventDefault();t.scrollIntoView({behavior:'smooth'});}})});
var f=document.getElementById('f');if(f){f.addEventListener('submit',function(e){e.preventDefault();document.getElementById('ok').hidden=false;});}
</script>
</body>
</html>`;

function payload(extra = {}) {
  return JSON.stringify({
    success: true,
    siteName: "کافهٔ باران",
    description: "کافه‌ای محلی با قهوهٔ تازه و کیک خانگی",
    html,
    suggestions: [
      "افزودن صفحهٔ درباره ما با عکس محیط کافه",
      "اضافه کردن گالری تصاویر محصولات",
      "اتصال فرم تماس به ایمیل واقعی"
    ],
    ...extra
  });
}

const server = http.createServer(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;

  if (req.url.endsWith("/models")) {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ data: [{ id: "dev-stub" }] }));
    return;
  }

  setTimeout(() => {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(
      JSON.stringify({
        choices: [{ message: { role: "assistant", content: payload() }, finish_reason: "stop" }],
        usage: { prompt_tokens: 900, completion_tokens: 3200, total_tokens: 4100 }
      })
    );
  }, 2500);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log("stub provider on http://127.0.0.1:" + PORT);
});
