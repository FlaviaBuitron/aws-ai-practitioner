// Guarda la web entera en el dispositivo para usarla sin conexión.
// vite.config.js sustituye __VERSION__ y __FILES__ al compilar.
const PREFIX = 'aif-offline-'; // en GitHub Pages, Srpski comparte este almacén: solo se tocan las cachés propias
const CACHE = PREFIX + '__VERSION__';
const FILES = __FILES__;

self.addEventListener('install', (event) => {
  // Si falla un solo archivo, no se instala: nunca queda una copia a medias.
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const wanted = request.mode === 'navigate' ? 'index.html' : request;
  event.respondWith(
    caches
      .open(CACHE)
      .then((cache) => cache.match(wanted, { ignoreVary: true })) // los archivos son los mismos para cualquier petición
      .then((hit) => hit || fetch(request))
  );
});
