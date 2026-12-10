// Service Worker untuk dukungan PWA (Installable) tanpa auto-reload paksa
const CACHE_NAME = 'rkas-cache-v3';

self.addEventListener('install', () => {
  // Sengaja tidak memanggil self.skipWaiting() agar tidak memicu reload mendadak saat pindah tab.
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames
          .filter((cacheName) => cacheName !== CACHE_NAME)
          .map((cacheName) => caches.delete(cacheName))
      )
    )
  );
});

// Strategi Network First agar data selalu segar saat online dan fallback ke cache saat offline.
self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
