// Saves every file on the iPad the first time the app opens. After that the app works without internet.
// If you change any file, raise the version number so the iPad downloads the new one.
const CACHE = "taza-v1";
importScripts("screens.js");
const FILES = ["./", "index.html", "style.css", "screens.js", "audio.js", "app.js", "manifest.webmanifest",
  "fonts/jost-latin-700-normal.woff2", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png",
  ...new Set(["background", "logo", "timer", "fase_completa", ...SCREENS.map(s => s.img).filter(Boolean)].map(n => `img/${n}.png`)),
  ...new Set(SCREENS.map(s => s.audio).filter(Boolean).map(n => `audio/${n}.m4a`))];
const OPTIONAL = ["audio/musica.mp3", "audio/musica.m4a"];

self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(FILES.map(f => new Request(f, { cache: "reload" })));
  await Promise.all(OPTIONAL.map(f => c.add(new Request(f, { cache: "reload" })).catch(() => {})));
  await self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("taza-") && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
