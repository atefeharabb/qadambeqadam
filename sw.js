const CACHE = "qadam-v5";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./ai.css",
  "./config.js",
  "./app.js",
  "./ai.js",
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

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(request, copy));
        return response;
      }).catch(() =>
        request.mode === "navigate" ? caches.match("./index.html") : Response.error()
      );
    })
  );
});
