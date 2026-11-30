/* پیکربندی سرور — همه چیز از Environment Variables خوانده می‌شود */

function toInt(value, fallback, min, max) {
  const parsed = Number.parseInt(String(value ?? ""), 10);
  if (!Number.isFinite(parsed)) return fallback;
  if (min !== undefined && parsed < min) return min;
  if (max !== undefined && parsed > max) return max;
  return parsed;
}

function toFloat(value, fallback, min, max) {
  const parsed = Number.parseFloat(String(value ?? ""));
  if (!Number.isFinite(parsed)) return fallback;
  if (min !== undefined && parsed < min) return min;
  if (max !== undefined && parsed > max) return max;
  return parsed;
}

export function loadConfig(env = process.env) {
  const apiKey = String(env.AI_API_KEY || "").trim();
  const baseUrl = String(env.AI_BASE_URL || "https://api.openai.com/v1").trim().replace(/\/+$/, "");
  const model = String(env.AI_MODEL || "gpt-4o-mini").trim();

  const origins = String(env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((item) => item.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  return {
    port: toInt(env.PORT, 8080, 1, 65535),
    ai: {
      configured: Boolean(apiKey && baseUrl && model),
      apiKey,
      baseUrl,
      model,
      temperature: toFloat(env.AI_TEMPERATURE, 0.7, 0, 2),
      maxOutputTokens: toInt(env.AI_MAX_OUTPUT_TOKENS, 16000, 1024, 64000),
      maxContinuations: toInt(env.AI_MAX_CONTINUATIONS, 2, 0, 4),
      timeoutMs: toInt(env.AI_TIMEOUT_MS, 240000, 10000, 600000),
      jsonMode: String(env.AI_JSON_MODE || "true").toLowerCase() !== "false",
      // برخی ارائه‌دهنده‌ها (مثلاً OpenRouter) این دو هدر را برای رتبه‌بندی می‌خواهند
      referer: String(env.AI_APP_URL || "").trim(),
      title: String(env.AI_APP_NAME || "Qadam Be Qadam").trim()
    },
    limits: {
      bodyBytes: toInt(env.MAX_BODY_MB, 8, 1, 30) * 1024 * 1024,
      maxHtmlKb: toInt(env.MAX_HTML_KB, 450, 40, 2000),
      maxAssets: toInt(env.MAX_ASSETS, 8, 0, 12),
      maxAssetKb: toInt(env.MAX_ASSET_KB, 900, 50, 3000),
      generatePerSession: toInt(env.FREE_GENERATE_PER_SESSION, 3, 0, 100),
      refinePerSession: toInt(env.FREE_REFINE_PER_SESSION, 8, 0, 200),
      windowHours: toInt(env.QUOTA_WINDOW_HOURS, 24, 1, 720),
      generatePerIp: toInt(env.FREE_GENERATE_PER_IP, 6, 0, 500),
      refinePerIp: toInt(env.FREE_REFINE_PER_IP, 16, 0, 1000),
      requestsPerMinute: toInt(env.RATE_LIMIT_PER_MINUTE, 30, 1, 600)
    },
    branding: {
      siteUrl: String(env.QADAM_SITE_URL || "https://atefeharabb.github.io/qadambeqadam/").trim(),
      velnixUrl: String(env.VELNIX_SITE_URL || "https://velnix.com").trim()
    },
    origins,
    logLevel: String(env.LOG_LEVEL || "info")
  };
}

export function publicHealth(config) {
  let host = "";
  try {
    host = new URL(config.ai.baseUrl).host;
  } catch (error) {
    host = "invalid";
  }
  return {
    ok: true,
    version: "1.0.0",
    ai: {
      configured: config.ai.configured,
      providerHost: host,
      model: config.ai.configured ? config.ai.model : null
    },
    limits: {
      generatePerSession: config.limits.generatePerSession,
      refinePerSession: config.limits.refinePerSession,
      windowHours: config.limits.windowHours,
      maxHtmlKb: config.limits.maxHtmlKb
    }
  };
}
