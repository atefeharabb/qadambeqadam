/* کلاینت هوش مصنوعی — سازگار با API استاندارد OpenAI (chat/completions)
   با هر ارائه‌دهنده‌ای که این استاندارد را پشتیبانی کند کار می‌کند. */

import { looksLikeHtml, unwrapHtml } from "./html.js";

export class AIError extends Error {
  constructor(code, message, status = 502, detail = "") {
    super(message);
    this.name = "AIError";
    this.code = code;
    this.status = status;
    this.detail = detail;
  }
}

function joinSignals(signals) {
  const valid = signals.filter(Boolean);
  if (valid.length === 1) return valid[0];
  if (typeof AbortSignal.any === "function") return AbortSignal.any(valid);
  return valid[0];
}

async function requestChat(config, messages, options) {
  const { maxTokens, signal, jsonMode } = options;
  const url = `${config.ai.baseUrl}/chat/completions`;
  const headers = {
    "content-type": "application/json",
    authorization: `Bearer ${config.ai.apiKey}`
  };
  if (config.ai.referer) headers["HTTP-Referer"] = config.ai.referer;
  if (config.ai.title) headers["X-Title"] = config.ai.title;

  const payload = {
    model: config.ai.model,
    messages,
    temperature: config.ai.temperature,
    max_tokens: maxTokens || config.ai.maxOutputTokens,
    stream: false
  };
  if (jsonMode) payload.response_format = { type: "json_object" };

  const timeout = AbortSignal.timeout(config.ai.timeoutMs);
  const combined = joinSignals([timeout, signal]);

  let response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: combined
    });
  } catch (error) {
    if (error.name === "AbortError" || error.name === "TimeoutError") {
      throw new AIError(
        "ai_timeout",
        "سرویس هوش مصنوعی در زمان مجاز پاسخ نداد. دوباره تلاش کن.",
        504
      );
    }
    throw new AIError("ai_unreachable", "ارتباط با سرویس هوش مصنوعی برقرار نشد.", 502, error.message);
  }

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    let detail = text.slice(0, 500);
    try {
      const parsed = JSON.parse(text);
      detail = parsed?.error?.message || detail;
    } catch (error) {
      /* متن خام کافی است */
    }

    // بعضی ارائه‌دهنده‌ها response_format را قبول نمی‌کنند
    if (jsonMode && response.status === 400 && /response_format|json/i.test(detail)) {
      return requestChat(config, messages, { ...options, jsonMode: false });
    }

    if (response.status === 401 || response.status === 403) {
      throw new AIError(
        "ai_auth",
        "کلید API نامعتبر است یا اجازهٔ دسترسی ندارد. تنظیمات سرور را بررسی کن.",
        502,
        detail
      );
    }
    if (response.status === 429) {
      throw new AIError(
        "ai_busy",
        "سرویس هوش مصنوعی شلوغ است یا سهمیهٔ آن تمام شده. کمی بعد دوباره تلاش کن.",
        503,
        detail
      );
    }
    if (response.status >= 500) {
      throw new AIError("ai_down", "سرویس هوش مصنوعی موقتاً در دسترس نیست.", 503, detail);
    }
    throw new AIError("ai_error", "درخواست به هوش مصنوعی ناموفق بود.", 502, detail);
  }

  const data = await response.json().catch(() => null);
  const choice = data?.choices?.[0];
  if (!choice || !choice.message) {
    throw new AIError("ai_empty", "پاسخ هوش مصنوعی خالی یا نامعتبر بود.", 502);
  }

  const content = typeof choice.message.content === "string" ? choice.message.content : "";
  return {
    content,
    finishReason: choice.finish_reason || "",
    usage: data.usage || {}
  };
}

/* تعمیر JSON: مدل گاهی کاراکتر newline خام داخل رشته می‌گذارد */
export function repairJsonText(text) {
  let out = "";
  let inString = false;
  let escaped = false;
  for (const character of String(text)) {
    if (inString) {
      if (escaped) {
        out += character;
        escaped = false;
        continue;
      }
      if (character === "\\") {
        out += character;
        escaped = true;
        continue;
      }
      if (character === "\n") {
        out += "\\n";
        continue;
      }
      if (character === "\r") continue;
      if (character === "\t") {
        out += "\\t";
        continue;
      }
      if (character === '"') {
        inString = false;
        out += character;
        continue;
      }
      out += character;
      continue;
    }
    if (character === '"') inString = true;
    out += character;
  }
  return out;
}

function parseJsonBlock(text) {
  const cleaned = String(text)
    .trim()
    .replace(/^```(?:json|JSON)?\s*/, "")
    .replace(/```\s*$/, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start !== -1 && end > start) {
    const slice = cleaned.slice(start, end + 1);
    for (const candidate of [slice, repairJsonText(slice)]) {
      try {
        return JSON.parse(candidate);
      } catch (error) {
        /* تلاش بعدی */
      }
    }
  }
  return null;
}

export function parseModelResult(text) {
  const data = parseJsonBlock(text);
  if (data && typeof data === "object") {
    const html = data.html || data.HTML || data.site || "";
    return {
      success: data.success !== false,
      siteName: String(data.siteName || data.name || "").slice(0, 120),
      description: String(data.description || "").slice(0, 400),
      html: String(html),
      suggestions: Array.isArray(data.suggestions)
        ? data.suggestions.filter((item) => typeof item === "string").slice(0, 8)
        : []
    };
  }

  // اگر JSON نبود ولی HTML کامل داشت، همان را برمی‌داریم
  if (looksLikeHtml(text)) {
    return {
      success: true,
      siteName: "",
      description: "",
      html: unwrapHtml(text),
      suggestions: [],
      recovered: true
    };
  }

  throw new AIError(
    "invalid_json",
    "پاسخ هوش مصنوعی JSON معتبر نبود. اگر تکرار شد، مدل را در تنظیمات سرور عوض کن.",
    502,
    String(text).slice(0, 300)
  );
}

/* درخواست با تکمیل خودکار در صورت قطع‌شدن به دلیل محدودیت طول */
export async function runJson(config, messages, options = {}) {
  const { signal, maxTokens } = options;
  let collected = "";
  let finishReason = "";
  const usage = { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 };
  let conversation = messages;

  for (let attempt = 0; attempt <= config.ai.maxContinuations; attempt += 1) {
    const chunk = await requestChat(config, conversation, {
      maxTokens,
      signal,
      jsonMode: config.ai.jsonMode
    });

    collected += chunk.content;
    finishReason = chunk.finishReason;
    usage.prompt_tokens += chunk.usage.prompt_tokens || 0;
    usage.completion_tokens += chunk.usage.completion_tokens || 0;
    usage.total_tokens += chunk.usage.total_tokens || 0;

    if (finishReason !== "length") break;

    conversation = conversation.concat([
      { role: "assistant", content: collected },
      {
        role: "user",
        content:
          "پاسخ قبلی به دلیل محدودیت طول قطع شد. دقیقاً از همان نقطه ادامه بده و ادامهٔ JSON را بنویس؛ هیچ چیز از قبل را تکرار نکن و توضیح اضافه نده."
      }
    ]);
  }

  const result = parseModelResult(collected);
  return { result, usage, finishReason, truncated: finishReason === "length" };
}

export async function probeProvider(config, signal) {
  if (!config.ai.configured) {
    return { configured: false, reachable: false, message: "AI_API_KEY تنظیم نشده است." };
  }
  try {
    const url = `${config.ai.baseUrl}/models`;
    const response = await fetch(url, {
      headers: { authorization: `Bearer ${config.ai.apiKey}` },
      signal: joinSignals([AbortSignal.timeout(15000), signal])
    });
    return {
      configured: true,
      reachable: response.ok,
      status: response.status,
      message: response.ok ? "اتصال به ارائه‌دهنده برقرار است." : "ارائه‌دهنده پاسخ نداد."
    };
  } catch (error) {
    return { configured: true, reachable: false, message: "اتصال برقرار نشد." };
  }
}
