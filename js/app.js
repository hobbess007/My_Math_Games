/* My Math Games: menus, levels, results and settings. */
'use strict';

let current = null;   // { game, level, cleanup }

function renderHome(){
  $('totalStars').textContent = Stars.total();
  const tiles = $('tiles'); tiles.innerHTML = '';
  for (const g of MMG.games){
    tiles.append(el('button', { class: 'tile', style: { background: g.color }, onclick: () => pickLevel(g) },
      el('span', { class: 'ic' }, g.icon), el('span', null, g.name), el('span', { class: 'st' }, `★ ${Stars.get(g.id)}`)));
  }
}

function pickLevel(g){
  Sound.play('tap');
  $('lpTitle').textContent = `${g.icon} ${g.name}`;
  $('lpDesc').textContent = g.desc;
  const box = $('lpLevels'); box.innerHTML = '';
  g.levels.forEach((lv, i) => box.append(el('button', { onclick: () => { $('levelPick').hidden = true; startGame(g, i + 1); } },
    el('span', null, `${'★'.repeat(i + 1)}  ${lv[0]}`, el('small', null, lv[1])))));
  $('levelPick').hidden = false;
}

function stopGame(){
  if (current && current.cleanup) try { current.cleanup(); } catch (e) {}
  $('stage').innerHTML = '';
}

function startGame(g, level){
  stopGame();
  $('home').hidden = true; $('game').hidden = false; $('result').hidden = true;
  $('gameTitle').textContent = `${g.icon} ${g.name}`;
  $('gameLevel').textContent = g.levels[level - 1][0];
  $('gameInfo').textContent = '';
  current = { game: g, level };
  window.__ctx = null;
  const ctx = {
    level,
    info: t => { $('gameInfo').textContent = t; },
    finish: (stars, msg) => showResult(g, level, stars, msg),
  };
  current.cleanup = g.start($('stage'), ctx);
  window.__ctx = ctx; // lets automated tests peek at answers
  if (!Store.get('seenHelp', {})[g.id]){ const s = Store.get('seenHelp', {}); s[g.id] = 1; Store.set('seenHelp', s); showHelp(); }
}

function showResult(g, level, stars, msg){
  stars = clamp(stars, 1, 3);
  Stars.add(g.id, stars);
  $('rStars').innerHTML = '★'.repeat(stars) + `<span class="off">${'★'.repeat(3 - stars)}</span>`;
  $('rTitle').textContent = stars === 3 ? 'Awesome!' : stars === 2 ? 'Great job!' : 'Good effort!';
  $('rMsg').textContent = msg || '';
  $('result').hidden = false;
  Sound.play('great'); say($('rTitle').textContent + ' ' + (msg || ''));
}

function goHome(){
  stopGame(); current = null;
  $('result').hidden = true; $('game').hidden = true; $('home').hidden = false;
  renderHome();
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

function openSettings(){
  const b = $('setBody'); b.innerHTML = '';
  const tables = Settings.get('tables');
  b.append(
    el('h3', null, 'Operations for Snake, Cross Stitch, Crossword and Race Car'), opToggles('ops'),
    el('h3', null, 'Balance Scale operations'), opToggles('balanceOps'),
    el('h3', null, 'Times Table Match: card pairs'),
    radios('matchMode', [['fact', '6 × 7 ↔ 42'], ['dots', 'Dot picture ↔ 6 × 7'], ['both', 'Mix of both']]),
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
$('gateCancel').onclick = () => $('gate').hidden = true;
$('setClose').onclick = () => { $('settings').hidden = true; renderHome(); };
$('lpCancel').onclick = () => $('levelPick').hidden = true;
$('backBtn').onclick = goHome;
$('rMenu').onclick = goHome;
$('rAgain').onclick = () => { $('result').hidden = true; startGame(current.game, current.level); };
$('helpBtn').onclick = showHelp;
$('hClose').onclick = () => $('help').hidden = true;
renderHome();

if ('serviceWorker' in navigator && location.protocol === 'https:' && location.hostname.endsWith('github.io')){
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
