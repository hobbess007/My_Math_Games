// Keeps My Math Games working offline. Bump VERSION after changing any file.
importScripts('js/voiceclips.js');   // END_CLIPS: the recorded end-of-game lines
const VERSION = 'my-math-games-v16';
const FILES = ['./', './index.html', './manifest.webmanifest', './css/style.css',
  './js/voiceclips.js', './js/core.js', './js/music.js', './js/themes.js', './css/themes.css', './css/phone.css', './css/adventures.css', './js/adventures.js', './js/shop.js', './js/app.js', './js/g-snake.js', './js/g-honeycomb.js', './js/g-crossstitch.js',
  './js/g-crossword.js', './js/g-pyramid.js', './js/g-kenken.js', './js/g-target.js', './js/g-balance.js',
  './js/g-numberline.js', './js/g-race.js', './js/g-match.js', './css/monster.css', './js/g-monster.js', './js/dancebeats.js', './js/monster-show.js',
  './icon-192.png',
  './audio/voice/awesome.mp3', './audio/voice/amazing.mp3', './audio/voice/super-star.mp3', './audio/voice/fantastic.mp3', './audio/voice/wow.mp3', './audio/voice/perfect.mp3', './audio/voice/great-job.mp3', './audio/voice/nice-work.mp3', './audio/voice/well-done.mp3', './audio/voice/good-thinking.mp3', './audio/voice/nice-try.mp3', './audio/voice/almost.mp3', './audio/voice/keep-going.mp3', './audio/voice/try-again.mp3', './audio/voice/good-effort.mp3', './audio/voice/check-the-red-boxes.mp3', './audio/voice/not-quite-check-the-red-ones.mp3', './audio/voice/something-does-not-fit-yet.mp3', './audio/voice/check-the-red-bricks.mp3', './audio/voice/bullseye.mp3', './audio/voice/right-on.mp3', './audio/voice/amazing-estimate.mp3', './audio/voice/great-estimate.mp3', './audio/voice/so-close.mp3', './audio/voice/nice-one.mp3', './audio/voice/good-try-see-where-it-goes.mp3', './audio/voice/right-on-target.mp3', './audio/voice/perfect-shot.mp3', './audio/voice/too-heavy.mp3', './audio/voice/too-light.mp3', './audio/voice/you-made-a-heart.mp3', './audio/voice/you-made-a-house.mp3', './audio/voice/you-made-a-tree.mp3', './audio/voice/you-made-a-sword.mp3', './audio/voice/you-made-a-diamond.mp3', './audio/voice/you-made-a-race-car.mp3', './audio/voice/you-made-a-rocket.mp3', './audio/voice/you-made-an-apple.mp3', './audio/voice/you-made-a-sun.mp3', './icon-512.png', './icon-maskable-512.png'];

// The songs are big (about 2 MB each).
const MUSIC = ['menu', 'snake', 'honeycomb', 'stitch', 'crossword', 'pyramid', 'kenken', 'target', 'balance', 'numberline', 'race', 'match', 'monster', 'kenken-farm',
  // Star Shop songs: adventures, race looks and picture looks
  'race-shark', 'target-ship', 'numberline-sub', 'pyramid-rocket', 'snake-dragon', 'balance-rope', 'honeycomb-penguin', 'stitch-stars', 'crossword-city', 'kenken-vault', 'match-dino', 'race-volcano', 'race-moon',
  'look-snow', 'look-space', 'kenken-cave', 'balance-candy', 'honeycomb-butterfly', 'crossword-chalk', 'stitch-picnic', 'menu-night']
  .map(id => `./audio/music/${id}.mp3`);

// Songs live in their own cache that is kept from one version to the next,
// so an app update never has to download 25 MB of music again.
const MUSIC_CACHE = 'my-math-games-music-1';
// The end-of-game lines (about 320 small clips) are saved in the background the same way.
const EXTRAS = MUSIC.concat(END_CLIPS.map(s => `./audio/voice/${s}.mp3`));

// cache: 'reload' skips the browser's own short-term cache, so a new version
// always saves the new files and never a leftover copy of the old ones.
const fresh = u => new Request(u, { cache: 'reload' });

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(FILES.map(fresh)))
    .then(() => self.skipWaiting()));   // go live as soon as the small files are saved
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    // only clear this app's own old caches (the Math_Games_Share copy lives on the same site)
    .then(keys => Promise.all(keys.filter(k => k.startsWith('my-math-games-') && k !== VERSION && k !== MUSIC_CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
  // Songs download in the background and must never hold up activation: while a worker is
  // still activating, the browser holds every page load, and inside Samsung Kids (where the
  // network can hang) that kept the app from opening at all.
  kickSongs();
});

let saving = null;
function kickSongs(){ if (!saving) saving = saveSongs().finally(() => { saving = null; }); return saving; }

// Download any song that is not saved yet, one at a time, after the app is already updated.
async function saveSongs(){
  const c = await caches.open(MUSIC_CACHE);
  for (const u of EXTRAS){
    if (await c.match(u)) continue;
    try { const res = await fetch(fresh(u)); if (res.ok) await c.put(u, res); } catch (err) {}
  }
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (e.request.mode === 'navigate') e.waitUntil(kickSongs());   // keep saving any missing songs, without blocking the page
  const isSong = url.pathname.includes('/audio/music/') || END_CLIPS.some(s => url.pathname.endsWith(`/audio/voice/${s}.mp3`));
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(res => {
    // keep a copy of anything new from this site (such as a song that is not saved yet)
    if (res.ok && res.status === 200 && url.origin === location.origin){
      const copy = res.clone(); caches.open(isSong ? MUSIC_CACHE : VERSION).then(c => c.put(e.request, copy));
    }
    return res;
  })));
});
