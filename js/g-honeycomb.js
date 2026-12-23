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
  opts: [
    { key: 'step', label: 'Count by', def: 1, choices: [1, 2, 5, 10, 25, 50, 100].map(n => [n, `${n}s`]) },
    { key: 'size', label: 'Hexagons', def: 12, choices: [[12, '12'], [20, '20'], [25, '25']] },
  ],
  label: (l, o) => `By ${o.step}s · ${o.size}`,
  start(stage, ctx){
    const size = ctx.opt.size || 12, step = ctx.opt.step || 1;
    const [rows, cols] = size === 12 ? [3, 4] : size === 20 ? [4, 5] : [5, 5];
    const startVal = step === 1 ? pick([1, 1, 11, 21, 31, 51])
      : step <= 10 ? step * rint(0, 8)
      : step === 100 ? 100 * rint(1, 70) : step * rint(4, 120);
    const { path, nb } = hexPath(rows, cols);
    const N = rows * cols;
    const sol = new Array(N);
    path.forEach((cell, i) => sol[cell] = startVal + i * step);
    const giveFrac = size === 12 ? .5 : size === 20 ? .4 : .35;
    const given = new Set([path[0], path[N - 1]]);
    for (const cell of shuffle(path.slice(1, -1))) if (given.size < Math.round(N * giveFrac)) given.add(cell);
    const vals = sol.map((v, i) => given.has(i) ? v : null);
    let sel = null, mistakes = 0;

    // Star Shop colors: [honey top, honey bottom, empty cell, edge, finished top, finished bottom]
    const sk = Shop.skin('honeycomb');
    const HC = { blue: ['#81d4fa', '#0288d1', '#e8f6ff', '#0277bd', '#e1f5fe', '#4fc3f7'], pink: ['#f8bbd0', '#ec407a', '#fff0f6', '#c2185b', '#fce4ec', '#f48fb1'], mint: ['#b9f6ca', '#00c853', '#effff4', '#00a152', '#e8ffd0', '#76e04a'] }[sk.color]
      || ['#ffd54f', '#ffa000', '#fff6d6', '#c78a00', '#fff176', '#ffb300'];
    // Star Shop adventure: a frozen river. Each number freezes a stepping stone so a penguin can cross.
    const peng = sk.look === 'penguin';
    if (peng) HC.splice(0, 6, '#ffffff', '#b3e5fc', '#3d9be0', '#0b5c9e', '#ffffff', '#80deea');
    const typedFill = peng ? '#e1f5fe' : HC[2];
    const S = 60, W = Math.sqrt(3) * S; // pointy-top hexes
    const vbW = W * cols + W / 2 + 8, vbH = S * 1.5 * (rows - 1) + 2 * S + 8;
    const sv = svg('svg', { viewBox: `-4 -4 ${vbW} ${vbH}`, style: 'width:100%;height:100%;max-height:100%' });
    const center = i => { const r = Math.floor(i / cols), c = i % cols; return [W / 2 + c * W + (r % 2 ? W / 2 : 0), S + r * S * 1.5]; };
    const hexPts = (x, y) => [0, 1, 2, 3, 4, 5].map(k => { const a = Math.PI / 180 * (60 * k - 30); return `${x + (S - 3) * Math.cos(a)},${y + (S - 3) * Math.sin(a)}`; }).join(' ');
    sv.innerHTML = `<defs><linearGradient id="hcHoney" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HC[0]}"/><stop offset="1" stop-color="${HC[1]}"/></linearGradient>`
      + `<linearGradient id="hcGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HC[4]}"/><stop offset="1" stop-color="${HC[5]}"/></linearGradient></defs>`;
    const cells = [];
    for (let i = 0; i < N; i++){
      const [x, y] = center(i);
      const poly = svg('polygon', { points: hexPts(x, y), fill: given.has(i) ? 'url(#hcHoney)' : HC[2], stroke: HC[3], 'stroke-width': 4 });
      const txt = svg('text', { x, y: y + 2, 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'font-size': String(sol[i]).length > 3 ? 26 : 32, 'font-weight': 700, fill: given.has(i) ? '#1e286e' : '#2b7de9' }, given.has(i) ? fmt(sol[i]) : '');
      const gr = svg('g', { style: given.has(i) ? '' : 'cursor:pointer', onclick: () => select(i) }, poly, txt);
      cells.push({ poly, txt }); sv.append(gr);
    }
    // a bee that flies to whichever hexagon is picked
    const bee = svg('g', { class: 'hcBee' });
    bee.innerHTML = peng ? `<g class="advHop"><g transform="translate(0 ${S * .35}) scale(1.2)">${ADV_ART.penguin}</g></g>` : (sk.look === 'butterfly' ? ART.butterfly : ART.bee).replace('<svg ', '<svg x="-34" y="-25" width="68" height="50" ');
    sv.append(bee);
    function beeTo(i, fast){
      const [x, y] = center(i);
      bee.style.transition = fast ? 'transform .14s linear' : '';
      bee.style.transform = peng ? `translate(${x + S * .72}px, ${y - S * .05}px)` : `translate(${x + S * .55}px, ${y - S * .55}px)`;
      if (peng){ const h = bee.firstChild; h.classList.remove('go'); void h.getBBox(); h.classList.add('go'); }
    }
    const kp = Keypad({ max: 4, onInput: v => { if (sel == null) return; vals[sel] = v === '' ? null : +v; paint(); }, onEnter: () => nextBlank() });
    const hint = el('div', { class: 'prompt', style: { fontSize: '22px' } }, peng ? `Freeze the river! Count by ${step}s` : `Count by ${step}s`, el('br'), `${fmt(startVal)} → ${fmt(startVal + (N - 1) * step)}`);
    const checkBtn = el('button', { class: 'go', style: { fontSize: '24px', width: '100%', maxWidth: '320px' }, onclick: check }, 'Check');
    stage.append(el('div', { class: 'play' }, el('div', { class: 'board' }, sv), el('div', { class: 'side' }, hint, kp.node, checkBtn)));

    function select(i){
      if (given.has(i)) return;
      sel = i; kp.set(vals[i] == null ? '' : vals[i]); paint(); Sound.play('tap'); beeTo(i);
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
          c.poly.setAttribute('fill', i === sel ? '#bfe0ff' : bad.has(i) ? '#ffd2d2' : vals[i] != null ? typedFill : HC[2]);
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
      cheerAt = centerOf(sv); cheer('great');
      // the bee flies the whole path in counting order, turning each hexagon gold (the penguin hops across)
      path.forEach((cell, k) => setTimeout(() => { beeTo(cell, true); cells[cell].poly.setAttribute('fill', 'url(#hcGold)'); cells[cell].txt.setAttribute('fill', '#5d3a00'); }, 150 * k));
      setTimeout(() => ctx.finish(starsFromMistakes(mistakes, 0, 2), peng ? `The penguin made it home! You counted by ${step}s to ${fmt(startVal + (N - 1) * step)}!` : `You counted by ${step}s all the way to ${fmt(startVal + (N - 1) * step)}!`, `You counted by ${step}s all the way!`), 150 * N + (peng ? 1300 : 700));
      if (peng) setTimeout(() => { bee.style.transition = 'transform .8s ease-in'; bee.style.transform += ' translate(0px, 0px)'; const last = center(path[N - 1]); bee.style.transform = `translate(${vbW + 60}px, ${last[1]}px)`; }, 150 * N + 200);
    }
    ctx.cheat = () => { for (let i = 0; i < N; i++) vals[i] = sol[i]; check(); };
    ctx.info(`${N} hexagons`);
    nextBlank();
  },
});
