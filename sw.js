/* SELECT Памятка повара — офлайн-кэш. Версию поднимать при каждом обновлении сайта. */
const V = "select-pamyatka-v2.6";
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
    /* страница: сразу из кэша (мгновенно и в любой сети, даже без интернета),
       сеть — только фоновое обновление кэша, когда она доступна */
    e.respondWith((async () => {
      const c = await caches.open(V);
      const hit = await c.match("./index.html");
      if(hit){
        fetch(e.request).then(r => { if(r && r.ok) c.put("./index.html", r.clone()); }).catch(()=>{});
        return hit;
      }
      try{
        const r = await fetch(e.request);
        if(r && r.ok) c.put("./index.html", r.clone());
        return r;
      }catch(err){
        return new Response("<!DOCTYPE html><html lang='ru'><meta charset='utf-8'><body style='font-family:sans-serif;padding:2rem'><h2>Нет сети</h2><p>Откройте памятку один раз по Wi-Fi или установите приложение — тогда она будет работать без интернета.</p></body></html>", {headers:{"Content-Type":"text/html; charset=utf-8"}});
      }
    })());
    return;
  }
  /* остальные файлы: сначала кэш */
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
    if(r.ok){ const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); }
    return r;
  })));
});
