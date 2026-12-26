/* Newest files first, saved copy when offline. */
const CACHE = 'hosapete-auto-v3';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(x => { if (x.status === 200) { const c = x.clone(); caches.open(CACHE).then(s => s.put(r, c)); } return x; }).catch(() => caches.match(r, { ignoreSearch: true })));
});
