const CACHE_NAME = "category-tracker-v37";  // bump this on every release so users get the new files

const FILES_TO_CACHE = [
  "./",
  "index.html",
  "app.css",
  "athens-seed.js",
  "back.js",
  "bills-core.js",
  "bills.html",
  "chat.html",
  "feed.html",
  "fun.js",
  "guide.js",
  "list-sheet.js",
  "list-viewer-new.html",
  "lookup.js",
  "map.js",
  "openings.js",
  "pchat.html",
  "pchat-core.js",
  "photo-ui.js",
  "photos.js",
  "qr.js",
  "sendcard.js",
  "share.js",
  "stats.html",
  "swipe-close.js",
  "theme.js",
  "weather.js",
  "years.js",
  "manifest.json",
  "icon-192.png",
  "icon-512.png",
  "list-viewer.html",
  "https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css",
  "https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("Caching app shell");
      // Cache each file on its own, so one missing file does not stop the rest from caching
      return Promise.all(
        FILES_TO_CACHE.map((url) => cache.add(new Request(url, { cache: "reload" })).catch((err) => console.warn("Not cached:", url, err)))
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keyList) =>
      Promise.all(
        keyList.map((key) => {
          if (key !== CACHE_NAME) {
            console.log("Removing old cache", key);
            return caches.delete(key);
          }
        })
      )
    )
  );
  console.log("Service worker activated");
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  // Only handle GET requests
  if (event.request.method !== "GET") return;

  // The manifest is always read fresh (it decides the install name and the Share menu entry)
  if (new URL(event.request.url).pathname.endsWith("/manifest.json")) {
    event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
    return;
  }

  event.respondWith(
    caches.match(event.request, event.request.mode === "navigate" ? { ignoreSearch: true } : undefined).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request)
        .then((networkResponse) => {
          // Cache new same-origin requests as they come in
          return caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, networkResponse.clone());
            return networkResponse;
          });
        })
        .catch(() => {
          // Optional: return a fallback here if you want one for failed requests
        });
    })
  );
});
