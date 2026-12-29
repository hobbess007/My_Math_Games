/* Background music: small original tunes played with the Web Audio API, no audio files.
   A song is a tempo plus tracks. Each track is a list of steps separated by spaces:
   a note like C5 (or a chord like C4+E4+G4), "." for a rest, "-" to hold the note before.
   Drum tracks use K kick, S snare, H hi-hat, T tick, W woodblock (joined with + to stack). */
'use strict';

const Music = (() => {
  // Recorded songs (audio/music/<id>.mp3) play when there is one; the tunes below are the backup.
  const TRACKS = new Set(['menu', 'snake', 'honeycomb', 'stitch', 'crossword', 'pyramid', 'kenken', 'target', 'balance', 'numberline', 'race', 'match', 'monster', 'kenken-farm',
    'race-shark', 'target-ship', 'numberline-sub', 'pyramid-rocket', 'snake-dragon', 'balance-rope', 'honeycomb-penguin', 'stitch-stars', 'crossword-city', 'kenken-vault', 'match-dino', 'race-volcano', 'race-moon',
    'look-snow', 'look-space', 'kenken-cave', 'balance-candy', 'honeycomb-butterfly', 'crossword-chalk', 'stitch-picnic', 'menu-night']); // extra songs for Star Shop adventures (game-look)
  let track = null; // the <audio> element playing a recorded song
  let ctx = null, master = null, bus = null, noise = null;
  let song = null, songId = null, timer = null, step = 0, nextTime = 0, rate = 1, ducked = false;

  const NOTE = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
  const freq = n => {
    const m = /^([A-G])(#|b)?(\d)$/.exec(n);
    if (!m) return null;
    const semi = NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12;
    return 440 * Math.pow(2, semi / 12);
  };

  function setup(){
    if (ctx) return true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.connect(ctx.destination);
      bus = ctx.createGain(); bus.connect(master);
      const len = ctx.sampleRate;
      noise = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      applyVolume();
      return true;
    } catch (e) { ctx = null; return false; }
  }
  function applyVolume(){
    if (track) track.volume = Settings.get('music') ? clamp(Settings.get('musicVolume') * (ducked ? .3 : 1), 0, 1) : 0;
    if (!master) return;
    const v = Settings.get('music') ? Settings.get('musicVolume') : 0;
    master.gain.setTargetAtTime(v * (ducked ? .3 : 1), ctx.currentTime, .08);
  }

  /* ---------- instruments ---------- */
  function osc(type, f, t, out){ const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(out); o.start(t); return o; }
  function env(t, peak, attack, hold, release){
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    if (hold > 0) g.gain.setValueAtTime(peak, t + attack + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + release);
    g.connect(bus);
    return { g, end: t + attack + hold + release + .05 };
  }
  const INST = {
    musicbox(f, t, d, v){ const e = env(t, .16 * v, .004, 0, 1.3); osc('sine', f, t, e.g).stop(e.end); const e2 = env(t, .04 * v, .002, 0, .4); osc('sine', f * 4, t, e2.g).stop(e2.end); },
    marimba(f, t, d, v){ const e = env(t, .2 * v, .003, 0, .45); osc('sine', f, t, e.g).stop(e.end); const e2 = env(t, .06 * v, .002, 0, .08); osc('sine', f * 4, t, e2.g).stop(e2.end); },
    pluck(f, t, d, v){ const e = env(t, .14 * v, .003, 0, .35); osc('triangle', f, t, e.g).stop(e.end); },
    keys(f, t, d, v){ const e = env(t, .12 * v, .005, Math.max(0, d - .1), .5); osc('triangle', f, t, e.g).stop(e.end); const e2 = env(t, .03 * v, .005, 0, .3); osc('sine', f * 2, t, e2.g).stop(e2.end); },
    lead(f, t, d, v){
      const e = env(t, .05 * v, .01, Math.max(0, d - .06), .08);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200; lp.connect(e.g);
      osc('square', f, t, lp).stop(e.end);
    },
    flute(f, t, d, v){
      const e = env(t, .13 * v, .05, Math.max(0, d - .1), .12);
      const o = osc('sine', f, t, e.g);
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5.5; lg.gain.value = f * .008;
      lfo.connect(lg).connect(o.frequency); lfo.start(t); lfo.stop(e.end); o.stop(e.end);
    },
    brass(f, t, d, v){
      const e = env(t, .07 * v, .03, Math.max(0, d - .08), .12);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
      lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(2600, t + .06); lp.frequency.linearRampToValueAtTime(1400, t + .25);
      lp.connect(e.g); osc('sawtooth', f, t, lp).stop(e.end); osc('sawtooth', f * 1.004, t, lp).stop(e.end);
    },
    bass(f, t, d, v){ const e = env(t, .22 * v, .01, Math.max(0, d * .8 - .05), .08); osc('triangle', f, t, e.g).stop(e.end); },
    pad(f, t, d, v){ const e = env(t, .045 * v, .15, Math.max(0, d - .3), .4); osc('triangle', f, t, e.g).stop(e.end); osc('triangle', f * 1.006, t, e.g).stop(e.end); },
  };
  function drum(k, t, v){
    if (k === 'K'){ const e = env(t, .5 * v, .002, 0, .22); const o = osc('sine', 120, t, e.g); o.frequency.exponentialRampToValueAtTime(40, t + .18); o.stop(e.end); return; }
    const src = ctx.createBufferSource(); src.buffer = noise;
    const f = ctx.createBiquadFilter();
    let e;
    if (k === 'S'){ f.type = 'bandpass'; f.frequency.value = 1800; e = env(t, .22 * v, .002, 0, .13); }
    else if (k === 'H'){ f.type = 'highpass'; f.frequency.value = 7000; e = env(t, .08 * v, .001, 0, .04); }
    else if (k === 'T'){ f.type = 'bandpass'; f.frequency.value = 5000; f.Q.value = 8; e = env(t, .35 * v, .001, 0, .03); }
    else if (k === 'W'){ const w = env(t, .25 * v, .001, 0, .07); osc('sine', 950, t, w.g).stop(w.end); return; }
    else return;
    src.connect(f).connect(e.g); src.start(t, Math.random() * .5); src.stop(e.end);
  }

  /* ---------- scheduler ---------- */
  function parse(s){
    // a track with a second part (b) plays A B A B for a longer loop
    s.tracks.forEach(tr => tr.steps = (tr.b ? [tr.p, tr.b, tr.p, tr.b].join(' ') : tr.p).trim().split(/\s+/));
    s.len = Math.max(...s.tracks.map(tr => tr.steps.length));
    return s;
  }
  function holdLen(steps, i){ let n = 1; while (n < steps.length && steps[(i + n) % steps.length] === '-') n++; return n; }
  function tick(){
    if (!song) return;
    const stepDur = 60 / (song.bpm * rate) / song.div;
    while (nextTime < ctx.currentTime + .25){
      const swing = song.swing && step % 2 === 1 ? stepDur * song.swing : 0;
      for (const tr of song.tracks){
        const i = step % tr.steps.length, tok = tr.steps[i];
        if (tok === '.' || tok === '-') continue;
        const t = nextTime + swing, v = tr.v ?? 1;
        if (tr.i === 'drums'){ tok.split('+').forEach(k => drum(k, t, v)); continue; }
        const d = holdLen(tr.steps, i) * stepDur;
        for (const n of tok.split('+')){ const f = freq(n); if (f) INST[tr.i](f, t, d, v); }
      }
      nextTime += stepDur; step++;
    }
  }

  function play(id){
    if (!Settings.get('music')){ stop(); songId = id; return; }
    if (id === songId && (timer || track)) return;
    stop(); songId = id;
    if (TRACKS.has(id)){
      track = new Audio(`audio/music/${id}.mp3`);
      track.loop = true; track.preservesPitch = true; track.playbackRate = 1;
      applyVolume();
      const mine = track;
      track.play().catch(e => { if (track === mine && e && e.name === 'NotSupportedError') playTune(id); });
      track.onerror = () => { if (track === mine) playTune(id); };
      return;
    }
    playTune(id);
  }
  function playTune(id){
    if (track){ track.pause(); track = null; }
    const s = SONGS[id] || SONGS[id.split('-')[0]]; if (!s) return;
    if (!setup()) return;
    if (ctx.state === 'suspended') ctx.resume();
    song = s.len ? s : parse(s); step = 0; rate = 1; nextTime = ctx.currentTime + .1;
    applyVolume();
    timer = setInterval(tick, 60); tick();
  }
  function stop(){
    if (track){ track.pause(); track.src = ''; track = null; }
    clearInterval(timer); timer = null; song = null;
    if (bus){ // let current notes fade, then start a fresh bus so nothing lingers
      const old = bus; old.gain.setTargetAtTime(0, ctx.currentTime, .05); setTimeout(() => old.disconnect(), 400);
      bus = ctx.createGain(); bus.connect(master);
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (track){ if (document.hidden) track.pause(); else track.play().catch(() => {}); }
    if (ctx){ document.hidden ? ctx.suspend() : ctx.resume(); }
  });

  return {
    play, stop,
    current: () => songId,
    time: () => track && !track.paused ? track.currentTime : null,
    setRate(r){ rate = r; if (track) track.playbackRate = r; },
    setVolume(){ applyVolume(); },
    duck(on){ ducked = on; applyVolume(); },
    refresh(){ applyVolume(); if (Settings.get('music')){ const id = songId; songId = null; if (id) play(id); } else { const id = songId; stop(); songId = id; } },
  };
})();

/* ---------- the tunes (all original) ---------- */
const bars = (...b) => b.join(' ');
const SONGS = {
  // Menu: a bright, happy theme in C major
  menu: { bpm: 112, div: 2, tracks: [
    { i: 'musicbox', p: bars(
      'C5 . E5 . G5 . E5 .', 'F5 . A5 . G5 - - .', 'E5 . C5 . D5 . E5 .', 'D5 - - . G4 . . .',
      'C5 . E5 . G5 . C6 .', 'B5 . A5 . G5 - - .', 'A5 . F5 . E5 . D5 .', 'C5 - - - . . . .') },
    { i: 'bass', p: bars('C3 - - - G2 - - -', 'F2 - - - C3 - - -', 'A2 - - - E2 - - -', 'G2 - - - G2 - - -',
      'C3 - - - E3 - - -', 'G2 - - - E2 - - -', 'F2 - - - G2 - - -', 'C3 - - - C3 - - -'), v: .9 },
    { i: 'drums', p: 'K . H . S . H . K . H . S . H H', v: .7 },
  ] },
  // Snake: bouncy jungle marimba
  snake: { bpm: 118, div: 4, tracks: [
    { i: 'marimba', p: bars(
      'G4 . B4 . D5 . B4 . A4 . G4 . E4 . G4 .', 'G4 . B4 . D5 . E5 . D5 . B4 . A4 - - -',
      'C5 . E5 . G5 . E5 . D5 . C5 . A4 . C5 .', 'B4 . G4 . A4 . F#4 . G4 - - - . . . .'), b: bars('E5 . D5 . B4 . G4 . A4 . B4 . D5 . . .', 'E5 . G5 . E5 . D5 . B4 - - - . . . .', 'C5 . B4 . A4 . G4 . A4 . B4 . C5 . D5 .', 'D5 . . . D5 . E5 . D5 - - - . . . .') },
    { i: 'marimba', p: bars('G3 . . G3 . . D4 . G3 . . G3 . . D4 .', 'G3 . . G3 . . D4 . D3 . . D3 . . A3 .',
      'C3 . . C3 . . G3 . A2 . . A2 . . E3 .', 'D3 . . D3 . . A3 . G3 . . . D3 . . .'), b: bars('C3 . . C3 . . G3 . C3 . . C3 . . G3 .', 'E3 . . E3 . . B3 . E3 . . E3 . . B3 .', 'A2 . . A2 . . E3 . A2 . . A2 . . E3 .', 'D3 . . D3 . . A3 . D3 . . D3 . . A3 .'), v: .7 },
    { i: 'drums', p: 'K . W . . W K . S . W . K W . W', v: .55 },
  ] },
  // Honeycomb: light, buzzy plucks in F major
  honeycomb: { bpm: 128, div: 4, tracks: [
    { i: 'pluck', p: bars(
      'F5 E5 F5 . C5 . A4 . C5 D5 C5 . A4 . F4 .', 'G4 A4 Bb4 . D5 . Bb4 . A4 . G4 . C5 - - .',
      'F5 E5 F5 . A5 . F5 . G5 F5 E5 . D5 . C5 .', 'Bb4 . A4 . G4 . C5 . F4 - - - . . . .'), b: bars('A5 . G5 . F5 . G5 . A5 . C6 . A5 . . .', 'G5 . F5 . E5 . F5 . G5 - - - . . . .', 'F5 . E5 . D5 . E5 . F5 . A5 . G5 . F5 .', 'E5 . D5 . E5 . G5 . C5 - - - . . . .') },
    { i: 'lead', p: bars('F3 . . . F3 . . . F3 . . . F3 . . .', 'Bb2 . . . Bb2 . . . C3 . . . C3 . . .',
      'F3 . . . F3 . . . D3 . . . D3 . . .', 'Bb2 . . . C3 . . . F3 . . . . . . .'), b: bars('D3 . . . D3 . . . D3 . . . D3 . . .', 'C3 . . . C3 . . . C3 . . . C3 . . .', 'Bb2 . . . Bb2 . . . Bb2 . . . Bb2 . . .', 'C3 . . . C3 . . . C3 . . . . . . .'), v: .5 },
    { i: 'drums', p: 'K . H H . . H . K . H H . . H .', v: .45 },
  ] },
  // Cross Stitch: a gentle music-box waltz (3/4)
  stitch: { bpm: 100, div: 2, tracks: [
    { i: 'musicbox', p: bars(
      'E5 - D5 - C5 -', 'G5 - - - E5 -', 'F5 - E5 - D5 -', 'C5 - - - - -',
      'D5 - E5 - F5 -', 'A5 - - - G5 -', 'F5 - D5 - B4 -', 'C5 - - - - -'), b: bars('G5 - F5 - E5 -', 'D5 - - - C5 -', 'A4 - B4 - C5 -', 'E5 - - - D5 -', 'G5 - F5 - E5 -', 'D5 - E5 - F5 -', 'E5 - D5 - B4 -', 'C5 - - - - -') },
    { i: 'keys', p: bars('C3 . E4+G4 . E4+G4 .', 'C3 . E4+G4 . E4+G4 .', 'G2 . F4+B4 . F4+B4 .', 'C3 . E4+G4 . E4+G4 .',
      'G2 . F4+B4 . F4+B4 .', 'F2 . F4+A4 . F4+A4 .', 'G2 . F4+B4 . F4+B4 .', 'C3 . E4+G4 . . .'), b: bars('C3 . E4+G4 . E4+G4 .', 'G2 . F4+B4 . F4+B4 .', 'F2 . F4+A4 . F4+A4 .', 'G2 . F4+B4 . F4+B4 .', 'C3 . E4+G4 . E4+G4 .', 'G2 . F4+B4 . F4+B4 .', 'G2 . F4+B4 . F4+B4 .', 'C3 . E4+G4 . . .'), v: .55 },
  ] },
  // Crossword: calm thinking music
  crossword: { bpm: 84, div: 2, tracks: [
    { i: 'flute', p: bars('E5 - - - D5 - C5 -', 'D5 - - - G4 - - -', 'C5 - - - E5 - G5 -', 'F5 - - - E5 - - -',
      'A4 - - - C5 - E5 -', 'D5 - - - B4 - G4 -', 'C5 - D5 - E5 - D5 -', 'C5 - - - - - - -'), v: .7 },
    { i: 'pad', p: bars('C4+E4+G4 - - - - - - -', 'B3+D4+G4 - - - - - - -', 'A3+C4+E4 - - - - - - -', 'F3+A3+C4 - - - - - - -',
      'A3+C4+E4 - - - - - - -', 'G3+B3+D4 - - - - - - -', 'F3+A3+C4 - - - G3+B3+D4 - - -', 'C4+E4+G4 - - - - - - -') },
    { i: 'bass', p: bars('C3 - - - . . . .', 'G2 - - - . . . .', 'A2 - - - . . . .', 'F2 - - - . . . .',
      'A2 - - - . . . .', 'G2 - - - . . . .', 'F2 - - - G2 - - -', 'C3 - - - . . . .'), v: .6 },
  ] },
  // Pyramid: desert tune on a D scale with an Egyptian flavour (D Eb F# G A Bb C)
  pyramid: { bpm: 104, div: 4, tracks: [
    { i: 'pluck', p: bars('D5 . Eb5 . F#5 . G5 . A5 - - . G5 . F#5 .', 'G5 . F#5 . Eb5 . D5 . Eb5 - - - . . . .',
      'A4 . Bb4 . C5 . Bb4 . A4 . G4 . F#4 . G4 .', 'A4 . Bb4 . A4 . G4 . F#4 . Eb4 . D4 - - -'), b: bars('G5 . A5 . Bb5 . A5 . G5 . F#5 . G5 - - .', 'Eb5 . D5 . C5 . D5 . Eb5 . D5 . C5 - - .', 'D5 . C5 . Bb4 . A4 . G4 . A4 . Bb4 . C5 .', 'D5 - - - Eb5 . D5 . C5 . Bb4 . A4 - - -') },
    { i: 'pad', p: bars('D3+A3 - - - - - - - - - - - - - - -', 'C3+G3 - - - - - - - - - - - - - - -',
      'D3+A3 - - - - - - - - - - - - - - -', 'D3+A3 - - - - - - - C3+G3 - - - - - - -'), b: bars('G3+D4 - - - - - - - - - - - - - - -', 'C3+G3 - - - - - - - - - - - - - - -', 'G3+D4 - - - - - - - D3+A3 - - - - - - -', 'D3+A3 - - - - - - - - - - - - - - -'), v: 1.3 },
    { i: 'drums', p: 'K . . W . . W . S . . W . W . .', v: .55 },
  ] },
  // KenKen: a mysterious puzzle-box tune in A minor
  kenken: { bpm: 96, div: 4, tracks: [
    { i: 'musicbox', p: bars('A4 . C5 . E5 . A5 . G#5 . E5 . B4 . E5 .', 'F5 . E5 . D5 . C5 . B4 - - - G#4 . . .',
      'A4 . C5 . E5 . A5 . B5 . A5 . G#5 . E5 .', 'F5 . D5 . B4 . G#4 . A4 - - - . . . .'), b: bars('C5 . E5 . G5 . C6 . B5 . G5 . E5 . G5 .', 'A5 . F5 . D5 . F5 . E5 - - - . . . .', 'D5 . F5 . A5 . D6 . C6 . A5 . F5 . A5 .', 'G#5 . E5 . B4 . D5 . C5 - B4 - A4 - - -') },
    { i: 'pad', p: bars('A2+E3 - - - - - - - E3+G#3 - - - - - - -', 'D3+F3 - - - - - - - E3+G#3 - - - - - - -',
      'A2+E3 - - - - - - - E3+B3 - - - - - - -', 'D3+F3 - - - - - - - A2+E3 - - - - - - -'), b: bars('C3+G3 - - - - - - - E3+G3 - - - - - - -', 'D3+F3 - - - - - - - E3+G#3 - - - - - - -', 'D3+F3 - - - - - - - D3+A3 - - - - - - -', 'E3+G#3 - - - - - - - A2+E3 - - - - - - -') },
    { i: 'drums', p: 'T . . . T . . . T . . . T . T .', v: .5 },
  ] },
  // Target Number: a medieval fanfare
  target: { bpm: 116, div: 4, tracks: [
    { i: 'brass', p: bars('C4 . . C4 G4 - - - E4 - G4 - C5 - - -', 'A4 - G4 - F4 - E4 - D4 - - - G4 - - -',
      'C4 . . C4 G4 - - - E4 - G4 - C5 - - -', 'D5 - C5 - B4 - D5 - C5 - - - . . . .'), b: bars('E4 - - E4 G4 - - - C5 - B4 - A4 - - -', 'F4 - A4 - C5 - A4 - G4 - - - . . . .', 'E4 - - E4 G4 - - - C5 - E5 - G5 - - -', 'F5 - E5 - D5 - B4 - C5 - - - . . . .') },
    { i: 'bass', p: bars('C3 - - - C3 - - - C3 - - - E3 - - -', 'F2 - - - F2 - - - G2 - - - G2 - - -',
      'C3 - - - C3 - - - A2 - - - A2 - - -', 'G2 - - - G2 - - - C3 - - - . . . .'), b: bars('C3 - - - C3 - - - F2 - - - F2 - - -', 'F2 - - - F2 - - - C3 - - - C3 - - -', 'C3 - - - E3 - - - A2 - - - E3 - - -', 'F2 - - - G2 - - - C3 - - - . . . .'), v: .8 },
    { i: 'drums', p: 'K . S S K . S . K . S S K S S S', v: .55 },
  ] },
  // Balance Scale: tick-tock clockwork
  balance: { bpm: 108, div: 4, tracks: [
    { i: 'pluck', p: bars('C5 . G4 . C5 . G4 . D5 . G4 . E5 . G4 .', 'F5 . A4 . E5 . A4 . D5 . G4 . B4 . G4 .',
      'C5 . G4 . E5 . G4 . G5 . E5 . C5 . E5 .', 'D5 . B4 . G4 . B4 . C5 . . . . . . .'), b: bars('A4 . E4 . A4 . E4 . B4 . E4 . C5 . E4 .', 'D5 . F4 . C5 . F4 . B4 . E4 . G#4 . E4 .', 'A4 . E4 . C5 . E4 . E5 . C5 . A4 . C5 .', 'B4 . G4 . D5 . B4 . G4 . . . . . . .') },
    { i: 'bass', p: bars('C3 . . . G2 . . . C3 . . . G2 . . .', 'F2 . . . A2 . . . G2 . . . G2 . . .',
      'C3 . . . G2 . . . E3 . . . C3 . . .', 'G2 . . . G2 . . . C3 . . . . . . .'), b: bars('A2 . . . E2 . . . A2 . . . E2 . . .', 'D3 . . . F2 . . . E2 . . . E2 . . .', 'A2 . . . E2 . . . C3 . . . A2 . . .', 'G2 . . . G2 . . . G2 . . . . . . .'), v: .7 },
    { i: 'drums', p: 'T . . . W . . . T . . . W . . .', v: .6 },
  ] },
  // Number Line: a sea-shanty treasure hunt in D minor (6/8 feel)
  numberline: { bpm: 92, div: 3, tracks: [
    { i: 'lead', p: bars('A4 - D5 D5 - E5', 'F5 - E5 D5 - C5', 'Bb4 - Bb4 A4 - G4', 'A4 - - - - -',
      'A4 - D5 D5 - E5', 'F5 - G5 A5 - F5', 'E5 - C5 A4 - E5', 'D5 - - - - -'), b: bars('C5 - C5 C5 - D5', 'E5 - D5 C5 - A4', 'Bb4 - A4 G4 - A4', 'F4 - - - - -', 'A4 - D5 D5 - E5', 'F5 - E5 F5 - G5', 'A5 - G5 E5 - C#5', 'D5 - - - - -'), v: 1.1 },
    { i: 'bass', p: bars('D3 . A2 D3 . A2', 'D3 . A2 F3 . A2', 'G2 . D3 G2 . D3', 'A2 . E3 A2 . C#3',
      'D3 . A2 D3 . A2', 'D3 . A2 F3 . A2', 'A2 . E3 A2 . C#3', 'D3 . A2 D3 . .'), b: bars('C3 . G2 C3 . G2', 'C3 . G2 F2 . C3', 'G2 . D3 G2 . D3', 'F2 . C3 F2 . C3', 'D3 . A2 D3 . A2', 'D3 . A2 Bb2 . F3', 'A2 . E3 A2 . C#3', 'D3 . A2 D3 . .'), v: .8 },
    { i: 'drums', p: 'K . H S . H', v: .45 },
  ] },
  // Race Car: a fast, driving tune (it speeds up near the finish)
  race: { bpm: 150, div: 4, tracks: [
    { i: 'lead', p: bars('E5 . E5 . G5 . E5 . A5 . G5 . E5 . D5 .', 'C5 . C5 . E5 . C5 . D5 - - - B4 . . .',
      'E5 . E5 . G5 . E5 . A5 . B5 . C6 . B5 .', 'A5 . G5 . E5 . D5 . E5 - - - . . . .'), b: bars('C5 . C5 . D5 . E5 . G5 . E5 . D5 . C5 .', 'D5 . D5 . E5 . F5 . E5 - - - . . . .', 'C5 . C5 . D5 . E5 . G5 . A5 . B5 . C6 .', 'B5 . A5 . G5 . E5 . A5 - - - . . . .') },
    { i: 'bass', p: bars('A2 A2 A3 A2 A2 A2 A3 A2 A2 A2 A3 A2 G2 G2 G3 G2', 'F2 F2 F3 F2 F2 F2 F3 F2 G2 G2 G3 G2 G2 G2 G3 G2',
      'A2 A2 A3 A2 A2 A2 A3 A2 F2 F2 F3 F2 F2 F2 F3 F2', 'D3 D3 D4 D3 D3 D3 D4 D3 E3 E3 E4 E3 E3 E3 E4 E3'), b: bars('F2 F2 F3 F2 F2 F2 F3 F2 C3 C3 C4 C3 C3 C3 C4 C3', 'G2 G2 G3 G2 G2 G2 G3 G2 C3 C3 C4 C3 C3 C3 C4 C3', 'F2 F2 F3 F2 F2 F2 F3 F2 G2 G2 G3 G2 G2 G2 G3 G2', 'E3 E3 E4 E3 E3 E3 E4 E3 A2 A2 A3 A2 A2 A2 A3 A2'), v: .7 },
    { i: 'drums', p: 'K H S H K H S H K H S H K S S S', v: .6 },
  ] },
  // Times Table Match: a jazzy card-table shuffle (swing)
  match: { bpm: 120, div: 2, swing: .33, tracks: [
    { i: 'keys', p: bars('E5 G5 A5 . G5 E5 D5 .', 'C5 D5 E5 G5 - - . .', 'A5 G5 E5 . D5 C5 A4 .', 'C5 - - . . . . .',
      'E5 G5 A5 . C6 A5 G5 .', 'E5 D5 C5 D5 - - . .', 'E5 . D5 . C5 . A4 .', 'C5 - - - . . . .'), b: bars('A5 . G5 . E5 G5 A5 .', 'C6 - A5 . G5 - . .', 'F5 E5 D5 . C5 D5 E5 .', 'G5 - - . . . . .', 'A5 . G5 . E5 G5 A5 .', 'C6 - D6 . C6 - A5 .', 'G5 E5 D5 C5 D5 . E5 .', 'C5 - - - . . . .') },
    { i: 'bass', p: bars('C3 E3 G3 A3 C3 E3 G3 A3', 'F2 A2 C3 D3 F2 A2 C3 D3', 'C3 E3 G3 A3 A2 C3 E3 G3', 'D3 F3 G2 B2 C3 E3 G3 E3',
      'C3 E3 G3 A3 C3 E3 G3 A3', 'F2 A2 C3 D3 F2 A2 C3 D3', 'D3 F3 A3 F3 G2 B2 D3 B2', 'C3 E3 G3 E3 C3 . . .'), b: bars('F2 A2 C3 D3 F2 A2 C3 D3', 'F2 A2 C3 D3 F2 A2 C3 D3', 'D3 F3 A3 F3 D3 F3 A3 F3', 'G2 B2 D3 B2 G2 B2 D3 B2', 'F2 A2 C3 D3 F2 A2 C3 D3', 'A2 C3 E3 G3 A2 C3 E3 G3', 'D3 F3 G2 B2 G2 B2 D3 B2', 'C3 E3 G3 E3 C3 . . .'), v: .8 },
    { i: 'drums', p: 'K H S H K H S H', v: .45 },
  ] },
};
