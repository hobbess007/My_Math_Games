/* My Math Games: shared helpers used by every game. */
'use strict';

const MMG = { games: [] };

/* ---------- small DOM + random helpers ---------- */
const $ = id => document.getElementById(id);
function el(tag, attrs, ...kids){
  const n = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)){
    if (k === 'class') n.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(n.style, v);
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) n.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null) n.append(k.nodeType ? k : document.createTextNode(k));
  return n;
}
const SVGNS = 'http://www.w3.org/2000/svg';
function svg(tag, attrs, ...kids){
  const n = document.createElementNS(SVGNS, tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)){
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null) n.append(k.nodeType ? k : document.createTextNode(k));
  return n;
}
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
// true on phones (short side under 520px); tablets are never matched
const isPhone = () => matchMedia('(max-width:520px),(max-height:520px)').matches;
function shuffle(arr){ for (let i = arr.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = n => n.toLocaleString('en-US');

/* ---------- saved data ---------- */
const Store = (() => {
  const KEY = 'my-math-games';
  let mem = {};
  try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} };
  return { get: (k, d) => (k in mem ? mem[k] : d), set: (k, v) => { mem[k] = v; save(); } };
})();

const DEFAULTS = {
  ops: { add: true, sub: true, mul: true, div: true },        // Snake, Cross Stitch, Crossword, Race Car
  balanceOps: { add: true, sub: true, mul: true, div: true }, // Balance Scale only
  voiceName: '',              // empty = pick the most natural voice automatically
  tables: [2, 3, 4, 5, 6, 7, 8, 9, 10],
  snakeSpeed: 'slow',
  raceLength: 10,
  sound: true,
  music: true,
  musicVolume: 0.4,
  voice: true,
};
const Settings = {
  get(k){ const s = Store.get('settings', {}); return k in s ? s[k] : structuredClone(DEFAULTS[k]); },
  set(k, v){ const s = Store.get('settings', {}); s[k] = v; Store.set('settings', s); },
};
// 2026-12-23: music volume goes back to the 40% default once, even if it was changed before
if (!Store.get('volume40', false)){ const s = Store.get('settings', {}); delete s.musicVolume; Store.set('settings', s); Store.set('volume40', true); }
const Stars = {
  get(id){ return Store.get('stars', {})[id] || 0; },
  add(id, n){ const s = Store.get('stars', {}); s[id] = (s[id] || 0) + n; Store.set('stars', s); },
  total(){ return Object.values(Store.get('stars', {})).reduce((a, b) => a + b, 0); },
  reset(){ Store.set('stars', {}); },
};

/* ---------- sound + voice + toast ---------- */
const Sound = (() => {
  let ctx;
  function tone(freq, start, dur, type = 'sine', vol = 0.15){
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, ctx.currentTime + start);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
    o.connect(g).connect(ctx.destination);
    o.start(ctx.currentTime + start); o.stop(ctx.currentTime + start + dur + 0.05);
  }
  function play(kind){
    if (!Settings.get('sound')) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      if (kind === 'good'){ tone(660, 0, .12); tone(880, .1, .18); }
      else if (kind === 'great'){ tone(523, 0, .12); tone(659, .1, .12); tone(784, .2, .12); tone(1047, .3, .3); }
      else if (kind === 'bad'){ tone(220, 0, .25, 'triangle', .12); }
      else if (kind === 'tap'){ tone(520, 0, .05, 'sine', .06); }
      else if (kind === 'eat'){ tone(400, 0, .06); tone(800, .05, .08); }
      else if (kind === 'crowd') crowd();
    } catch (e) {}
  }
  // a crowd cheering: a swelling "yaaay" made of filtered noise, with lots of hands clapping
  function noise(dur){ const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
  function crowd(){
    const t = ctx.currentTime, roar = ctx.createBufferSource(); roar.buffer = noise(2.4);
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(1100, t + .6); f.frequency.linearRampToValueAtTime(800, t + 2.2); f.Q.value = .9;
    const g = ctx.createGain(); g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.22, t + .35); g.gain.setValueAtTime(.22, t + 1.1); g.gain.exponentialRampToValueAtTime(.001, t + 2.3);
    roar.connect(f).connect(g).connect(ctx.destination); roar.start(t); roar.stop(t + 2.4);
    // "woo!" voices: a few rising whistly tones inside the roar
    for (let k = 0; k < 4; k++){
      const o = ctx.createOscillator(), og = ctx.createGain(), s = t + .1 + Math.random() * .6, base = 500 + Math.random() * 300;
      o.type = 'triangle'; o.frequency.setValueAtTime(base, s); o.frequency.exponentialRampToValueAtTime(base * 1.6, s + .35); o.frequency.exponentialRampToValueAtTime(base * 1.2, s + .7);
      og.gain.setValueAtTime(.001, s); og.gain.exponentialRampToValueAtTime(.035, s + .08); og.gain.exponentialRampToValueAtTime(.001, s + .75);
      o.connect(og).connect(ctx.destination); o.start(s); o.stop(s + .8);
    }
    // claps: short bright bursts of noise at random times
    const clap = noise(.05);
    for (let k = 0; k < 40; k++){
      const s = t + .05 + Math.random() * 1.9, src = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), cg = ctx.createGain();
      src.buffer = clap; hp.type = 'bandpass'; hp.frequency.value = 1200 + Math.random() * 1400; hp.Q.value = 1.2;
      cg.gain.setValueAtTime(.18 * (1 - (s - t) / 2.4), s); cg.gain.exponentialRampToValueAtTime(.001, s + .045);
      src.connect(hp).connect(cg).connect(ctx.destination); src.start(s); src.stop(s + .05);
    }
  }
  return { play };
})();
/* Voices: prefer natural-sounding English voices over the robotic defaults. */
function englishVoices(){
  try { return speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang) || v.lang === 'en'); } catch (e) { return []; }
}
function voiceScore(v){
  const n = v.name.toLowerCase();
  let s = 0;
  if (/natural|neural|online|enhanced|premium|wavenet/.test(n)) s += 50;
  if (/google/.test(n)) s += 30;
  if (/samantha|aria|jenny|ava|allison|zoe|serena|libby|sonia|emma/.test(n)) s += 20;
  if (/en[-_]us/i.test(v.lang)) s += 10; else if (/en[-_](gb|au|ca)/i.test(v.lang)) s += 5;
  if (/compact|espeak|robot|zarvox|whisper|novelty/.test(n)) s -= 60;
  if (!v.localService) s += 5;
  return s;
}
function bestVoice(){
  const vs = englishVoices();
  if (!vs.length) return null;
  const want = Settings.get('voiceName');
  return vs.find(v => v.name === want) || vs.slice().sort((a, b) => voiceScore(b) - voiceScore(a))[0];
}
try { speechSynthesis.getVoices(); speechSynthesis.addEventListener('voiceschanged', () => speechSynthesis.getVoices()); } catch (e) {}
/* Spoken feedback. Fixed praise lines play recorded clips (audio/voice/*.mp3) in one natural voice.
   Lines with changing numbers, like "6 × 7 = 42", use the device's text-to-speech.
   Pass an array to say several lines in a row. */
const VOICE_CLIPS = new Set(["awesome", "amazing", "super-star", "fantastic", "wow", "perfect", "great-job", "nice-work", "well-done", "good-thinking", "nice-try", "almost", "keep-going", "try-again", "good-effort", "check-the-red-boxes", "not-quite-check-the-red-ones", "something-does-not-fit-yet", "check-the-red-bricks", "bullseye", "right-on", "amazing-estimate", "great-estimate", "so-close", "nice-one", "good-try-see-where-it-goes", "right-on-target", "perfect-shot", "too-heavy", "too-light", "you-made-a-heart", "you-made-a-house", "you-made-a-tree", "you-made-a-sword", "you-made-a-diamond", "you-made-a-race-car", "you-made-a-rocket", "you-made-an-apple", "you-made-a-sun"].concat(typeof END_CLIPS !== 'undefined' ? END_CLIPS : []));
const clipSlug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const clipCache = {};
let sayToken = 0, sayAudio = null;
function say(parts){
  if (!Settings.get('voice')) return;
  const my = ++sayToken;
  try { speechSynthesis.cancel(); } catch (e) {}
  if (sayAudio){ sayAudio.pause(); sayAudio = null; }
  const queue = (Array.isArray(parts) ? parts : [parts]).filter(Boolean);
  const done = () => { if (my === sayToken && typeof Music !== 'undefined') Music.duck(false); };
  if (typeof Music !== 'undefined') Music.duck(true);
  const next = () => {
    if (my !== sayToken) return;
    const text = queue.shift();
    if (text == null) return done();
    const slug = clipSlug(text);
    if (VOICE_CLIPS.has(slug)){
      const a = clipCache[slug] || (clipCache[slug] = new Audio(`audio/voice/${slug}.mp3`));
      a.currentTime = 0; sayAudio = a;
      let fell = false; const fallback = () => { if (!fell){ fell = true; tts(text); } };   // clip not saved yet and no internet: use the tablet's voice
      a.onended = next; a.onerror = fallback;
      a.play().catch(fallback);
      return;
    }
    tts(text);
  };
  const tts = text => {
    if (my !== sayToken) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      const v = bestVoice();
      if (v){ u.voice = v; u.lang = v.lang; }
      u.rate = 0.92; u.pitch = 1.05;
      u.onend = u.onerror = next;
      speechSynthesis.speak(u);
    } catch (e) { next(); }
  };
  next();
  setTimeout(done, 8000);
}
let toastTimer;
function toast(text, kind = 'great', ms = 1300){
  const t = $('toast');
  t.textContent = text; t.className = 'show ' + kind;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.className = kind, ms);
}
const PRAISE = {
  great: ['Awesome!', 'Amazing!', 'Super star!', 'Fantastic!', 'Wow!', 'Perfect!'],
  good: ['Great job!', 'Nice work!', 'Well done!', 'Good thinking!'],
  try: ['Nice try!', 'Almost!', 'Keep going!', 'Try again!'],
};
/* ---------- celebrations: a star burst where the child tapped, and a star that flies to the counter ---------- */
let lastTap = null, cheerAt = null;
document.addEventListener('pointerdown', e => { lastTap = [e.clientX, e.clientY]; }, true);
function burst(x, y, opts = {}){
  const n = opts.n || 12, dist = opts.dist || 90;
  const colors = opts.colors || ['#ffd600', '#ff9800', '#e53935', '#43a047', '#1e88e5', '#ab47bc'];
  for (let i = 0; i < n; i++){
    const a = i / n * Math.PI * 2 + Math.random() * .4, d = dist * (.7 + Math.random() * .5);
    const s = el('div', { class: 'fxStar', style: { left: x + 'px', top: y + 'px', color: colors[i % colors.length] } }, opts.char || '★');
    s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
    document.body.append(s); setTimeout(() => s.remove(), 900);
  }
}
function starToCounter(x, y){
  const t = document.getElementById('gameInfo'); if (!t || !t.offsetParent) return;
  const r = t.getBoundingClientRect();
  const s = el('div', { class: 'fxFly', style: { left: x + 'px', top: y + 'px' } }, '★');
  s.style.setProperty('--tx', (r.left + r.width / 2 - x) + 'px'); s.style.setProperty('--ty', (r.top + r.height / 2 - y) + 'px');
  document.body.append(s);
  setTimeout(() => { s.remove(); pop(t); }, 700);
}
function centerOf(node){ const r = node.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
function celebrateAt(kind){
  const st = document.getElementById('stage');
  let pt = cheerAt || lastTap;
  if (!pt && st){ const r = st.getBoundingClientRect(); pt = [r.left + r.width / 2, r.top + r.height / 2]; }
  cheerAt = null;
  if (!pt) return;
  burst(pt[0], pt[1], { n: kind === 'great' ? 16 : 10, dist: kind === 'great' ? 120 : 80 });
  starToCounter(pt[0], pt[1]);
}
function cheer(kind = 'great', text){
  const msg = text || pick(PRAISE[kind]);
  toast(msg, kind); say(msg); Sound.play(kind === 'try' ? 'bad' : kind === 'great' ? 'great' : 'good');
  if (kind !== 'try') celebrateAt(kind);
  return msg;
}
function shake(node){ node.classList.remove('shake'); void node.offsetWidth; node.classList.add('shake'); }
function pop(node){ node.classList.remove('pop'); void node.offsetWidth; node.classList.add('pop'); }

/* ---------- math problems ---------- */
const OPS = {
  add: { sym: '+', f: (a, b) => a + b },
  sub: { sym: '−', f: (a, b) => a - b },
  mul: { sym: '×', f: (a, b) => a * b },
  div: { sym: '÷', f: (a, b) => a / b },
};
const OP_KEYS = ['add', 'sub', 'mul', 'div'];
function enabledOps(which = 'ops'){
  const o = Settings.get(which);
  const list = OP_KEYS.filter(k => o[k]);
  return list.length ? list : ['add'];
}
/* A problem a op b = ans sized for level 1 (easy), 2 (medium) or 3 (hard). */
function makeProblem(level, ops){
  const op = pick(ops);
  let a, b;
  if (op === 'add'){
    if (level === 1){ a = rint(1, 9); b = rint(1, 9); }
    else if (level === 2){ a = rint(10, 60); b = rint(2, 30); }
    else { a = rint(15, 99); b = rint(11, 99); }
  } else if (op === 'sub'){
    if (level === 1){ a = rint(3, 18); b = rint(1, Math.min(9, a - 1)); }
    else if (level === 2){ a = rint(20, 99); b = rint(2, 19); }
    else { a = rint(40, 99); b = rint(11, a - 5); }
  } else if (op === 'mul'){
    if (level === 1){ a = pick([2, 5, 10]); b = rint(1, 10); }
    else if (level === 2){ a = rint(2, 9); b = rint(2, 9); }
    else { a = rint(3, 9); b = rint(6, 12); }
    if (Math.random() < .5) [a, b] = [b, a];
  } else {
    const d = level === 1 ? rint(2, 3) : level === 2 ? rint(2, 5) : rint(2, 9);
    const q = level === 3 ? rint(2, 12) : rint(1, 10);
    a = d * q; b = d;
  }
  return { a, b, op, ans: OPS[op].f(a, b), text: `${a} ${OPS[op].sym} ${b}` };
}
/* A problem whose answer is exactly t, using one of the given ops. */
function problemFor(t, level, ops){
  const tries = shuffle(ops.slice());
  for (const op of tries){
    if (op === 'add' && t >= 2){ const a = rint(1, t - 1); return { a, b: t - a, op, ans: t, text: `${a} + ${t - a}` }; }
    if (op === 'sub'){ const b = rint(1, level === 1 ? 9 : level === 2 ? 25 : 60); return { a: t + b, b, op, ans: t, text: `${t + b} − ${b}` }; }
    if (op === 'mul'){
      const f = [];
      for (let d = 2; d <= 9; d++) if (t % d === 0 && t / d >= 2 && t / d <= (level === 3 ? 12 : 10)) f.push(d);
      if (f.length){ const d = pick(f); return { a: t / d, b: d, op, ans: t, text: Math.random() < .5 ? `${t / d} × ${d}` : `${d} × ${t / d}` }; }
    }
    if (op === 'div'){
      const d = level === 1 ? rint(2, 3) : level === 2 ? rint(2, 5) : rint(2, 9);
      if (t <= (level === 1 ? 10 : level === 2 ? 20 : 30)) return { a: t * d, b: d, op, ans: t, text: `${t * d} ÷ ${d}` };
    }
  }
  const a = rint(0, t); return { a, b: t - a, op: 'add', ans: t, text: `${a} + ${t - a}` };
}

/* ---------- on-screen number keypad ---------- */
function Keypad({ onInput, onEnter, max = 5 }){
  let val = '';
  const node = el('div', { class: 'keypad' });
  const press = k => {
    Sound.play('tap');
    if (k === 'del') val = val.slice(0, -1);
    else if (k === 'ok'){ if (val !== '') onEnter && onEnter(+val); return; }
    else if (val.length < max) val = (val === '0' ? '' : val) + k;
    onInput && onInput(val);
  };
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'].forEach(k =>
    node.append(el('button', { class: k, 'aria-label': k === 'del' ? 'Erase' : k === 'ok' ? 'Check' : k, onclick: () => press(k) },
      k === 'del' ? '⌫' : k === 'ok' ? '✔' : k)));
  const onKey = e => {
    if (!node.isConnected) return document.removeEventListener('keydown', onKey);
    if (/^\d$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('del');
    else if (e.key === 'Enter') press('ok');
  };
  document.addEventListener('keydown', onKey);
  return { node, clear(){ val = ''; onInput && onInput(val); }, set(v){ val = String(v); }, get value(){ return val; } };
}

/* stars for a round from mistakes made: 0-1 → 3, 2-3 → 2, more → 1 */
function starsFromMistakes(m, okay = 1, fine = 3){ return m <= okay ? 3 : m <= fine ? 2 : 1; }
