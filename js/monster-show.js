/* My Monsters: the gallery, the big monster screen (favorites and dances) and the monster tea party. */
'use strict';

// keep every favorite (up to 3) plus the 12 newest others
function MonsterKeep(list){
  const keepOthers = new Set(list.filter(x => !x.fav).slice(-12));
  return list.filter(x => x.fav || keepOthers.has(x));
}
const MonsterSaved = {
  all(){ const l = Store.get('monsters', []); l.forEach((x, i) => { if (!x.id) x.id = i + 1; }); return l; },
  build(s){
    const A = MonsterArt, m = { skins: s.skins || {} };
    A.STAGES.forEach(st => { const p = st.list.find(q => q.id === s.parts[st.key]); if (p) m[st.key] = p; });
    return m.body ? m : null;
  },
};

/* ---------- monster gibberish: little wobbly syllables, a low voice and a high voice ---------- */
const MonsterVoice = (() => {
  let ctx = null;
  const ok = () => { if (!Settings.get('sound')) return false; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return true; } catch (e) { return false; } };
  function talk(base, n = 6){
    if (!ok()) return 0;
    let t = ctx.currentTime + .02;
    for (let i = 0; i < n; i++){
      const d = .09 + Math.random() * .13, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), wob = ctx.createOscillator(), wg = ctx.createGain();
      o.type = i % 3 ? 'sawtooth' : 'square';
      const a = base * (.8 + Math.random() * .6), b = base * (.7 + Math.random() * .9);
      o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d);
      wob.frequency.value = 22 + Math.random() * 14; wg.gain.value = base * .06; wob.connect(wg).connect(o.frequency);
      f.type = 'lowpass'; f.frequency.setValueAtTime(600 + Math.random() * 900, t); f.frequency.linearRampToValueAtTime(1400 + Math.random() * 800, t + d * .5); f.Q.value = 6;
      g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.16, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(f).connect(g).connect(ctx.destination);
      o.start(t); wob.start(t); o.stop(t + d + .02); wob.stop(t + d + .02);
      t += d + (Math.random() < .25 ? .12 : .03);
    }
    return (t - ctx.currentTime) * 1000;
  }
  function pour(sec = 1.6){
    if (!ok()) return;
    const t = ctx.currentTime, b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b;
    f.type = 'bandpass'; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(1900, t + sec); f.Q.value = 3;
    g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.12, t + .15); g.gain.setValueAtTime(.12, t + sec - .2); g.gain.exponentialRampToValueAtTime(.001, t + sec);
    s.connect(f).connect(g).connect(ctx.destination); s.start(t);
  }
  function slurp(){
    if (!ok()) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle';
    o.frequency.setValueAtTime(300, t); o.frequency.exponentialRampToValueAtTime(900, t + .45);
    g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.1, t + .05); g.gain.exponentialRampToValueAtTime(.001, t + .5);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .55);
  }
  return { talk, pour, slurp };
})();

const GIBBER = ['Blibba tee-tee?', 'Wooba wooba!', 'Zib zib zorp!', 'Glorp? Glorp glorp!', 'Snorf snorf!', 'Mumba lumba!', 'Fizzle-wizzle?', 'Hoo hoo hee!', 'Bloop-a-doop!', 'Gruk gruk!', 'Tee-hee-blorp!', 'Wibble?'];

/* ---------- the gallery ---------- */
function MonsterGallery(){
  const A = MonsterArt, list = MonsterSaved.all();
  const grid = el('div', { class: 'mmGal' });
  if (!list.length) grid.append(el('p', { class: 'mmGalEmpty' }, 'No monsters yet. Build one and it will live here!'));
  // favorites first, then newest first
  const order = list.slice().reverse().sort((a, b) => (b.fav ? 1 : 0) - (a.fav ? 1 : 0));
  order.forEach((s, i) => {
    const m = MonsterSaved.build(s); if (!m) return;
    const card = el('button', { class: 'mmGalCard' + (s.fav ? ' fav' : ''), 'aria-label': s.name, onclick: () => { ov.remove(); MonsterShow(s.id); } });
    card.innerHTML = `<div class="mmDance">${A.draw(m).replace('<svg ', `<svg style="animation-delay:${(-i * .37).toFixed(2)}s" `)}</div>`;
    if (s.fav) card.append(el('i', { class: 'mmFavStar' }, '⭐'));
    card.append(el('b', null, s.name)); grid.append(card);
  });
  const ov = el('div', { class: 'overlay mmGalOv' }, el('div', { class: 'panel mmGalPanel' }, el('h2', null, '👾 My Monsters'),
    list.length ? el('p', { class: 'mmGalTip' }, 'Tap a monster to play with it!') : '', grid,
    el('button', { class: 'ghost', onclick: () => { Sound.play('tap'); ov.remove(); } }, 'Back')));
  Sound.play('tap'); document.body.append(ov);
}

/* ---------- one monster, big ---------- */
/* Keep the dance on the beat: every frame, find where the song is between two beats and set each
   dance animation to the matching spot. How many beats one round of each move takes: */
const MOVE_BEATS = { mmDance: 1, dJump: 1, dJack: 1, dSpin: 4, dRobot: 4, dRobotArm: 2, dRobotHead: 2, dNoodle: 2, mmWave: 1 };
function beatPos(song, t){
  const b = DANCE_BEATS[song]; if (!b) return null;
  const n = b.length, gap = (b[n - 1] - b[0]) / (n - 1);
  if (t < b[0]) return (t - b[0]) / gap;
  if (t >= b[n - 1]) return n - 1 + (t - b[n - 1]) / gap;
  let lo = 0, hi = n - 1; while (hi - lo > 1){ const mid = (lo + hi) >> 1; if (b[mid] <= t) lo = mid; else hi = mid; }
  return lo + (t - b[lo]) / (b[hi] - b[lo]);
}
function DanceSync(els, song, onBeat){
  const b = DANCE_BEATS[song], gap = b ? (b[b.length - 1] - b[0]) / (b.length - 1) : .5, t0 = performance.now();
  let raf = 0, on = true, lastBeat = null;
  const frame = () => {
    if (!on) return;
    const t = Music.time(), pos = t != null ? beatPos(song, t) : (performance.now() - t0) / 1000 / gap;
    els().forEach(e => e.getAnimations({ subtree: true }).forEach(an => {
      const k = MOVE_BEATS[an.animationName]; if (!k) return;
      if (an.playState !== 'paused') an.pause();
      const dur = an.effect.getComputedTiming().duration;
      an.currentTime = ((pos / k) % 2 + 2) % 2 * dur; // two rounds, so moves that go back and forth line up too
    }));
    const beat = Math.floor(pos); if (onBeat && beat !== lastBeat){ lastBeat = beat; onBeat(beat); }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => { on = false; cancelAnimationFrame(raf); };
}
/* ---------- the disco: light-up floor, disco balls, colored beams; flips with every beat ---------- */
const DISCO_COLORS = ['#ff2fd1', '#2ff3ff', '#ffe02f', '#7cff4f', '#ff7a2f', '#a46bff'];
function MonsterDisco(){
  const C = DISCO_COLORS, room = el('div', { class: 'mmDisco' }), floor = el('div', { class: 'mmFloor' });
  const tiles = el('div', { class: 'mmTiles' }); for (let i = 0; i < 40; i++) tiles.append(el('i'));
  floor.append(tiles);
  // beams: four from the ceiling, one from each side
  const beams = [[12, 0, 18], [34, 0, -12], [66, 0, 12], [88, 0, -18], [0, 38, -62], [100, 38, 62]].map(([x, y, a], i) => {
    const b = el('div', { class: 'mmBeam' + (y ? ' side' : '') }); b.style.left = x + '%'; b.style.top = y + '%'; b.style.setProperty('--a', a + 'deg'); b.style.animationDelay = (-i * .7) + 's'; room.append(b); return b; });
  const ball = x => { const d = el('div', { class: 'mmBall' }); d.style.left = x + '%';
    let tilesSvg = ''; for (let r = 0; r < 9; r++) for (let c = 0; c < 18; c++) tilesSvg += `<rect x="${c * 10}" y="${r * 10}" width="9" height="9" fill="${['#f5f7fb', '#b8c2d6', '#dfe5f1', '#8e9ab3', '#ffffff'][(r * 7 + c * 3) % 5]}"/>`;
    d.innerHTML = `<svg viewBox="-50 -75 100 125"><path d="M0 -75 V-40" stroke="#ccd" stroke-width="2"/><clipPath id="bc${x}"><circle r="40"/></clipPath>
      <g clip-path="url(#bc${x})"><rect x="-40" y="-40" width="80" height="80" fill="#9aa5bd"/><g class="mmBallSpin" transform="translate(-40 -45)">${tilesSvg}<g transform="translate(90 0)">${tilesSvg}</g></g>
      <circle r="40" fill="url(#bg${x})"/></g><radialGradient id="bg${x}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1a1440" stop-opacity=".55"/></radialGradient>
      <circle class="mmGlint" cx="-14" cy="-16" r="5" fill="#fff"/></svg>`; room.append(d); return d; };
  const balls = [ball(31), ball(69)];
  // little reflections dancing on the walls
  const sparks = Array.from({ length: 26 }, () => { const k = el('i', { class: 'mmSpark' }); k.style.left = rint(2, 98) + '%'; k.style.top = rint(4, 70) + '%'; room.append(k); return k; });
  function beat(i){
    const pal = shuffle(C.slice());
    [...tiles.children].forEach((t, j) => { const on = ((j + Math.floor(j / 8) + i) % 3) !== 0; t.style.background = on ? pal[(j + i) % 3] : '#241a4d'; t.classList.toggle('on', on); });
    beams.forEach((b, j) => { b.style.setProperty('--c', pal[j % pal.length]); b.classList.toggle('on', (j + i) % 2 === 0 || (i % 8 === 7)); });
    sparks.forEach(k => { k.style.background = pick(C); k.classList.toggle('on', Math.random() < .55); });
    balls.forEach(b => { b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash'); });
    room.style.setProperty('--glow', pal[0]);
  }
  beat(0);
  return { room, floor, beat };
}
const DANCES = [
  { cls: 'dWiggle', name: 'Wiggle', song: 'race' },
  { cls: 'dJump', name: 'Jumping jacks', song: 'target-ship' },
  { cls: 'dSpin', name: 'Spin', song: 'snake-dragon' },
  { cls: 'dRobot', name: 'Robot', song: 'monster' },
  { cls: 'dNoodle', name: 'Noodle', song: 'race-moon' },
];
function MonsterShow(id){
  const A = MonsterArt; let list = MonsterSaved.all(), s = list.find(x => x.id === id); if (!s) return;
  const m = MonsterSaved.build(s); let dance = -1, unsync = null;
  const pic = el('div', { class: 'mmBig' }); pic.innerHTML = A.draw(m);
  const title = el('h2', { class: 'mmBigName' }, s.name);
  const favBtn = el('button', { class: 'mmBtn', onclick: toggleFav });
  const danceBtn = el('button', { class: 'mmBtn', onclick: nextDance }, '💃 Dance!');
  const teaBtn = el('button', { class: 'mmBtn', onclick: () => { stopDance(); MonsterTeaPick(s, back); } }, '☕ Invite a friend to tea');
  const partyBtn = el('button', { class: 'mmBtn', onclick: party }, '🎉 Dance Party');
  const crew = el('div', { class: 'mmCrew' });
  let dancers = [pic];
  // up to 3 backup dancers: favorites first, then random others
  function party(){
    if (crew.childElementCount){ endParty(); stopDance(); return; }
    const others = MonsterSaved.all().filter(x => x.id !== id), favs = others.filter(x => x.fav), rest = shuffle(others.filter(x => !x.fav));
    const pickd = favs.concat(rest).slice(0, 3);
    if (!pickd.length){ toast('Build more monsters to have a dance party!', 'good'); return; }
    pickd.forEach((x, i) => { const d = el('div', { class: `mmBig mmBack b${i}` }); d.innerHTML = A.draw(MonsterSaved.build(x)); crew.append(d); });
    dancers = [pic, ...crew.children]; partyBtn.textContent = '🎉 Party over';
    disco = MonsterDisco(); ov.children[0].after(disco.room); ov.querySelector('.mmStageBox').prepend(disco.floor); ov.classList.add('mmParty');
    dance = -1; nextDance(); Sound.play('great');
  }
  let disco = null;
  function endParty(){ crew.innerHTML = ''; dancers = [pic]; partyBtn.textContent = '🎉 Dance Party'; if (disco){ disco.room.remove(); disco.floor.remove(); disco = null; } ov.classList.remove('mmParty'); }
  const close = () => { endParty(); stopDance(); ov.remove(); MonsterGallery(); };
  const ov = el('div', { class: 'mmShow' }, el('div', { class: 'mmLab' }), el('button', { class: 'mmClose', 'aria-label': 'Back', onclick: () => { Sound.play('tap'); close(); } }, '◀'),
    title, el('div', { class: 'mmStageBox' }, crew, pic), el('div', { class: 'mmBtns' }, favBtn, danceBtn, partyBtn, teaBtn));
  function back(){ ov.hidden = false; }
  function paintFav(){ favBtn.textContent = s.fav ? '⭐ Favorite!' : '☆ Make a favorite'; favBtn.classList.toggle('on', !!s.fav); }
  function toggleFav(){
    list = MonsterSaved.all(); const me = list.find(x => x.id === id);
    if (!me.fav && list.filter(x => x.fav).length >= 3){ toast('You have 3 favorites. Tap one and take its star off first.', 'good'); return; }
    me.fav = !me.fav; s.fav = me.fav; Store.set('monsters', MonsterKeep(list));
    if (me.fav){ Sound.play('great'); celebrateAt && celebrateAt(centerOf(favBtn)); } else Sound.play('tap');
    paintFav();
  }
  function nextDance(){
    dance = (dance + 1) % DANCES.length; const d = DANCES[dance];
    dancers.forEach(p => { DANCES.forEach(x => p.classList.remove(x.cls)); void p.offsetWidth; p.classList.add(d.cls); });
    danceBtn.textContent = `💃 ${d.name}! (next dance)`; Music.play(d.song);
    if (unsync) unsync(); unsync = DanceSync(() => dancers, d.song, i => disco && disco.beat(i));
  }
  function stopDance(){ if (unsync){ unsync(); unsync = null; } if (dance >= 0){ dancers.forEach(p => DANCES.forEach(x => p.classList.remove(x.cls))); dance = -1; danceBtn.textContent = '💃 Dance!'; Music.play(songFor('menu')); } }
  paintFav(); Sound.play('tap'); document.body.append(ov);
}

/* ---------- tea party ---------- */
function MonsterTeaPick(host, back){
  const A = MonsterArt, others = MonsterSaved.all().filter(x => x.id !== host.id).reverse();
  const grid = el('div', { class: 'mmGal' });
  if (!others.length) grid.append(el('p', { class: 'mmGalEmpty' }, 'Build another monster first, then they can have tea together!'));
  others.forEach(s => { const m = MonsterSaved.build(s); if (!m) return;
    const card = el('button', { class: 'mmGalCard', onclick: () => { ov.remove(); MonsterTea(host, s, back); } });
    card.innerHTML = A.draw(m); card.append(el('b', null, s.name)); grid.append(card); });
  const ov = el('div', { class: 'overlay mmGalOv' }, el('div', { class: 'panel mmGalPanel' }, el('h2', null, `☕ Who should ${host.name} invite?`), grid,
    el('button', { class: 'ghost', onclick: () => { Sound.play('tap'); ov.remove(); } }, 'Back')));
  Sound.play('tap'); document.body.append(ov);
}
/* The tea party. Each monster is drawn in its own 400x540 box; the right one is mirrored so both face the table.
   Everything a monster holds lives inside its arm, so it moves with the arm. Points below are in a monster's own units. */
const TEA_SC = .95, TEA_X = 20, TEA_Y = 40;
const teaPot = () => `<path d="M16 -22 Q-12 -22 -2 0 Q8 20 22 18" fill="none" stroke="#1d2b64" stroke-width="9" stroke-linecap="round"/>
  <path d="M118 -4 Q150 -8 160 -40" fill="none" stroke="#1d2b64" stroke-width="16" stroke-linecap="round"/><path d="M118 -4 Q150 -8 160 -40" fill="none" stroke="#7fd1ff" stroke-width="9" stroke-linecap="round"/>
  <ellipse cx="72" cy="0" rx="58" ry="48" fill="#7fd1ff" stroke="#1d2b64" stroke-width="5"/>
  <ellipse cx="72" cy="-44" rx="36" ry="10" fill="#5bb8f0" stroke="#1d2b64" stroke-width="4"/><circle cx="72" cy="-58" r="9" fill="#ffd54f" stroke="#1d2b64" stroke-width="4"/>
  <ellipse cx="52" cy="-16" rx="16" ry="10" fill="#fff" opacity=".55"/>${[50, 72, 94].map((x, i) => `<circle cx="${x}" cy="${14 + (i % 2) * 7}" r="6" fill="#ff8fab"/>`).join('')}
  <circle class="spout" cx="162" cy="-42" r="1" fill="none"/>`;
// a teacup held by its handle; the cup itself sits to the left of the handle
const teaCup = fill => `<path d="M-60 -22 h58 q-2 38 -29 40 q-27 -2 -29 -40z" fill="#fff" stroke="#1d2b64" stroke-width="4"/>
  <path d="M-56 -18 h50 q-1 ${fill ? 12 : 0} -2 ${fill ? 14 : 0} h-46 q-1 ${fill ? -2 : 0} -2 ${fill ? -14 : 0}z" class="teaFill" fill="#b5651d"/>
  <path d="M-4 -14 c16 -2 16 22 -2 22" fill="none" stroke="#1d2b64" stroke-width="5"/>`;
const rot = (x, y, deg) => { const r = deg * Math.PI / 180; return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)]; };

function MonsterTea(a, b, back){
  const A = MonsterArt, ms = [MonsterSaved.build(a), MonsterSaved.build(b)];
  const inner = svg => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');
  // scene <-> monster units (k = 1 is the mirrored monster on the right)
  const toLocal = (k, X, Y) => [((k ? 1000 - X : X) - TEA_X) / TEA_SC, (Y - TEA_Y) / TEA_SC];
  const POT = [445, 428], CUP = [[432, 476], [568, 476]];
  const tableCup = k => `<g class="tCup" id="tcup${k}" transform="translate(${CUP[k][0]} ${CUP[k][1]}) scale(${k ? -TEA_SC : TEA_SC} ${TEA_SC})"><ellipse cx="-30" cy="20" rx="42" ry="8" fill="#fff" stroke="#1d2b64" stroke-width="3"/>${teaCup(false)}</g>`;
  const mon = k => `<g class="mmTeaM" id="tm${k}"><g class="mmGig" style="animation-delay:${-k * .12}s"><svg x="${TEA_X}" y="${TEA_Y}" width="380" height="514" overflow="visible">${inner(A.draw(ms[k]))}</svg></g></g>`;
  const scene = `<svg viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid meet" class="mmTeaSvg">
    ${mon(0)}<g transform="translate(1000 0) scale(-1 1)">${mon(1)}</g>
    <path d="M140 450 H860 L900 620 H100Z" fill="#ff8fab" stroke="#1d2b64" stroke-width="4"/>
    <path d="M140 450 H860" stroke="#fff" stroke-width="8" stroke-dasharray="24 24"/>
    ${[180, 260, 340, 420, 500, 580, 660, 740, 820].map(x => `<circle cx="${x}" cy="${560 + (x % 160 ? 20 : -6)}" r="10" fill="#fff" opacity=".6"/>`).join('')}
    <g id="tpot" transform="translate(${POT[0]} ${POT[1]}) scale(${TEA_SC})">${teaPot()}</g>
    ${tableCup(0)}${tableCup(1)}
    <g id="pourG" opacity="0"><path id="stream" d="M0 0" stroke="#a0561a" stroke-width="10" stroke-linecap="round" fill="none"/>
      <path id="streamHi" d="M0 0" stroke="#e6a96b" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/>
      <g id="drops">${[0, 1, 2, 3].map(i => `<circle class="mmDrop" r="${3 - i * .4}" fill="#a0561a" style="animation-delay:${i * -.18}s"/>`).join('')}</g>
      <g id="splash"><ellipse class="mmSplash" rx="14" ry="4" fill="#c27a3a"/><circle class="mmSplashDot" cx="-12" cy="-6" r="2.5" fill="#a0561a"/><circle class="mmSplashDot" cx="13" cy="-8" r="2" fill="#a0561a" style="animation-delay:-.2s"/></g></g>
  </svg>`;
  const bubA = el('div', { class: 'mmSay l' }), bubB = el('div', { class: 'mmSay r' });
  const again = el('button', { class: 'mmBtn', onclick: () => run() }, '☕ Again!');
  const done = el('button', { class: 'mmBtn', onclick: () => { stop(); ov.remove(); Music.play(songFor('menu')); back(); } }, 'Back');
  const stageEl = el('div', { class: 'mmTeaStage' }); stageEl.innerHTML = scene;
  const ov = el('div', { class: 'mmShow mmTea' }, el('div', { class: 'mmLab' }),
    el('h2', { class: 'mmBigName' }, `${a.name} & ${b.name}'s tea party`), el('div', { class: 'mmTeaWrap' }, stageEl, bubA, bubB), el('div', { class: 'mmBtns' }, again, done));
  document.body.append(ov); Music.play('stitch-picnic');
  const q = sel => stageEl.querySelector(sel), root = q('svg'), stream = q('#stream');

  // each monster's right arm (the one nearest the table) and what it can reach
  const M = [0, 1].map(k => {
    const m = ms[k], wrap = q('#tm' + k), arm = wrap.querySelector('.mmArmR');
    const S = [m.body.sh[1][0] - 8, m.body.sh[1][1]], H = m.arms.hand, r = Math.hypot(H[0], H[1]), a0 = Math.atan2(H[1], H[0]) * 180 / Math.PI;
    const mouth = [m.body.neck[0] + m.head.mouth[0], m.body.neck[1] + 8 + m.head.mouth[1]];
    let held = null, heldBox = null;
    const api = {
      wrap, arm, S, r, mouth,
      handAt(deg){ const d = deg * Math.PI / 180; return [S[0] + r * Math.cos(d), S[1] + r * Math.sin(d)]; },
      // stand at T (monster units) with the arm pointing at angle deg; a held thing is turned to tilt
      pose(T, deg, tilt = 0){
        wrap.style.transform = `translate(${T[0] * TEA_SC}px, ${T[1] * TEA_SC}px)`;
        arm.style.transform = `rotate(${deg - a0}deg)`; api.deg = deg;
        if (heldBox) heldBox.style.transform = `rotate(${tilt - (deg - a0)}deg)`;
      },
      // move so the hand lands on point P (monster units), arm at angle deg
      reach(P, deg){ const h = api.handAt(deg); api.pose([P[0] - h[0], P[1] - h[1]], deg); },
      hold(svg, tilt = 0){
        if (held) held.remove();
        arm.insertAdjacentHTML('beforeend', `<g class="mmHeld" transform="translate(${H[0]} ${H[1]})"><g class="mmHeldBox" style="transform:rotate(${tilt - ((api.deg || a0) - a0)}deg)">${svg}</g></g>`);
        held = arm.lastElementChild; heldBox = held.firstElementChild;
      },
      drop(){ if (held) held.remove(); held = heldBox = null; },
      heldEl: () => held,
    };
    // bring the reaching arm in front of the body, so what it holds is never hidden
    const outer = arm.parentNode, top = outer.parentNode.parentNode; top.append(outer);
    arm.classList.add('mmHold'); api.pose([0, 0], a0);
    return api;
  });
  const fill = [false, false];
  let timers = [];
  const at = (ms, f) => timers.push(setTimeout(f, ms));
  const stop = () => { timers.forEach(clearTimeout); timers = []; };
  const say = (who, text) => { const bub = who ? bubB : bubA; bub.textContent = text; bub.classList.remove('show'); void bub.offsetWidth; bub.classList.add('show');
    const ms = MonsterVoice.talk(who ? 330 : 150, 4 + text.split(/[ -]/).length * 2); at(Math.max(ms, 1200) + 300, () => bub.classList.remove('show')); };
  // where the spout is right now, in scene units
  const spoutScene = () => { const c = M[0].heldEl().querySelector('.spout'), p = root.createSVGPoint(), m = c.getScreenCTM(); p.x = 162; p.y = -42;
    const sp = p.matrixTransform(m).matrixTransform(root.getScreenCTM().inverse()); return [sp.x, sp.y]; };
  const SP = [162, -42], POUR = 42, potLocal = toLocal(0, ...POT);
  // stand so the spout ends up above cup k
  const pourT = k => { const rim = toLocal(0, CUP[k][0] + (k ? 28 : -28), CUP[k][1] - 20), h = M[0].handAt(12), s = rot(SP[0], SP[1], POUR);
    return [rim[0] - (h[0] + s[0]), rim[1] - 90 - (h[1] + s[1])]; };
  const carry = (T = [0, 0]) => M[0].pose(T, 12, 0);
  const setTableCup = (k, show) => { q('#tcup' + k).style.visibility = show ? '' : 'hidden'; };
  const fillCup = k => { fill[k] = true; q(`#tcup${k} .teaFill`).outerHTML = teaCup(true).match(/<path[^>]*teaFill[^>]*>/)[0]; };
  const pourG = q('#pourG'), hi = q('#streamHi');
  // the tea leaves the spout with a little forward curl, then falls straight down into the middle of the cup
  function showStream(x, y, bottom){
    const d = `M${x} ${y} C${x + 16} ${y + 2} ${x + 12} ${y + 26} ${x + 9} ${y + 46} L${x + 9} ${bottom}`;
    stream.setAttribute('d', d); hi.setAttribute('d', d); hi.setAttribute('transform', 'translate(-3 0)');
    const len = stream.getTotalLength();
    [stream, hi].forEach(p => { p.style.transition = 'none'; p.style.strokeDasharray = len; p.style.strokeDashoffset = len; void p.getBoundingClientRect(); p.style.transition = 'stroke-dashoffset .35s ease-in'; p.style.strokeDashoffset = 0; });
    q('#drops').setAttribute('transform', `translate(${x + 9} ${y + 40})`); q('#drops').style.setProperty('--fall', `${bottom - y - 50}px`);
    q('#splash').setAttribute('transform', `translate(${x + 9} ${bottom})`);
    pourG.setAttribute('opacity', '1');
  }
  function pourInto(k, t0){
    const cupX = CUP[k][0] + (k ? 28.5 : -28.5), rimY = CUP[k][1] - 21, T = () => M[0].wrap._last;
    at(t0, () => M[0].pose(pourT(k), 12, 0));
    at(t0 + 900, () => M[0].pose(pourT(k), 12, POUR));
    // line the spout's tip up right over the cup
    at(t0 + 1800, () => { const [x, y] = spoutScene(), t = T(); M[0].pose([t[0] + (cupX - 9 - x) / TEA_SC, t[1] + (rimY - 80 - y) / TEA_SC], 12, POUR); });
    at(t0 + 2700, () => { const [x, y] = spoutScene(); showStream(x, y, rimY + 6); MonsterVoice.pour(1.5); });
    at(t0 + 3400, () => fillCup(k));
    at(t0 + 4300, () => pourG.setAttribute('opacity', '0'));
    at(t0 + 4400, () => M[0].pose(T(), 12, 0));
  }
  function sip(k, t0){
    const m = M[k], cupLocal = toLocal(k, CUP[k][0], CUP[k][1] - 4);
    at(t0, () => m.reach(cupLocal, 75));
    at(t0 + 900, () => { setTableCup(k, false); m.hold(teaCup(fill[k]), 0); });
    // lift it to the mouth
    at(t0 + 1100, () => { const d = Math.atan2(m.mouth[1] + 24 - m.S[1], m.mouth[0] + 40 - m.S[0]) * 180 / Math.PI, h = m.handAt(d); m.pose([m.mouth[0] + 40 - h[0], m.mouth[1] + 24 - h[1]], d, 0); });
    at(t0 + 2000, () => { m.pose(m.wrap._last || [0, 0], m.deg, -32); MonsterVoice.slurp(); });
    at(t0 + 2900, () => { const d = Math.atan2(m.mouth[1] + 24 - m.S[1], m.mouth[0] + 40 - m.S[0]) * 180 / Math.PI; m.pose(currentT(m), d, 0); });
    at(t0 + 3500, () => m.reach(cupLocal, 75));
    at(t0 + 4400, () => { m.drop(); setTableCup(k, true); m.pose([0, 0], 45); });
  }
  const currentT = m => { const t = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(m.wrap.style.transform); return t ? [t[1] / TEA_SC, t[2] / TEA_SC] : [0, 0]; };
  // keep the place a monster is standing when only its arm or cup changes
  M.forEach(m => { const pose = m.pose; m.pose = (T, deg, tilt) => { m.wrap._last = T; pose(T, deg, tilt); }; });
  function run(){
    stop(); again.disabled = true; pourG.setAttribute('opacity', '0');
    M.forEach((m, k) => { m.drop(); m.pose([0, 0], 45); setTableCup(k, true); fill[k] = false; q(`#tcup${k} .teaFill`).outerHTML = teaCup(false).match(/<path[^>]*teaFill[^>]*>/)[0]; });
    q('#tpot').style.visibility = '';
    const g = shuffle(GIBBER.slice());
    at(300, () => say(0, g[0]));
    at(2100, () => say(1, g[1]));
    // lean over and pick up the teapot by its handle
    at(3900, () => M[0].reach(potLocal, 60));
    at(4900, () => { q('#tpot').style.visibility = 'hidden'; M[0].hold(teaPot(), 0); });
    at(5100, () => carry([0, -10]));
    pourInto(1, 6000);
    at(10900, () => say(1, 'Oooh! ' + g[2]));
    pourInto(0, 11600);
    // put it back
    at(16400, () => M[0].reach(potLocal, 60));
    at(17300, () => { M[0].drop(); q('#tpot').style.visibility = ''; M[0].pose([0, 0], 45); });
    sip(0, 17800); sip(1, 18100);
    at(22700, () => say(0, 'Mmmm! ' + g[3]));
    at(24400, () => say(1, g[4]));
    at(26200, () => { stageEl.classList.add('giggle'); say(0, 'Hee hee hee!'); setTimeout(() => say(1, 'Ho ho ho!'), 500); });
    at(28400, () => { stageEl.classList.remove('giggle'); again.disabled = false; });
  }
  run();
}
