// Nasz Dom: aplikacja otwiera się od razu z pamięci telefonu, a świeżą wersję dociąga w tle.
const CACHE = "naszdom-v5.13", SDK = "naszdom-sdk-10.12.2", SDK_URL = "https://www.gstatic.com/firebasejs/10.12.2/";
const SHELL = ["index.html", "manifest.webmanifest", "config.js", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache:"reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("naszdom-") && x !== CACHE && x !== SDK).map(x => caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const r = e.request, url = new URL(r.url); if (r.method !== "GET") return;
  // Biblioteka Firebase w tej wersji nigdy się nie zmienia, więc wystarczy pobrać ją raz
  if (r.url.startsWith(SDK_URL)) {
    e.respondWith(caches.open(SDK).then(c => c.match(r.url).then(h => h || fetch(r).then(x => { if (x.ok && x.type !== "opaque") c.put(r.url, x.clone()); return x; }))));
    return;
  }
  if (url.origin !== location.origin) return;
  const page = r.mode === "navigate"; if (url.search && !page) return;
  const key = page ? new URL("index.html", registration.scope).href : r.url;
  const net = fetch(page ? new Request(key, { cache:"no-cache" }) : r).then(async x => { if (x.ok) await (await caches.open(CACHE)).put(key, x.clone()); return x; });
  e.waitUntil(net.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(h => h || net));
});
// Powiadomienie ze skrzynki: treść jest już odszyfrowana przez telefon
/* Ikonka w górnym pasku Androida: liczy się tylko kształt na przezroczystym tle (pełny obrazek dałby biały kwadrat) */
const PAW = "data:image/png;base64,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";
self.addEventListener("push", e => {
  let n = {}; try { n = e.data.json().notification || {}; } catch {}
  e.waitUntil(self.registration.showNotification(n.title || "Nasz Dom", { body:n.body || "Masz nowe przypomnienie", tag:n.tag, renotify:!!n.tag, icon:"icon-192.png", badge:PAW, lang:"pl", vibrate:[60, 40, 60] }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type:"window", includeUncontrolled:true }).then(l => l[0] ? l[0].focus() : self.clients.openWindow("./")));
});
