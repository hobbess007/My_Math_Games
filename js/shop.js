/* Star Shop: spend stars on new colors and new pictures for each game.
   Stars earned are never taken away: the shop keeps its own "spent" count,
   so stars to spend = all stars earned - stars spent. */
'use strict';

// Each game's unlocks: [slot, id, name, kind]. kind 'c' is a color swap (base 10 stars), 'p' a new picture (base 20),
// 'a' an adventure (base 25) that changes the whole story of the game while the math stays the same.
// Adventures sit in the 'look' slot, so a game wears one picture or one adventure at a time.
// One choice can be in use per slot, so a game can wear a color, a picture and an extra together.
// Every unlock bought raises the price of everything still locked by 1 star.
const SHOP_ITEMS = {
  snake: [['color', 'blue', 'Blue snake', 'c'], ['color', 'purple', 'Purple snake', 'c'], ['color', 'orange', 'Orange snake', 'c'],
    ['color', 'rainbow', 'Rainbow snake', 'p'], ['color', 'tiger', 'Tiger stripes', 'p'], ['food', 'berry', 'Strawberries instead of apples', 'p'], ['look', 'snow', 'Snowy garden', 'p'], ['look', 'dragon', 'Adventure: dragon flight', 'a']],
  honeycomb: [['color', 'blue', 'Blue honeycomb', 'c'], ['color', 'pink', 'Pink honeycomb', 'c'], ['color', 'mint', 'Mint honeycomb', 'c'], ['look', 'butterfly', 'Butterfly garden', 'p'], ['look', 'penguin', 'Adventure: penguin river crossing', 'a']],
  stitch: [['color', 'pink', 'Pink fabric', 'c'], ['color', 'blue', 'Blue fabric', 'c'], ['color', 'mint', 'Mint fabric', 'c'],
    ['thread', 'gold', 'Sparkly gold thread', 'p'], ['pics', 'pack', 'New pictures: dinosaur, robot, castle', 'p'], ['look', 'picnic', 'Picnic blanket', 'p'], ['look', 'stars', 'Adventure: light up the night sky', 'a']],
  crossword: [['color', 'yellow', 'Yellow paper', 'c'], ['color', 'blue', 'Blue paper', 'c'], ['color', 'pink', 'Pink paper', 'c'], ['look', 'chalk', 'Chalkboard', 'p'], ['look', 'city', 'Adventure: power up the city', 'a']],
  pyramid: [['color', 'red', 'Red bricks', 'c'], ['color', 'stone', 'Gray stone', 'c'], ['color', 'gold', 'Gold blocks', 'c'], ['look', 'snow', 'Ice pyramid', 'p'], ['look', 'rocket', 'Adventure: rocket launch', 'a']],
  kenken: [['color', 'ocean', 'Ocean colors', 'c'], ['color', 'candy', 'Candy colors', 'c'], ['color', 'forest', 'Forest colors', 'c'], ['look', 'cave', 'Glowing gem cave', 'p'], ['look', 'vault', 'Adventure: escape the vault', 'a']],
  target: [['color', 'green', 'Green target', 'c'], ['color', 'purple', 'Purple target', 'c'], ['color', 'orange', 'Orange target', 'c'],
    ['color', 'pumpkin', 'Pumpkin target', 'p'], ['arrows', 'rainbow', 'Rainbow arrows', 'p'], ['look', 'space', 'Space target', 'p'], ['look', 'ship', 'Adventure: asteroid dodge', 'a']],
  balance: [['color', 'blue', 'Blue stall', 'c'], ['color', 'green', 'Green stall', 'c'], ['color', 'purple', 'Purple stall', 'c'], ['look', 'candy', 'Cupcake shop', 'p'], ['look', 'rope', 'Adventure: tightrope walk', 'a']],
  numberline: [['color', 'blue', 'Blue flag', 'c'], ['color', 'purple', 'Purple flag', 'c'], ['color', 'gold', 'Gold flag', 'c'], ['look', 'snow', 'Snowy island', 'p'], ['look', 'sub', 'Adventure: submarine dive', 'a']],
  race: [['color', 'blue', 'Blue car', 'c'], ['color', 'gold', 'Gold race car', 'c'], ['color', 'pink', 'Pink car', 'c'], ['color', 'flame', 'Flame paint', 'p'],
    ['wheels', 'monster', 'Big monster wheels', 'p'], ['look', 'moon', 'Moon race', 'p'], ['look', 'volcano', 'Volcano escape', 'p'], ['look', 'shark', 'Adventure: shark chase', 'a']],
  match: [['color', 'red', 'Red cards', 'c'], ['color', 'purple', 'Purple cards', 'c'], ['color', 'gold', 'Gold cards', 'c'], ['backs', 'rocket', 'Rocket card backs', 'p'], ['look', 'space', 'Space table', 'p'], ['look', 'dino', 'Adventure: dinosaur dig', 'a']],
  monster: [['color', 'slime', 'Slime lab', 'c'], ['color', 'candy', 'Candy lab', 'c'], ['color', 'night', 'Night lab', 'c'],
    ['robot', 'on', 'Robot monster parts', 'p'], ['sea', 'on', 'Sea creature parts', 'p']],
  menu: [['look', 'night', 'Night sky menu', 'p']],
};

// Preview builds only: 1,000 extra stars to try the shop. The live site (github.io) never gets them.
const TEST_STARS = /github\.io$/.test(location.hostname) ? 0 : 1000;

const Shop = {
  data(){ const d = Store.get('shop', {}); return { spent: d.spent || 0, owned: d.owned || [], use: d.use || {} }; },
  save(d){ Store.set('shop', d); },
  wallet(){ return Math.max(0, Stars.total() + TEST_STARS - this.data().spent); },
  key(gid, slot, id){ return `${gid}.${slot}.${id}`; },
  owns(gid, slot, id){ return this.data().owned.includes(this.key(gid, slot, id)); },
  price(kind){ return (kind === 'c' || kind === 'color' ? 10 : kind === 'a' ? 25 : 20) + this.data().owned.length; },
  buy(gid, slot, id, kind){
    const d = this.data(), p = this.price(kind);
    if (this.owns(gid, slot, id) || this.wallet() < p) return false;
    d.spent += p; d.owned.push(this.key(gid, slot, id));
    d.use[gid] = Object.assign({}, d.use[gid], { [slot]: id });
    this.save(d); return true;
  },
  setUse(gid, slot, id){ const d = this.data(); d.use[gid] = Object.assign({}, d.use[gid], { [slot]: id }); this.save(d); },
  // what a game should look like right now: { color, look, and any extras such as food or wheels } (null when unused)
  skin(gid){ const u = this.data().use[gid] || {}; const out = { color: null, look: null }; for (const k in u) out[k] = u[k] || null; return out; },
  // classes for the game area: c-<color>, l-<picture>, and <slot>-<id> for extras
  tileArt(gid){
    const items = SHOP_ITEMS[gid], use = this.data().use[gid] || {};
    if (!items || gid === 'menu') return null;
    const slots = ['look', 'color'].concat(Object.keys(use).filter(k => k !== 'look' && k !== 'color'));
    for (const slot of slots){
      const it = use[slot] && items.find(x => x[0] === slot && x[1] === use[slot]);
      if (it) return `<svg viewBox="0 0 160 96" preserveAspectRatio="xMidYMid slice">${(it[3] === 'a' ? ADV_PREVIEW : PREVIEW)[gid](it)}${it[3] === 'a' ? '' : TILE_SPARKLES}</svg>`;
    }
    return null;
  },
  classes(gid){ const sk = this.skin(gid); return Object.entries(sk).filter(([, v]) => v).map(([k, v]) => k === 'color' ? 'c-' + v : k === 'look' ? 'l-' + v : `${k}-${v}`).join(' '); },
};

/* Twinkling sparkles laid over a color or picture tile on the menu */
const TILE_SPARKLES = `<g fill="#fff">${[[18, 16], [142, 20], [24, 80], [140, 78]].map(([x, y], i) => `<path class="taTwinkle" style="animation-delay:${i * .5}s" d="M${x} ${y - 6} L${x + 1.6} ${y - 1.6} L${x + 6} ${y} L${x + 1.6} ${y + 1.6} L${x} ${y + 6} L${x - 1.6} ${y + 1.6} L${x - 6} ${y} L${x - 1.6} ${y - 1.6}Z"/>`).join('')}</g>`;

/* Little pictures for the shop cards: each one shows the change itself */
const SV = (w, inner) => `<rect width="160" height="96" fill="${w}"/>${inner}`;
const STAR = (x, y, r, f = '#ffd600') => `<path transform="translate(${x} ${y}) scale(${r / 10})" d="M0 -10 L2.9 -4 L9.5 -3.1 L4.7 1.5 L5.9 8.1 L0 5 L-5.9 8.1 L-4.7 1.5 L-9.5 -3.1 L-2.9 -4Z" fill="${f}" stroke="#c98a1c" stroke-width="1.5"/>`;
const PREVIEW = {
  monster(it){
    const lab = { slime: ['#d8f5c8', '#7cb35b'], candy: ['#ffe0ef', '#f48fb1'], night: ['#2a2f5c', '#151938'] }[it[1]] || ['#e3d4ff', '#a58fdc'];
    const mon = MonsterArt.draw(MONSTER_DEMO(it[0] === 'color' ? '' : it[0])).replace('<svg ', '<svg x="44" y="2" width="72" height="93" ');
    return `<rect width="160" height="96" fill="${lab[0]}"/><rect y="72" width="160" height="24" fill="${lab[1]}"/>${mon}`;
  },
  snake(it){
    const C = { blue: ['#0d47a1', '#1e88e5'], purple: ['#4a148c', '#8e24aa'], orange: ['#a33a0b', '#f57c00'] }[it[1]];
    const grass = `<rect width="160" height="96" fill="#a5d86e"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${i * 20}" y="${i % 2 * 48}" width="20" height="48" fill="#99cf62"/>`).join('')}`;
    if (it[1] === 'berry') return grass + [[40, 4], [80, 9], [120, 12]].map(([x, n]) => `<g transform="translate(${x} 50)"><path d="M-15 -9 Q0 -15 15 -9 Q13 16 0 24 Q-13 16 -15 -9Z" fill="#e53935"/><g fill="#ffeb3b">${[[-7, -2], [6, -3], [-3, 8], [7, 7], [0, -6]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="1.3" ry="2"/>`).join('')}</g><path d="M-10 -11 l4 -7 l6 5 l6 -5 l4 7z" fill="#43a047"/><text y="7" text-anchor="middle" font-size="13" font-weight="900" fill="#fff" stroke="#8e1414" stroke-width="3" paint-order="stroke">${n}</text></g>`).join('');
    if (it[1] === 'snow') return SV('#e3f0fc', `${[[20, 20], [60, 74], [110, 18], [146, 60], [90, 44], [30, 60]].map(([x, y]) => `<path d="M${x} ${y - 7} V${y + 7} M${x - 6} ${y - 4} L${x + 6} ${y + 4} M${x + 6} ${y - 4} L${x - 6} ${y + 4}" stroke="#9cc9f0" stroke-width="2"/>`).join('')}<path d="M24 64 Q54 36 84 58 T126 50" stroke="#1b6e34" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M24 64 Q54 36 84 58 T126 50" stroke="#34b45c" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="130" cy="49" r="13" fill="#3cc466" stroke="#1b6e34" stroke-width="3"/><circle cx="134" cy="45" r="3.5" fill="#fff"/>`);
    let body;
    if (it[1] === 'rainbow') body = `<defs><linearGradient id="pvRb"><stop offset="0" stop-color="#e53935"/><stop offset=".25" stop-color="#fdd835"/><stop offset=".5" stop-color="#43a047"/><stop offset=".75" stop-color="#1e88e5"/><stop offset="1" stop-color="#8e24aa"/></linearGradient></defs><path d="M20 62 Q50 32 80 56 T128 46" stroke="url(#pvRb)" stroke-width="20" fill="none" stroke-linecap="round"/><circle cx="132" cy="45" r="14" fill="#8e24aa" stroke="#4a148c" stroke-width="3"/>`;
    else if (it[1] === 'tiger') body = `<defs><pattern id="pvTg" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#fb8c00"/><rect width="5" height="14" fill="#3e2723"/></pattern></defs><path d="M20 62 Q50 32 80 56 T128 46" stroke="url(#pvTg)" stroke-width="20" fill="none" stroke-linecap="round"/><circle cx="132" cy="45" r="14" fill="#ffa040" stroke="#3e2723" stroke-width="3"/>`;
    else body = `<path d="M20 62 Q50 32 80 56 T128 46" stroke="${C[0]}" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M20 62 Q50 32 80 56 T128 46" stroke="${C[1]}" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="132" cy="45" r="14" fill="${C[1]}" stroke="${C[0]}" stroke-width="3"/>`;
    return grass + body + `<circle cx="136" cy="41" r="4" fill="#fff"/><circle cx="137" cy="41" r="2" fill="#000"/>`;
  },
  honeycomb(it){
    if (it[1] === 'butterfly') return SV('#c5e8a6', `${[[24, 78, '#f06292'], [60, 86, '#ffd54f'], [130, 80, '#ba68c8'], [100, 88, '#4fc3f7']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><circle r="6" fill="${c}"/><circle r="2.5" fill="#fff59d"/></g>`).join('')}<g transform="translate(80 40)"><path d="M0 0 C-30 -30 -40 10 -6 6 C-30 24 -10 34 0 6 C10 34 30 24 6 6 C40 10 30 -30 0 0Z" fill="#ab47bc" stroke="#4a148c" stroke-width="2"/><path d="M0 -10 V14" stroke="#3e2723" stroke-width="4" stroke-linecap="round"/></g>`);
    const C = { blue: ['#4fc3f7', '#0277bd', '#e8f6ff'], pink: ['#f48fb1', '#c2185b', '#fff0f6'], mint: ['#69f0ae', '#00a152', '#effff4'] }[it[1]];
    const hex = (x, y, f) => `<polygon points="${[0, 1, 2, 3, 4, 5].map(k => { const a = Math.PI / 180 * (60 * k - 30); return `${x + 22 * Math.cos(a)},${y + 22 * Math.sin(a)}`; }).join(' ')}" fill="${f}" stroke="${C[1]}" stroke-width="3"/>`;
    return SV(C[2], hex(42, 30, C[0]) + hex(80, 30, C[2]) + hex(118, 30, C[0]) + hex(61, 63, C[0]) + hex(99, 63, C[0]) + `<text x="42" y="36" text-anchor="middle" font-size="17" font-weight="800" fill="#1e286e">3</text><text x="61" y="69" text-anchor="middle" font-size="17" font-weight="800" fill="#1e286e">4</text>`);
  },
  stitch(it){
    const X = (x, y, c, s = 8) => `<path d="M${x - s} ${y - s} L${x + s} ${y + s} M${x + s} ${y - s} L${x - s} ${y + s}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
    if (it[1] === 'picnic') return `<rect width="160" height="96" fill="#fff"/><g fill="rgba(229,57,53,.55)">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${i * 20}" width="10" height="96"/><rect y="${i * 20}" width="160" height="10"/>`).join('')}</g><circle cx="80" cy="48" r="32" fill="#f4ecda" stroke="#d7a86e" stroke-width="6"/>${X(70, 44, '#e53935')}${X(90, 44, '#e53935')}${X(80, 58, '#e53935')}`;
    if (it[1] === 'gold') return SV('#f4ecda', `${[0, 1, 2, 3, 4].map(i => X(22 + i * 29, 48, '#ffb300', 10)).join('')}${[[30, 26], [90, 72], [136, 24], [62, 22]].map(([x, y]) => STAR(x, y, 5, '#fff59d')).join('')}`);
    if (it[1] === 'pack') return SV('#f4ecda', `<g transform="translate(10 14)">${['..GG', '.GGG', 'GGG.', 'G.G.'].map((r, y) => [...r].map((ch, x) => ch === 'G' ? `<rect x="${x * 10}" y="${y * 10 + 20}" width="9" height="9" fill="#43a047"/>` : '').join('')).join('')}</g><g transform="translate(62 18)">${['.BB.', 'BWWB', 'BBBB', 'B..B'].map((r, y) => [...r].map((ch, x) => ch !== '.' ? `<rect x="${x * 10}" y="${y * 10 + 16}" width="9" height="9" fill="${ch === 'W' ? '#ffeb3b' : '#90a4ae'}"/>` : '').join('')).join('')}</g><g transform="translate(112 18)">${['G.G.G', 'GGGGG', 'GG.GG', 'GG.GG'].map((r, y) => [...r].map((ch, x) => ch !== '.' ? `<rect x="${x * 8}" y="${y * 10 + 16}" width="7" height="9" fill="#8d6e63"/>` : '').join('')).join('')}</g>`);
    const f = { pink: '#fde3ee', blue: '#dff3ff', mint: '#ddf8e6' }[it[1]];
    return `<rect width="160" height="96" fill="#b9875a"/><circle cx="80" cy="48" r="40" fill="${f}" stroke="#d7a86e" stroke-width="7"/>${X(68, 40, '#e53935')}${X(84, 40, '#e53935')}${X(76, 56, '#e53935')}${X(92, 56, '#9b1b30')}`;
  },
  crossword(it){
    const box = (x, y, t, f = '#fff', s = '#9fbff5', c = '#1e286e') => `<rect x="${x}" y="${y}" width="28" height="28" rx="5" fill="${f}" stroke="${s}" stroke-width="3"/><text x="${x + 14}" y="${y + 20}" text-anchor="middle" font-size="16" font-weight="800" fill="${c}">${t}</text>`;
    if (it[1] === 'chalk') return `<rect width="160" height="96" fill="#2f5e3f"/><rect x="3" y="3" width="154" height="90" fill="none" stroke="#8d6e4a" stroke-width="6"/>${box(22, 34, '3', 'none', '#fff', '#fff')}<text x="64" y="54" fill="#ffcc80" font-size="20" font-weight="800">+</text>${box(80, 34, '', 'none', '#fff59d')}<text x="114" y="54" fill="#ffcc80" font-size="18" font-weight="800">=</text><text x="140" y="54" fill="#fff" font-size="18" font-weight="800" text-anchor="middle">7</text>`;
    const f = { yellow: '#fff8c4', blue: '#e3f1ff', pink: '#ffe6f0' }[it[1]];
    return `<rect width="160" height="96" fill="${f}"/>${[0, 1, 2, 3, 4].map(i => `<path d="M0 ${12 + i * 20} H160" stroke="#bcd4ff" stroke-width="2"/>`).join('')}<path d="M24 0 V96" stroke="#ff9a9a" stroke-width="2"/>${box(34, 34, '3')}<text x="72" y="54" fill="#e8590c" font-size="20" font-weight="800">+</text>${box(88, 34, '', '#fffde7', '#f5c400')}`;
  },
  pyramid(it){
    if (it[1] === 'snow') return SV('#d6eeff', `<path d="M0 70 L30 40 L60 70Z M110 70 L140 34 L170 70Z" fill="#fff"/><rect y="70" width="160" height="26" fill="#f4fbff"/>${[[66, 52], [94, 52], [80, 32], [52, 72], [80, 72], [108, 72]].map(([x, y]) => `<rect x="${x - 13}" y="${y}" width="26" height="18" rx="3" fill="#bfe6fb" stroke="#4fb3e8" stroke-width="2"/>`).join('')}<g transform="translate(140 76)"><ellipse rx="7" ry="10" fill="#263238"/><ellipse rx="4.5" ry="7" cy="2" fill="#fff"/><path d="M2 -6 L8 -5 L2 -3Z" fill="#ff9800"/></g>`);
    const C = { red: ['#d0613a', '#9c3d1d', '#fff'], stone: ['#a7b4bd', '#6f8290', '#263238'], gold: ['#ffcb2e', '#d69a00', '#5d3a00'] }[it[1]];
    return `<rect width="160" height="96" fill="#bfe6ff"/><rect y="60" width="160" height="36" fill="#eccb85"/>${[[80, 16, '9'], [66, 40, '4'], [94, 40, '5'], [52, 64, '1'], [80, 64, '3'], [108, 64, '2']].map(([x, y, t]) => `<rect ${t === '9' ? 'class="taHop" ' : ''}x="${x - 13}" y="${y}" width="26" height="22" rx="3" fill="${C[0]}" stroke="${C[1]}" stroke-width="2.5"/><text x="${x}" y="${y + 16}" text-anchor="middle" font-size="13" font-weight="800" fill="${C[2]}">${t}</text>`).join('')}`;
  },
  kenken(it){
    if (it[1] === 'cave') return SV('#263238', `<path d="M0 0 H160 V20 Q130 34 110 16 Q80 40 50 14 Q30 30 0 18Z" fill="#37474f"/>${[[30, 70, '#69f0ae'], [80, 80, '#40c4ff'], [130, 66, '#e040fb'], [60, 44, '#ffd740']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><circle r="16" fill="${c}" opacity=".25"/><path d="M-8 -6 H8 L12 0 L0 12 L-12 0Z" fill="${c}"/></g>`).join('')}`);
    const T = { ocean: ['#d4f3fa', '#c9e7ff', '#d8f7ee', '#e0ecff'], candy: ['#ffd9ea', '#fff0c2', '#ead9ff', '#ffe0d1'], forest: ['#dff0d0', '#f0ead2', '#d3ecd9', '#ece2c8'] }[it[1]];
    return `<rect width="160" height="96" fill="#6d4426"/><rect x="40" y="8" width="80" height="80" fill="#1e286e"/>${[[0, 0, 0], [1, 0, 1], [0, 1, 2], [1, 1, 3]].map(([c, r, t]) => `<rect x="${43 + c * 38}" y="${11 + r * 38}" width="36" height="36" fill="${T[t]}"/>`).join('')}<text x="48" y="24" font-size="10" font-weight="800" fill="#6a3fb5">3+</text><text x="61" y="76" text-anchor="middle" font-size="20" font-weight="800" fill="#1e286e">2</text>`;
  },
  target(it){
    const rings = (r) => `<g class="taPulse"><circle cx="80" cy="48" r="38" fill="#fff"/>${r.map((c, i) => `<circle cx="80" cy="48" r="${33 - i * 8}" fill="${c}"/>`).join('')}</g><rect x="66" y="39" width="28" height="18" rx="5" fill="#fff"/><text x="80" y="53" text-anchor="middle" font-size="14" font-weight="900" fill="#1e286e">12</text>`;
    const sky = `<rect width="160" height="96" fill="#bfe6ff"/><rect y="70" width="160" height="26" fill="#8bc34a"/>`;
    if (it[1] === 'space') return SV('#0d1b3e', `<g fill="#fff">${[[14, 12], [40, 30], [140, 14], [120, 70], [20, 74], [70, 8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6"/>`).join('')}</g><ellipse cx="80" cy="48" rx="54" ry="11" fill="none" stroke="#ffd54f" stroke-width="4" transform="rotate(-12 80 48)"/>${rings(['#222', '#1e88e5', '#e53935', '#ffd600'])}`);
    if (it[1] === 'pumpkin') return sky + `<g transform="translate(80 50)"><ellipse rx="40" ry="34" fill="#ef6c00"/><ellipse rx="26" ry="34" fill="#fb8c00"/><ellipse rx="10" ry="34" fill="#ffa726"/><path d="M-4 -32 q2 -12 12 -14" stroke="#33691e" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="-14" y="-9" width="28" height="18" rx="5" fill="#fff"/><text y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#1e286e">12</text></g>`;
    if (it[1] === 'rainbow') return sky + ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#8e24aa'].map((c, i) => `<g transform="translate(20 ${16 + i * 15})"><path d="M0 0 H108" stroke="#8d6e63" stroke-width="4"/><path d="M108 -6 L122 0 L108 6Z" fill="#78909c"/><path d="M0 0 l-10 -7 h14 l6 7 l-6 7 h-14z" fill="${c}"/></g>`).join('');
    const R = { green: ['#1b3a1d', '#00897b', '#43a047', '#ffd600'], purple: ['#26133d', '#5e35b1', '#ab47bc', '#ffd600'], orange: ['#3e2723', '#e53935', '#fb8c00', '#fff176'] }[it[1]];
    return sky + rings(R);
  },
  balance(it){
    const stripe = c => [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${i * 20} 0 h20 v16 q-10 9 -20 0z" fill="${i % 2 ? '#fff' : c}"/>`).join('');
    const scale = `<path d="M80 34 V80 M56 82 H104" stroke="#c9a227" stroke-width="5"/><g class="taTeeterS"><path d="M40 40 L120 34" stroke="#c9a227" stroke-width="4"/><path d="M28 50 Q40 60 52 50Z M108 44 Q120 54 132 44Z" fill="#e0b400"/></g>`;
    if (it[1] === 'candy') return `<rect width="160" height="96" fill="#fde7f1"/>${stripe('#ec407a')}${scale}${[30, 130].map(x => `<g transform="translate(${x} 80)"><path d="M-10 0 L-8 12 H8 L10 0Z" fill="#8d6e63"/><path d="M-12 0 Q-12 -13 0 -15 Q12 -13 12 0Z" fill="#f8bbd0"/><circle cy="-16" r="3.5" fill="#e53935"/></g>`).join('')}`;
    const c = { blue: '#1e88e5', green: '#43a047', purple: '#8e24aa' }[it[1]];
    return `<rect width="160" height="96" fill="#fdf3dc"/>${stripe(c)}${scale}`;
  },
  numberline(it){
    const isle = (sand, c, d) => `<rect y="52" width="160" height="44" fill="#2fa4d9"/><ellipse cx="80" cy="62" rx="66" ry="16" fill="${sand}"/><path d="M30 62 H130" stroke="#8d6e63" stroke-width="4"/><path d="M80 62 V22" stroke="#5d4037" stroke-width="3"/><path class="flag" d="M81 22 Q96 18 108 24 Q98 30 108 36 Q96 32 81 36Z" fill="${c}" stroke="${d}" stroke-width="1.5"/>`;
    if (it[1] === 'snow') return SV('#cfe8ff', isle('#fff', '#e53935', '#8e1b1b') + `<g fill="#fff">${[[20, 14], [60, 24], [110, 10], [140, 26], [40, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g>`);
    const C = { blue: ['#1e88e5', '#0d3c75'], purple: ['#8e24aa', '#4a148c'], gold: ['#ffb300', '#a86b00'] }[it[1]];
    return SV('#9fdcff', isle('#f3d58e', C[0], C[1]));
  },
  race(it){
    const road = `<rect width="160" height="96" fill="#4a4f5c"/><path d="M0 74 H160" stroke="#fff" stroke-width="3" stroke-dasharray="14 10"/>`;
    const car = (body, extra = '', big = false) => `<g transform="translate(16 ${big ? 8 : 24})"><g class="taCar"><path d="M6 40 Q8 22 34 20 L54 6 H86 L104 20 Q122 22 122 40 Z" fill="${body}" stroke="#1e286e" stroke-width="3"/>${extra}<path d="M58 10 H84 L96 20 H50 Z" fill="#bfe9ff" stroke="#1e286e" stroke-width="2"/>${big
      ? '<circle cx="32" cy="50" r="20" fill="#222"/><circle cx="98" cy="50" r="20" fill="#222"/><circle cx="32" cy="50" r="8" fill="#ccc"/><circle cx="98" cy="50" r="8" fill="#ccc"/>'
      : '<circle cx="32" cy="42" r="11" fill="#222"/><circle cx="96" cy="42" r="11" fill="#222"/><circle cx="32" cy="42" r="4" fill="#ccc"/><circle cx="96" cy="42" r="4" fill="#ccc"/>'}</g></g>`;
    if (it[1] === 'moon') return `<rect width="160" height="96" fill="#0b1026"/><g fill="#fff">${[[14, 10], [50, 20], [100, 8], [146, 30], [80, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5"/>`).join('')}</g><circle cx="134" cy="20" r="12" fill="#1e88e5"/><path d="M128 16 q4 -4 8 0 q2 6 -4 8z" fill="#43a047"/><rect y="66" width="160" height="30" fill="#8f8f99"/><ellipse cx="30" cy="82" rx="10" ry="3" fill="#7a7a84"/><path d="M14 66 Q46 18 80 46" stroke="#fff" stroke-width="2" stroke-dasharray="4 4" fill="none"/><g transform="translate(66 28) rotate(-8) scale(.45)">${car('#e53935').replace('translate(16 24)', 'translate(0 0)')}</g>`;
    if (it[1] === 'volcano') return `<rect width="160" height="96" fill="#d84315"/><path d="M90 66 L120 16 H134 L160 66Z" fill="#3e2723"/><path d="M120 16 Q127 4 134 16 L128 30 Z" fill="#ff5722"/><path d="M120 16 L114 0 M127 14 V0 M134 16 L142 2" stroke="#ffab00" stroke-width="3"/><rect y="66" width="160" height="30" fill="#2b2b30"/><path d="M0 50 Q20 70 0 96Z" fill="#ff5722"/><g transform="translate(30 50) scale(.45)">${car('#e53935').replace('translate(16 24)', 'translate(0 0)')}</g><ellipse cx="44" cy="66" rx="5" ry="3" fill="rgba(0,0,0,.6)"/>`;
    if (it[1] === 'monster') return road + car('#e53935', '', true);
    if (it[1] === 'flame') return road + car('#e53935', '<path d="M8 36 q12 -14 18 -2 q6 -14 14 0 q6 -12 14 0 q4 -8 10 0" fill="#ffca28" stroke="#ff6f00" stroke-width="2"/>');
    return road + car({ blue: '#1e88e5', gold: '#ffc107', pink: '#ec407a' }[it[1]]);
  },
  match(it){
    const card = (x, fill, sym) => `<g transform="translate(${x} 16)"><rect width="34" height="62" rx="6" fill="${fill}" stroke="#fff" stroke-width="3"/>${sym}</g>`;
    const star = '<path transform="translate(17 31) scale(.9)" d="M0 -10 L2.9 -4 L9.5 -3.1 L4.7 1.5 L5.9 8.1 L0 5 L-5.9 8.1 L-4.7 1.5 L-9.5 -3.1 L-2.9 -4Z" fill="#ffd600"/>';
    const rocket = '<path d="M17 14 Q25 22 24 38 H10 Q9 22 17 14Z" fill="#ffca28"/><path d="M13 38 L17 48 L21 38Z" fill="#ff7043"/><circle cx="17" cy="26" r="3" fill="#4fc3f7"/>';
    if (it[1] === 'space') return SV('#1a237e', `<g fill="#fff">${[[10, 10], [150, 14], [140, 84], [14, 80], [80, 8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6"/>`).join('')}</g>${[0, 1, 2].map(i => card(24 + i * 40, '#311b92', rocket)).join('')}`);
    if (it[1] === 'rocket') return SV('#2e7d32', [0, 1, 2].map(i => card(24 + i * 40, '#1e4fb4', rocket)).join(''));
    const c = { red: '#c62828', purple: '#5e35b1', gold: '#f2a900' }[it[1]];
    return SV('#2e7d32', [0, 1, 2].map(i => card(24 + i * 40, c, star)).join(''));
  },
  menu(){ return SV('#1a237e', `<circle cx="128" cy="22" r="12" fill="#fff59d"/><circle cx="134" cy="18" r="11" fill="#1a237e"/><g fill="#fff">${[[20, 16], [50, 30], [80, 12], [104, 40], [30, 48], [70, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2"/>`).join('')}</g><path d="M0 80 Q50 60 100 76 T160 70 V96 H0Z" fill="#283593"/>`); },
};

/* The shop screen */
function openShop(){
  Sound.play('tap');
  let box = $('shop');
  if (!box){ box = el('div', { id: 'shop', class: 'overlay shopOverlay' }); document.body.append(box); }
  box.hidden = false;
  paintShop('top');
}
function paintShop(flash){
  const box = $('shop');
  // remember how far down the shop was scrolled, so a tap doesn't jump back to the top
  const scrollers = () => [box, box.querySelector('.shopPanel'), box.querySelector('.shopList')];
  const keep = scrollers().map(e => e ? e.scrollTop : 0);
  box.innerHTML = '';
  const close = el('button', { class: 'icon shopClose', 'aria-label': 'Close the shop', onclick: () => { box.hidden = true; Sound.play('tap'); renderHome(); } }, '✕');
  paintMenuLook();
  const wallet = Shop.wallet();
  const head = el('div', { class: 'shopHead' },
    el('h2', null, '⭐ Star Shop'),
    el('span', { class: 'shopWallet' }, '★ ', el('b', null, String(wallet)), ' to spend'), close);
  const note = el('p', { class: 'shopNote' }, `New colors cost ${Shop.price('c')} stars, new pictures ${Shop.price('p')} and adventures ${Shop.price('a')}. Every unlock makes the next one cost 1 more.${TEST_STARS ? ` (Test version: ${TEST_STARS} free stars added.)` : ''}`);
  const list = el('div', { class: 'shopList' });
  const groups = MMG.games.map(g => [g.id, `${g.icon} ${g.name}`]).concat([['menu', '🏠 Menu']]);
  for (const [gid, title] of groups){
    const items = SHOP_ITEMS[gid]; if (!items) continue;
    const use = Shop.skin(gid);
    const row = el('div', { class: 'shopRow' });
    for (const it of items){
      const [slot, id, name, kind] = it;
      const owned = Shop.owns(gid, slot, id), using = use[slot] === id, price = Shop.price(kind);
      const pic = el('span', { class: 'shopPic' }); pic.innerHTML = `<svg viewBox="0 0 160 96">${(kind === 'a' ? ADV_PREVIEW : PREVIEW)[gid](it)}</svg>`;
      let btn;
      if (!owned) btn = el('button', { class: 'shopBuy' + (price > wallet ? ' poor' : ''), onclick: () => {
        if (!Shop.buy(gid, slot, id, kind)){ Sound.play('bad'); toast(`You need ${price - Shop.wallet()} more stars`, 'try'); return; }
        Sound.play('great'); toast(gid === 'menu' ? 'It\'s yours!' : 'It\'s yours! It shows up in the game now.', 'good'); paintShop(gid + slot + id);
      } }, `★ ${price}`);
      else if (using) btn = el('button', { class: 'shopUsing', onclick: () => { Shop.setUse(gid, slot, null); Sound.play('tap'); paintShop(); } }, '✓ Using it');
      else btn = el('button', { class: 'shopUse', onclick: () => { Shop.setUse(gid, slot, id); Sound.play('tap'); paintShop(); } }, 'Use it');
      row.append(el('div', { class: 'shopItem' + (kind === 'a' ? ' adv' : '') + (owned ? ' owned' : '') + (flash === gid + slot + id ? ' pop' : '') }, pic, el('span', { class: 'shopName' }, name), btn));
    }
    list.append(el('h3', { class: 'shopGame' }, title), row);
  }
  box.append(el('div', { class: 'panel wide shopPanel' }, head, note, list));
  if (flash !== 'top') scrollers().forEach((e, i) => { if (e) e.scrollTop = keep[i]; });
}

/* The menu's own look (night sky) */
function paintMenuLook(){
  document.body.classList.toggle('menu-night', Shop.skin('menu').look === 'night');
  // on the menu, switch to the night sky song (or back) as soon as the look changes
  const now = Music.current();
  if (now && /^menu/.test(now) && typeof songFor === 'function' && songFor('menu') !== now) Music.play(songFor('menu'));
}
