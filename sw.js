/* Service worker — ഓഫ്‌ലൈനിലും പ്രവർത്തിക്കാൻ ആപ്പ് ഫയലുകൾ സൂക്ഷിക്കുന്നു. */
const VERSION = "cva-v1.6.0";
const SHELL = ["./", "./index.html", "./styles.css?v=24", "./data.js", "./amdata.js", "./app.js?v=24", "./manifest.webmanifest",
  "./icons/icon.svg", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png"];
const FONT_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k !== "cva-fonts").map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
async function swr(request, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(request);
  const net = fetch(request).then((r) => { if (r && (r.ok || r.type === "opaque")) cache.put(request, r.clone()); return r; }).catch(() => null);
  return hit || (await net) || Response.error();
}
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (FONT_HOSTS.includes(url.hostname)) { e.respondWith(swr(req, "cva-fonts")); return; }
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then((r) => { if (r && r.ok) { const cp = r.clone(); caches.open(VERSION).then((c) => c.put("./index.html", cp)); } return r; }).catch(() => caches.match("./index.html")));
    return;
  }
  e.respondWith(swr(req, VERSION));
});
