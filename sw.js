// Keeps My Math Games working offline. Bump VERSION after changing any file.
const VERSION = 'my-math-games-v6';
const FILES = ['./', './index.html', './manifest.webmanifest', './css/style.css',
  './js/core.js', './js/music.js', './js/themes.js', './css/themes.css', './js/app.js', './js/g-snake.js', './js/g-honeycomb.js', './js/g-crossstitch.js',
  './js/g-crossword.js', './js/g-pyramid.js', './js/g-kenken.js', './js/g-target.js', './js/g-balance.js',
  './js/g-numberline.js', './js/g-race.js', './js/g-match.js',
  './icon-192.png',
  './audio/voice/awesome.mp3', './audio/voice/amazing.mp3', './audio/voice/super-star.mp3', './audio/voice/fantastic.mp3', './audio/voice/wow.mp3', './audio/voice/perfect.mp3', './audio/voice/great-job.mp3', './audio/voice/nice-work.mp3', './audio/voice/well-done.mp3', './audio/voice/good-thinking.mp3', './audio/voice/nice-try.mp3', './audio/voice/almost.mp3', './audio/voice/keep-going.mp3', './audio/voice/try-again.mp3', './audio/voice/good-effort.mp3', './audio/voice/check-the-red-boxes.mp3', './audio/voice/not-quite-check-the-red-ones.mp3', './audio/voice/something-does-not-fit-yet.mp3', './audio/voice/check-the-red-bricks.mp3', './audio/voice/bullseye.mp3', './audio/voice/right-on.mp3', './audio/voice/amazing-estimate.mp3', './audio/voice/great-estimate.mp3', './audio/voice/so-close.mp3', './audio/voice/nice-one.mp3', './audio/voice/good-try-see-where-it-goes.mp3', './audio/voice/right-on-target.mp3', './audio/voice/perfect-shot.mp3', './audio/voice/too-heavy.mp3', './audio/voice/too-light.mp3', './audio/voice/you-made-a-heart.mp3', './audio/voice/you-made-a-house.mp3', './audio/voice/you-made-a-tree.mp3', './audio/voice/you-made-a-sword.mp3', './audio/voice/you-made-a-diamond.mp3', './audio/voice/you-made-a-race-car.mp3', './audio/voice/you-made-a-rocket.mp3', './audio/voice/you-made-an-apple.mp3', './audio/voice/you-made-a-sun.mp3', './icon-512.png', './icon-maskable-512.png'];

// The songs are big (about 2 MB each), so they are saved one by one and a slow download
// of one song never stops the app from installing.
const MUSIC = ['menu', 'snake', 'honeycomb', 'stitch', 'crossword', 'pyramid', 'kenken', 'target', 'balance', 'numberline', 'race', 'match']
  .map(id => `./audio/music/${id}.mp3`);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES).then(() =>
    Promise.allSettled(MUSIC.map(u => c.add(u))))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(res => {
    // keep a copy of anything new from this site (such as a song that failed to save at install)
    if (res.ok && res.status === 200 && new URL(e.request.url).origin === location.origin){
      const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy));
    }
    return res;
  })));
});
