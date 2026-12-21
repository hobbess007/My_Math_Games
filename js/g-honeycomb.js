/* Honeycomb Path: fill the hexagons so each number touches the next one. */
'use strict';

function hexNeighbors(r, c, rows, cols){
  const odd = r % 2 === 1;
  const d = odd ? [[0, -1], [0, 1], [-1, 0], [-1, 1], [1, 0], [1, 1]] : [[0, -1], [0, 1], [-1, -1], [-1, 0], [1, -1], [1, 0]];
  return d.map(([dr, dc]) => [r + dr, c + dc]).filter(([a, b]) => a >= 0 && b >= 0 && a < rows && b < cols);
}

/* A random path that visits every cell once (backtracking + fewest-exits-first). */
function hexPath(rows, cols){
  const N = rows * cols, idx = (r, c) => r * cols + c;
  const nb = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) nb[idx(r, c)] = hexNeighbors(r, c, rows, cols).map(([a, b]) => idx(a, b));
  for (let attempt = 0; attempt < 50; attempt++){
    const seen = new Array(N).fill(false), path = [];
    let budget = 20000;
    const dfs = v => {
      if (--budget < 0) return false;
      seen[v] = true; path.push(v);
      if (path.length === N) return true;
      const next = shuffle(nb[v].filter(w => !seen[w]))
        .sort((a, b) => nb[a].filter(w => !seen[w]).length - nb[b].filter(w => !seen[w]).length);
      for (const w of next) if (dfs(w)) return true;
      seen[v] = false; path.pop(); return false;
    };
    if (dfs(rint(0, N - 1))) return { path, nb };
  }
  return null;
}

MMG.games.push({
  id: 'honeycomb', name: 'Honeycomb Path', icon: '🐝', color: '#ffe08a',
  desc: 'Fill in the honeycomb so each number touches the next one.',
  help: 'The numbers make a path through the honeycomb, counting up. Each number must touch the next number in the count. Tap an empty hexagon, type its number, and press ✔ to go to the next one. When it is full, press Check.',
  levels: [['Count by 1s', '12 hexagons'], ['Count by 2s, 5s or 10s', '20 hexagons'], ['Count by 25s, 50s or 100s', '25 hexagons, numbers up to 4 digits']],
  start(stage, ctx){
    const L = ctx.level;
    const [rows, cols] = L === 1 ? [3, 4] : L === 2 ? [4, 5] : [5, 5];
    const step = L === 1 ? 1 : L === 2 ? pick([2, 5, 10]) : pick([25, 50, 100]);
    const startVal = L === 1 ? 1 : L === 2 ? step * rint(0, 8) : step * rint(step === 100 ? 5 : 20, step === 100 ? 70 : 120);
    const { path, nb } = hexPath(rows, cols);
    const N = rows * cols;
    const sol = new Array(N);
    path.forEach((cell, i) => sol[cell] = startVal + i * step);
    const giveFrac = L === 1 ? .5 : L === 2 ? .4 : .35;
    const given = new Set([path[0], path[N - 1]]);
    for (const cell of shuffle(path.slice(1, -1))) if (given.size < Math.round(N * giveFrac)) given.add(cell);
    const vals = sol.map((v, i) => given.has(i) ? v : null);
    let sel = null, mistakes = 0;

    const S = 60, W = Math.sqrt(3) * S; // pointy-top hexes
    const vbW = W * cols + W / 2 + 8, vbH = S * 1.5 * (rows - 1) + 2 * S + 8;
    const sv = svg('svg', { viewBox: `-4 -4 ${vbW} ${vbH}`, style: 'width:100%;height:100%;max-height:100%' });
    const center = i => { const r = Math.floor(i / cols), c = i % cols; return [W / 2 + c * W + (r % 2 ? W / 2 : 0), S + r * S * 1.5]; };
    const hexPts = (x, y) => [0, 1, 2, 3, 4, 5].map(k => { const a = Math.PI / 180 * (60 * k - 30); return `${x + (S - 3) * Math.cos(a)},${y + (S - 3) * Math.sin(a)}`; }).join(' ');
    const cells = [];
    for (let i = 0; i < N; i++){
      const [x, y] = center(i);
      const poly = svg('polygon', { points: hexPts(x, y), fill: given.has(i) ? '#ffc93c' : '#fff6d6', stroke: '#c78a00', 'stroke-width': 4 });
      const txt = svg('text', { x, y: y + 2, 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'font-size': String(sol[i]).length > 3 ? 26 : 32, 'font-weight': 700, fill: given.has(i) ? '#1e286e' : '#2b7de9' }, given.has(i) ? fmt(sol[i]) : '');
      const gr = svg('g', { style: given.has(i) ? '' : 'cursor:pointer', onclick: () => select(i) }, poly, txt);
      cells.push({ poly, txt }); sv.append(gr);
    }
    const kp = Keypad({ max: 4, onInput: v => { if (sel == null) return; vals[sel] = v === '' ? null : +v; paint(); }, onEnter: () => nextBlank() });
    const hint = el('div', { class: 'prompt', style: { fontSize: '22px' } }, `Count by ${step}s`, el('br'), `${fmt(startVal)} → ${fmt(startVal + (N - 1) * step)}`);
    const checkBtn = el('button', { class: 'go', style: { fontSize: '24px', width: '100%', maxWidth: '320px' }, onclick: check }, 'Check');
    stage.append(el('div', { class: 'play' }, el('div', { class: 'board' }, sv), el('div', { class: 'side' }, hint, kp.node, checkBtn)));

    function select(i){
      if (given.has(i)) return;
      sel = i; kp.set(vals[i] == null ? '' : vals[i]); paint(); Sound.play('tap');
    }
    function nextBlank(){
      const blanks = [...Array(N).keys()].filter(i => !given.has(i));
      const after = blanks.filter(i => i > sel).concat(blanks.filter(i => i <= sel));
      const nb2 = after.find(i => vals[i] == null);
      if (nb2 != null) select(nb2); else check();
    }
    let bad = new Set();
    function paint(){
      for (let i = 0; i < N; i++){
        const c = cells[i];
        if (!given.has(i)){
          c.txt.textContent = vals[i] == null ? '' : fmt(vals[i]);
          c.txt.setAttribute('font-size', String(vals[i] ?? '').length > 3 ? 26 : 32);
          c.poly.setAttribute('fill', i === sel ? '#bfe0ff' : bad.has(i) ? '#ffd2d2' : '#fff6d6');
          c.txt.setAttribute('fill', bad.has(i) ? '#dc323c' : '#2b7de9');
        }
      }
    }
    function check(){
      const pos = new Map(); bad = new Set();
      for (let i = 0; i < N; i++) if (vals[i] != null){
        if (pos.has(vals[i])){ bad.add(i); bad.add(pos.get(vals[i])); } else pos.set(vals[i], i);
      }
      for (let i = 0; i < N; i++){
        const v = vals[i]; if (v == null || given.has(i)) continue;
        if ((v - startVal) % step !== 0 || v < startVal || v > startVal + (N - 1) * step){ bad.add(i); continue; }
        for (const w of [v - step, v + step]) if (pos.has(w) && !nb[i].includes(pos.get(w))) bad.add(i);
      }
      const full = vals.every(v => v != null);
      sel = null; paint();
      if (bad.size){ mistakes++; cheer('try', 'Not quite. Check the red ones'); return; }
      if (!full){ toast('Fill every hexagon first', 'good'); nextBlank(); return; }
      cells.forEach(c => c.poly.setAttribute('fill', '#a8e6b8'));
      cheer('great');
      setTimeout(() => ctx.finish(starsFromMistakes(mistakes, 0, 2), `You counted by ${step}s all the way to ${fmt(startVal + (N - 1) * step)}!`), 900);
    }
    ctx.cheat = () => { for (let i = 0; i < N; i++) vals[i] = sol[i]; check(); };
    ctx.info(`${N} hexagons`);
    nextBlank();
  },
});
