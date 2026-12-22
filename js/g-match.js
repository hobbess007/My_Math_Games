/* Times Table Match: a memory card game. */
'use strict';

function dotPicture(rows, cols){
  const s = 10, gap = 3, w = cols * (s + gap), h = rows * (s + gap);
  const g = svg('svg', { viewBox: `0 0 ${w} ${h}`, style: 'width:86%;height:70%' });
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
    g.append(svg('circle', { cx: c * (s + gap) + s / 2 + 1, cy: r * (s + gap) + s / 2 + 1, r: s / 2, fill: '#e53935' }));
  return g;
}

MMG.games.push({
  id: 'match', name: 'Times Table Match', icon: '🃏', color: '#cfe8ff',
  desc: 'Flip cards to find the matching pairs.',
  help: 'Tap two cards to flip them. If they match, they stay up! A fact like 6 × 7 matches its answer 42. A dot picture with 4 rows of 6 dots matches 4 × 6. Find every pair. Pick the kind of cards when you start. A grown-up can pick the times tables in settings.',
  levels: [['6 pairs', ''], ['8 pairs', ''], ['10 pairs', '']],
  opts: [{ key: 'mode', label: 'Cards', def: 'both', choices: [['fact', '6 × 7 ↔ 42'], ['dots', 'Dots ↔ 6 × 7'], ['both', 'Mix']] }],
  label: (l, o) => `${[6, 8, 10][l - 1]} pairs · ${{ fact: 'Answers', dots: 'Dots', both: 'Mix' }[o.mode]}`,
  start(stage, ctx){
    let pairs = ctx.level === 1 ? 6 : ctx.level === 2 ? 8 : 10;
    const mode = ctx.opt.mode || 'both';
    const tables = Settings.get('tables');
    const facts = [], products = new Set(), seen = new Set();
    for (let t = 0; t < 2000 && facts.length < pairs; t++){
      const a = pick(tables), b = rint(1, 10);
      const [x, y] = Math.random() < .5 ? [a, b] : [b, a];
      const key = Math.min(x, y) + 'x' + Math.max(x, y);
      if (products.has(x * y) || seen.has(key)) continue;
      if (t < 1000 && (x === 1 || y === 1)) continue;
      products.add(x * y); seen.add(key);
      facts.push({ a: x, b: y, kind: mode === 'both' ? (facts.length % 2 ? 'dots' : 'fact') : mode });
    }
    pairs = facts.length;
    const cards = [];
    facts.forEach((f, i) => {
      cards.push({ pair: i, face: 'fact', f });
      cards.push({ pair: i, face: f.kind === 'dots' ? 'dots' : 'answer', f });
    });
    shuffle(cards);
    const cols = cards.length <= 12 ? 4 : cards.length <= 16 ? 4 : 5;
    const rows = Math.ceil(cards.length / cols);
    const grid = el('div', { style: { display: 'grid', gridTemplateColumns: `repeat(${cols},1fr)`, gridTemplateRows: `repeat(${rows},1fr)`, gap: '12px' } });
    const board = el('div', { class: 'board' }, grid);
    // matched pairs fly into this tray
    const tray = el('div', { class: 'mTray' }, el('div', { class: 'mTrayTitle' }, 'Pairs'));
    const slots = Array.from({ length: pairs }, () => el('div', { class: 'mSlot' }));
    tray.append(...slots);
    stage.append(el('div', { class: 'play' }, board, tray));
    function toTray(p, q, si){
      const slot = slots[si], sr = slot.getBoundingClientRect();
      [p, q].forEach((x, k) => {
        const r = x.n.getBoundingClientRect();
        const ghost = x.n.cloneNode(true);
        Object.assign(ghost.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0, zIndex: 20, transition: 'all .55s cubic-bezier(.5,0,.4,1)', pointerEvents: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' });
        ghost.classList.remove('pop');
        document.body.append(ghost);
        requestAnimationFrame(() => requestAnimationFrame(() => Object.assign(ghost.style, { left: (sr.left + (k ? sr.width / 2 : 0)) + 'px', top: sr.top + 'px', width: sr.width / 2 + 'px', height: sr.height + 'px', opacity: .3, transform: 'rotate(' + (k ? 8 : -8) + 'deg)' })));
        setTimeout(() => ghost.remove(), 600);
        x.n.classList.add('gone');
      });
      setTimeout(() => { slot.textContent = `${p.c.f.a} × ${p.c.f.b} = ${p.c.f.a * p.c.f.b}`; slot.classList.add('full'); pop(slot); }, 560);
    }

    let up = [], found = 0, misses = 0, lock = false;
    const nodes = cards.map(c => {
      const front = c.face === 'fact' ? el('span', null, `${c.f.a} × ${c.f.b}`) : c.face === 'answer' ? el('span', null, String(c.f.a * c.f.b)) : dotPicture(c.f.a, c.f.b);
      const n = el('button', { class: 'mcard back', style: { borderRadius: '18px', fontSize: 'inherit', padding: '4px', flexDirection: 'column' }, onclick: () => flip(c, n) });
      n.innerHTML = '<span style="font-size:1.4em">★</span>';
      c.front = front; return n;
    });
    grid.append(...nodes);
    // a quick card turn: squeeze to nothing, swap the face, open back up
    function turn(n, swap){ n.classList.add('turn'); setTimeout(() => { swap(); n.classList.remove('turn'); }, 140); }
    function show(c, n){ turn(n, () => { n.classList.remove('back'); n.innerHTML = ''; n.append(c.front); n.style.background = c.done ? '#dff5e7' : '#fff'; n.style.color = '#1e286e'; }); }
    function hide(c, n){ turn(n, () => { n.classList.add('back'); n.innerHTML = '<span style="font-size:1.4em">★</span>'; n.style.background = ''; }); }
    function flip(c, n){
      if (lock || c.done || up.some(u => u.c === c)) return;
      Sound.play('tap'); show(c, n); up.push({ c, n });
      if (up.length < 2) return;
      const [p, q] = up;
      if (p.c.pair === q.c.pair){
        p.c.done = q.c.done = true; up = []; found++;
        [p, q].forEach(x => setTimeout(() => { x.n.style.background = '#dff5e7'; pop(x.n); }, 160));
        const si = found - 1; setTimeout(() => toTray(p, q, si), 650);
        cheer(found === pairs ? 'great' : 'good', `${p.c.f.a} × ${p.c.f.b} = ${p.c.f.a * p.c.f.b}`);
        ctx.info(`${found} / ${pairs} pairs`);
        if (found === pairs) setTimeout(() => ctx.finish(misses <= pairs * 2 ? 3 : 2, `You found all ${pairs} pairs!`), 1700);
      } else {
        misses++; lock = true;
        setTimeout(() => { hide(p.c, p.n); hide(q.c, q.n); up = []; setTimeout(() => lock = false, 160); }, 1100);
      }
    }
    function resize(){
      const r = board.getBoundingClientRect();
      const cw = (r.width - 12 * (cols - 1)) / cols, ch = (r.height - 12 * (rows - 1)) / rows;
      const s = Math.floor(Math.min(cw, ch * 1.3, 200));
      grid.style.gridTemplateColumns = `repeat(${cols},${s}px)`;
      grid.style.gridTemplateRows = `repeat(${rows},${Math.floor(s / 1.3)}px)`;
      grid.style.fontSize = Math.floor(s * .2) + 'px';
    }
    const ro = new ResizeObserver(resize); ro.observe(board);
    ctx.cheat = () => { lock = false; up = []; for (let i = 0; i < pairs; i++){ const two = cards.map((c, j) => [c, j]).filter(([c]) => c.pair === i); two.forEach(([c, j]) => flip(c, nodes[j])); } };
    ctx.info(`0 / ${pairs} pairs`);
    return () => ro.disconnect();
  },
});
