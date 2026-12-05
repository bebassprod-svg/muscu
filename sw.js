// Service worker de l'app « Muscu » : garde l'app sur le téléphone pour qu'elle s'ouvre sans réseau.
const CACHE = "muscu-268d5818ebff";
const FICHIERS = ["./", "index.html", "forme.html", "manifest.webmanifest", "icone-180.png", "icone-192.png", "icone-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("muscu-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.pathname.endsWith("donnees.enc")) return; // données : toujours le réseau
  if (u.origin === location.origin) {
    // l'app : version en mémoire tout de suite, mise à jour en arrière-plan
    e.respondWith(caches.open(CACHE).then(async (c) => {
      const enCache = await c.match(e.request, { ignoreSearch: true });
      const reseau = fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => enCache);
      return enCache || reseau;
    }));
  }
});
