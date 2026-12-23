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
    // Star Shop adventure: a dinosaur dig. Cards are dirt tiles, and each pair uncovers part of a skeleton.
    const dig = Shop.skin('match').look === 'dino';
    const bones = el('div', { class: 'advBones' });
    const paintBones = () => { const k = Math.round(found * ADV_ART.dino.length / pairs); bones.innerHTML = `<svg viewBox="0 0 220 120"><rect width="220" height="120" rx="12" fill="#a1835a"/>${ADV_ART.dino.map((p, i) => `<g opacity="${i < k ? 1 : .13}"${i === k - 1 ? ' class="advNew"' : ''}>${p}</g>`).join('')}</svg>`; };
    if (dig){ tray.firstChild.textContent = 'Fossil'; tray.append(bones); }
    tray.append(...slots);
    // a dice-table layout on green felt, with math in the betting boxes
    const felt = el('div', { class: 'scene mFelt' });
    const PLACE = [['4', '2 + 2'], ['5', '10 ÷ 2'], ['6', '2 × 3'], ['8', '4 + 4'], ['9', '3 × 3'], ['10', '5 × 2']];
    const die = (x, y, r, n) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-22" y="-22" width="44" height="44" rx="9" fill="#e53935" stroke="#fff" stroke-width="2"/>${({ 1: [[0, 0]], 2: [[-10, -10], [10, 10]], 3: [[-11, -11], [0, 0], [11, 11]], 4: [[-10, -10], [10, -10], [-10, 10], [10, 10]], 5: [[-11, -11], [11, -11], [0, 0], [-11, 11], [11, 11]], 6: [[-10, -12], [10, -12], [-10, 0], [10, 0], [-10, 12], [10, 12]] })[n].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4.5" fill="#fff"/>`).join('')}</g>`;
    felt.innerHTML = `<svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice">
      <defs><radialGradient id="mfG" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#2fa04a"/><stop offset="1" stop-color="#145c26"/></radialGradient></defs>
      <rect width="1000" height="600" fill="url(#mfG)"/>
      <rect x="10" y="10" width="980" height="580" rx="60" fill="none" stroke="#6d4423" stroke-width="22"/>
      <rect x="22" y="22" width="956" height="556" rx="50" fill="none" stroke="#a0693a" stroke-width="5"/>
      <g fill="none" stroke="#fff" stroke-width="4" opacity=".85">
        <rect x="60" y="80" width="880" height="440" rx="40"/>
        <path d="M60 470 H940"/><path d="M60 410 H940" stroke-dasharray="0"/>
        ${PLACE.map((_, i) => `<rect x="${170 + i * 110}" y="80" width="110" height="110"/>`).join('')}
        <rect x="60" y="80" width="110" height="330"/><rect x="830" y="80" width="110" height="330"/>
      </g>
      <g font-weight="900" text-anchor="middle" fill="#fff">
        ${PLACE.map(([n, eq], i) => `<text x="${225 + i * 110}" y="128" font-size="34" fill="#ffd600">${n}</text><text x="${225 + i * 110}" y="166" font-size="22">${eq}</text>`).join('')}
        <text x="500" y="448" font-size="34" letter-spacing="10" fill="#ffd600">TIMES TABLE LINE</text>
        <text x="500" y="505" font-size="26" letter-spacing="4">2 × 2 = 4 · 3 × 3 = 9 · 4 × 4 = 16 · 5 × 5 = 25</text>
        <text transform="translate(100 245) rotate(-90)" font-size="28" letter-spacing="4" fill="#ffd600">FIELD</text>
        <text transform="translate(146 245) rotate(-90)" font-size="18">1+1 · 2+1 · 3+1</text>
        <text transform="translate(900 245) rotate(90)" font-size="28" letter-spacing="4" fill="#ffd600">DOUBLES</text>
        <text transform="translate(854 245) rotate(90)" font-size="18">6+6 · 7+7 · 8+8</text>
        <text x="500" y="300" font-size="60" opacity=".12" letter-spacing="8">MATCH × MATCH</text>
      </g>
      ${die(905, 545, -14, 6)}${die(955, 528, 18, 3)}
      ${[['#e53935', 60, 548], ['#1e88e5', 92, 556], ['#212121', 124, 548]].map(([c, x, y]) => [0, 1, 2].map(k => `<g transform="translate(${x} ${y - k * 6})"><ellipse rx="16" ry="7" fill="${c}"/><ellipse rx="16" ry="7" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 5"/></g>`).join('')).join('')}
    </svg>`;
    if (dig) felt.innerHTML = `<svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice"><rect width="1000" height="600" fill="#b08d5e"/>
      ${Array.from({ length: 60 }, (_, i) => `<ellipse cx="${(i * 173) % 1000}" cy="${(i * 97) % 600}" rx="${6 + i % 9}" ry="${4 + i % 5}" fill="${['#8d6e4a', '#9c7b52', '#c8a878'][i % 3]}"/>`).join('')}
      <path d="M0 40 H1000 M0 560 H1000" stroke="#ffd600" stroke-width="10" stroke-dasharray="40 30"/>
      <g transform="translate(930 520) rotate(30)"><rect x="-6" y="-70" width="12" height="80" rx="4" fill="#8d5524"/><path d="M-24 10 H24 L16 44 Q0 54 -16 44Z" fill="#90a4ae" stroke="#546e7a" stroke-width="3"/></g>
      <g transform="translate(60 520) rotate(-20)"><path d="M-30 0 H30 M0 -10 V-50" stroke="#795548" stroke-width="10" stroke-linecap="round"/><path d="M-36 -2 Q0 -26 36 -2" stroke="#9e9e9e" stroke-width="8" fill="none"/></g></svg>`;
    stage.append(felt);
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
        const si = found - 1; setTimeout(() => { toTray(p, q, si); if (dig) paintBones(); }, 650);
        if (dig && found === pairs) setTimeout(() => { const big = el('div', { class: 'advBigBones' }); big.innerHTML = `<svg viewBox="0 0 220 120">${ADV_ART.dino.join('')}</svg>`; board.append(big); }, 900);
        cheer(found === pairs ? 'great' : 'good', `${p.c.f.a} × ${p.c.f.b} = ${p.c.f.a * p.c.f.b}`);
        ctx.info(`${found} / ${pairs} pairs`);
        if (found === pairs) setTimeout(() => ctx.finish(misses <= pairs * 2 ? 3 : 2, dig ? `You dug up a whole dinosaur!` : `You found all ${pairs} pairs!`), dig ? 2200 : 1700);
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
    if (dig) paintBones();
    return () => ro.disconnect();
  },
});
