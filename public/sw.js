// Service worker — C-Tech MyAdmin
// Stratégie : coquille de l'application en cache (stale-while-revalidate),
// API Supabase toujours en réseau.
const VERSION = 'ctech-myadmin-v1.9.0';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css', 'js/env.js', 'js/app.bundle.js',
  'assets/img/logo.png', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png',
  'assets/img/ceremonie-1.jpg', 'assets/img/ceremonie-2.jpg', 'assets/img/ceremonie-3.jpg', 'assets/img/ceremonie-4.jpg', 'assets/img/ceremonie-5.jpg',
];
const CDN = ['cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('supabase.co') || url.hostname.endsWith('supabase.in')) return;
  if (url.pathname.endsWith('/js/env.js')) { // configuration : réseau d'abord, copie locale hors-ligne
    e.respondWith(fetch(req).then(r => { caches.open(VERSION).then(c => c.put(req, r.clone())); return r; }).catch(() => caches.match(req)));
    return;
  }
  const sameOrigin = url.origin === location.origin;
  if (!sameOrigin && !CDN.includes(url.hostname)) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { caches.open(VERSION).then(c => c.put('index.html', r.clone())); return r; }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.open(VERSION).then(async cache => {
    const cached = await cache.match(req);
    const network = fetch(req).then(r => { if (r.ok || r.type === 'opaque') cache.put(req, r.clone()); return r; }).catch(() => cached);
    return cached || network;
  }));
});
