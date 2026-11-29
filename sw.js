// Offline support: cache the app files so POMME opens without internet.
const CACHE = "pomme-v5";
const FILES = [
  "./", "index.html", "style.css", "app.js", "manifest.webmanifest",
  "assets/apple-cheer.png", "assets/apple-worry.png", "assets/calm-body.png",
  "assets/calm-handL.png", "assets/calm-handR.png", "assets/calm-stem.png",
  "assets/check-fat.svg", "assets/circle.svg", "assets/x.svg", "assets/logo.svg",
  "assets/paper.jpg", "assets/icon-180.png", "assets/icon-192.png", "assets/icon-512.png"
];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
));
// Network first (so updates show up), fall back to the cache when offline.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request))
  );
});
