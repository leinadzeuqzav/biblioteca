/* Mi biblioteca · service worker
   Cambia VERSION cada vez que subas una versión nueva de index.html. */
const VERSION = 'v2.1.1';
const CORE = 'core-' + VERSION;
const RUNTIME = 'runtime';
const COVERS = 'covers';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CORE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('core-') && k !== CORE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Nunca se carga nada de imágenes de Open Library
  if (/(^|\.)openlibrary\.org$/.test(url.hostname) && (url.hostname.startsWith('covers.') || /\/(b|a|w)\/(id|isbn|olid)\//.test(url.pathname))) {
    e.respondWith(new Response('', { status: 404 }));
    return;
  }
  // Búsquedas de libros: siempre a la red (no se guardan)
  if (url.hostname === 'openlibrary.org' || url.hostname === 'www.googleapis.com') return;

  // Portadas de Google Books: primero la copia guardada
  if (url.hostname === 'books.google.com' || url.hostname.endsWith('googleusercontent.com')) {
    e.respondWith(caches.open(COVERS).then(async c => {
      const hit = await c.match(req, { ignoreVary: true });
      if (hit) return hit;
      try { const r = await fetch(req); if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }
      catch (err) { return new Response('', { status: 504 }); }
    }));
    return;
  }

  // Tipografías y librerías (escáner, lector de texto): copia guardada y actualización en segundo plano
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com' || url.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(caches.open(RUNTIME).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }

  // La propia app: funciona sin conexión y se actualiza en segundo plano
  if (url.origin === self.location.origin) {
    const isPage = req.mode === 'navigate';
    e.respondWith(caches.open(CORE).then(async c => {
      const key = isPage ? './index.html' : req;
      const hit = await c.match(key, { ignoreSearch: isPage });
      const net = fetch(req).then(r => { if (r && r.ok) c.put(key, r.clone()); return r; }).catch(() => hit || caches.match('./index.html'));
      return hit || net;
    }));
  }
});
