/* Mi biblioteca · service worker
   Cambia VERSION cada vez que subas una versión nueva de index.html. */
const VERSION = 'v2.1.7';
const CORE = 'core-' + VERSION;
const RUNTIME = 'runtime';
const COVERS = 'covers';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  // cache: 'reload' evita coger una copia vieja guardada por el navegador o por GitHub
  e.waitUntil(caches.open(CORE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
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
  // Búsquedas de libros: siempre a la red
  if (url.hostname === 'openlibrary.org' || url.hostname === 'www.googleapis.com') return;

  // Tipografías y librerías (escáner, lector de texto): copia guardada y actualización en segundo plano
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com' || url.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(caches.open(RUNTIME).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }

  if (url.origin !== self.location.origin) return;

  // La app: primero la versión publicada (así las actualizaciones llegan al momento);
  // sin conexión, o si la red tarda más de 4 s, la copia guardada.
  if (req.mode === 'navigate') {
    e.respondWith(caches.open(CORE).then(async c => {
      const cached = () => c.match('./index.html');
      try {
        const r = await Promise.race([
          fetch(req, { cache: 'no-store' }),
          new Promise((_, rej) => setTimeout(() => rej(new Error('lenta')), 4000))
        ]);
        if (r && r.ok) { c.put('./index.html', r.clone()); return r; }
        return (await cached()) || r;
      } catch (err) {
        return (await cached()) || Response.error();
      }
    }));
    return;
  }
  // Iconos y manifest: copia guardada y actualización en segundo plano
  e.respondWith(caches.open(CORE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req, { cache: 'no-cache' }).then(r => { if (r && r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
