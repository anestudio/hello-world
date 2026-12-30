// Sent to browsers as /sw.js; lib/pwa.js fills in the two constants.
const CACHE = '__CACHE__';
const FILES = __FILES__;
const guideFor = (path) => (path === '/fr' || path.startsWith('/fr/') ? '/fr/guide' : '/guide');

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const { request } = e;
  const { origin, pathname, search } = new URL(request.url);
  // The admin and every form go straight to the server: nothing of them is ever stored here.
  if (request.method !== 'GET' || origin !== location.origin || pathname === '/admin' || pathname.startsWith('/admin/')) return;
  if (request.mode === 'navigate') {
    const guide = guideFor(pathname);
    if (pathname === guide) e.respondWith(caches.match(guide).then((r) => r ?? fetch(request)));
    else e.respondWith(fetch(request).catch(() => Response.redirect(`${guide}?offline=${encodeURIComponent(pathname + search)}`)));
  } else if (FILES.includes(pathname)) {
    e.respondWith(fetch(request).catch(async () => (await caches.match(pathname)) ?? Response.error()));
  }
});
