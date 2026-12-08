// Service worker de AgroData (M8 · SYS-FR-080, SW-DC-005): deja la app disponible SIN conexión.
//   - Al instalarse guarda la «cáscara» de la app (index.html).
//   - Archivos de la app (JS, CSS, imágenes): se sirven de la caché y se actualizan en segundo plano.
//   - Navegación: si no hay internet, se entrega el index.html guardado (la app es de una sola página).
//   - Nunca se guardan en caché las llamadas a otros dominios (mapas, correo, API): esas requieren internet.
// Subir la versión de CACHE fuerza la actualización de la app en los dispositivos.
const CACHE = 'agrodata-v2';
const CASCARA = ['/', '/index.html', '/manifest.webmanifest', '/img/icono-192.png', '/img/icono-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CASCARA)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((claves) => Promise.all(claves.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;           // mapas, fuentes, etc.: solo con internet

  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('/index.html')));
    return;
  }
  e.respondWith(
    caches.match(req).then((guardado) => {
      const red = fetch(req).then((resp) => {
        if (resp.ok) { const copia = resp.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); }
        return resp;
      }).catch(() => guardado);
      return guardado || red;
    }),
  );
});

// Notificaciones push (el servidor las enviaría con Web Push). Sin nombres de clientes (SYS-SEC-021).
self.addEventListener('push', (e) => {
  const datos = e.data ? e.data.json() : { cuerpo: 'Tienes actividades pendientes' };
  e.waitUntil(self.registration.showNotification('AgroData', { body: datos.cuerpo, icon: '/img/icono-192.png', badge: '/img/icono-192.png' }));
});
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(self.clients.openWindow('/')); });
