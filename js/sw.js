// Service Worker: cache-first para que la app funcione offline.
// Si cambiás archivos, subí el número de versión para invalidar el caché.
const CACHE = 'cad-elec-v1';
const PRECACHE = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/app.js',
  './js/model.js',
  './js/geometry.js',
  './js/render.js',
  './js/plano.js',
  './js/rules.js',
  './js/loads.js',
  './js/validator.js',
  './js/dxf.js',
  './js/print.js',
  './js/sed.js',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  // Solo manejamos GET del mismo origen; el resto va a la red.
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request).then((r) => r || fetch(e.request).then((res) => {
      // Cachea respuestas nuevas válidas al vuelo (por si agregás archivos).
      if (res.ok) {
        const copia = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copia));
      }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});