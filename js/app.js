/* My Math Games: menus, levels, results and settings. */
'use strict';

let current = null;   // { game, level, cleanup }

function rainbowTitle(){
  const h = document.querySelector('#home h1.rainbow'); if (!h || h.dataset.done) return; h.dataset.done = 1;
  const cols = ['#ff5252', '#ff9800', '#ffd600', '#4caf50', '#29b6f6', '#7c4dff'];
  let i = 0; h.innerHTML = '';
  // letters stay together in two groups, so a narrow screen breaks the title as "My Math" / "Games" and never inside a word
  ['My Math', 'Games'].forEach((part, n) => {
    if (n) h.append(' ');
    const w = el('span', { class: 'titleWords' });
    for (const ch of part) w.append(ch === ' ' ? ' ' : el('span', { style: { color: cols[i++ % cols.length] } }, ch));
    h.append(w);
  });
}
// an adventure with its own song plays that song instead of the game's usual one
const ADV_SONGS = { menu: ['night'], race: ['shark', 'volcano', 'moon'], target: ['ship'], numberline: ['sub'], pyramid: ['rocket'], snake: ['dragon'], balance: ['rope', 'candy'], honeycomb: ['penguin', 'butterfly'], stitch: ['stars', 'picnic'], crossword: ['city', 'chalk'], kenken: ['vault', 'cave'], match: ['dino'] };
// a picture look shared by several games (all the snow looks) can share one song too
const LOOK_SONGS = { snow: 'look-snow', space: 'look-space' };
function songFor(gid, opt){ const look = Shop.skin(gid).look;
  // Mini KenKen animal mode plays its farm song, unless the vault adventure is on
  if (gid === 'kenken' && opt && opt.mode === 'animal' && look !== 'vault') return 'kenken-farm';
  return songFor0(gid); }
function songFor0(gid){ const look = Shop.skin(gid).look; return (ADV_SONGS[gid] || []).includes(look) ? `${gid}-${look}` : LOOK_SONGS[look] || gid; }
function renderHome(){
  rainbowTitle(); paintMenuLook();
  $('totalStars').textContent = Stars.total();
  const tiles = $('tiles'); tiles.innerHTML = '';
  MMG.games.forEach((g, i) => {
    // the tile shows what is turned on in the Star Shop (an adventure or picture first, then a color, then an extra)
    const custom = Shop.tileArt(g.id);
    const art = custom || TILE_ART[g.id] ? el('span', { class: 'tileArt' }) : null;
    if (art) art.innerHTML = custom || `<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice">${TILE_ART[g.id]}</svg>`;
    const t = el('button', { class: 'tile t-' + g.id + (art ? ' hasArt' : ''), onclick: () => pickLevel(g) },
      art, el('span', { class: 'ic' }, g.icon), el('span', { class: 'nm' }, g.name), el('span', { class: 'st' }, `★ ${Stars.get(g.id)}`));
    t.style.setProperty('--d', i * 45 + 'ms'); t.style.setProperty('--b', (i % 4) * .35 + 's');
    tiles.append(t);
  });
  // 12th spot: a trophy that shows every star earned
  // 12th spot: the Star Shop, drawn like the game tiles
  const art = el('span', { class: 'tileArt' }); art.innerHTML = `<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice">${TILE_ART.shop}</svg>`;
  const tr = el('button', { class: 'tile t-shop hasArt', onclick: openShop }, art, el('span', { class: 'ic' }, '⭐'), el('span', { class: 'nm' }, 'Star Shop'), el('span', { class: 'st' }, `★ ${Shop.wallet()} to spend`));
  tr.style.setProperty('--d', MMG.games.length * 45 + 'ms'); tiles.append(tr);
}

function pickLevel(g){
  Sound.play('tap');
  $('lpTitle').textContent = `${g.icon} ${g.name}`;
  $('lpDesc').textContent = g.desc;
  const box = $('lpLevels'); box.innerHTML = '';
  if (!g.opts){
    g.levels.forEach((lv, i) => box.append(el('button', { onclick: () => { $('levelPick').hidden = true; startGame(g, i + 1); } },
      el('span', null, `${'★'.repeat(i + 1)}  ${lv[0]}`, el('small', null, lv[1])))));
  } else {
    // rows of choices, remembered between games
    const saved = Store.get('choices', {})[g.id] || {};
    const rows = (g.levels ? [{ key: 'level', label: 'Level', choices: g.levels.map((lv, i) => [i + 1, lv[0]]), def: 1 }] : []).concat(g.opts);
    const pickd = {}, rowEls = [];
    for (const row of rows){
      pickd[row.key] = row.choices.some(c => c[0] === saved[row.key]) ? saved[row.key] : row.def;
      const btns = row.choices.map(([v, label]) => el('button', { class: 'chip', onclick: () => { pickd[row.key] = v; Sound.play('tap'); paint(); showRows(); } }, label));
      const paint = () => btns.forEach((b, i) => b.classList.toggle('on', row.choices[i][0] === pickd[row.key]));
      paint();
      const div = el('div', { class: 'choiceRow' }, el('h3', null, row.label), el('div', { class: 'chips' }, btns));
      rowEls.push([row, div]); box.append(div);
    }
    // a row can hide itself when another choice makes it not matter (row.when)
    function showRows(){ for (const [row, div] of rowEls) div.hidden = !!row.when && !row.when(pickd); }
    showRows();
    box.append(el('button', { class: 'go', style: { justifyContent: 'center', fontSize: '24px' }, onclick: () => {
      const c = Store.get('choices', {}); c[g.id] = pickd; Store.set('choices', c);
      $('levelPick').hidden = true; startGame(g, pickd.level || 1, pickd);
    } }, '▶ Play'));
  }
  if (g.extra) box.append(g.extra());
  $('levelPick').hidden = false;
}

function stopGame(){
  if (current && current.cleanup) try { current.cleanup(); } catch (e) {}
  $('stage').innerHTML = '';
  $('stage').className = '';
}

function startGame(g, level, opt = {}){
  stopGame();
  $('home').hidden = true; $('game').hidden = false; $('result').hidden = true;
  $('gameTitle').textContent = `${g.icon} ${g.name}`;
  $('gameLevel').textContent = g.label ? g.label(level, opt) : g.levels[level - 1][0];
  $('gameInfo').textContent = '';
  current = { game: g, level, opt };
  window.__ctx = null;
  const ctx = {
    level, opt,
    info: t => { $('gameInfo').textContent = t; },
    finish: (stars, msg, spoken) => showResult(g, level, stars, msg, spoken),
  };
  // looks bought in the Star Shop: c-<color> and l-<picture> classes, read by CSS and by each game
  const extra = Shop.classes(g.id);
  $('stage').className = 'theme-' + g.id + (extra ? ' ' + extra : '');
  decorate($('stage'), g.id);
  Music.play(songFor(g.id, opt));
  current.cleanup = g.start($('stage'), ctx);
  window.__ctx = ctx; // lets automated tests peek at answers
  if (!Store.get('seenHelp', {})[g.id]){ const s = Store.get('seenHelp', {}); s[g.id] = 1; Store.set('seenHelp', s); showHelp(); }
}

function showResult(g, level, stars, msg, spoken){
  stars = clamp(stars, 1, 3);
  Stars.add(g.id, stars);
  $('rStars').innerHTML = '★'.repeat(stars) + `<span class="off">${'★'.repeat(3 - stars)}</span>`;
  $('rTitle').textContent = stars === 3 ? 'Awesome!' : stars === 2 ? 'Great job!' : 'Good effort!';
  $('rMsg').textContent = msg || '';
  $('result').hidden = false;
  Sound.play('great'); say([$('rTitle').textContent, spoken || msg]);
}

let updateReady = false;
function goHome(){
  if (updateReady){ location.reload(); return; }   // a new version arrived during the game
  stopGame(); current = null;
  $('result').hidden = true; $('game').hidden = true; $('home').hidden = false;
  renderHome(); Music.play(songFor('menu'));
}

function showHelp(){
  if (!current) return;
  $('hTitle').textContent = `${current.game.icon} ${current.game.name}`;
  $('hText').textContent = current.game.help;
  $('help').hidden = false;
}

/* ---------- grown-up gate + settings ---------- */
function openGate(){
  $('gate').hidden = false;
  let t;
  const btn = $('gateHold');
  const start = e => { e.preventDefault(); btn.textContent = 'Keep holding…'; t = setTimeout(() => { $('gate').hidden = true; reset(); openSettings(); }, 3000); };
  const reset = () => { clearTimeout(t); btn.textContent = 'Hold me'; };
  btn.onpointerdown = start; btn.onpointerup = btn.onpointerleave = btn.onpointercancel = reset;
  btn.oncontextmenu = e => e.preventDefault();
}

function opToggles(key){
  const o = Settings.get(key);
  return el('div', { class: 'opts' }, OP_KEYS.map(k => el('label', { class: 'chk' },
    el('input', { type: 'checkbox', checked: o[k], onchange: e => {
      const cur = Settings.get(key); cur[k] = e.target.checked;
      if (!OP_KEYS.some(x => cur[x])){ cur[k] = true; e.target.checked = true; toast('Keep at least one', 'try'); }
      Settings.set(key, cur);
    } }), `${OPS[k].sym} ${{ add: 'Add', sub: 'Subtract', mul: 'Multiply', div: 'Divide' }[k]}`)));
}
function radios(key, options){
  const v = Settings.get(key);
  return el('div', { class: 'opts' }, options.map(([val, label]) => el('label', { class: 'chk' },
    el('input', { type: 'radio', name: key, checked: v === val, onchange: () => Settings.set(key, val) }), label)));
}
function check(key, label){
  return el('label', { class: 'chk' }, el('input', { type: 'checkbox', checked: Settings.get(key), onchange: e => Settings.set(key, e.target.checked) }), label);
}

function voicePicker(){
  const voices = englishVoices();
  const cur = bestVoice();
  if (!voices.length) return el('p', { class: 'note' }, 'No voices found on this device yet. Try again in a moment.');
  // praise uses recorded clips; this picks the device voice used for lines with changing numbers
  const sel = el('select', { style: { fontSize: '17px', padding: '10px', borderRadius: '12px', maxWidth: '100%' }, onchange: e => { Settings.set('voiceName', e.target.value); say('Six times seven is forty two'); } },
    voices.map(v => el('option', { value: v.name, selected: cur && v.name === cur.name }, `${v.name} (${v.lang})`)));
  return el('div', { class: 'opts' }, sel, el('button', { class: 'ghost', onclick: () => say('Six times seven is forty two') }, '▶ Try it'),
    el('p', { class: 'note', style: { width: '100%' } }, 'Tip: for more natural voices, open the tablet\'s Settings › General management › Text-to-speech, pick Google\'s speech engine and download a high-quality English voice.'));
}

function openSettings(){
  const b = $('setBody'); b.innerHTML = '';
  const tables = Settings.get('tables');
  b.append(
    el('h3', null, 'Operations for Snake, Cross Stitch and Race Car'), opToggles('ops'),
    el('h3', null, 'Balance Scale operations'), opToggles('balanceOps'),
    el('h3', null, 'Times Table Match: tables to use'),
    el('div', { class: 'opts' }, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => el('label', { class: 'chk' },
      el('input', { type: 'checkbox', checked: tables.includes(n), onchange: e => {
        let t = Settings.get('tables').filter(x => x !== n);
        if (e.target.checked) t.push(n);
        if (t.length < 2){ e.target.checked = true; toast('Pick at least 2', 'try'); return; }
        Settings.set('tables', t.sort((a, c) => a - c));
      } }), `×${n}`))),
    el('h3', null, 'Snake speed'), radios('snakeSpeed', [['slow', 'Slow'], ['medium', 'Medium'], ['fast', 'Fast']]),
    el('h3', null, 'Race Car questions per race'), radios('raceLength', [[10, '10'], [20, '20']]),
    el('h3', null, 'Sound'), el('div', { class: 'opts' }, check('sound', 'Sound effects'), check('voice', 'Spoken praise')),
    el('h3', null, 'Music'), el('div', { class: 'opts' },
      el('label', { class: 'chk' }, el('input', { type: 'checkbox', checked: Settings.get('music'), onchange: e => { Settings.set('music', e.target.checked); Music.refresh(); paintMusicBtns(); } }), 'Play music'),
      el('label', { class: 'chk' }, 'Volume', el('input', { type: 'range', min: 0, max: 1, step: .05, value: Settings.get('musicVolume'), style: { width: '180px' }, oninput: e => { Settings.set('musicVolume', +e.target.value); Music.setVolume(); } }))),
    el('h3', null, 'Voice for number lines like 6 × 7 = 42'), voicePicker(),
    el('h3', null, 'Stars'),
    el('div', { class: 'opts' }, el('button', { class: 'ghost', onclick: e => {
      if (e.target.dataset.sure){ Stars.reset(); renderHome(); e.target.textContent = 'Stars reset'; }
      else { e.target.dataset.sure = 1; e.target.textContent = 'Tap again to reset all stars'; }
    } }, 'Reset all stars')),
    el('p', { class: 'note' }, 'Settings apply the next time a game starts.'),
  );
  $('settings').hidden = false;
}

/* ---------- wiring ---------- */
$('gearBtn').onclick = openGate;
function paintMusicBtns(){ for (const id of ['musicBtn', 'musicBtn2']) $(id).textContent = Settings.get('music') ? '🎵' : '🔇'; }
function toggleMusic(){ Settings.set('music', !Settings.get('music')); Music.refresh(); paintMusicBtns(); }
$('musicBtn').onclick = $('musicBtn2').onclick = toggleMusic;
paintMusicBtns();
// tablets only allow sound after a tap, so start the menu song on the first one
document.addEventListener('pointerdown', () => { if (!Music.current()) Music.play(current ? songFor(current.game.id, current.opt) : songFor('menu')); }, { once: true, capture: true });
$('gateCancel').onclick = () => $('gate').hidden = true;
$('setClose').onclick = () => { $('settings').hidden = true; renderHome(); };
$('lpCancel').onclick = () => $('levelPick').hidden = true;
$('backBtn').onclick = goHome;
$('rMenu').onclick = goHome;
$('rAgain').onclick = () => { $('result').hidden = true; startGame(current.game, current.level, current.opt); };
$('helpBtn').onclick = showHelp;
$('hClose').onclick = () => $('help').hidden = true;
renderHome();

if ('serviceWorker' in navigator && location.protocol === 'https:' && location.hostname.endsWith('github.io')){
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
  // when a new version takes over, reload once so the new files show right away
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) return;
    updateReady = true;
    if (!current) location.reload();   // on the menu: reload now. In a game: wait for goHome()
  });
}

// Ask the browser to keep saved stars and Star Shop unlocks even if the tablet runs low on space.
// (The browser may say no; that is fine, nothing else changes.)
if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(p => p || navigator.storage.persist()).catch(() => {});
