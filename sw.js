// Service worker – zapisuje aplikację w pamięci telefonu, żeby działała bez internetu.
// Dane (próby, zdjęcia, wywiady, meldunki) są w pamięci przeglądarki i service worker ich nie dotyka.
// Po każdej zmianie plików podbij numer wersji.
const PREFIX = 'eod-';
const CACHE = PREFIX + 'v2';
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // usuwa tylko własne, stare wersje — nie rusza pamięci innych aplikacji z tej samej domeny
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // tylko pliki aplikacji z tego samego adresu — żadnych zapytań do innych serwerów
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(cached => {
      const net = fetch(e.request).then(res => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
