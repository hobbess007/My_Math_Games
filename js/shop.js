/* Star Shop: spend stars on new colors and new pictures for each game.
   Stars earned are never taken away: the shop keeps its own "spent" count,
   so stars to spend = all stars earned - stars spent. */
'use strict';

// Each game: three color swaps (base price 10) and one or more new pictures (base price 20).
// Every unlock bought raises the price of everything still locked by 1 star.
const SHOP_ITEMS = {
  snake:      { colors: [['blue', 'Blue snake', '#1e88e5'], ['purple', 'Purple snake', '#8e24aa'], ['orange', 'Orange snake', '#f57c00']],
                looks: [['snow', 'Snowy garden']] },
  honeycomb:  { colors: [['blue', 'Blue honeycomb', '#4fc3f7'], ['pink', 'Pink honeycomb', '#f48fb1'], ['mint', 'Mint honeycomb', '#69f0ae']],
                looks: [['butterfly', 'Butterfly garden']] },
  stitch:     { colors: [['pink', 'Pink fabric', '#f8bbd0'], ['blue', 'Blue fabric', '#b3e5fc'], ['mint', 'Mint fabric', '#c8f7d8']],
                looks: [['picnic', 'Picnic blanket']] },
  crossword:  { colors: [['yellow', 'Yellow paper', '#fff59d'], ['blue', 'Blue paper', '#bbdefb'], ['pink', 'Pink paper', '#f8bbd0']],
                looks: [['chalk', 'Chalkboard']] },
  pyramid:    { colors: [['red', 'Red bricks', '#d84315'], ['stone', 'Gray stone', '#90a4ae'], ['gold', 'Gold blocks', '#ffc107']],
                looks: [['snow', 'Ice pyramid']] },
  kenken:     { colors: [['ocean', 'Ocean colors', '#4dd0e1'], ['candy', 'Candy colors', '#f06292'], ['forest', 'Forest colors', '#81c784']],
                looks: [['cave', 'Glowing gem cave']] },
  target:     { colors: [['green', 'Green target', '#43a047'], ['purple', 'Purple target', '#8e24aa'], ['orange', 'Orange target', '#fb8c00']],
                looks: [['space', 'Space target']] },
  balance:    { colors: [['blue', 'Blue stall', '#1e88e5'], ['green', 'Green stall', '#43a047'], ['purple', 'Purple stall', '#8e24aa']],
                looks: [['candy', 'Cupcake shop']] },
  numberline: { colors: [['blue', 'Blue flag', '#1e88e5'], ['purple', 'Purple flag', '#8e24aa'], ['gold', 'Gold flag', '#ffb300']],
                looks: [['snow', 'Snowy island']] },
  race:       { colors: [['blue', 'Blue car', '#1e88e5'], ['gold', 'Gold car', '#ffc107'], ['pink', 'Pink car', '#ec407a']],
                looks: [['moon', 'Moon race'], ['volcano', 'Volcano escape']] },
  match:      { colors: [['red', 'Red cards', '#e53935'], ['purple', 'Purple cards', '#7e57c2'], ['gold', 'Gold cards', '#ffb300']],
                looks: [['space', 'Space table']] },
};

const Shop = {
  data(){ const d = Store.get('shop', {}); return { spent: d.spent || 0, owned: d.owned || [], use: d.use || {} }; },
  save(d){ Store.set('shop', d); },
  wallet(){ return Math.max(0, Stars.total() - this.data().spent); },
  key(gid, kind, id){ return `${gid}.${kind}.${id}`; },
  owns(gid, kind, id){ return this.data().owned.includes(this.key(gid, kind, id)); },
  price(kind){ return (kind === 'color' ? 10 : 20) + this.data().owned.length; },
  buy(gid, kind, id){
    const d = this.data(), p = this.price(kind);
    if (this.owns(gid, kind, id) || this.wallet() < p) return false;
    d.spent += p; d.owned.push(this.key(gid, kind, id));
    d.use[gid] = Object.assign({}, d.use[gid], { [kind]: id });
    this.save(d); return true;
  },
  setUse(gid, kind, id){ const d = this.data(); d.use[gid] = Object.assign({}, d.use[gid], { [kind]: id }); this.save(d); },
  // what a game should look like right now: { color: id or null, look: id or null }
  skin(gid){ const u = this.data().use[gid] || {}; return { color: u.color || null, look: u.look || null }; },
};

/* Little pictures for the shop cards */
const SHOP_ART = {
  snake: { snow: `<rect width="160" height="96" fill="#dceeff"/><g fill="#fff">${[[20, 20], [60, 70], [110, 18], [140, 60], [90, 44]].map(([x, y]) => `<path d="M${x} ${y - 7} V${y + 7} M${x - 6} ${y - 4} L${x + 6} ${y + 4} M${x + 6} ${y - 4} L${x - 6} ${y + 4}" stroke="#90caf9" stroke-width="2"/>`).join('')}</g><path d="M24 64 Q54 36 84 58 T126 50" stroke="#34b45c" stroke-width="18" fill="none" stroke-linecap="round"/><circle cx="130" cy="49" r="12" fill="#3cc466"/>` },
  honeycomb: { butterfly: `<rect width="160" height="96" fill="#c5e8a6"/>${[[24, 76, '#f06292'], [60, 84, '#ffd54f'], [130, 80, '#ba68c8']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><circle r="6" fill="${c}"/><circle r="2.5" fill="#ffeb3b"/></g>`).join('')}<g transform="translate(80 40)"><path d="M0 0 C-30 -30 -40 10 -6 6 C-30 24 -10 34 0 6 C10 34 30 24 6 6 C40 10 30 -30 0 0Z" fill="#ab47bc" stroke="#4a148c" stroke-width="2"/><path d="M0 -10 V14" stroke="#3e2723" stroke-width="4" stroke-linecap="round"/></g>` },
  stitch: { picnic: `<rect width="160" height="96" fill="#fff"/><g fill="rgba(229,57,53,.55)">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${i * 20}" width="10" height="96"/><rect y="${i * 20}" width="160" height="10"/>`).join('')}</g><circle cx="80" cy="48" r="30" fill="#f4ecda" stroke="#d7a86e" stroke-width="6"/>` },
  crossword: { chalk: `<rect width="160" height="96" fill="#2e5e3e"/><rect x="4" y="4" width="152" height="88" fill="none" stroke="#8d6e63" stroke-width="6"/><g stroke="#fff" fill="none" stroke-width="2" opacity=".9"><rect x="22" y="30" width="28" height="28" rx="4"/><rect x="92" y="30" width="28" height="28" rx="4"/></g><text x="71" y="52" fill="#fff" font-size="20" font-weight="700" text-anchor="middle">+</text><text x="106" y="52" fill="#fff" font-size="18" font-weight="700" text-anchor="middle">7</text>` },
  pyramid: { snow: `<rect width="160" height="96" fill="#d6eeff"/><path d="M0 70 L30 40 L60 70Z M110 70 L140 34 L170 70Z" fill="#fff"/><rect y="70" width="160" height="26" fill="#f4fbff"/>${[[56, 54], [84, 54], [70, 34]].map(([x, y]) => `<rect x="${x - 13}" y="${y}" width="26" height="18" rx="3" fill="#b3e5fc" stroke="#4fc3f7" stroke-width="2"/>`).join('')}<rect x="30" y="72" width="26" height="18" rx="3" fill="#b3e5fc" stroke="#4fc3f7" stroke-width="2"/><g transform="translate(130 74)"><ellipse rx="7" ry="10" fill="#263238"/><ellipse rx="4.5" ry="7" cy="2" fill="#fff"/><path d="M-2 -6 L4 -5 L-2 -3Z" fill="#ff9800"/></g>` },
  kenken: { cave: `<rect width="160" height="96" fill="#263238"/><path d="M0 0 H160 V20 Q130 34 110 16 Q80 40 50 14 Q30 30 0 18Z" fill="#37474f"/>${[[30, 70, '#69f0ae'], [80, 80, '#40c4ff'], [130, 66, '#e040fb'], [60, 44, '#ffd740']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><circle r="16" fill="${c}" opacity=".25"/><path d="M-8 -6 H8 L12 0 L0 12 L-12 0Z" fill="${c}"/></g>`).join('')}` },
  target: { space: `<rect width="160" height="96" fill="#0d1b3e"/><g fill="#fff">${[[14, 12], [40, 30], [140, 14], [120, 60], [20, 70], [70, 10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6"/>`).join('')}</g><ellipse cx="80" cy="50" rx="52" ry="10" fill="none" stroke="#ffd54f" stroke-width="4"/><circle cx="80" cy="50" r="32" fill="#7e57c2"/><circle cx="80" cy="50" r="22" fill="#5e35b1"/><circle cx="80" cy="50" r="12" fill="#ffd54f"/>` },
  balance: { candy: `<rect width="160" height="96" fill="#fce4ec"/><g>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${i * 20} 0 h20 v14 q-10 8 -20 0z" fill="${i % 2 ? '#fff' : '#ec407a'}"/>`).join('')}</g>${[40, 80, 120].map(x => `<g transform="translate(${x} 62)"><path d="M-12 0 L-9 18 H9 L12 0Z" fill="#8d6e63"/><path d="M-14 0 Q-14 -16 0 -18 Q14 -16 14 0Z" fill="#f8bbd0"/><circle cy="-20" r="4" fill="#e53935"/></g>`).join('')}` },
  numberline: { snow: `<rect width="160" height="96" fill="#cfe8ff"/><rect y="56" width="160" height="40" fill="#5c9fd6"/><ellipse cx="80" cy="62" rx="66" ry="16" fill="#fff"/><path d="M30 62 H130" stroke="#8d6e63" stroke-width="4"/><path d="M40 50 l10 -22 l10 22z M110 50 l10 -22 l10 22z" fill="#2e7d32"/><g fill="#fff">${[[20, 14], [60, 24], [100, 10], [140, 26], [44, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g>` },
  race: {
    moon: `<rect width="160" height="96" fill="#0b1026"/><g fill="#fff">${[[14, 10], [50, 20], [100, 8], [146, 24], [80, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5"/>`).join('')}</g><circle cx="132" cy="22" r="12" fill="#4fc3f7"/><path d="M126 18 q4 -4 8 0 q2 6 -4 8z" fill="#66bb6a"/><rect y="66" width="160" height="30" fill="#9e9e9e"/><g fill="#7d7d7d"><ellipse cx="30" cy="80" rx="10" ry="3"/><ellipse cx="120" cy="86" rx="14" ry="4"/></g><path d="M20 66 Q50 22 80 50" stroke="#fff" stroke-width="2" stroke-dasharray="4 4" fill="none"/><g transform="translate(70 34) rotate(12)"><path d="M0 12 Q2 4 12 3 L18 -3 H30 L36 3 Q44 4 44 12Z" fill="#e53935"/><circle cx="11" cy="13" r="4.5" fill="#222"/><circle cx="34" cy="13" r="4.5" fill="#222"/></g>`,
    volcano: `<rect width="160" height="96" fill="#ffccbc"/><path d="M90 66 L120 16 H134 L160 66Z" fill="#5d4037"/><path d="M120 16 Q127 4 134 16 L128 30 Z" fill="#ff5722"/><path d="M120 16 L114 0 M127 14 V0 M134 16 L142 2" stroke="#ff9800" stroke-width="3"/><rect y="66" width="160" height="30" fill="#4e342e"/><path d="M96 66 Q120 58 160 62 V96 H86 Q100 80 96 66Z" fill="#ff7043"/><path d="M110 70 q6 -4 12 0 M130 80 q6 -4 12 0" stroke="#ffeb3b" stroke-width="2" fill="none"/><g transform="translate(26 58)"><path d="M0 12 Q2 4 12 3 L18 -3 H30 L36 3 Q44 4 44 12Z" fill="#e53935"/><circle cx="11" cy="13" r="4.5" fill="#222"/><circle cx="34" cy="13" r="4.5" fill="#222"/></g>`,
  },
  match: { space: `<rect width="160" height="96" fill="#1a237e"/><g fill="#fff">${[[10, 10], [150, 14], [140, 84], [14, 80], [80, 8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6"/>`).join('')}</g>${[0, 1, 2].map(i => `<g transform="translate(${26 + i * 40} 18)"><rect width="30" height="56" rx="5" fill="#311b92" stroke="#fff" stroke-width="3"/><path d="M15 12 Q22 20 21 34 H9 Q8 20 15 12Z" fill="#ffca28"/><path d="M11 34 L15 44 L19 34Z" fill="#ff7043"/></g>`).join('')}` },
};

/* The shop screen */
function openShop(){
  Sound.play('tap');
  let box = $('shop');
  if (!box){ box = el('div', { id: 'shop', class: 'overlay shopOverlay' }); document.body.append(box); }
  box.hidden = false;
  paintShop();
}
function paintShop(flash){
  const box = $('shop'); box.innerHTML = '';
  const close = el('button', { class: 'icon shopClose', 'aria-label': 'Close the shop', onclick: () => { box.hidden = true; Sound.play('tap'); renderHome(); } }, '✕');
  const wallet = Shop.wallet();
  const head = el('div', { class: 'shopHead' },
    el('h2', null, '⭐ Star Shop'),
    el('span', { class: 'shopWallet' }, '★ ', el('b', null, String(wallet)), ' to spend'), close);
  const note = el('p', { class: 'shopNote' }, `New colors cost ${Shop.price('color')} stars and new pictures cost ${Shop.price('look')}. Every unlock makes the next one cost 1 more.`);
  const list = el('div', { class: 'shopList' });
  for (const g of MMG.games){
    const items = SHOP_ITEMS[g.id]; if (!items) continue;
    const use = Shop.skin(g.id);
    const row = el('div', { class: 'shopRow' });
    const card = (kind, id, name, artHtml) => {
      const owned = Shop.owns(g.id, kind, id), using = use[kind] === id, price = Shop.price(kind);
      const pic = el('span', { class: 'shopPic' }); pic.innerHTML = artHtml;
      let btn;
      if (!owned) btn = el('button', { class: 'shopBuy' + (price > wallet ? ' poor' : ''), onclick: () => {
        if (!Shop.buy(g.id, kind, id)){ Sound.play('bad'); toast(`You need ${price - Shop.wallet()} more stars`, 'try'); return; }
        Sound.play('great'); toast('It\'s yours! It shows up in the game now.', 'good'); paintShop(g.id + kind + id);
      } }, `★ ${price}`);
      else if (using) btn = el('button', { class: 'shopUsing', onclick: () => { Shop.setUse(g.id, kind, null); Sound.play('tap'); paintShop(); } }, '✓ Using it');
      else btn = el('button', { class: 'shopUse', onclick: () => { Shop.setUse(g.id, kind, id); Sound.play('tap'); paintShop(); } }, 'Use it');
      const c = el('div', { class: 'shopItem' + (owned ? ' owned' : '') + (flash === g.id + kind + id ? ' pop' : '') }, pic, el('span', { class: 'shopName' }, name), btn);
      return c;
    };
    for (const [id, name, hex] of items.colors)
      row.append(card('color', id, name, `<svg viewBox="0 0 160 96"><rect width="160" height="96" fill="#f6f1e4"/><circle cx="80" cy="48" r="30" fill="${hex}" stroke="#1e286e" stroke-width="4"/><path d="M66 36 q6 -8 16 -6" stroke="rgba(255,255,255,.7)" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`));
    for (const [id, name] of items.looks)
      row.append(card('look', id, name, `<svg viewBox="0 0 160 96">${(SHOP_ART[g.id] || {})[id] || ''}</svg>`));
    list.append(el('h3', { class: 'shopGame' }, `${g.icon} ${g.name}`), row);
  }
  box.append(el('div', { class: 'panel wide shopPanel' }, head, note, list));
}
