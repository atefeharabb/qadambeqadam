/* شمارش مصرف و محدودیت نرخ — در حافظهٔ پروسه.
   برای مقیاس چند-نمونه‌ای، همین اینترفیس را با Redis جایگزین کنید. */

export function createStore(options) {
  const buckets = new Map();
  const windowMs = options.windowHours * 60 * 60 * 1000;

  function bucket(key) {
    const now = Date.now();
    const found = buckets.get(key);
    if (!found || now - found.start >= windowMs) {
      const fresh = { start: now, generate: 0, refine: 0 };
      buckets.set(key, fresh);
      return fresh;
    }
    return found;
  }

  function limitFor(kind, scope) {
    if (kind === "generate") {
      return scope === "ip" ? options.generatePerIp : options.generatePerSession;
    }
    return scope === "ip" ? options.refinePerIp : options.refinePerSession;
  }

  return {
    remaining(kind, sessionId, ip) {
      const perSession = limitFor(kind, "session");
      const perIp = limitFor(kind, "ip");
      const usedSession = sessionId ? bucket("s:" + sessionId)[kind] : 0;
      const usedIp = ip ? bucket("ip:" + ip)[kind] : 0;
      return Math.max(0, Math.min(perSession - usedSession, perIp - usedIp));
    },

    /* آیا اجازهٔ یک درخواست دیگر هست؟ */
    check(kind, sessionId, ip) {
      if (!sessionId && !ip) return { allowed: false, reason: "no-identity" };
      if (sessionId) {
        const used = bucket("s:" + sessionId)[kind];
        if (used >= limitFor(kind, "session")) return { allowed: false, reason: "session-quota" };
      }
      if (ip) {
        const used = bucket("ip:" + ip)[kind];
        if (used >= limitFor(kind, "ip")) return { allowed: false, reason: "ip-quota" };
      }
      return { allowed: true };
    },

    consume(kind, sessionId, ip, delta = 1) {
      if (sessionId) {
        const entry = bucket("s:" + sessionId);
        entry[kind] = Math.max(0, entry[kind] + delta);
      }
      if (ip) {
        const entry = bucket("ip:" + ip);
        entry[kind] = Math.max(0, entry[kind] + delta);
      }
    },

    reset(key) {
      buckets.delete(key);
    },

    size() {
      return buckets.size;
    },

    /* پاک‌سازی دوره‌ای برای جلوگیری از رشد حافظه */
    sweep() {
      const now = Date.now();
      for (const [key, value] of buckets) {
        if (now - value.start >= windowMs) buckets.delete(key);
      }
    }
  };
}

/* محدودیت نرخ سادهٔ پنجره‌ثابت برای همهٔ مسیرهای /api */
export function createRateLimiter(perMinute) {
  const hits = new Map();

  return function rateLimit(req, res, next) {
    const key = req.ip || "unknown";
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || now - entry.start >= 60000) {
      hits.set(key, { start: now, count: 1 });
      return next();
    }
    entry.count += 1;
    if (entry.count > perMinute) {
      res.setHeader("Retry-After", "60");
      return res.status(429).json({
        error: {
          code: "rate_limited",
          message: "تعداد درخواست‌ها زیاد بود. یک دقیقه صبر کن و دوباره تلاش کن."
        }
      });
    }
    return next();
  };
}
