/* Addition Pyramid: each brick is the sum of the two bricks under it. */
'use strict';

MMG.games.push({
  id: 'pyramid', name: 'Addition Pyramid', icon: '🧱', color: '#ffd3b0',
  desc: 'Each brick is the sum of the two bricks below it.',
  help: 'Add the two bricks side by side to get the brick on top of them. Some bricks are missing. Sometimes you add, and sometimes you need to subtract to find a bottom brick! Tap a missing brick, type the number, then press Check.',
  levels: [['Easy', '3 rows, small numbers'], ['Medium', '4 rows'], ['Hard', '5 rows, bigger numbers']],
  start(stage, ctx){
    const L = ctx.level;
    const R = L + 2;
    const [lo, hi] = L === 1 ? [1, 6] : L === 2 ? [1, 10] : [2, 15];
    const v = [Array.from({ length: R }, () => rint(lo, hi))];
    for (let r = 1; r < R; r++) v.push(v[r - 1].slice(0, -1).map((x, i) => x + v[r - 1][i + 1]));
    const all = []; for (let r = 0; r < R; r++) for (let i = 0; i < R - r; i++) all.push(`${r},${i}`);
    const count = L === 1 ? 3 : L === 2 ? 5 : 8;

    const solveRounds = hidden => {
      const unk = new Set(hidden); let rounds = 0, changed = true;
      while (unk.size && changed){
        changed = false; rounds++; const found = [];
        for (let r = 1; r < R; r++) for (let i = 0; i < R - r; i++){
          const t = [`${r},${i}`, `${r - 1},${i}`, `${r - 1},${i + 1}`].filter(k => unk.has(k));
          if (t.length === 1) found.push(t[0]);
        }
        found.forEach(k => { unk.delete(k); changed = true; });
      }
      return unk.size ? 0 : rounds;
    };
    let hidden;
    for (let t = 0; t < 3000; t++){
      const h = shuffle(all.slice()).slice(0, count);
      const rd = solveRounds(h);
      if (rd >= (L === 1 ? 1 : 2)){ hidden = new Set(h); break; }
    }
    if (!hidden) hidden = new Set([`${R - 1},0`]);

    const vals = {}; let sel = null, mistakes = 0;
    const wrap = el('div', { style: { display: 'flex', flexDirection: 'column-reverse', alignItems: 'center', gap: '6px' } });
    const boxes = {};
    for (let r = 0; r < R; r++){
      const row = el('div', { style: { display: 'flex', gap: '6px' } });
      for (let i = 0; i < R - r; i++){
        const k = `${r},${i}`;
        const b = el('div', { class: 'cell ' + (hidden.has(k) ? 'blank' : 'given'), style: { borderRadius: '8px' } }, hidden.has(k) ? '' : String(v[r][i]));
        if (hidden.has(k)) b.addEventListener('click', () => select(k));
        boxes[k] = b; row.append(b);
      }
      wrap.append(row);
    }
    // Star Shop adventure: the pyramid is a rocket, and a finished one blasts off
    const rocket = Shop.skin('pyramid').look === 'rocket';
    const nose = el('div', { class: 'advNose' }), fins = el('div', { class: 'advFins' }, el('i'), el('i'), el('b', { class: 'advFire' }));
    if (rocket){ wrap.prepend(fins); wrap.append(nose); wrap.classList.add('advRocket'); }
    const board = el('div', { class: 'board' }, wrap);
    const kp = Keypad({ max: 4, onInput: x => { if (sel == null) return; const was = vals[sel]; vals[sel] = x === '' ? null : +x; paint(); if (was == null && vals[sel] != null) thunk(boxes[sel]); }, onEnter: () => next() });
    const checkBtn = el('button', { class: 'go', style: { fontSize: '24px', width: '100%', maxWidth: '320px' }, onclick: check }, 'Check');
    stage.append(el('div', { class: 'play' }, board, el('div', { class: 'side' }, kp.node, checkBtn)));

    const order = [...hidden].sort((a, b) => { const [ra, ia] = a.split(',').map(Number), [rb, ib] = b.split(',').map(Number); return rb - ra || ia - ib; });
    function select(k){ sel = k; kp.set(vals[k] ?? ''); paint(); Sound.play('tap'); }
    function next(){
      const i = order.indexOf(sel);
      const k = order.slice(i + 1).concat(order.slice(0, i + 1)).find(x => vals[x] == null);
      if (k != null) select(k); else check();
    }
    function thunk(b){ b.classList.remove('thunk'); void b.offsetWidth; b.classList.add('thunk'); }
    let bad = new Set(), done = false;
    function paint(){
      for (const k of hidden){
        boxes[k].textContent = vals[k] ?? '';
        boxes[k].className = 'cell blank' + (done ? ' gold' : '') + (k === sel ? ' sel' : '') + (bad.has(k) ? ' bad' : '') + (done ? ' ok' : '');
      }
    }
    function check(){
      if ([...hidden].some(k => vals[k] == null)){ toast('Fill every brick first', 'good'); next(); return; }
      bad = new Set([...hidden].filter(k => { const [r, i] = k.split(',').map(Number); return vals[k] !== v[r][i]; }));
      sel = null;
      if (!bad.size){ done = true; paint(); cheerAt = centerOf(boxes[`${R - 1},0`]); cheer('great');
        // light the bricks up gold, bottom row to the top
        for (let r = 0; r < R; r++) setTimeout(() => { for (let i = 0; i < R - r; i++){ boxes[`${r},${i}`].classList.add('gold'); thunk(boxes[`${r},${i}`]); } Sound.play('tap'); }, 180 * r);
        if (rocket) setTimeout(() => { wrap.classList.add('launch'); toast('3… 2… 1… Blast off! 🚀', 'good', 1800); }, 180 * R + 400);
        setTimeout(() => ctx.finish(starsFromMistakes(mistakes, 0, 2), rocket ? `Blast off! Your rocket adds up to ${v[R - 1][0]}!` : `The pyramid adds up to ${v[R - 1][0]}!`), 180 * R + (rocket ? 2600 : 900)); return; }
      mistakes++; paint(); cheer('try', 'Check the red bricks');
    }
    function resize(){
      const r = board.getBoundingClientRect();
      const w = Math.floor(Math.min((r.width - 6 * R) / (R + (rocket ? 1.3 : 0)), (r.height - 6 * R) / (R + (rocket ? 1.9 : 0)) * 1.6, 150));
      for (const b of Object.values(boxes)){ b.style.width = w + 'px'; b.style.height = Math.floor(w / 1.6) + 'px'; b.style.fontSize = Math.floor(w * .3) + 'px'; }
      if (rocket){ nose.style.width = w + 'px'; nose.style.height = Math.floor(w * .8) + 'px'; fins.style.width = (w * R + 6 * (R - 1)) + 'px'; fins.style.height = Math.floor(w / 1.6) + 'px'; fins.style.setProperty('--w', w + 'px'); }
    }
    const ro = new ResizeObserver(resize); ro.observe(board);
    ctx.cheat = () => { for (const k of hidden){ const [r, i] = k.split(',').map(Number); vals[k] = v[r][i]; } check(); };
    ctx.info(`${hidden.size} missing`);
    next();
    return () => ro.disconnect();
  },
});
