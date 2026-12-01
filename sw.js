/* Service worker de la Plataforma UGLM (GitHub Pages): guarda la pantalla para abrir rápido y avisar sin conexión.
   Los datos SIEMPRE vienen en línea desde la API de Apps Script: nunca se guardan en el equipo. */
const VERSION = 'uglm-web-202612011546';
const CASCARA = ['./', './index.html', './config.js', './mobile.css', './mobile.js', './instalar.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CASCARA)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;   // API de Google y librerías: directo a la red
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSION).then(k => k.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
