/* Background art for each game, drawn with SVG. Nothing here can be tapped. */
'use strict';

const ART = {
  chest: `<svg viewBox="0 0 240 200">
    <ellipse cx="120" cy="190" rx="110" ry="9" fill="rgba(0,0,0,.25)"/>
    <path d="M34 92 Q34 22 120 22 Q206 22 206 92 Z" fill="#8d5524" stroke="#4e2c10" stroke-width="5" transform="translate(0 -14) skewX(-4)"/>
    <path d="M60 78 Q60 42 120 40 Q180 42 180 78" fill="none" stroke="#e0a800" stroke-width="9" transform="translate(0 -14) skewX(-4)"/>
    <rect x="30" y="90" width="180" height="12" fill="#3a1f08"/>
    <g><circle cx="70" cy="92" r="16" fill="#ffc107" stroke="#e08e00" stroke-width="3"/><circle cx="100" cy="82" r="17" fill="#ffd54f" stroke="#e08e00" stroke-width="3"/>
      <circle cx="134" cy="80" r="17" fill="#ffc107" stroke="#e08e00" stroke-width="3"/><circle cx="166" cy="90" r="16" fill="#ffd54f" stroke="#e08e00" stroke-width="3"/>
      <circle cx="118" cy="66" r="15" fill="#ffe082" stroke="#e08e00" stroke-width="3"/><circle cx="86" cy="64" r="12" fill="#ffc107" stroke="#e08e00" stroke-width="3"/><circle cx="150" cy="64" r="12" fill="#ffe082" stroke="#e08e00" stroke-width="3"/>
      <path d="M92 48 H112 L118 56 L102 74 L86 56Z" fill="#e53935" stroke="#fff" stroke-width="2"/><path d="M134 44 L148 52 L144 68 L128 68 L124 52Z" fill="#1e88e5" stroke="#fff" stroke-width="2"/>
      <path d="M160 72 L172 66 L180 76 L168 84Z" fill="#43a047" stroke="#fff" stroke-width="2"/><path d="M58 74 L70 70 L74 82 L62 86Z" fill="#ab47bc" stroke="#fff" stroke-width="2"/></g>
    <rect x="28" y="98" width="184" height="88" rx="10" fill="#a0632b" stroke="#4e2c10" stroke-width="5"/>
    <path d="M30 128 H210 M30 158 H210" stroke="#7a4518" stroke-width="3"/>
    <rect x="46" y="98" width="16" height="88" fill="#e0a800" stroke="#9a6b00" stroke-width="2"/><rect x="178" y="98" width="16" height="88" fill="#e0a800" stroke="#9a6b00" stroke-width="2"/>
    <rect x="102" y="108" width="36" height="40" rx="6" fill="#ffc400" stroke="#9a6b00" stroke-width="3"/><circle cx="120" cy="124" r="5" fill="#4e2c10"/><rect x="118" y="126" width="4" height="12" fill="#4e2c10"/>
    <g fill="#fff" class="twinkle"><path d="M196 40 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z"/><path d="M40 50 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z"/></g></svg>`,
  bee: `<svg viewBox="0 0 60 44"><g class="wings"><ellipse cx="24" cy="12" rx="11" ry="8" fill="#fff" opacity=".85" stroke="#90a4ae"/><ellipse cx="36" cy="11" rx="10" ry="7" fill="#fff" opacity=".85" stroke="#90a4ae"/></g>
    <ellipse cx="30" cy="28" rx="20" ry="13" fill="#ffc107" stroke="#3e2723" stroke-width="2"/>
    <path d="M22 17v22M31 15.5v25M40 18v20" stroke="#3e2723" stroke-width="5"/>
    <circle cx="47" cy="25" r="2.4" fill="#3e2723"/><path d="M10 28h-7" stroke="#3e2723" stroke-width="3" stroke-linecap="round"/></svg>`,
  drips: `<svg viewBox="0 0 400 46" preserveAspectRatio="none"><path d="M0 0H400V14Q390 14 388 22Q386 40 378 40Q370 40 369 22Q368 14 350 14H300Q292 14 291 26Q290 46 280 46Q270 46 270 26Q270 14 258 14H190Q182 14 181 20Q180 32 173 32Q166 32 165 20Q164 14 150 14H96Q88 14 87 24Q86 42 77 42Q68 42 67 24Q66 14 56 14H0Z" fill="#f5a623"/></svg>`,
  leaf: c => `<svg viewBox="0 0 120 120"><path d="M10 110 Q20 20 110 10 Q100 100 10 110Z" fill="${c}"/><path d="M10 110 L100 20" stroke="rgba(0,0,0,.2)" stroke-width="3"/></svg>`,
  needle: `<svg viewBox="0 0 160 160"><path d="M20 140 L130 30" stroke="#9e9e9e" stroke-width="6" stroke-linecap="round"/><ellipse cx="124" cy="36" rx="5" ry="10" transform="rotate(45 124 36)" fill="none" stroke="#9e9e9e" stroke-width="3"/>
    <path d="M124 36 C150 60 100 90 130 120 S150 150 120 158" fill="none" stroke="#e91e63" stroke-width="4"/></svg>`,
  spool: `<svg viewBox="0 0 100 120"><rect x="10" y="4" width="80" height="14" rx="4" fill="#c4935a"/><rect x="10" y="102" width="80" height="14" rx="4" fill="#c4935a"/><rect x="20" y="18" width="60" height="84" fill="#7e57c2"/><path d="M20 30H80M20 44H80M20 58H80M20 72H80M20 86H80" stroke="#5e35b1" stroke-width="3"/></svg>`,
  pencil: `<svg viewBox="0 0 220 40"><rect x="30" y="6" width="150" height="28" fill="#ffc107"/><rect x="30" y="6" width="150" height="9" fill="#ffd54f"/><path d="M30 6 L4 20 L30 34Z" fill="#f3d2a2"/><path d="M4 20 L12 16 L12 24Z" fill="#333"/><rect x="180" y="6" width="14" height="28" fill="#bdbdbd"/><rect x="194" y="6" width="22" height="28" rx="6" fill="#f48fb1"/></svg>`,
  desert: `<svg viewBox="0 0 1000 300" preserveAspectRatio="xMidYMax slice">
    <circle cx="880" cy="60" r="42" fill="#ffd54f"/><circle cx="880" cy="60" r="58" fill="#ffd54f" opacity=".25"/>
    <path d="M40 200 L130 90 L220 200Z" fill="#d9a85a"/><path d="M130 90 L220 200 H160Z" fill="#b98a3e"/>
    <path d="M180 200 L240 128 L300 200Z" fill="#e0b46a"/><path d="M240 128 L300 200 H262Z" fill="#c09048"/>
    <path d="M740 200 L820 100 L900 200Z" fill="#d9a85a"/><path d="M820 100 L900 200 H846Z" fill="#b98a3e"/>
    <path d="M0 210 Q160 170 320 205 T640 200 T1000 195 V300 H0Z" fill="#eccb85"/>
    <path d="M0 250 Q200 225 420 250 T1000 240 V300 H0Z" fill="#e3b96c"/>
    <g fill="#8d6e3a" class="camel"><!-- camel facing right -->
      <path d="M584 228 Q574 234 577 246" stroke="#8d6e3a" stroke-width="3" fill="none"/>
      <rect class="leg a" x="589" y="236" width="5" height="25" rx="2"/><rect class="leg b" x="598" y="237" width="5" height="24" rx="2"/>
      <rect class="leg b" x="618" y="237" width="5" height="24" rx="2"/><rect class="leg a" x="627" y="236" width="5" height="25" rx="2"/>
      <ellipse cx="610" cy="230" rx="28" ry="12"/><ellipse cx="604" cy="216" rx="13" ry="11"/>
      <path d="M628 226 Q641 214 642 196 L652 196 Q652 220 637 236Z"/>
      <ellipse cx="651" cy="193" rx="11" ry="7"/><ellipse cx="661" cy="196" rx="7" ry="4.5"/>
      <path d="M644 188 L641 181 L648 186Z"/>
      <circle cx="652" cy="191" r="1.6" fill="#3e2723"/></g></svg>`,
  rings: `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="#fff"/><circle cx="100" cy="100" r="78" fill="#222"/><circle cx="100" cy="100" r="60" fill="#1e88e5"/><circle cx="100" cy="100" r="42" fill="#e53935"/><circle cx="100" cy="100" r="22" fill="#ffd600"/>
    <rect x="94" y="196" width="12" height="60" fill="#8d6e63"/></svg>`,
  arrow: `<svg viewBox="0 0 160 30"><path d="M4 15 H140" stroke="#6d4c41" stroke-width="5"/><path d="M140 5 L158 15 L140 25Z" fill="#607d8b"/><path d="M4 15 L-2 4 H18 L24 15 L18 26 H-2Z" fill="#e53935"/></svg>`,
  quiver: `<svg viewBox="0 0 80 160"><g stroke="#6d4c41" stroke-width="4"><path d="M24 40 L18 4"/><path d="M40 40 V2"/><path d="M56 40 L62 6"/></g><path d="M12 6 l12 -6 l-2 14z M34 2 l12 -2 l-6 14z M56 6 l12 -4 l-6 14z" fill="#e53935"/><rect x="14" y="36" width="52" height="118" rx="12" fill="#8d5524"/><rect x="14" y="60" width="52" height="10" fill="#6d4423"/></svg>`,
  shelf: `<svg viewBox="0 0 300 120"><rect x="0" y="92" width="300" height="14" fill="#8d6e63"/><rect x="0" y="106" width="300" height="6" fill="#6d4c41"/>
    <g fill="#546e7a"><path d="M30 92 L36 60 H64 L70 92Z"/><rect x="44" y="50" width="12" height="12" rx="3"/></g><text x="50" y="84" font-size="14" text-anchor="middle" fill="#fff" font-weight="700">5</text>
    <g fill="#607d8b"><path d="M90 92 L95 68 H117 L122 92Z"/><rect x="101" y="59" width="10" height="10" rx="3"/></g><text x="106" y="86" font-size="12" text-anchor="middle" fill="#fff" font-weight="700">2</text>
    <g fill="#78909c"><path d="M140 92 L144 76 H160 L164 92Z"/><rect x="148" y="68" width="8" height="9" rx="3"/></g>
    <rect x="200" y="40" width="70" height="52" rx="6" fill="#c9a227"/><circle cx="235" cy="66" r="16" fill="#fff8e1"/><path d="M235 66 L246 58" stroke="#333" stroke-width="3"/></svg>`,
  compass: `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="none" stroke="#8d6e3a" stroke-width="4"/><path d="M60 8 L70 60 L60 112 L50 60Z" fill="#8d6e3a"/><path d="M8 60 L60 50 L112 60 L60 70Z" fill="#b08d57"/><path d="M60 8 L70 60 H50Z" fill="#c62828"/><text x="60" y="6" font-size="14" text-anchor="middle" fill="#5d4037" font-weight="700">N</text></svg>`,
  island: `<svg viewBox="0 0 200 120"><ellipse cx="100" cy="100" rx="90" ry="20" fill="#e8c88a"/><path d="M100 98 Q96 60 108 30" stroke="#8d6e3a" stroke-width="7" fill="none"/><path d="M108 30 Q80 20 64 40 M108 30 Q120 10 146 22 M108 30 Q140 34 150 54 M108 30 Q96 44 84 62" stroke="#43a047" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M30 100 Q60 90 70 104" stroke="#6fa3c8" stroke-width="3" fill="none"/></svg>`,
  chip: c => `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="27" fill="${c}"/><circle cx="30" cy="30" r="27" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="10 10"/><circle cx="30" cy="30" r="15" fill="none" stroke="#fff" stroke-width="2"/></svg>`,
  pine: `<svg viewBox="0 0 100 130"><rect x="44" y="104" width="12" height="24" fill="#6d4c41"/><path d="M50 4 L86 56 H66 L94 96 H6 L34 56 H14Z" fill="#2e7d4f"/><path d="M50 4 L66 28 Q58 34 50 26 Q42 34 34 28Z M30 62 Q40 70 50 62 Q60 70 70 62 L66 56 H34Z M16 96 Q30 88 50 96 Q70 88 84 96Z" fill="#fff"/></svg>`,
  butterfly: `<svg viewBox="0 0 60 44"><g class="wings"><path d="M30 22 C10 -6 0 20 26 24 C6 34 18 46 30 26 Z" fill="#ab47bc" stroke="#4a148c" stroke-width="2"/><path d="M30 22 C50 -6 60 20 34 24 C54 34 42 46 30 26 Z" fill="#ba68c8" stroke="#4a148c" stroke-width="2"/><circle cx="18" cy="14" r="3" fill="#ffeb3b"/><circle cx="42" cy="14" r="3" fill="#ffeb3b"/></g><path d="M30 12 V34" stroke="#3e2723" stroke-width="4" stroke-linecap="round"/><path d="M30 12 L25 4 M30 12 L35 4" stroke="#3e2723" stroke-width="1.5"/></svg>`,
  flowers: `<svg viewBox="0 0 1000 120" preserveAspectRatio="none"><path d="M0 60 Q250 30 500 56 T1000 50 V120 H0Z" fill="#7cc35a"/>${Array.from({ length: 22 }, (_, i) => { const x = 20 + i * 46, y = 72 + (i * 37 % 30), c = ['#f06292', '#ffd54f', '#ba68c8', '#4fc3f7', '#ff8a65'][i % 5]; return `<path d="M${x} ${y} V${y + 40}" stroke="#4caf50" stroke-width="4"/><g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<circle cx="${Math.cos(a / 57.3) * 9}" cy="${Math.sin(a / 57.3) * 9}" r="7" fill="${c}"/>`).join('')}<circle r="5" fill="#fff59d"/></g>`; }).join('')}</svg>`,
  icy: `<svg viewBox="0 0 1000 300" preserveAspectRatio="xMidYMax slice">
    <circle cx="880" cy="60" r="40" fill="#fffde7"/><circle cx="880" cy="60" r="58" fill="#fffde7" opacity=".3"/>
    <path d="M30 200 L130 70 L230 200Z" fill="#cfe3f5"/><path d="M130 70 L230 200 H170Z" fill="#a9c8e6"/><path d="M130 70 L104 104 L120 98 L132 110 L146 96 L156 104Z" fill="#fff"/>
    <path d="M180 200 L250 118 L320 200Z" fill="#dbeaf7"/><path d="M250 118 L320 200 H274Z" fill="#b5d0ea"/><path d="M250 118 L234 138 L250 134 L262 140Z" fill="#fff"/>
    <path d="M730 200 L820 86 L910 200Z" fill="#cfe3f5"/><path d="M820 86 L910 200 H850Z" fill="#a9c8e6"/><path d="M820 86 L800 112 L816 106 L828 116 L842 106Z" fill="#fff"/>
    <path d="M0 210 Q160 172 320 205 T640 200 T1000 195 V300 H0Z" fill="#f2f8ff"/>
    <path d="M0 250 Q200 226 420 250 T1000 240 V300 H0Z" fill="#e2eef9"/>
    <g fill="#fff" opacity=".9">${[[60, 40], [200, 30], [330, 70], [470, 26], [600, 60], [700, 34], [960, 130], [420, 120], [90, 140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g>
    <g class="camel"><!-- a penguin waddling along -->
      <rect class="leg a" x="600" y="250" width="7" height="10" rx="3" fill="#ff9800"/><rect class="leg b" x="614" y="250" width="7" height="10" rx="3" fill="#ff9800"/>
      <ellipse cx="611" cy="226" rx="17" ry="26" fill="#263238"/><ellipse cx="613" cy="232" rx="11" ry="19" fill="#fff"/>
      <circle cx="618" cy="208" r="2.4" fill="#fff"/><circle cx="618.5" cy="208" r="1.2" fill="#000"/><path d="M624 212 L634 214 L624 217Z" fill="#ff9800"/>
      <path d="M596 222 Q588 236 596 244" stroke="#263238" stroke-width="6" fill="none" stroke-linecap="round"/></g></svg>`,
  gem: c => `<svg viewBox="0 0 60 60"><path d="M14 8 H46 L58 24 L30 56 L2 24Z" fill="${c}"/><path d="M2 24 H58 M14 8 L22 24 L30 56 L38 24 L46 8" stroke="rgba(255,255,255,.55)" stroke-width="2" fill="none"/></svg>`,
};

function decorate(stage, id){
  const add = (html, style, cls = '') => {
    const d = el('div', { class: 'decor ' + cls, style }); d.innerHTML = html; stage.append(d); return d;
  };
  const look = (stage.className.match(/\bl-(\w+)/) || [])[1];
  if (id === 'snake' && look === 'dragon'){
    // clouds around the sky board
    for (const [l, t, w] of [['1%', '8%', 160], ['80%', '4%', 200], ['4%', '72%', 190], ['84%', '78%', 150]]) add(ADV_ART.cloud, { left: l, top: t, width: w + 'px', opacity: .95 }, 'advCloud');
  } else if (id === 'snake' && look === 'snow'){
    add(ART.pine, { left: '1%', bottom: '-6px', width: '120px' });
    add(ART.pine, { right: '1%', bottom: '-6px', width: '150px' });
    add(ART.pine, { right: '11%', bottom: '-6px', width: '90px' });
  } else if (id === 'snake'){
    add(ART.leaf('#4caf50'), { left: '-20px', top: '-20px', width: '130px' });
    add(ART.leaf('#66bb6a'), { right: '-20px', bottom: '-20px', width: '150px', transform: 'rotate(180deg)' });
    add(ART.leaf('#388e3c'), { right: '-10px', top: '-24px', width: '110px', transform: 'rotate(90deg)' });
    add(ART.leaf('#81c784'), { left: '-24px', bottom: '-16px', width: '120px', transform: 'rotate(-90deg)' });
  } else if (id === 'honeycomb'){
    const col = (stage.className.match(/\bc-(\w+)/) || [])[1];
    if (look === 'penguin'){
      // snowy banks on both sides of the river, and the penguin's igloo home
      add(ADV_ART.bank, { left: 0, top: 0, bottom: 0, width: '9%' });
      add(ADV_ART.bank, { right: 0, top: 0, bottom: 0, width: '9%', transform: 'scaleX(-1)' });
      add(ADV_ART.igloo, { right: '1%', bottom: '4%', width: 'min(150px,14vw)' });
    } else if (look === 'butterfly'){
      // butterfly garden: flowers along the bottom and butterflies instead of bees
      add(ART.flowers, { left: 0, right: 0, bottom: 0, height: '120px' });
      for (let i = 0; i < 4; i++){ const b = add(ART.butterfly, {}, 'bee'); b.style.animationDelay = `-${i * 4}s`; }
    } else {
      add(ART.drips.replace('#f5a623', { blue: '#29b6f6', pink: '#ec407a', mint: '#2bbd6e' }[col] || '#f5a623'), { left: 0, top: 0, width: '100%', height: '46px' });
      for (let i = 0; i < 4; i++){ const b = add(ART.bee, {}, 'bee'); b.style.animationDelay = `-${i * 4}s`; }
    }
  } else if (id === 'crossword'){
    add(ART.pencil, { left: '70px', bottom: '14px', width: '200px', transform: 'rotate(-8deg)' });
  } else if (id === 'pyramid'){
    add(look === 'snow' ? ART.icy : look === 'rocket' ? ADV_ART.pad : ART.desert, { left: 0, right: 0, bottom: 0, height: '100%' });
  } else if (id === 'kenken' && look === 'vault'){
    // the vault door sits above the number pad (see the game)
  } else if (id === 'kenken'){
    add(ART.chest, { right: '3%', top: '78px', width: 'min(200px,20vw)' }, 'kkChest');
    ['#ab47bc', '#29b6f6', '#66bb6a', '#ef5350', '#ffca28'].forEach((c, i) =>
      add(ART.gem(c), { width: '46px', left: i % 2 ? 'auto' : `${10 + i * 6}px`, right: i % 2 ? `${10 + i * 6}px` : 'auto', top: `${8 + i * 18}%`, opacity: .9 }));

  }
}

/* An arrow that flies across the screen into the given element. */
function arrowInto(target){
  const r = target.getBoundingClientRect();
  const a = el('div', { class: 'arrowFly', style: { position: 'fixed', left: (r.left + r.width / 2 - 150) + 'px', top: (r.top + r.height / 2 - 15) + 'px' } });
  const rainbow = /\barrows-rainbow\b/.test($('stage').className);
  a.innerHTML = rainbow ? ART.arrow.replace('fill="#e53935"', `fill="${pick(['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa'])}"`) : ART.arrow; document.body.append(a);
  setTimeout(() => a.remove(), 1400);
}

/* Big pictures that fill each game's tile on the home screen (Target Number uses its CSS rings). */
const TILE_ART = {
  // the Star Shop: a little shop front with a striped awning, a star in the window and stars floating up
  shop: `<rect width="200" height="150" fill="#ffe7a3"/><circle cx="40" cy="30" r="40" fill="#fff3c4" opacity=".7"/>
    <rect x="34" y="52" width="132" height="98" fill="#fff8e6" stroke="#c98a1c" stroke-width="4"/>
    <g>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${30 + i * 23.3} 36 h23.3 v18 q-11.6 12 -23.3 0z" fill="${i % 2 ? '#fff' : '#7c4dff'}" stroke="#4a2fb0" stroke-width="2"/>`).join('')}</g>
    <rect x="48" y="74" width="52" height="44" rx="6" fill="#bfe6ff" stroke="#4a2fb0" stroke-width="3"/>
    <path class="taPulse" d="M74 80 l5 10 l11 1.6 l-8 7.6 l2 11 l-10 -5.4 l-10 5.4 l2 -11 l-8 -7.6 l11 -1.6z" fill="#ffd600" stroke="#c98a1c" stroke-width="2"/>
    <rect x="112" y="78" width="40" height="72" rx="4" fill="#8d5524" stroke="#5d3415" stroke-width="3"/><circle cx="144" cy="114" r="3.5" fill="#ffd600"/>
    <g fill="#ffd600" stroke="#c98a1c" stroke-width="1.5" class="twinkle">
      <path d="M170 18 l3 6 l7 1 l-5 5 l1 7 l-6 -3 l-6 3 l1 -7 l-5 -5 l7 -1z"/><path d="M14 70 l2.4 5 l5.6 .8 l-4 4 l1 5.6 l-5 -2.6 l-5 2.6 l1 -5.6 l-4 -4 l5.6 -.8z"/>
      <path d="M182 64 l2 4 l4.5 .6 l-3.2 3.2 l.8 4.5 l-4.1 -2.1 l-4 2.1 l.8 -4.5 l-3.3 -3.2 l4.5 -.6z"/></g>`,
  snake: `<rect width="200" height="150" fill="#9ccf62"/>${Array.from({ length: 30 }, (_, i) => `<rect x="${(i % 6) * 40 - ((i / 6 | 0) % 2) * 20}" y="${(i / 6 | 0) * 30}" width="20" height="30" fill="#a8d86f"/>`).join('')}
    <path d="M10 120 Q40 80 70 110 T130 100 T175 70" stroke="#1b6e34" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M10 120 Q40 80 70 110 T130 100 T175 70" stroke="#34b45c" stroke-width="20" fill="none" stroke-linecap="round"/>
    <g class="taNod"><circle cx="178" cy="66" r="16" fill="#3cc466" stroke="#1b6e34" stroke-width="3"/><circle cx="182" cy="60" r="4" fill="#fff"/><circle cx="183" cy="60" r="2" fill="#222"/></g>
    <g transform="translate(40 34)"><g class="taPulse"><path d="M0 -10 C-4 -14 -18 -14 -18 0 C-18 12 -8 18 -4 17 C-1 16 1 16 4 17 C8 18 18 12 18 0 C18 -14 4 -14 0 -10Z" fill="#e53935"/><path d="M0 -10 Q1 -18 4 -20" stroke="#5d4037" stroke-width="3" fill="none"/><path d="M2 -16 Q10 -24 16 -18 Q8 -12 2 -16Z" fill="#43a047"/></g></g>`,
  honeycomb: `<rect width="200" height="150" fill="#ffc93c"/>${(() => { let s = ''; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++){ const x = c * 34 + (r % 2) * 17, y = r * 30 + 10; s += `<polygon points="${[0, 1, 2, 3, 4, 5].map(k => { const a = Math.PI / 3 * k + Math.PI / 6; return `${x + 18 * Math.cos(a)},${y + 18 * Math.sin(a)}`; }).join(' ')}" fill="${(r + c) % 3 ? '#ffd54f' : '#ffb300'}" stroke="#c78a00" stroke-width="3"/>`; } return s; })()}
    <path d="M0 0H200V12Q190 12 188 22Q186 36 178 36Q170 36 169 22Q168 12 140 12Q132 12 131 20Q130 30 123 30Q116 30 115 20Q114 12 60 12Q52 12 51 24Q50 40 41 40Q32 40 31 24Q30 12 0 12Z" fill="#f5a623"/><g fill="#f5a623"><circle class="taDrip" cx="41" cy="40" r="4"/><circle class="taDrip" style="animation-delay:-1.1s" cx="123" cy="30" r="3.5"/><circle class="taDrip" style="animation-delay:-.5s" cx="178" cy="36" r="3.5"/></g>
    <g class="taFly"><g transform="translate(150 84)"><ellipse class="taWing" cx="-3" cy="-9" rx="7" ry="5" fill="#fff" opacity=".85"/><ellipse cx="0" cy="0" rx="11" ry="8" fill="#ffd600" stroke="#3e2723" stroke-width="2"/><path d="M-3 -7 V7 M3 -7 V7" stroke="#3e2723" stroke-width="3"/><circle cx="9" cy="-2" r="1.6" fill="#000"/></g></g>`,
  stitch: `<rect width="200" height="150" fill="#b9875a"/><circle cx="100" cy="78" r="62" fill="#f4ecda" stroke="#d7a86e" stroke-width="12"/><circle cx="100" cy="78" r="68" fill="none" stroke="#8a5a30" stroke-width="3"/><rect x="92" y="6" width="16" height="12" rx="3" fill="#ffc400" stroke="#8a6414" stroke-width="2"/>
    ${[[3, 0], [5, 0], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [3, 3], [4, 3], [5, 3], [4, 4]].map(([c, r]) => { const x = 46 + c * 12, y = 46 + r * 12; return `<path class="taSew" style="animation-delay:${(c + r * 5) * .12}s" d="M${x} ${y} l9 9 M${x + 9} ${y} l-9 9" stroke="#e53935" stroke-width="3.5" stroke-linecap="round"/>`; }).join('')}
    <g class="taNeedle"><path d="M150 30 L134 70" stroke="#78909c" stroke-width="3" stroke-linecap="round"/><ellipse cx="149" cy="33" rx="1.4" ry="3" fill="#fff" transform="rotate(22 149 33)"/><path d="M149 33 Q170 50 160 80" stroke="#e53935" stroke-width="2" fill="none"/></g>`,
  crossword: `<rect width="200" height="150" fill="#fffef8"/>${Array.from({ length: 8 }, (_, i) => `<rect x="0" y="${i * 20 + 18}" width="200" height="1.5" fill="#bcd4ff"/>`).join('')}<rect x="22" width="2" height="150" fill="#ff9a9a"/>
    ${[[0, 0], [1, 0], [2, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1]].map(([c, r]) => `<rect x="${60 + c * 30}" y="${30 + r * 30}" width="26" height="26" rx="4" fill="#fff" stroke="#9fbff5" stroke-width="2.5"/>`).join('')}
    <text x="73" y="49" text-anchor="middle" font-size="18" font-weight="800" fill="#1e286e">3</text><text x="103" y="49" text-anchor="middle" font-size="18" font-weight="800" fill="#e8590c">+</text><text x="133" y="49" text-anchor="middle" font-size="18" font-weight="800" fill="#1e286e">4</text><rect class="taBlink" x="132" y="64" width="3" height="18" fill="#e8590c"/>
    <g transform="translate(150 118) rotate(-30)"><g class="taWrite"><rect x="-30" y="-6" width="60" height="12" fill="#ffc107"/><path d="M-30 -6 L-42 0 L-30 6Z" fill="#f3d2a2"/><rect x="30" y="-6" width="10" height="12" rx="3" fill="#f48fb1"/></g></g>`,
  pyramid: `<rect width="200" height="150" fill="#9fd8ff"/><g class="taSpin" stroke="#ffd54f" stroke-width="4" stroke-linecap="round">${[0, 1, 2, 3, 4, 5, 6, 7].map(k => { const a = k * Math.PI / 4; return `<path d="M${168 + Math.cos(a) * 21} ${30 + Math.sin(a) * 21} L${168 + Math.cos(a) * 28} ${30 + Math.sin(a) * 28}"/>`; }).join('')}</g><circle cx="168" cy="30" r="16" fill="#ffd54f"/><path d="M0 112 Q60 100 120 110 T200 106 V150 H0Z" fill="#eccb85"/>
    ${[0, 1, 2, 3].map(r => Array.from({ length: 4 - r }, (_, i) => `<rect ${r === 3 ? 'class="taHop" ' : ''}x="${44 + r * 14 + i * 28}" y="${118 - r * 22}" width="27" height="21" rx="2" fill="#e2b86b" stroke="#b98a3e" stroke-width="2"/>`).join('')).join('')}`,
  kenken: `<rect width="200" height="150" fill="#6d4426"/><rect x="45" y="20" width="110" height="110" rx="8" fill="#b5834f"/><rect x="51" y="26" width="98" height="98" fill="#1e286e"/>
    ${[0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => `<rect x="${53 + c * 24}" y="${28 + r * 24}" width="22" height="22" fill="${['#f3e5ff', '#e1f0ff', '#e3f6e5', '#fff1dc'][(r * 2 + (c > 1 ? 1 : 0) + (r > 1 ? 1 : 0)) % 4]}"/>`).join('')).join('')}
    <path class="taBob" d="M20 30 h16 l6 8 l-14 16 l-14 -16z" fill="#ab47bc"/><path class="taBob" style="animation-delay:-.7s" d="M168 96 h16 l6 8 l-14 16 l-14 -16z" fill="#29b6f6"/><path class="taBob" style="animation-delay:-1.3s" d="M164 22 h14 l5 7 l-12 14 l-12 -14z" fill="#ffca28"/>
    <g fill="#fff">${[[36, 30], [186, 100], [178, 24], [26, 110]].map(([x, y], i) => `<path class="taTwinkle" style="animation-delay:${i * .45}s" d="M${x} ${y - 6} L${x + 1.6} ${y - 1.6} L${x + 6} ${y} L${x + 1.6} ${y + 1.6} L${x} ${y + 6} L${x - 1.6} ${y + 1.6} L${x - 6} ${y} L${x - 1.6} ${y - 1.6}Z"/>`).join('')}</g>`,
  balance: `<rect width="200" height="150" fill="#fdf3dc"/>${Array.from({ length: 7 }, (_, i) => `<rect x="${i * 30}" width="15" height="26" fill="#e53935"/><circle cx="${i * 30 + 7.5}" cy="26" r="7.5" fill="#e53935"/><circle cx="${i * 30 + 22.5}" cy="26" r="7.5" fill="#fff"/>`).join('')}
    <rect y="124" width="200" height="26" fill="#a8723c"/><path d="M92 124 L96 62 H104 L108 124Z" fill="#d4a017"/><g class="taTeeter"><g transform="rotate(-8 100 62)"><rect x="40" y="58" width="120" height="8" rx="4" fill="#d4a017"/><path d="M36 92 h40 q-4 12 -20 12 q-16 0 -20 -12z M124 92 h40 q-4 12 -20 12 q-16 0 -20 -12z" fill="#e0b84a"/><path d="M44 62 L40 92 M68 62 L72 92 M132 62 L128 92 M156 62 L160 92" stroke="#8a6414" stroke-width="1.5"/></g></g>
    <g fill="#ffd600">${[[24, 52], [176, 50], [30, 104], [172, 108]].map(([x, y], i) => `<circle class="taTwinkle" style="animation-delay:${i * .4}s" cx="${x}" cy="${y}" r="4"/>`).join('')}</g>`,
  numberline: `<rect width="200" height="150" fill="#9ddcff"/><rect y="60" width="200" height="90" fill="#2fa4d9"/><path class="taWave" d="M0 70 q12 -6 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0" stroke="#bfe9ff" stroke-width="2" fill="none"/>
    <ellipse cx="100" cy="112" rx="84" ry="24" fill="#f3d58e"/><path d="M30 112 H170" stroke="#8d5524" stroke-width="6" stroke-linecap="round"/>${[30, 58, 86, 114, 142, 170].map(x => `<rect x="${x - 1.5}" y="104" width="3" height="16" fill="#5d4037"/>`).join('')}
    <path d="M150 110 Q148 80 158 56" stroke="#8d6e3a" stroke-width="5" fill="none"/><path class="taPalm" d="M158 56 Q140 50 128 62 M158 56 Q162 40 182 48 M158 56 Q180 58 184 72" stroke="#2e9d4a" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M92 112 V64" stroke="#5d4037" stroke-width="4"/><path class="flag" d="M94 64 Q112 58 126 68 Q112 74 94 74Z" fill="#e53935"/>`,
  race: `<rect width="200" height="150" fill="#8fd3ff"/><rect y="34" width="200" height="22" fill="#90a4ae"/>${Array.from({ length: 22 }, (_, i) => `<circle class="taFan" style="animation-delay:${(i % 3) * -.2}s" cx="${i * 9 + 4}" cy="${42 + (i % 2) * 6}" r="3" fill="${['#e53935', '#fdd835', '#1e88e5', '#43a047'][i % 4]}"/>`).join('')}
    <rect y="60" width="200" height="74" fill="#4a4f5c"/>${Array.from({ length: 15 }, (_, i) => `<rect x="${i * 14}" y="56" width="14" height="5" fill="${i % 2 ? '#fff' : '#e53935'}"/>`).join('')}<path d="M0 97 H200" stroke="#fff" stroke-width="2" stroke-dasharray="12 9"/>
    ${Array.from({ length: 10 }, (_, r) => [0, 1].map(c => `<rect x="${172 + c * 7}" y="${60 + r * 7.4}" width="7" height="7.4" fill="${(r + c) % 2 ? '#fff' : '#111'}"/>`).join('')).join('')}
    <g transform="translate(90 112) scale(.9)"><g class="taCar"><path d="M-56 10 V-6 Q-56 -12 -48 -12 H-26 L-12 -25 H14 L30 -12 H44 Q60 -10 62 2 V10 Z" fill="#e53935"/><path d="M-9 -22 H12 L25 -12 H-20 Z" fill="#b3e5fc"/><circle cx="-34" cy="13" r="11" fill="#1b1b1b"/><circle cx="38" cy="13" r="11" fill="#1b1b1b"/><circle cx="-34" cy="13" r="5" fill="#cfd8dc"/><circle cx="38" cy="13" r="5" fill="#cfd8dc"/></g></g>
    <path class="taSpeed" d="M-10 108 h40 M-6 118 h30" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/><rect y="134" width="200" height="16" fill="#66bb6a"/>`,
  match: `<rect width="200" height="150" fill="#2e7d32"/><radialGradient id="tmF"><stop offset="0" stop-color="#4caf50"/><stop offset="1" stop-color="#2e7d32"/></radialGradient><rect width="200" height="150" fill="url(#tmF)"/>
    ${[[-18, 60], [-6, 84], [6, 108], [18, 132]].map(([a, x], i) => `<g transform="translate(${x} 82) rotate(${a})"><g class="taCard" style="animation-delay:${i * -.4}s"><rect x="-22" y="-32" width="44" height="62" rx="7" fill="${i % 2 ? '#fff' : '#1e4fb4'}" stroke="#fff" stroke-width="3"/>${i % 2 ? `<text y="8" text-anchor="middle" font-size="${i === 1 ? 15 : 20}" font-weight="900" fill="#1e286e">${i === 1 ? '6×7' : '42'}</text>` : '<text class="taTwinkle" y="8" text-anchor="middle" font-size="22" fill="#ffd600">★</text>'}</g></g>`).join('')}`,
};
