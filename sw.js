/* SELECT Памятка повара — офлайн-кэш. Версию поднимать при каждом обновлении сайта. */
const V = "select-pamyatka-v2.4";
const ASSETS = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-180.png", "./icons/maskable-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if(e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if(url.origin !== location.origin) return;
  if(e.request.mode === "navigate"){
    /* страница: сначала сеть (свежая версия), офлайн — кэш */
    e.respondWith(fetch(e.request).then(r => {
      const cp = r.clone(); caches.open(V).then(c => c.put("./index.html", cp)); return r;
    }).catch(() => caches.match("./index.html")));
    return;
  }
  /* остальные файлы: сначала кэш */
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
    if(r.ok){ const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); }
    return r;
  })));
});
