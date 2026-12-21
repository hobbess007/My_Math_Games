// Keeps My Math Games working offline. Bump VERSION after changing any file.
const VERSION = 'my-math-games-v4';
const FILES = ['./', './index.html', './manifest.webmanifest', './css/style.css',
  './js/core.js', './js/music.js', './js/themes.js', './css/themes.css', './js/app.js', './js/g-snake.js', './js/g-honeycomb.js', './js/g-crossstitch.js',
  './js/g-crossword.js', './js/g-pyramid.js', './js/g-kenken.js', './js/g-target.js', './js/g-balance.js',
  './js/g-numberline.js', './js/g-race.js', './js/g-match.js',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true })
    .then(hit => hit || fetch(e.request)));
});
