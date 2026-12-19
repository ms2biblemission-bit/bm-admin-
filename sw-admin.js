const CACHE = 'bm-admin-v6';
const FILES = [
  './',
  './index.html',
  './admin-manifest.json',
  './admin-icon-192.png',
  './admin-icon-512.png',
  './admin-splash.jpg'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    for (let f of FILES) { try { await c.add(f); } catch (err) {} }
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.map(k => {
    if (k.indexOf('bm-admin-') === 0 && k !== CACHE) return caches.delete(k);
  }))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.url.indexOf('firebaseio.com') >= 0) return;
  if (e.request.url.indexOf('ntfy.sh') >= 0) return;
  if (e.request.url.indexOf('script.google.com') >= 0) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(r => {
      if (r.ok) {
        const copy = r.clone();
        caches.open(CACHE).then(c => c.put('./index.html', copy));
      }
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')).then(r => r || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});