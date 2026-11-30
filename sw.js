const CACHE = "qadam-v10";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./ai.css",
  "./config.js",
  "./app.js",
  "./studio.css","./studio/app.js","./studio/api.js","./studio/auth.js","./studio/profile.js","./logo.svg","./studio/state.js","./studio/pages.js","./vendor/jszip.min.js",
  "./manifest.json",
  "./icon.svg"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // درخواست‌های API هرگز کش نمی‌شوند
  if (url.pathname.indexOf("/api/") === 0) return;

  // فایل‌های برنامه: اول شبکه، بعد کش — تا نسخهٔ تازه بعد از هر انتشار دیده شود
  const freshFirst =
    request.mode === "navigate" || /\.(?:html|js|css|json)$/i.test(url.pathname);

  if (freshFirst) {
    event.respondWith(
      fetch(request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(request, copy));
          return response;
        })
        .catch(() =>
          caches.match(request).then(cached =>
            cached || (request.mode === "navigate" ? caches.match("./index.html") : Response.error())
          )
        )
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(request, copy));
        return response;
      }).catch(() => Response.error());
    })
  );
});
