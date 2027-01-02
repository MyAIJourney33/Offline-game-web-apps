// Offline cache for every game on the shelf.
// When you add or change a game, add its files below and bump VERSION.
const VERSION = 'v12';
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'idle-tycoon/',
  'idle-tycoon/index.html',
  'hex-slide/',
  'hex-slide/index.html',
  'bolt-drop/',
  'bolt-drop/index.html',
  'survivor/engine.js',
  'survivor/ui.css',
  'swarm/',
  'swarm/index.html',
  'cell/',
  'cell/index.html',
  'scene-builder/',
  'scene-builder/index.html',
  'turf/',
  'turf/index.html',
  'turf/data.js',
  'turf/engine.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network first (so updates show up when online), cache as fallback (offline).
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }) // always ask GitHub for the newest copy when online
      .then(res => {
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
