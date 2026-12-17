/* Service worker gerado no build: guarda o jogo para funcionar sem Internet. */
const CACHE = 'aventura-mxrx2jcr';
const PRECACHE = ["./","./manifest.webmanifest","./icons/icon.svg","./icons/icon-192.png","./icons/icon-512.png","./assets/nunito-latin-wght-normal-BzFMHfZw.woff2","./assets/baloo-2-latin-800-normal-BbF3Etk1.woff2","./assets/baloo-2-latin-600-normal-tIfxVoAe.woff2","./assets/index-BQASeCVR.css","./assets/three-C9wbUlVY.js","./assets/index-Ze6dUnXk.js","./assets/world3d-BhSfbb3k.js"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('aventura-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true, ignoreVary: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()));
    }),
  );
});
