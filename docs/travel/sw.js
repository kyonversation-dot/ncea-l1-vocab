// Tiny offline cache for the travel cheat sheet only (this one page).
const CACHE = 'travel-cheatsheet-v1';
const PAGE = new URL('./', self.location).href;
const PAGE_INDEX = new URL('index.html', self.location).href;

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll([PAGE, PAGE_INDEX]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  url.hash = '';
  const href = url.origin + url.pathname;
  if (href !== PAGE && href !== PAGE_INDEX) return; // only this page
  e.respondWith(
    caches.match(href).then((hit) => {
      const fresh = fetch(req).then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(href, copy)); }
        return res;
      }).catch(() => hit);
      return hit || fresh;
    })
  );
});
