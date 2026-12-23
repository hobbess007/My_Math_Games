/* Math Crossword: equations across and down share their numbers. */
'use strict';

function crossOp(op, x, y, maxR){
  if (op === 'add') return x + y <= maxR ? x + y : null;
  if (op === 'sub') return x - y >= 1 ? x - y : null;
  if (op === 'mul') return (x <= 10 || y <= 10) && x * y <= maxR && x > 1 && y > 1 ? x * y : null;
  if (op === 'div') return y >= 2 && y <= 9 && x % y === 0 && x / y >= 1 ? x / y : null;
  return null;
}

/* n[i][j] grid of numbers; rows i: n[i][0] op n[i][1] = n[i][2]; cols j: n[0][j] op n[1][j] = n[2][j]. */
function makeCrossword(level, ops){
  const [lo, hi, maxR] = level === 1 ? [1, 10, 30] : level === 2 ? [2, 20, 100] : [1, 12, 150];
  const eqs = level === 1 ? ['r0', 'c0'] : level === 2 ? ['r0', 'r1', 'c0', 'c1'] : ['r0', 'r1', 'r2', 'c0', 'c1', 'c2'];
  for (let t = 0; t < 30000; t++){
    const n = [[rint(lo, hi), rint(lo, hi), 0], [rint(lo, hi), rint(lo, hi), 0], [0, 0, 0]];
    const op = { r0: pick(ops), r1: pick(ops), c0: pick(ops), c1: pick(ops) };
    if (level === 1){ n[1][1] = n[0][2] = n[2][1] = 0; }
    n[0][2] = crossOp(op.r0, n[0][0], n[0][1], maxR);
    n[2][0] = crossOp(op.c0, n[0][0], n[1][0], maxR);
    if (n[0][2] == null || n[2][0] == null) continue;
    if (level >= 2){
      n[1][2] = crossOp(op.r1, n[1][0], n[1][1], maxR);
      n[2][1] = crossOp(op.c1, n[0][1], n[1][1], maxR);
      if (n[1][2] == null || n[2][1] == null) continue;
    }
    if (level === 3){
      const pairs = [];
      for (const a of ops) for (const b of ops){
        const r = crossOp(a, n[2][0], n[2][1], maxR), c = crossOp(b, n[0][2], n[1][2], maxR);
        if (r != null && r === c) pairs.push([a, b, r]);
      }
      if (!pairs.length) continue;
      const [a, b, r] = pick(pairs); op.r2 = a; op.c2 = b; n[2][2] = r;
    }
    return { n, op, eqs };
  }
  return null;
}

/* cells of each equation as [i,j] triples */
const CW_EQ = {
  r0: [[0, 0], [0, 1], [0, 2]], r1: [[1, 0], [1, 1], [1, 2]], r2: [[2, 0], [2, 1], [2, 2]],
  c0: [[0, 0], [1, 0], [2, 0]], c1: [[0, 1], [1, 1], [2, 1]], c2: [[0, 2], [1, 2], [2, 2]],
};

function cwSolvable(eqs, hidden){
  const unk = new Set(hidden);
  let rounds = 0, changed = true;
  while (unk.size && changed){
    changed = false; rounds++;
    const solve = [];
    for (const e of eqs){
      const u = CW_EQ[e].map(([i, j]) => i * 3 + j).filter(k => unk.has(k));
      if (u.length === 1) solve.push(u[0]);
    }
    for (const k of solve){ unk.delete(k); changed = true; }
  }
  return unk.size ? 0 : rounds;
}

MMG.games.push({
  id: 'crossword', name: 'Math Crossword', icon: '✏️', color: '#d7e3ff',
  desc: 'Equations go across and down. One answer helps solve the next!',
  help: 'Each row and column is an equation. Tap an empty box and type the missing number. A number you find in one equation is also part of the equation that crosses it. Press ✔ to move to the next box, then Check.',
  opts: [
    { key: 'eqs', label: 'Equations', def: 2, choices: [[2, '2'], [4, '4'], [6, '6']] },
    { key: 'ops', label: 'Operations', def: 'addsub', choices: [['addsub', '+ −'], ['muldiv', '× ÷'], ['all', '+ − × ÷']] },
  ],
  label: (l, o) => `${o.eqs} equations · ${{ addsub: '+ −', muldiv: '× ÷', all: '+ − × ÷' }[o.ops]}`,
  start(stage, ctx){
    const L = ctx.opt.eqs === 6 ? 3 : ctx.opt.eqs === 4 ? 2 : 1;
    const ops = { addsub: ['add', 'sub'], muldiv: ['mul', 'div'], all: ['add', 'sub', 'mul', 'div'] }[ctx.opt.ops] || ['add', 'sub'];
    const puz = makeCrossword(L, ops) || makeCrossword(L, ['add', 'sub']);
    const { n, op, eqs } = puz;
    const active = new Set(eqs.flatMap(e => CW_EQ[e].map(([i, j]) => i * 3 + j)));
    const count = L === 1 ? 2 : L === 2 ? 4 : 5;
    let hidden = null;
    for (let t = 0; t < 2000; t++){
      const h = shuffle([...active]).slice(0, count);
      const r = cwSolvable(eqs, h);
      if (r >= 2 || (r === 1 && t > 1500)){ hidden = h; break; }
    }
    hidden = new Set(hidden || [...active].slice(0, 1));
    const vals = {};
    let sel = null, mistakes = 0;

    // 5x5 layout: numbers at even/even, row ops at (2i,1), col ops at (1,2j), '=' at (2i,3) and (3,2j)
    const grid = el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '6px' } });
    const boxes = {};
    const rowOn = i => eqs.includes('r' + i), colOn = j => eqs.includes('c' + j);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++){
      let node;
      if (r % 2 === 0 && c % 2 === 0){
        const k = (r / 2) * 3 + c / 2;
        if (active.has(k)){
          node = el('div', { class: 'cell ' + (hidden.has(k) ? 'blank' : 'given') }, hidden.has(k) ? '' : String(n[r / 2][c / 2]));
          if (hidden.has(k)) node.addEventListener('click', () => select(k));
          boxes[k] = node;
        }
      } else if (r % 2 === 0 && c === 1 && rowOn(r / 2)) node = el('div', { class: 'cell sym' }, OPS[op['r' + r / 2]].sym);
      else if (r % 2 === 0 && c === 3 && rowOn(r / 2)) node = el('div', { class: 'cell sym' }, '=');
      else if (c % 2 === 0 && r === 1 && colOn(c / 2)) node = el('div', { class: 'cell sym' }, OPS[op['c' + c / 2]].sym);
      else if (c % 2 === 0 && r === 3 && colOn(c / 2)) node = el('div', { class: 'cell sym' }, '=');
      grid.append(node || el('div'));
    }
    const board = el('div', { class: 'board' }, grid);
    // Star Shop adventure: a dark city; each solved equation turns on the lights in one part of town
    const city = Shop.skin('crossword').look === 'city';
    const D = eqs.length, districts = [];
    if (city){
      const cv = svg('svg', { viewBox: '0 0 1000 260', preserveAspectRatio: 'xMidYMax slice', style: 'width:100%;height:100%;display:block' });
      const B = 16, bw = 1000 / B;
      for (let i = 0; i < B; i++){
        const d = Math.floor(i * D / B), h = 90 + ((i * 53) % 130), x = i * bw;
        const g = svg('g'); (districts[d] = districts[d] || []).push(g);
        g.append(svg('rect', { x: x + 2, y: 260 - h, width: bw - 4, height: h, fill: '#1c2452', stroke: '#2e3a78', 'stroke-width': 2 }));
        for (let y = 260 - h + 12; y < 248; y += 22) for (const c of [0, 1]) g.append(svg('rect', { class: 'advWin', x: x + 10 + c * (bw / 2 - 6), y, width: bw / 2 - 14, height: 11, rx: 2 }));
        if (i % 5 === 2) g.append(svg('path', { d: `M${x + bw / 2} ${260 - h} v-26`, stroke: '#2e3a78', 'stroke-width': 4 }), svg('circle', { class: 'advWin', cx: x + bw / 2, cy: 260 - h - 28, r: 6 }));
        cv.append(g);
      }
      stage.append(el('div', { class: 'advCity' }, cv));
    }
    const lightUp = k => districts.slice(0, k).forEach(gs => gs.forEach(g => g.classList.add('on')));
    const kp = Keypad({ max: 4, onInput: v => { if (sel == null) return; vals[sel] = v === '' ? null : +v; paint(); eqPops(); }, onEnter: () => next() });
    const checkBtn = el('button', { class: 'go', style: { fontSize: '24px', width: '100%', maxWidth: '320px' }, onclick: check }, 'Check');
    stage.append(el('div', { class: 'play' }, board, el('div', { class: 'side' }, kp.node, checkBtn)));

    const order = [...hidden].sort((a, b) => a - b);
    function select(k){ sel = k; kp.set(vals[k] ?? ''); paint(); Sound.play('tap'); }
    function next(){
      const i = order.indexOf(sel);
      const rest = order.slice(i + 1).concat(order.slice(0, i + 1));
      const k = rest.find(x => vals[x] == null);
      if (k != null) select(k); else check();
    }
    let bad = new Set(), good = new Set();
    function paint(){
      for (const k of hidden){
        const b = boxes[k];
        b.textContent = vals[k] ?? '';
        b.className = 'cell blank' + (k === sel ? ' sel' : '') + (bad.has(k) ? ' bad' : '') + (good.has(k) ? ' ok' : '');
      }
      for (const k of active) if (!hidden.has(k)) boxes[k].className = 'cell given' + (good.has(k) ? ' ok' : '');
    }
    // a little celebration each time a whole equation is right
    const solvedEqs = new Set();
    function eqPops(){
      for (const e of eqs){
        const ks = CW_EQ[e].map(([i, j]) => i * 3 + j), v = ks.map(value);
        const o = op[e];
        const ok = !v.some(x => x == null) && (o === 'div' ? v[1] !== 0 && v[0] / v[1] === v[2] : OPS[o].f(v[0], v[1]) === v[2]);
        if (ok && !solvedEqs.has(e) && ks.some(k => hidden.has(k))){
          solvedEqs.add(e);
          ks.forEach(k => { const b = boxes[k]; b.classList.remove('cagePop'); void b.offsetWidth; b.classList.add('cagePop'); });
          const [x, y] = centerOf(boxes[ks[1]]); burst(x, y, { n: 8, dist: 70 }); Sound.play('good');
          if (city){ lightUp(solvedEqs.size); toast('⚡ Lights on!', 'good', 1200); }
        } else if (!ok) solvedEqs.delete(e);
      }
    }
    const value = k => hidden.has(k) ? vals[k] : n[Math.floor(k / 3)][k % 3];
    function check(){
      bad = new Set(); good = new Set();
      let allOk = true, empty = false;
      for (const e of eqs){
        const ks = CW_EQ[e].map(([i, j]) => i * 3 + j);
        const v = ks.map(value);
        if (v.some(x => x == null)){ allOk = false; empty = true; continue; }
        const o = op[e];
        const ok = o === 'div' ? v[1] !== 0 && v[0] / v[1] === v[2] : OPS[o].f(v[0], v[1]) === v[2];
        if (ok) ks.forEach(k => good.add(k)); else { allOk = false; ks.forEach(k => hidden.has(k) && bad.add(k)); }
      }
      for (const k of bad) good.delete(k);
      sel = null; paint();
      if (allOk){ cheerAt = centerOf(grid); cheer('great'); if (city) lightUp(D); setTimeout(() => ctx.finish(starsFromMistakes(mistakes, 0, 2), city ? `You powered up the whole city!` : `You solved all ${eqs.length} equations!`), city ? 1500 : 900); return; }
      if (bad.size){ mistakes++; cheer('try', 'Check the red boxes'); return; }
      if (empty){ toast('Fill every box first', 'good'); next(); }
    }
    function resize(){
      const r = board.getBoundingClientRect();
      const s = Math.floor(Math.min(r.width, r.height));
      grid.style.width = grid.style.height = s + 'px';
      grid.style.fontSize = Math.floor(s / 5 * .36) + 'px';
    }
    const ro = new ResizeObserver(resize); ro.observe(board);
    ctx.cheat = () => { for (const k of hidden) vals[k] = n[Math.floor(k / 3)][k % 3]; check(); };
    ctx.info(`${eqs.length} equations`);
    next();
    return () => ro.disconnect();
  },
});
