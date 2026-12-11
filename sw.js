// Service Worker: "primero la red, y si no hay conexión, el caché".
// Así siempre ves la última versión publicada y, sin internet, la app sigue funcionando.
// Si agregás archivos nuevos al proyecto, sumalos a PRECACHE y subí el número de CACHE.
const CACHE = 'cad-elec-v2';
const PRECACHE = [
  './', './index.html', './manifest.json', './css/style.css',
  './js/app.js', './js/model.js', './js/geometry.js', './js/render.js', './js/plano.js',
  './js/rules.js', './js/loads.js', './js/validator.js', './js/dxf.js', './js/print.js',
  './js/sed.js', './js/muebles.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.allSettled(PRECACHE.map((u) => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        if (res.ok) { const copia = res.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true })
        .then((r) => r || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
