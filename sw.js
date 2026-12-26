const CACHE = 'dues-v2';
const FILES = ['/', '/manifest.json', '/icon-512.png'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))));
});
self.addEventListener('activate', e =>
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('dues-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));
// Online: use the latest file and refresh the offline copy. Offline: use that copy.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const file = url.pathname === '/index.html' ? '/' : url.pathname;
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || !FILES.includes(file)) return;
  const fresh = fetch(file, {cache: 'no-cache'});
  e.respondWith(fresh.then(r => r.clone()).catch(() => caches.match(file)));
  e.waitUntil(fresh.then(r => r.ok && caches.open(CACHE).then(c => c.put(file, r))).catch(() => {}));
});
