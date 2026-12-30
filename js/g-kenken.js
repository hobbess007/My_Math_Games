/* Mini KenKen: fill the grid so no number repeats in a row or column, and each cage makes its target. */
'use strict';

function makeKenKen(N, ops){
  const perm = shuffle([...Array(N).keys()]), rows = shuffle([...Array(N).keys()]), cols = shuffle([...Array(N).keys()]);
  const sol = rows.map(r => cols.map(c => perm[(r + c) % N] + 1));
  const cage = Array.from({ length: N }, () => Array(N).fill(-1));
  const cages = [];
  let singles = 0;
  for (const k of shuffle([...Array(N * N).keys()])){
    const r0 = Math.floor(k / N), c0 = k % N;
    if (cage[r0][c0] >= 0) continue;
    let want = pick([2, 2, 2, 3, 3, 1]);
    if (want === 1 && singles >= (N === 3 ? 1 : 2)) want = 2;
    const cells = [[r0, c0]]; cage[r0][c0] = cages.length;
    while (cells.length < want){
      const opts = [];
      for (const [r, c] of cells) for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){
        const a = r + dr, b = c + dc;
        if (a >= 0 && b >= 0 && a < N && b < N && cage[a][b] < 0) opts.push([a, b]);
      }
      if (!opts.length) break;
      const [a, b] = pick(opts); cage[a][b] = cages.length; cells.push([a, b]);
    }
    if (cells.length === 1) singles++;
    cages.push({ cells });
  }
  for (const cg of cages){
    const v = cg.cells.map(([r, c]) => sol[r][c]);
    if (v.length === 1){ cg.op = ''; cg.target = v[0]; continue; }
    const choices = [];
    if (ops.includes('add')) choices.push(['add', v.reduce((a, b) => a + b, 0)]);
    if (ops.includes('mul')) choices.push(['mul', v.reduce((a, b) => a * b, 1)]);
    if (v.length === 2){
      const [hi, lo] = v[0] > v[1] ? v : [v[1], v[0]];
      if (ops.includes('sub')) choices.push(['sub', hi - lo]);
      if (ops.includes('div') && hi % lo === 0 && lo > 1) choices.push(['div', hi / lo]);
    }
    if (!choices.length) choices.push(['add', v.reduce((a, b) => a + b, 0)]);
    [cg.op, cg.target] = pick(choices);
  }
  return { sol, cage, cages };
}
// Animal mode: no math. Groups are N squares, and each animal goes once in every row, column and group.
// one face from each look-alike family, so no two faces in a game are easy to mix up
const KK_ANIMALS = [['🦊', '🐯', '🦁', '🐱'], ['🐷'], ['🐰'], ['🐼', '🐮'], ['🐸'], ['🐵', '🐶']];
function kkRegions(N, boxy){
  if (boxy) return Array.from({ length: N }, (_, r) => Array.from({ length: N }, (_, c) => Math.floor(r / 2) * 2 + Math.floor(c / 2)));
  for (let tries = 0; tries < 500; tries++){
    const reg = Array.from({ length: N }, () => Array(N).fill(-1));
    let ok = true;
    for (let g = 0; g < N && ok; g++){
      const free = [];
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (reg[r][c] < 0) free.push([r, c]);
      const start = free[0]; // always grow from the first empty square, so no holes get trapped
      const cells = [start]; reg[start[0]][start[1]] = g;
      while (cells.length < N){
        const opts = [];
        for (const [r, c] of cells) for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){
          const a = r + dr, b = c + dc;
          if (a >= 0 && b >= 0 && a < N && b < N && reg[a][b] < 0) opts.push([a, b]);
        }
        if (!opts.length){ ok = false; break; }
        const [a, b] = pick(opts); reg[a][b] = g; cells.push([a, b]);
      }
    }
    if (!ok) continue;
    // skip boring splits where every group is just a row or a column
    const straight = [...Array(N).keys()].every(g => { const cs = []; reg.forEach((row, r) => row.forEach((v, c) => v === g && cs.push([r, c]))); return cs.every(x => x[0] === cs[0][0]) || cs.every(x => x[1] === cs[0][1]); });
    if (straight) continue;
    if (kkSolve(N, reg, Array.from({ length: N }, () => Array(N).fill(0)), 1, true)) return reg;
  }
  return null;
}
// counts solutions (stops at limit); with fill=true leaves a random solution in vals
function kkSolve(N, reg, vals, limit, fill){
  let count = 0;
  const can = (r, c, v) => { for (let k = 0; k < N; k++){ if (vals[r][k] === v || vals[k][c] === v) return false; }
    for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) if (reg[a][b] === reg[r][c] && vals[a][b] === v) return false; return true; };
  const go = () => {
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!vals[r][c]){
      for (const v of fill ? shuffle([...Array(N).keys()].map(x => x + 1)) : [...Array(N).keys()].map(x => x + 1)){
        if (!can(r, c, v)) continue;
        vals[r][c] = v;
        if (go()) return true;
        vals[r][c] = 0;
      }
      return false;
    }
    count++; return count >= limit;
  };
  go();
  return fill ? count >= 1 : count;
}
// Shows more squares until `count` are filled in. With spread, each pick goes to the row and column that have the fewest so far,
// so every row gets some help; without it, picks are random (and can bunch up).
function kkAddGivens(give, sol, N, count, spread){
  let have = give.flat().filter(Boolean).length;
  while (have < count){
    const open = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!give[r][c]) open.push([r, c]);
    if (!open.length) break;
    let cell = pick(open);
    if (spread){
      const rowN = r => give[r].filter(Boolean).length, colN = c => give.filter(row => row[c]).length;
      const best = Math.min(...open.map(([r, c]) => rowN(r) + colN(c)));
      cell = pick(open.filter(([r, c]) => rowN(r) + colN(c) === best));
    }
    give[cell[0]][cell[1]] = sol[cell[0]][cell[1]]; have++;
  }
}
// Difficulty only changes the free squares: how many, and whether they are spread out
const KK_GIVENS = { 1: { num: .4, animal: .45, spread: true }, 2: { num: .2, animal: .3, spread: false }, 3: { num: 0, animal: 0, spread: false } };
function makeAnimals(N, boxy, extra){
  let reg = null;
  while (!reg) reg = kkRegions(N, boxy);
  const sol = Array.from({ length: N }, () => Array(N).fill(0));
  kkSolve(N, reg, sol, 1, true);
  // start with every square shown, then hide squares while the puzzle still has only one answer
  const give = sol.map(row => row.slice());
  for (const k of shuffle([...Array(N * N).keys()])){
    const r = Math.floor(k / N), c = k % N, v = give[r][c];
    give[r][c] = 0;
    if (kkSolve(N, reg, give.map(x => x.slice()), 2, false) !== 1) give[r][c] = v;
  }
  kkAddGivens(give, sol, N, extra.count, extra.spread);
  const cages = [...Array(N).keys()].map(g => ({ cells: [], op: 'grp' }));
  reg.forEach((row, r) => row.forEach((g, c) => cages[g].cells.push([r, c])));
  return { sol, cage: reg, cages, give };
}
function cageOk(cg, vals){
  const v = cg.cells.map(([r, c]) => vals[r][c]);
  if (v.some(x => !x)) return null;
  if (cg.op === 'grp') return new Set(v).size === v.length;
  if (cg.op === '') return v[0] === cg.target;
  if (cg.op === 'add') return v.reduce((a, b) => a + b, 0) === cg.target;
  if (cg.op === 'mul') return v.reduce((a, b) => a * b, 1) === cg.target;
  const [hi, lo] = v[0] > v[1] ? v : [v[1], v[0]];
  return cg.op === 'sub' ? hi - lo === cg.target : hi / lo === cg.target;
}

MMG.games.push({
  id: 'kenken', name: 'Mini KenKen', icon: '🔢', color: '#e3d4ff',
  desc: 'No repeats in any row or column, and every cage hits its target.',
  help: 'Put one of each number in every row and every column, with no repeats. The thick lines make cages. The little label says the target and the operation: "7+" means the numbers in that cage add up to 7. "6×" means they multiply to 6. Tap a square, then tap a number. Stuck? 💡 Hint fills in one square for you and locks it. Animals mode has no math: put each animal face once in every row, every column and every color group.',
  opts: [{ key: 'mode', label: 'Play with', def: 'num', choices: [['num', '1 2 3'], ['animal', '🐶 🐱 🐰']] },
    { key: 'size', label: 'Grid', def: 4, choices: [[3, '3×3'], [4, '4×4'], [5, '5×5']] },
    { key: 'ops', label: 'Operations', def: 'add', when: p => p.mode !== 'animal', choices: [['add', '+'], ['addsub', '+ −'], ['all', '+ − × ÷']] }],
  levels: [['Easy', 'Lots of squares filled in to start'], ['Medium', 'Some squares filled in'], ['Hard', 'Fewest squares filled in']],
  start(stage, ctx){
    const L = ctx.level;
    const o = ctx.opt || {};
    const N = [3, 4, 5].includes(o.size) ? o.size : 4;
    const ops = o.ops === 'all' ? ['add', 'sub', 'mul', 'div'] : o.ops === 'addsub' ? ['add', 'sub'] : ['add'];
    const GV = KK_GIVENS[L] || KK_GIVENS[1];
    // Animals: Easy 3x3, Medium 4x4 with square groups, Hard 4x4 with wiggly groups and fewer free squares
    const animal = ctx.opt && ctx.opt.mode === 'animal';
    // animal groups: 4x4 uses squares or wiggly shapes at random; 3x3 and 5x5 are always wiggly
    const made = animal ? makeAnimals(N, N === 4 && Math.random() < .5, { count: Math.ceil(N * N * GV.animal), spread: GV.spread }) : makeKenKen(N, ops);
    const { sol, cage, cages } = made;
    let give = made.give;
    if (!animal){ give = sol.map(row => row.map(() => 0)); kkAddGivens(give, sol, N, Math.round(N * N * GV.num), GV.spread); }
    const FACES = animal ? shuffle(KK_ANIMALS.slice()).slice(0, N).map(f => pick(f)) : null;
    const show = v => !v ? '' : animal ? FACES[v - 1] : String(v);
    ctx.cheat = () => { for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) vals[r][c] = sol[r][c]; check(); };
    const vals = Array.from({ length: N }, () => Array(N).fill(0));
    const fixedAt = new Set();
    for (const cg of cages) if (cg.op === '') { const [r, c] = cg.cells[0]; vals[r][c] = cg.target; fixedAt.add(r * N + c); }
    if (give) give.forEach((row, r) => row.forEach((v, c) => { if (v){ vals[r][c] = v; fixedAt.add(r * N + c); } }));
    let sel = null, mistakes = 0, over = false;
    // tint each cage a jewel color, never the same as a cage next to it
    // cage tints; the Star Shop can swap in other sets
    const JEWELS = { ocean: ['#d4f3fa', '#c9e7ff', '#d8f7ee', '#e0ecff', '#c8f0f5', '#e4f6ff'], candy: ['#ffd9ea', '#fff0c2', '#ead9ff', '#ffe0d1', '#d9f2ff', '#fde2ff'],
      forest: ['#dff0d0', '#f0ead2', '#d3ecd9', '#ece2c8', '#e5f3c4', '#d9e8d0'] }[Shop.skin('kenken').color] || ['#f3e5ff', '#e1f0ff', '#e3f6e5', '#fff1dc', '#ffe4ec', '#dff7f7'];
    cages.forEach((cg, i) => {
      const near = new Set();
      for (const [r, c] of cg.cells) for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){
        const a = r + dr, b = c + dc;
        if (a >= 0 && b >= 0 && a < N && b < N && cage[a][b] !== i && cages[cage[a][b]].tint) near.add(cages[cage[a][b]].tint);
      }
      cg.tint = JEWELS.find(j => !near.has(j)) || JEWELS[i % JEWELS.length];
    });
    // animal groups need colors that are easy to tell apart, one per group
    if (animal){ const GROUP = ['#ffc9de', '#fff0a8', '#bff0c8', '#c4dcff', '#e3cfff']; cages.forEach((cg, i) => cg.tint = GROUP[i]); }

    const grid = el('div', { class: 'kkGrid', style: { display: 'grid', gridTemplateColumns: `repeat(${N},1fr)`, background: '#1e286e', padding: '4px', borderRadius: '14px', gap: '0' } });
    const boxes = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++){
      const id = cage[r][c];
      const same = (a, b) => a >= 0 && b >= 0 && a < N && b < N && cage[a][b] === id;
      const bw = (a, b) => same(a, b) ? '1px solid #b8c2e6' : '4px solid #1e286e';
      const cg = cages[id];
      const first = cg.cells.reduce((m, x) => (x[0] * N + x[1] < m[0] * N + m[1] ? x : m));
      const label = first[0] === r && first[1] === c ? (cg.op === '' || cg.op === 'grp' ? '' : `${cg.target}${OPS[cg.op].sym}`) : '';
      const fixed = fixedAt.has(r * N + c);
      const val = el('span');
      const b = el('div', { class: 'cell', style: { position: 'relative', borderRadius: '0', aspectRatio: '1', boxShadow: 'none', borderTop: bw(r - 1, c), borderBottom: bw(r + 1, c), borderLeft: bw(r, c - 1), borderRight: bw(r, c + 1), background: fixed ? '#e9efff' : '#fff', cursor: fixed ? 'default' : 'pointer' } },
        el('span', { class: 'lbl', style: { position: 'absolute', left: '6px', top: '3px', fontSize: '.38em', color: '#6a3fb5' } }, label), val);
      if (!fixed) b.addEventListener('click', () => { if (boxes.find(x => x.r === r && x.c === c).fixed) return; sel = [r, c]; Sound.play('tap'); paint(); });
      boxes.push({ b, val, r, c, fixed });
    }
    grid.append(...boxes.map(x => x.b));
    const board = el('div', { class: 'board' }, grid);
    const pad = el('div', { class: 'keypad', style: { gridTemplateColumns: `repeat(${N === 4 ? 2 : 3},1fr)` } });
    for (let k = 1; k <= N; k++) pad.append(el('button', { onclick: () => put(k), class: animal ? 'kkFace' : '' }, show(k)));
    pad.append(el('button', { class: 'del', onclick: () => put(0), style: { gridColumn: '1 / -1' } }, '⌫ Erase'));
    pad.append(el('button', { class: 'hint', onclick: hint, style: { gridColumn: '1 / -1' } }, '💡 Hint'));
    // Star Shop adventure: escape the vault. Every solved cage pops a lock, and the last one opens the door.
    const vault = Shop.skin('kenken').look === 'vault';
    const lockCount = cages.filter(cg => cg.op !== '' && !cg.cells.every(([r, c]) => fixedAt.has(r * N + c))).length;
    const locks = el('div', { class: 'advLocks' });
    const door = el('div', { class: 'advVault' }); door.innerHTML = ADV_ART.vault;
    const paintLocks = () => { if (!vault) return; locks.innerHTML = ''; for (let i = 0; i < lockCount; i++) locks.append(el('span', { class: i < solvedCages.size ? 'open' : '' }, i < solvedCages.size ? '🔓' : '🔒')); };
    stage.append(el('div', { class: 'play' }, board, el('div', { class: 'side' }, ...(vault ? [door] : []), el('div', { class: 'prompt', style: { fontSize: '20px' } }, animal ? (vault ? 'Each animal once in every row, column and color group to open the locks' : 'Each animal once in every row, column and color group') : vault ? `Use 1 to ${N} in every row and column to open the locks` : `Use 1 to ${N} in every row and column`), ...(vault ? [locks] : []), pad)));

    if (animal && !vault) kkFarm(stage);
    let hints = 0;
    function hint(){
      if (over) return;
      const open = boxes.filter(x => !x.fixed && vals[x.r][x.c] !== sol[x.r][x.c]);
      if (!open.length) return;
      const x = pick(open);
      vals[x.r][x.c] = sol[x.r][x.c]; x.fixed = true; x.hinted = true; hints++;
      x.b.style.cursor = 'default';
      if (sel && sel[0] === x.r && sel[1] === x.c){ const nx = boxes.find(y => !y.fixed && !vals[y.r][y.c]); sel = nx ? [nx.r, nx.c] : null; }
      Sound.play('good'); paint(); pop(x.b); cagePops();
      if (vals.every(row => row.every(v => v))) check();
    }
    function put(k){
      if (!sel || over) return;
      if (boxes.find(x => x.r === sel[0] && x.c === sel[1]).fixed) return;
      Sound.play('tap');
      vals[sel[0]][sel[1]] = k;
      paint(); cagePops();
      if (vals.every(row => row.every(x => x))) check();
      else if (k){ // jump to the next empty square
        const nxt = boxes.find(x => !x.fixed && !vals[x.r][x.c] && (x.r * N + x.c) > sel[0] * N + sel[1]) || boxes.find(x => !x.fixed && !vals[x.r][x.c]);
        if (nxt){ sel = [nxt.r, nxt.c]; paint(); }
      }
    }
    function dupes(){
      const d = new Set();
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++){
        const v = vals[r][c]; if (!v) continue;
        for (let k = 0; k < N; k++){
          if (k !== c && vals[r][k] === v) d.add(r * N + c);
          if (k !== r && vals[k][c] === v) d.add(r * N + c);
        }
        if (animal) for (const [a, b] of cages[cage[r][c]].cells) if ((a !== r || b !== c) && vals[a][b] === v) d.add(r * N + c);
      }
      return d;
    }
    // a little celebration each time a whole cage is right
    const solvedCages = new Set();
    paintLocks();
    function cagePops(){
      const d = dupes();
      cages.forEach((cg, i) => {
        if (cg.op === '' || solvedCages.has(i)) return;
        if (cg.cells.every(([r, c]) => fixedAt.has(r * N + c))) return;
        if (cageOk(cg, vals) === true && cg.cells.every(([r, c]) => !d.has(r * N + c))){
          solvedCages.add(i);
          const bs = cg.cells.map(([r, c]) => boxes.find(x => x.r === r && x.c === c).b);
          bs.forEach(b => { b.classList.remove('cagePop'); void b.offsetWidth; b.classList.add('cagePop'); });
          const rs = bs.map(b => b.getBoundingClientRect());
          burst(rs.reduce((s, r) => s + r.left + r.width / 2, 0) / rs.length, rs.reduce((s, r) => s + r.top + r.height / 2, 0) / rs.length, { n: 8, dist: 60 });
          Sound.play('good');
        } else if (cageOk(cg, vals) !== true) solvedCages.delete(i);
      });
      paintLocks();
    }
    let badCages = new Set();
    function paint(){
      const d = dupes();
      for (const x of boxes){
        const v = vals[x.r][x.c];
        x.val.textContent = show(v);
        const isSel = sel && sel[0] === x.r && sel[1] === x.c;
        const wrong = d.has(x.r * N + x.c) || badCages.has(cage[x.r][x.c]);
        x.b.style.background = over ? '#dff5e7' : isSel ? '#bfe0ff' : x.hinted ? '#fff3c4' : wrong ? '#ffd0d0' : x.fixed && !animal ? '#d9e2ff' : cages[cage[x.r][x.c]].tint;
        x.b.style.boxShadow = animal && isSel && !over ? 'inset 0 0 0 5px #ff8a00' : 'none';
        if (animal && isSel && !over) x.b.style.background = cages[cage[x.r][x.c]].tint;
        x.val.style.color = x.hinted ? '#b7791f' : wrong && !x.fixed ? '#dc323c' : x.fixed ? '#1e286e' : '#2b7de9';
      }
    }
    function check(){
      badCages = new Set(cages.map((cg, i) => cageOk(cg, vals) === false ? i : -1).filter(i => i >= 0));
      const ok = !dupes().size && !badCages.size;
      if (ok){ over = true; sel = null; paint(); cheerAt = centerOf(grid); cheer('great', vault ? 'The vault is open!' : undefined);
        if (vault){ solvedCages.clear(); cages.forEach((cg, i) => cg.op !== '' && !cg.cells.every(([r, c]) => fixedAt.has(r * N + c)) && solvedCages.add(i)); paintLocks(); door.classList.add('open'); }
        setTimeout(() => ctx.finish(starsFromMistakes(mistakes + Math.floor(hints / 2), 0, 2), vault ? 'You opened every lock and escaped the vault!' : animal ? 'Every row, column and group works!' : 'Every row, column and cage works!'), vault ? 1800 : 900); return; }
      mistakes++; paint(); cheer('try', 'Something does not fit yet');
      setTimeout(() => { badCages = new Set(); paint(); }, 2500);
    }
    function resize(){
      const r = board.getBoundingClientRect();
      const s = Math.floor(Math.min(r.width, r.height, 560));
      grid.style.width = grid.style.height = s + 'px';
      grid.style.fontSize = Math.floor(s / N * (animal ? .55 : .42)) + 'px';
    }
    const ro = new ResizeObserver(resize); ro.observe(board);
    const first = boxes.find(x => !x.fixed); sel = [first.r, first.c];
    paint();
    return () => ro.disconnect();
  },
});

// Animal mode scene: a sunny farm with a red barn and a duck pond
const KK_FARM = {
  hills: `<svg viewBox="0 0 1000 600" preserveAspectRatio="none" width="100%" height="100%"><path d="M0 120 Q180 40 380 100 T760 80 T1000 90 V600 H0Z" fill="#8bc34a"/><path d="M0 200 Q250 130 520 190 T1000 170 V600 H0Z" fill="#7cb342"/><path d="M0 300 Q300 250 600 290 T1000 280 V600 H0Z" fill="#6aa336"/>
    <g fill="#5d9630" opacity=".5">${Array.from({ length: 40 }, (_, i) => `<path d="M${(i * 97) % 1000} ${330 + (i * 53) % 260} l6 -18 l6 18z"/>`).join('')}</g></svg>`,
  fence: `<svg viewBox="0 0 400 60" preserveAspectRatio="none" width="100%" height="100%"><g fill="#fff8ec" stroke="#b08b5a" stroke-width="2">${Array.from({ length: 11 }, (_, i) => `<path d="M${i * 40 + 2} 60 V12 l8 -10 l8 10 V60Z"/>`).join('')}<rect x="0" y="18" width="400" height="9"/><rect x="0" y="38" width="400" height="9"/></g></svg>`,
  barn: `<svg viewBox="0 0 240 220"><rect x="-40" y="196" width="320" height="30" fill="#6aa336"/>
    <path d="M30 100 L120 30 L210 100 V200 H30Z" fill="#d84a3a"/><path d="M18 104 L120 22 L222 104" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>
    <path d="M30 100 L120 30 L210 100" fill="none" stroke="#9e2b21" stroke-width="3"/>
    <rect x="96" y="58" width="48" height="34" fill="#fff"/><rect x="101" y="63" width="38" height="24" fill="#5a3519"/><path d="M101 63 L139 87 M139 63 L101 87" stroke="#fff" stroke-width="3"/>
    <rect x="78" y="122" width="84" height="78" fill="#fff"/><rect x="84" y="128" width="72" height="72" fill="#b8342a"/><path d="M84 128 L156 200 M156 128 L84 200" stroke="#fff" stroke-width="6"/><path d="M120 128 V200" stroke="#fff" stroke-width="4"/>
    <rect x="40" y="120" width="26" height="22" fill="#fff"/><rect x="174" y="120" width="26" height="22" fill="#fff"/><rect x="43" y="123" width="20" height="16" fill="#5a3519"/><rect x="177" y="123" width="20" height="16" fill="#5a3519"/>
    <g fill="#f2c14e" stroke="#c99a2e" stroke-width="2"><rect x="196" y="176" width="44" height="26" rx="6"/><path d="M204 180 v18 M218 180 v18 M232 180 v18" /></g></svg>`,
  tree: `<svg viewBox="0 0 120 160"><rect x="52" y="90" width="16" height="70" rx="4" fill="#795548"/><circle cx="60" cy="60" r="42" fill="#43a047"/><circle cx="32" cy="80" r="28" fill="#388e3c"/><circle cx="88" cy="80" r="28" fill="#388e3c"/><circle cx="48" cy="44" r="16" fill="#66bb6a"/>
    <circle cx="40" cy="70" r="6" fill="#e53935"/><circle cx="80" cy="56" r="6" fill="#e53935"/><circle cx="70" cy="90" r="6" fill="#e53935"/></svg>`,
  pond: `<svg viewBox="0 0 400 200"><ellipse cx="200" cy="120" rx="196" ry="76" fill="#5d9630"/><ellipse cx="200" cy="118" rx="180" ry="66" fill="#4fc3f7"/><ellipse cx="200" cy="124" rx="150" ry="48" fill="#29b6f6"/>
    <path d="M110 110 q20 -6 40 0 M240 140 q24 -6 48 0 M170 150 q16 -5 32 0" stroke="#e1f5fe" stroke-width="3" fill="none" stroke-linecap="round"/>
    <g fill="#66bb6a"><path d="M86 140 a18 10 0 1 0 30 -6 l-14 4z"/><path d="M300 104 a16 9 0 1 0 26 -6 l-12 4z"/></g><circle cx="98" cy="134" r="5" fill="#f48fb1"/>
    <g stroke="#558b2f" stroke-width="3"><path d="M40 120 V60 M52 124 V50 M362 118 V56 M372 122 V66"/></g><g fill="#6d4c41"><rect x="36" y="56" width="8" height="22" rx="4"/><rect x="48" y="46" width="8" height="22" rx="4"/><rect x="358" y="52" width="8" height="22" rx="4"/></g></svg>`,
  duck: `<svg viewBox="0 0 80 60"><ellipse cx="40" cy="40" rx="28" ry="14" fill="#fff"/><path d="M14 36 q-8 -10 2 -12 q4 6 8 10z" fill="#fff"/><circle cx="58" cy="22" r="12" fill="#fff"/><path d="M68 22 l12 3 l-12 4z" fill="#ff9800"/><circle cx="61" cy="19" r="2.4" fill="#222"/><path d="M28 38 q12 8 24 0" stroke="#e0e0e0" stroke-width="3" fill="none"/></svg>`,
  sun: `<svg viewBox="0 0 120 120"><g stroke="#ffd54f" stroke-width="8" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${60 + Math.cos(a) * 40} ${60 + Math.sin(a) * 40} L${60 + Math.cos(a) * 54} ${60 + Math.sin(a) * 54}"/>`; }).join('')}</g><circle cx="60" cy="60" r="30" fill="#ffeb3b"/></svg>`,
  cloud: `<svg viewBox="0 0 160 70"><g fill="#fff"><circle cx="50" cy="40" r="24"/><circle cx="82" cy="30" r="30"/><circle cx="116" cy="42" r="22"/><rect x="30" y="40" width="104" height="26" rx="13"/></g></svg>`,
};
function kkFarm(stage){
  stage.querySelectorAll('.decor').forEach(d => d.remove());
  stage.classList.add('kkFarm');
  const add = (html, style, cls = '') => { const d = el('div', { class: 'decor kkF ' + cls, style }); d.innerHTML = html; stage.prepend(d); return d; };
  // added back to front (prepend puts each new one underneath)
  const pond = add(KK_FARM.pond, {}, 'kkPond');
  const duck = el('div', { class: 'kkDuck' }); duck.innerHTML = KK_FARM.duck; pond.append(duck);
  add(KK_FARM.barn, { left: '-1%', top: 'calc(34% - min(230px,22vw) * .72)', width: 'min(250px,24vw)' });
  add(KK_FARM.tree, { right: '4%', top: 'calc(33% - min(150px,14vw) * .9)', width: 'min(120px,11vw)' });
  add(KK_FARM.fence, { left: 0, right: 0, top: '30%', height: 'min(46px,4.5vw)' });
  add(KK_FARM.hills, { left: 0, right: 0, top: '28%', bottom: 0 });
  add(KK_FARM.cloud, { left: '30%', top: '6%', width: 'min(150px,14vw)' }, 'kkCloud');
  add(KK_FARM.cloud, { left: '62%', top: '14%', width: 'min(110px,10vw)', animationDelay: '-20s' }, 'kkCloud');
  add(KK_FARM.sun, { left: '1%', top: '9%', width: 'min(110px,10vw)' });
}
