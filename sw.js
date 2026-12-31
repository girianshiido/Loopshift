// Change the cache name for every publication, including small fixes.
const prefix = "loopshift-shell-";
const version = prefix + "1.12.0-1";
const shell = [
  "index.html", "ui.css", "game.js", "app.js", "soundtrack.js", "saves.js", "scene.js",
  "engine.js", "levels.js", "finale-levels.js", "certification.js", "cycles.js", "targets.js", "icons.js",
  "trace.js", "slots.js", "rack.js", "review.js", "sandbox.js", "lab-ui.js", "solutions.js", "annotations.js", "compare.js", "compare-ui.js", "exchange.js", "exchange-ui.js", "themes.js", "hints.js", "wing-apparatus.webp", "lab.webp", "lab.mp3", "title.mp3",
  "arithmetic.mp3", "logic.mp3", "sorting.mp3", "memory.mp3", "advanced.mp3", "actions.mp3",
  "manifest.webmanifest", "icon.svg", "icon-180.png", "icon-192.png", "icon-512.png",
];
const root = self.registration.scope;
const urls = new Set(shell.map(path => new URL(path, root).href));
self.addEventListener("install", event => {
  event.waitUntil(caches.open(version).then(cache =>
    cache.addAll([...urls].map(url => new Request(url, {cache:"reload"})))));
});
self.addEventListener("message", event => {
  if (event.data === "APPLY") event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys())
      if (key.startsWith(prefix) && key !== version) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  url.search = url.hash = "";
  const asset = url.href === root ? root + "index.html" : url.href;
  if (!urls.has(asset)) return;
  event.respondWith(caches.open(version).then(async cache =>
    (await cache.match(asset)) || fetch(event.request)));
});
