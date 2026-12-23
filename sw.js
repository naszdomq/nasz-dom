// Nasz Dom: aplikacja otwiera się od razu z pamięci telefonu, a świeżą wersję dociąga w tle.
const CACHE = "naszdom-v5.11", SDK = "naszdom-sdk-10.12.2", SDK_URL = "https://www.gstatic.com/firebasejs/10.12.2/";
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
self.addEventListener("push", e => {
  let n = {}; try { n = e.data.json().notification || {}; } catch {}
  e.waitUntil(self.registration.showNotification(n.title || "Nasz Dom", { body:n.body || "Masz nowe przypomnienie", tag:n.tag, renotify:!!n.tag, icon:"icon-192.png", badge:"icon-192.png", lang:"pl", vibrate:[60, 40, 60] }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type:"window", includeUncontrolled:true }).then(l => l[0] ? l[0].focus() : self.clients.openWindow("./")));
});
