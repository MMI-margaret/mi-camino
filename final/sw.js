/* Mi camino: guarda los archivos de la app para que abra sin conexión.
   Nunca guarda respuestas de la base de datos (Supabase) ni videos: solo los archivos de la app. */
const CACHE = 'mi-camino-final-v1';
const ARCHIVOS = ['./', 'index.html', 'app.css', 'config.js', 'manifest.webmanifest',
  'js/main.js', 'js/comun.js', 'js/api.js', 'js/util.js', 'js/tareas.js', 'js/mentorado.js', 'js/panel.js', 'js/demo.js', 'js/demo-contenido.js', 'js/nube.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-64.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* Primero la red (para ver siempre la última versión); sin conexión, lo guardado. Solo archivos de este mismo sitio. */
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok) { const copia = res.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); }
      return res;
    }).catch(() => caches.match(req).then((r) => r || caches.match('index.html')))
  );
});
