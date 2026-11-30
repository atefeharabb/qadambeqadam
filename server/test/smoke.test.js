/* تست دود end-to-end بدون نیاز به کلید واقعی:
   یک ارائه‌دهندهٔ سازگار با OpenAI جعلی بالا می‌آورد و مسیرهای سرور را می‌آزماید. */

import http from "node:http";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(here, "..");
const SERVER_PORT = 8791;

let passed = 0;
let failed = 0;

function check(name, condition, extra) {
  if (condition) {
    passed += 1;
    console.log("  ✓ " + name);
  } else {
    failed += 1;
    console.error("  ✗ " + name, extra === undefined ? "" : extra);
  }
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => resolve(data));
  });
}

const site = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>سایت تست</title><meta name="description" content="توضیح تست"></head><body><h1>سلام</h1><img src="{{ASSET:logo}}" alt="لوگو"><p>متن</p></body></html>`;

function resultPayload() {
  return JSON.stringify({
    success: true,
    siteName: "سایت تست",
    description: "سایت نمونه برای تست",
    html: site,
    suggestions: ["افزودن صفحهٔ تماس"]
  });
}

let call = 0;
const provider = http.createServer(async (req, res) => {
  const body = await readBody(req);
  if (req.url.endsWith("/models")) {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ data: [{ id: "test-model" }] }));
    return;
  }
  call += 1;
  const payload = JSON.parse(body || "{}");
  const messages = payload.messages || [];
  const isContinuation = messages.some(
    (message) => typeof message.content === "string" && message.content.includes("قطع شد")
  );
  res.writeHead(200, { "content-type": "application/json" });

  // اولین درخواستِ تولید را عمداً ناقص برمی‌گردانیم تا مسیر تکمیل تست شود
  if (!isContinuation && call === 1) {
    const half = resultPayload().slice(0, 90);
    res.end(
      JSON.stringify({
        choices: [{ message: { role: "assistant", content: half }, finish_reason: "length" }],
        usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 }
      })
    );
    return;
  }

  // در تکمیل، فقط ادامهٔ همان پاسخ را برمی‌گردانیم
  const content = isContinuation ? resultPayload().slice(90) : resultPayload();
  res.end(
    JSON.stringify({
      choices: [{ message: { role: "assistant", content }, finish_reason: "stop" }],
      usage: { prompt_tokens: 20, completion_tokens: 40, total_tokens: 60 }
    })
  );
});

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  await new Promise((resolve) => provider.listen(0, "127.0.0.1", resolve));
  const providerPort = provider.address().port;
  console.log("stub provider on", providerPort);

  const server = spawn(process.execPath, ["src/index.js"], {
    cwd: serverDir,
    env: {
      ...process.env,
      PORT: String(SERVER_PORT),
      AI_API_KEY: "test-key",
      AI_BASE_URL: `http://127.0.0.1:${providerPort}/v1`,
      AI_MODEL: "test-model",
      AI_MAX_CONTINUATIONS: "2",
      FREE_GENERATE_PER_SESSION: "1",
      FREE_REFINE_PER_SESSION: "1",
      FREE_GENERATE_PER_IP: "5",
      FREE_REFINE_PER_IP: "5",
      QUOTA_WINDOW_HOURS: "1",
      RATE_LIMIT_PER_MINUTE: "100",
      LOG_LEVEL: "silent"
    },
    stdio: ["ignore", "pipe", "pipe"]
  });

  server.stderr.on("data", (chunk) => process.stderr.write("[server] " + chunk));
  server.stdout.on("data", () => {});

  const base = `http://127.0.0.1:${SERVER_PORT}`;
  let ready = false;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(base + "/api/health");
      if (response.ok) {
        ready = true;
        const health = await response.json();
        check("health گزارش می‌دهد AI تنظیم شده", health.ai.configured === true);
        break;
      }
    } catch (error) {
      /* در انتظار بالا آمدن */
    }
    await wait(250);
  }
  check("سرور بالا آمد", ready);

  if (!ready) {
    server.kill();
    provider.close();
    process.exit(1);
  }

  const headers = { "content-type": "application/json", "x-qadam-session": "test-session-1234" };
  const png =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

  const generate = await fetch(base + "/api/generate", {
    method: "POST",
    headers,
    body: JSON.stringify({
      brief: { siteName: "سایت تست", subject: "تست", primary: "#2563eb" },
      images: [{ role: "logo", name: "logo.png", dataUrl: png }]
    })
  });
  check("تولید سایت موفق بود", generate.status === 200, generate.status);
  const generated = await generate.json();
  check("HTML کامل برگشت", /<\/html>/i.test(generated.html || ""));
  check("توکن تصویر جایگذاری شد", (generated.html || "").includes("data:image/png;base64"));
  check("فوتر اعتبار برند تزریق شد", (generated.html || "").includes("qadam-credit"));
  check("هر دو نام برند در فوتر هست", (generated.html || "").includes("قدم‌به‌قدم") && (generated.html || "").includes("ولنیکس"));
  check("پیشنهادها برگشتند", Array.isArray(generated.suggestions) && generated.suggestions.length > 0);
  check("تکمیل خودکار خروجی ناقص کار کرد", generated.html.includes("<html"), "html ناقص");

  const quota = await fetch(base + "/api/generate", {
    method: "POST",
    headers,
    body: JSON.stringify({ brief: { siteName: "سایت دوم", subject: "تست دوم" }, images: [] })
  });
  check("سهمیهٔ تولید اعمال شد", quota.status === 429, quota.status);

  const refine = await fetch(base + "/api/refine", {
    method: "POST",
    headers,
    body: JSON.stringify({ html: generated.html, request: "رنگ پس‌زمینه را سفید کن", brief: { siteName: "سایت تست" } })
  });
  check("اصلاح سایت موفق بود", refine.status === 200, refine.status);
  const refined = await refine.json();
  check("نسخهٔ اصلاح‌شده HTML کامل است", /<\/html>/i.test(refined.html || ""));
  check("فوتر در نسخهٔ اصلاح‌شده باقی ماند", (refined.html || "").includes("qadam-credit"));

  const bad = await fetch(base + "/api/generate", {
    method: "POST",
    headers: { "content-type": "application/json", "x-qadam-session": "other-session-1" },
    body: JSON.stringify({ brief: {} })
  });
  check("ورودی ناقص رد شد", bad.status === 400, bad.status);

  const missing = await fetch(base + "/api/nope", { headers });
  check("مسیر ناشناخته 404 می‌دهد", missing.status === 404, missing.status);

  const page = await fetch(base + "/");
  const pageText = await page.text();
  check("فرانت‌اند از سرور سرو می‌شود", page.ok && pageText.includes("قدم‌به‌قدم"));

  const secret = await fetch(base + "/server/.env");
  check("فایل‌های سرور از بیرون در دسترس نیستند", secret.status === 404, secret.status);

  server.kill();
  provider.close();

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
