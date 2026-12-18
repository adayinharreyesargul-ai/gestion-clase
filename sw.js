const CACHE = 'gc-web-v5';
const ARCHIVOS = ['./', 'index.html', 'estilos.css', 'app.js', 'comun.js', 'idioma.js', 'asistente.js', 'gemini.js', 'lienzo.js', 'plataforma.js', 'version.js', 'manifest.webmanifest', 'assets/icon-128.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((claves) => Promise.all(claves.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Abre al instante desde la copia guardada y, en segundo plano, trae la versión nueva para la próxima vez.
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const guardado = await c.match(e.request);
    const red = fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => guardado);
    return guardado || red;
  }));
});
