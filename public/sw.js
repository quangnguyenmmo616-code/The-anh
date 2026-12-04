const CACHE = "the-anh-v11";
const PHOTOS = "the-anh-photos-v2";

function isPhotoHost(url) {
  const host = url.hostname;
  return (
    host === "upload.wikimedia.org" ||
    host === "thumb.wikimedia.org" ||
    host.endsWith(".wikimedia.org") ||
    host.endsWith(".wikipedia.org") ||
    host === "commons.wikimedia.org" ||
    host.endsWith(".unsplash.com") ||
    host === "images.unsplash.com" ||
    host.endsWith("openverse.org")
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      cache.addAll([
        "/",
        "/index.html",
        "/manifest.webmanifest",
        "/favicon.svg",
        "/icon-192.png",
        "/icon-512.png",
        "/apple-touch-icon.png",
        "/mau-the.json",
      ]),
    ),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE && key !== PHOTOS).map((key) => caches.delete(key))),
    ),
  );
  self.clients.claim();
});

async function photoResponse(request) {
  const cache = await caches.open(PHOTOS);
  const hit = (await cache.match(request)) || (await cache.match(request.url));
  if (hit) return hit;
  try {
    const response = await fetch(request);
    if (response && (response.ok || response.type === "opaque")) {
      cache.put(request.url, response.clone());
    }
    return response;
  } catch {
    return hit || Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/")) return;
  if (isPhotoHost(url)) {
    event.respondWith(photoResponse(request));
    return;
  }
  event.respondWith(
    caches.match(request).then((cached) => {
      const fetched = fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type !== "opaque") {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached || caches.match("/"));
      return cached || fetched;
    }),
  );
});
