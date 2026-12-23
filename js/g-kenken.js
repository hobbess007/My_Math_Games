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
function cageOk(cg, vals){
  const v = cg.cells.map(([r, c]) => vals[r][c]);
  if (v.some(x => !x)) return null;
  if (cg.op === '') return v[0] === cg.target;
  if (cg.op === 'add') return v.reduce((a, b) => a + b, 0) === cg.target;
  if (cg.op === 'mul') return v.reduce((a, b) => a * b, 1) === cg.target;
  const [hi, lo] = v[0] > v[1] ? v : [v[1], v[0]];
  return cg.op === 'sub' ? hi - lo === cg.target : hi / lo === cg.target;
}

MMG.games.push({
  id: 'kenken', name: 'Mini KenKen', icon: '🔢', color: '#e3d4ff',
  desc: 'No repeats in any row or column, and every cage hits its target.',
  help: 'Put one of each number in every row and every column, with no repeats. The thick lines make cages. The little label says the target and the operation: "7+" means the numbers in that cage add up to 7. "6×" means they multiply to 6. Tap a square, then tap a number. Stuck? 💡 Hint fills in one square for you and locks it.',
  levels: [['Easy', '3×3 grid, adding'], ['Medium', '4×4 grid, adding and subtracting'], ['Hard', '4×4 grid, all four operations']],
  start(stage, ctx){
    const L = ctx.level;
    const N = L === 1 ? 3 : 4;
    const ops = L === 1 ? ['add'] : L === 2 ? ['add', 'sub'] : ['add', 'sub', 'mul', 'div'];
    const { sol, cage, cages } = makeKenKen(N, ops);
    ctx.cheat = () => { for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) vals[r][c] = sol[r][c]; check(); };
    const vals = Array.from({ length: N }, () => Array(N).fill(0));
    for (const cg of cages) if (cg.op === '') { const [r, c] = cg.cells[0]; vals[r][c] = cg.target; cg.fixed = true; }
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

    const grid = el('div', { class: 'kkGrid', style: { display: 'grid', gridTemplateColumns: `repeat(${N},1fr)`, background: '#1e286e', padding: '4px', borderRadius: '14px', gap: '0' } });
    const boxes = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++){
      const id = cage[r][c];
      const same = (a, b) => a >= 0 && b >= 0 && a < N && b < N && cage[a][b] === id;
      const bw = (a, b) => same(a, b) ? '1px solid #b8c2e6' : '4px solid #1e286e';
      const cg = cages[id];
      const first = cg.cells.reduce((m, x) => (x[0] * N + x[1] < m[0] * N + m[1] ? x : m));
      const label = first[0] === r && first[1] === c ? (cg.op === '' ? '' : `${cg.target}${OPS[cg.op].sym}`) : '';
      const fixed = cg.fixed;
      const val = el('span');
      const b = el('div', { class: 'cell', style: { position: 'relative', borderRadius: '0', aspectRatio: '1', boxShadow: 'none', borderTop: bw(r - 1, c), borderBottom: bw(r + 1, c), borderLeft: bw(r, c - 1), borderRight: bw(r, c + 1), background: fixed ? '#e9efff' : '#fff', cursor: fixed ? 'default' : 'pointer' } },
        el('span', { class: 'lbl', style: { position: 'absolute', left: '6px', top: '3px', fontSize: '.38em', color: '#6a3fb5' } }, label), val);
      if (!fixed) b.addEventListener('click', () => { if (boxes.find(x => x.r === r && x.c === c).fixed) return; sel = [r, c]; Sound.play('tap'); paint(); });
      boxes.push({ b, val, r, c, fixed });
    }
    grid.append(...boxes.map(x => x.b));
    const board = el('div', { class: 'board' }, grid);
    const pad = el('div', { class: 'keypad', style: { gridTemplateColumns: `repeat(${N === 3 ? 3 : 2},1fr)` } });
    for (let k = 1; k <= N; k++) pad.append(el('button', { onclick: () => put(k) }, String(k)));
    pad.append(el('button', { class: 'del', onclick: () => put(0), style: N === 3 ? { gridColumn: 'span 3' } : { gridColumn: 'span 2' } }, '⌫ Erase'));
    pad.append(el('button', { class: 'hint', onclick: hint, style: N === 3 ? { gridColumn: 'span 3' } : { gridColumn: 'span 2' } }, '💡 Hint'));
    // Star Shop adventure: escape the vault. Every solved cage pops a lock, and the last one opens the door.
    const vault = Shop.skin('kenken').look === 'vault';
    const lockCount = cages.filter(cg => cg.op !== '').length;
    const locks = el('div', { class: 'advLocks' });
    const door = el('div', { class: 'advVault' }); door.innerHTML = ADV_ART.vault;
    const paintLocks = () => { if (!vault) return; locks.innerHTML = ''; for (let i = 0; i < lockCount; i++) locks.append(el('span', { class: i < solvedCages.size ? 'open' : '' }, i < solvedCages.size ? '🔓' : '🔒')); };
    stage.append(el('div', { class: 'play' }, board, el('div', { class: 'side' }, ...(vault ? [door] : []), el('div', { class: 'prompt', style: { fontSize: '20px' } }, vault ? `Use 1 to ${N} in every row and column to open the locks` : `Use 1 to ${N} in every row and column`), ...(vault ? [locks] : []), pad)));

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
        x.val.textContent = v || '';
        const isSel = sel && sel[0] === x.r && sel[1] === x.c;
        const wrong = d.has(x.r * N + x.c) || badCages.has(cage[x.r][x.c]);
        x.b.style.background = over ? '#dff5e7' : isSel ? '#bfe0ff' : x.hinted ? '#fff3c4' : wrong ? '#ffd0d0' : x.fixed ? '#d9e2ff' : cages[cage[x.r][x.c]].tint;
        x.val.style.color = x.hinted ? '#b7791f' : wrong && !x.fixed ? '#dc323c' : x.fixed ? '#1e286e' : '#2b7de9';
      }
    }
    function check(){
      badCages = new Set(cages.map((cg, i) => cageOk(cg, vals) === false ? i : -1).filter(i => i >= 0));
      const ok = !dupes().size && !badCages.size;
      if (ok){ over = true; sel = null; paint(); cheerAt = centerOf(grid); cheer('great', vault ? 'The vault is open!' : undefined);
        if (vault){ solvedCages.clear(); cages.forEach((cg, i) => cg.op !== '' && solvedCages.add(i)); paintLocks(); door.classList.add('open'); }
        setTimeout(() => ctx.finish(starsFromMistakes(mistakes + Math.floor(hints / 2), 0, 2), vault ? 'You opened every lock and escaped the vault!' : 'Every row, column and cage works!'), vault ? 1800 : 900); return; }
      mistakes++; paint(); cheer('try', 'Something does not fit yet');
      setTimeout(() => { badCages = new Set(); paint(); }, 2500);
    }
    function resize(){
      const r = board.getBoundingClientRect();
      const s = Math.floor(Math.min(r.width, r.height, 560));
      grid.style.width = grid.style.height = s + 'px';
      grid.style.fontSize = Math.floor(s / N * .42) + 'px';
    }
    const ro = new ResizeObserver(resize); ro.observe(board);
    const first = boxes.find(x => !x.fixed); sel = [first.r, first.c];
    paint();
    return () => ro.disconnect();
  },
});
