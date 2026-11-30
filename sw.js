const CACHE_NAME = "glw-leda-v14";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./manifest_alphabet.json",
  "./alphabet.html",
  "./alphabet_core.css",
  "./alphabet_core.js",
  "./ui_lang.js",
  "./widget_numbers.html",
  "./widget_numbers_bilingual.html",
  "./widget_alphabet.html",
  "./widget_addition.html",
  "./img/alphabet_icon.svg",
  "./img/jayda.jpg",
  "./img/dada.jpg",
  "./img/icon-180.png",
  "./img/icon-192.png",
  "./img/icon-512.png",
  "./img/alphabet-icon-180.png",
  "./img/alphabet-icon-192.png",
  "./img/alphabet-icon-512.png"
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const reqUrl = new URL(event.request.url);
  if (self.location && reqUrl.origin !== self.location.origin) return;

  const isDoc =
    event.request.mode === "navigate" ||
    reqUrl.pathname.endsWith(".html") ||
    reqUrl.pathname.endsWith("/");

  if (isDoc) {
    event.respondWith(
      fetch(event.request)
        .then((resp) => {
          if (resp && resp.ok && resp.type === "basic") {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return resp;
        })
        .catch(() => caches.match(event.request, { ignoreSearch: true }))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((resp) => {
        if (resp && resp.ok && resp.type === "basic") {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return resp;
      });
    })
  );
});
