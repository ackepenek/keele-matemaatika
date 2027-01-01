// SPDX-License-Identifier: GPL-3.0-only
// Bump VERSION and APP_VERSION in js/app.js together on every release.
const VERSION = "km-v5";
const PREFIX = "keele-matemaatika:" + self.registration.scope + ":";
const CACHE = PREFIX + VERSION;
const CORE = [
  "./", "index.html", "css/app.css", "js/app.js", "manifest.webmanifest",
  "data/curriculum.json", "data/w01.json",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png"
];
const root = new URL("./", self.registration.scope);
const assets = new Set(CORE.map(path => new URL(path, root).href));

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(path => new Request(new URL(path, root), { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Only serve the app's own known files from its versioned cache.
// Other pages, requests and caches on the same origin are left alone.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== root.origin) return;
  let key = url.href;
  if (e.request.mode === "navigate" &&
      (url.pathname === root.pathname || url.pathname === new URL("index.html", root).pathname)) {
    key = root.href;
  }
  if (!assets.has(key)) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(key);
    if (hit) return hit;
    return fetch(e.request);
  }));
});
