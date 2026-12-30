const CACHE_NAME = 'gachapon-fer-v1';
const URLS_TO_CACHE = [
  './gachapon%20v7.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// Instalación: guarda en caché lo básico
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(URLS_TO_CACHE))
  );
  self.skipWaiting();
});

// Activación: limpia cachés viejos si actualizas la versión
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Estrategia Network-First: siempre intenta traer lo más reciente de internet
// (clave para Firebase y tus actualizaciones) y si no hay red, usa caché.
self.addEventListener('fetch', event => {
  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response && response.status === 200 && event.request.method === 'GET') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});