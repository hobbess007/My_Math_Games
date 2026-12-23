/* Star Shop adventures: pictures shared by the games and the little shop cards.
   An adventure changes the story around a game (a spaceship dodging asteroids, a submarine
   diving for treasure) while the math stays exactly the same. No timers anywhere. */
'use strict';

const ADV_ART = {
  // a little rocket ship pointing right, about 120 x 60
  ship: `<g><path d="M-50 -12 L-66 -30 L-40 -14Z M-50 12 L-66 30 L-40 14Z" fill="#e53935" stroke="#7f1010" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-56 -16 H24 Q58 -16 66 0 Q58 16 24 16 H-56 Q-62 0 -56 -16Z" fill="#eceff1" stroke="#37474f" stroke-width="4"/>
    <path d="M36 -14 Q58 -12 66 0 Q58 12 36 14 Q42 0 36 -14Z" fill="#e53935"/>
    <circle cx="14" cy="0" r="9" fill="#4fc3f7" stroke="#37474f" stroke-width="4"/><circle cx="11" cy="-3" r="3" fill="#fff" opacity=".8"/>
    <path d="M-58 -8 Q-80 0 -58 8" fill="#ffca28" stroke="#ff6f00" stroke-width="3" class="advFlame"/></g>`,
  // a yellow submarine pointing right, about 140 x 70
  sub: `<g><rect x="-6" y="-46" width="8" height="22" fill="#f9a825" stroke="#5d4037" stroke-width="3"/><rect x="-6" y="-48" width="22" height="8" rx="3" fill="#f9a825" stroke="#5d4037" stroke-width="3"/>
    <rect x="-28" y="-30" width="44" height="18" rx="7" fill="#fbc02d" stroke="#5d4037" stroke-width="4"/>
    <ellipse cx="0" cy="0" rx="62" ry="24" fill="#fdd835" stroke="#5d4037" stroke-width="4"/>
    <path d="M-60 -4 L-80 -20 V20 L-60 6Z" fill="#fbc02d" stroke="#5d4037" stroke-width="4" stroke-linejoin="round"/>
    ${[-28, 0, 28].map(x => `<circle cx="${x}" cy="0" r="9" fill="#4fc3f7" stroke="#5d4037" stroke-width="4"/>`).join('')}</g>`,
  // a friendly penguin, about 40 x 60, feet at 0
  penguin: `<g><ellipse cx="-7" cy="-2" rx="7" ry="4" fill="#ff9800"/><ellipse cx="7" cy="-2" rx="7" ry="4" fill="#ff9800"/>
    <ellipse cx="0" cy="-28" rx="18" ry="26" fill="#263238"/><ellipse cx="0" cy="-23" rx="12" ry="19" fill="#fff"/>
    <circle cx="-5" cy="-40" r="2.6" fill="#fff"/><circle cx="5" cy="-40" r="2.6" fill="#fff"/><circle cx="-5" cy="-40" r="1.3" fill="#000"/><circle cx="5" cy="-40" r="1.3" fill="#000"/>
    <path d="M-4 -35 L4 -35 L0 -29Z" fill="#ff9800"/></g>`,
  // a speedboat pointing right, about 150 x 60, waterline at 0
  boat: (c = '#e53935') => `<g><path d="M-70 -18 H52 L78 -18 Q70 4 40 6 H-62 Q-72 0 -70 -18Z" fill="${c}" stroke="#1e286e" stroke-width="4" stroke-linejoin="round"/>
    <path d="M-66 -10 H70" stroke="#fff" stroke-width="5"/><path d="M-30 -18 L-10 -42 H20 L34 -18Z" fill="#bfe6ff" stroke="#1e286e" stroke-width="4" stroke-linejoin="round"/></g>`,
  // a shark fin with a bit of back, waterline at 0
  fin: `<g><path d="M-60 0 Q-20 -10 0 -64 Q16 -20 60 0Z" fill="#78909c" stroke="#37474f" stroke-width="4" stroke-linejoin="round"/><path d="M-6 -50 Q6 -20 30 -4" stroke="#b0bec5" stroke-width="4" fill="none"/></g>`,
  cloud: `<svg viewBox="0 0 120 60"><g fill="#fff"><ellipse cx="60" cy="40" rx="56" ry="18"/><circle cx="42" cy="30" r="20"/><circle cx="70" cy="24" r="24"/></g></svg>`,
  bank: `<svg viewBox="0 0 100 600" preserveAspectRatio="none" style="width:100%;height:100%"><path d="M0 0 H70 Q100 80 76 160 Q96 260 70 340 Q100 440 74 520 Q90 570 80 600 H0Z" fill="#fff"/><path d="M70 0 Q100 80 76 160 Q96 260 70 340 Q100 440 74 520 Q90 570 80 600" stroke="#b3e5fc" stroke-width="6" fill="none"/></svg>`,
  igloo: `<svg viewBox="0 0 140 90"><path d="M8 86 Q8 10 70 10 Q132 10 132 86Z" fill="#fff" stroke="#90caf9" stroke-width="4"/><path d="M20 40 H120 M12 62 H128 M50 12 V40 M90 12 V40 M34 40 V62 M70 40 V62 M106 40 V62" stroke="#bbdefb" stroke-width="3"/><path d="M50 86 V64 Q70 44 90 64 V86Z" fill="#37474f" stroke="#90caf9" stroke-width="4"/></svg>`,
  // a round vault door that swings open to show the treasure inside
  vault: `<svg viewBox="0 0 220 220" style="overflow:visible"><circle cx="110" cy="110" r="100" fill="#212121"/>
    <g fill="#ffd54f" stroke="#c79100" stroke-width="2">${[[70, 150], [100, 160], [130, 152], [85, 128], [118, 132], [150, 140], [60, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13"/>`).join('')}</g>
    <path d="M70 100 L110 70 L150 100" fill="none" stroke="#ffd54f" stroke-width="6"/>
    <g class="advDoor"><circle cx="110" cy="110" r="104" fill="#90a4ae" stroke="#455a64" stroke-width="6"/><circle cx="110" cy="110" r="80" fill="#b0bec5" stroke="#607d8b" stroke-width="4"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map(k => { const a = k / 8 * Math.PI * 2; return `<circle cx="${110 + Math.cos(a) * 92}" cy="${110 + Math.sin(a) * 92}" r="5" fill="#607d8b"/>`; }).join('')}
    <g class="advWheel" style="transform-origin:110px 110px"><g stroke="#37474f" stroke-width="10" stroke-linecap="round"><path d="M110 60 V160 M60 110 H160 M75 75 L145 145 M145 75 L75 145"/></g><circle cx="110" cy="110" r="18" fill="#ffca28" stroke="#8d6e00" stroke-width="4"/></g></g></svg>`,
  // a dinosaur skeleton in parts (viewBox 0 0 220 120), uncovered one part at a time
  dino: [
    '<path d="M150 30 Q160 12 184 16 Q206 20 210 34 Q200 46 180 44 L172 52 Q160 50 156 42Z" fill="#fffde7" stroke="#8d6e4a" stroke-width="3"/><circle cx="186" cy="26" r="4" fill="#5d4037"/><path d="M180 40 l4 -6 l4 6 l4 -6" stroke="#8d6e4a" stroke-width="2" fill="none"/>',
    '<path d="M156 44 Q146 52 140 62" stroke="#fffde7" stroke-width="9" stroke-linecap="round" fill="none"/>',
    '<path d="M140 62 Q110 54 86 60" stroke="#fffde7" stroke-width="10" stroke-linecap="round" fill="none"/>',
    `<g stroke="#fffde7" stroke-width="5" stroke-linecap="round">${[96, 108, 120, 132].map(x => `<path d="M${x} 62 Q${x - 4} 76 ${x + 2} 86"/>`).join('')}</g>`,
    '<path d="M86 60 Q56 64 36 78 Q20 88 8 86" stroke="#fffde7" stroke-width="8" stroke-linecap="round" fill="none"/>',
    '<path d="M128 70 L134 96 L142 112 M134 96 L126 112" stroke="#fffde7" stroke-width="7" stroke-linecap="round" fill="none"/>',
    '<path d="M92 66 L84 94 L92 112 M84 94 L74 112" stroke="#fffde7" stroke-width="8" stroke-linecap="round" fill="none"/>',
    `<g fill="#fffde7" stroke="#8d6e4a" stroke-width="2">${[[100, 52], [114, 48], [128, 50], [82, 54]].map(([x, y]) => `<path d="M${x - 6} ${y + 6} L${x} ${y - 10} L${x + 6} ${y + 6}Z"/>`).join('')}</g>`,
  ],
  // launch pad scenery for the rocket pyramid (fills the bottom of the screen)
  pad: `<svg viewBox="0 0 1000 300" preserveAspectRatio="xMidYMax slice">
    <g fill="#fff" opacity=".9" class="nlCloud"><ellipse cx="140" cy="60" rx="70" ry="22"/><ellipse cx="180" cy="46" rx="44" ry="24"/></g>
    <g fill="#fff" opacity=".8" class="nlCloud2"><ellipse cx="820" cy="40" rx="60" ry="18"/><ellipse cx="850" cy="28" rx="34" ry="18"/></g>
    <path d="M0 230 Q250 200 500 222 T1000 214 V300 H0Z" fill="#a5d6a7"/>
    <g stroke="#e53935" stroke-width="7" fill="none"><path d="M90 268 V70 M150 268 V70 M90 70 H150"/>${[0, 1, 2, 3, 4].map(i => `<path d="M90 ${108 + i * 36} L150 ${72 + i * 36} M150 ${108 + i * 36} L90 ${72 + i * 36}"/>`).join('')}</g>
    <path d="M150 120 H230 M150 200 H230" stroke="#e53935" stroke-width="7"/>
    <rect x="0" y="262" width="1000" height="40" fill="#90a4ae"/><rect x="300" y="250" width="400" height="20" rx="4" fill="#78909c" stroke="#546e7a" stroke-width="4"/>
    <path d="M300 266 H700" stroke="#ffca28" stroke-width="6" stroke-dasharray="20 14"/>
    <g fill="#eceff1"><circle cx="840" cy="250" r="18"/><circle cx="866" cy="244" r="22"/><circle cx="892" cy="252" r="16"/></g></svg>`,
};

/* Shop card pictures (160 x 96) for each adventure */
const ADV_PREVIEW = {
  snake(){
    return `<rect width="160" height="96" fill="#8fd3ff"/><g fill="#fff" class="taDrift"><ellipse cx="30" cy="80" rx="34" ry="12"/><ellipse cx="130" cy="84" rx="40" ry="12"/><ellipse cx="120" cy="16" rx="22" ry="8"/></g>
      <path d="M8 66 Q30 40 52 60 T92 48" stroke="#1b6e34" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M8 66 Q30 40 52 60 T92 48" stroke="#43a047" stroke-width="12" fill="none" stroke-linecap="round"/>
      <path class="taFlap" d="M40 50 L30 22 L58 40Z M58 54 L66 26 L76 50Z" fill="#81c784" stroke="#1b6e34" stroke-width="2"/>
      <circle cx="96" cy="46" r="12" fill="#43a047" stroke="#1b6e34" stroke-width="3"/><circle cx="99" cy="41" r="3" fill="#fff"/><circle cx="100" cy="41" r="1.5" fill="#000"/>
      <path d="M90 36 L86 26 M98 34 L98 24" stroke="#ffca28" stroke-width="3" stroke-linecap="round"/>
      <g class="taFire"><path d="M108 48 Q126 38 150 42 Q132 50 150 60 Q126 58 108 52Z" fill="#ff7043"/><path d="M108 49 Q122 44 138 47 Q124 52 108 51Z" fill="#ffeb3b"/></g>`;
  },
  honeycomb(){
    const hex = (x, y, t) => `<polygon points="${[0, 1, 2, 3, 4, 5].map(k => { const a = Math.PI / 3 * k + Math.PI / 6; return `${x + 16 * Math.cos(a)},${y + 9 * Math.sin(a)}`; }).join(' ')}" fill="#e3f4ff" stroke="#81d4fa" stroke-width="3"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="13" font-weight="800" fill="#01579b">${t}</text>`;
    return `<rect width="160" height="96" fill="#e8f4ff"/><rect y="40" width="160" height="56" fill="#29b6f6"/><path class="taWave2" d="M0 52 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0" stroke="#b3e5fc" stroke-width="3" fill="none"/>
      <path d="M0 40 L0 30 Q20 22 30 40Z M160 40 V28 Q140 22 128 40Z" fill="#fff"/>${hex(44, 64, 2)}${hex(80, 74, 4)}${hex(116, 64, 6)}
      <g transform="translate(22 42) scale(.7)"><g class="taHop">${ADV_ART.penguin}</g></g>`;
  },
  stitch(){
    const st = (x, y, c) => `<path d="M${x - 6} ${y - 6} L${x + 6} ${y + 6} M${x + 6} ${y - 6} L${x - 6} ${y + 6}" stroke="${c}" stroke-width="4" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${c}" opacity=".25"/>`;
    return `<rect width="160" height="96" fill="#0d1b3e"/><g fill="#fff">${[[10, 10], [30, 80], [150, 12], [140, 84], [70, 8], [100, 90]].map(([x, y]) => `<circle class="taTwinkle" style="animation-delay:${x % 7 * .2}s" cx="${x}" cy="${y}" r="1.4"/>`).join('')}</g>
      ${[[60, 30], [76, 30], [92, 30], [52, 46], [68, 46], [84, 46], [100, 46], [60, 62], [76, 62], [92, 62]].map(([x, y], i) => st(x, y, i < 7 ? '#fff176' : '#5c6bc0')).join('')}
      ${[[22, 30, '#ff4081'], [136, 50, '#40c4ff']].map(([x, y, c], i) => `<g class="taBurst" style="animation-delay:${i * -.9}s" stroke="${c}" stroke-width="3" stroke-linecap="round">${[0, 1, 2, 3, 4, 5, 6, 7].map(k => { const a = k / 8 * Math.PI * 2; return `<path d="M${x + Math.cos(a) * 5} ${y + Math.sin(a) * 5} L${x + Math.cos(a) * 14} ${y + Math.sin(a) * 14}"/>`; }).join('')}</g>`).join('')}`;
  },
  crossword(){
    const b = [[6, 40, 22, 56], [32, 24, 20, 72], [56, 48, 24, 48], [84, 16, 22, 80], [110, 36, 22, 60], [136, 52, 20, 44]];
    return `<rect width="160" height="96" fill="#1a1f4a"/><circle cx="140" cy="16" r="8" fill="#fff9c4"/>
      ${b.map(([x, y, w, h], i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#263070"/>${Array.from({ length: Math.floor(h / 12) }, (_, r) => [0, 1].map(c => `<rect x="${x + 4 + c * (w / 2 - 2)}" y="${y + 5 + r * 12}" width="${w / 2 - 6}" height="6" fill="${i < 3 ? '#ffeb3b' : '#3a4380'}"/>${i < 3 ? '' : `<rect class="taWin" style="animation-delay:${((i * 7 + r * 3 + c * 5) % 11) * .25}s" x="${x + 4 + c * (w / 2 - 2)}" y="${y + 5 + r * 12}" width="${w / 2 - 6}" height="6" fill="#ffeb3b"/>`}`).join('')).join('')}`).join('')}
      <path class="taFlash" d="M78 6 L70 22 H78 L72 36 L88 18 H80 L86 6Z" fill="#ffeb3b" stroke="#f57f17" stroke-width="2"/>`;
  },
  pyramid(){
    const br = (x, y, t) => `<rect x="${x - 12}" y="${y - 8}" width="24" height="16" rx="3" fill="#cfd8dc" stroke="#546e7a" stroke-width="2"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="11" font-weight="800" fill="#263238">${t}</text>`;
    return `<rect width="160" height="96" fill="#8fd3ff"/><rect y="84" width="160" height="12" fill="#78909c"/>
      <g class="taRumble"><path d="M80 6 L94 26 H66Z" fill="#e53935" stroke="#7f1010" stroke-width="2"/>${br(80, 34, 9)}${br(67, 51, 4)}${br(93, 51, 5)}
      <path d="M42 60 L54 44 V68Z M118 60 L106 44 V68Z" fill="#e53935" stroke="#7f1010" stroke-width="2"/>
      <g class="taFlameDown"><path d="M68 60 Q80 96 92 60Z" fill="#ffca28" stroke="#ff6f00" stroke-width="2"/><path d="M74 60 Q80 82 86 60Z" fill="#fff59d"/></g></g>
      <g fill="#eceff1"><circle class="taPuff" cx="54" cy="84" r="9"/><circle class="taPuff" style="animation-delay:-.6s" cx="106" cy="84" r="9"/><circle class="taPuff" style="animation-delay:-1.1s" cx="42" cy="88" r="7"/><circle class="taPuff" style="animation-delay:-.3s" cx="118" cy="88" r="7"/></g>`;
  },
  kenken(){
    return `<rect width="160" height="96" fill="#455a64"/><circle cx="80" cy="48" r="40" fill="#90a4ae" stroke="#263238" stroke-width="4"/><circle cx="80" cy="48" r="30" fill="#b0bec5" stroke="#546e7a" stroke-width="3"/>
      <g class="taWheel"><g stroke="#37474f" stroke-width="6" stroke-linecap="round"><path d="M80 26 V70 M58 48 H102 M64 32 L96 64 M96 32 L64 64"/></g><circle cx="80" cy="48" r="8" fill="#ffca28" stroke="#8d6e00" stroke-width="3"/></g>
      ${[[22, 24, 1], [22, 48, 1], [22, 72, 0]].map(([x, y, open]) => `<g transform="translate(${x} ${y})"><rect x="-9" y="-4" width="18" height="14" rx="3" fill="${open ? '#66bb6a' : '#ffca28'}" stroke="#263238" stroke-width="2"/><path d="M-5 -4 V-9 Q0 -15 5 -9 ${open ? 'V-12' : 'V-4'}" stroke="#263238" stroke-width="3" fill="none"/></g>`).join('')}
      <g fill="#ffd600">${[[136, 30], [142, 60], [128, 76]].map(([x, y]) => `<circle class="taTwinkle" style="animation-delay:${x % 3 * .4}s" cx="${x}" cy="${y}" r="7" stroke="#c79100" stroke-width="2"/>`).join('')}</g>`;
  },
  target(){
    return `<rect width="160" height="96" fill="#0d1b3e"/><g fill="#fff">${[[14, 12], [40, 80], [140, 14], [120, 86], [70, 8], [150, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5"/>`).join('')}</g>
      <g transform="translate(106 44)"><g class="taSpinSlow"><path d="M-30 -6 Q-28 -30 -4 -30 Q22 -34 30 -10 Q36 14 14 28 Q-14 34 -28 16 Q-36 6 -30 -6Z" fill="#8d8d8d" stroke="#424242" stroke-width="3"/>
      <circle cx="-14" cy="-14" r="5" fill="#6d6d6d"/><circle cx="16" cy="14" r="6" fill="#6d6d6d"/></g><rect x="-14" y="-10" width="28" height="20" rx="5" fill="#fff"/><text y="7" text-anchor="middle" font-size="16" font-weight="900" fill="#1e286e">12</text></g>
      <path d="M20 84 Q50 80 64 60" stroke="#ffca28" stroke-width="2" stroke-dasharray="4 4" fill="none"/><g transform="translate(66 60) rotate(-50) scale(.36)"><g class="taShip">${ADV_ART.ship}</g></g>`;
  },
  balance(){
    return `<rect width="160" height="96" fill="#ffe0b2"/><path d="M0 0 Q80 30 160 0 V8 Q80 38 0 8Z" fill="#e53935"/><path d="M0 0 Q80 30 160 0" stroke="#fff" stroke-width="3" stroke-dasharray="10 10" fill="none"/>
      <path class="taGlow" d="M80 8 L50 96 H110Z" fill="#fff9c4"/><rect x="10" y="40" width="8" height="56" fill="#8d6e63"/><rect x="142" y="40" width="8" height="56" fill="#8d6e63"/><path d="M14 44 L146 44" stroke="#5d4037" stroke-width="3"/>
      <g transform="translate(80 44) rotate(-6)"><g class="taWobble"><path d="M-40 -14 L40 -14" stroke="#795548" stroke-width="3"/><circle cx="-40" cy="-14" r="4" fill="#e53935"/><circle cx="40" cy="-14" r="4" fill="#1e88e5"/>
      <path d="M0 -2 V-24" stroke="#1e88e5" stroke-width="8" stroke-linecap="round"/><path d="M-3 0 L-6 -8 M3 0 L6 -8" stroke="#1e286e" stroke-width="3"/><circle cx="0" cy="-32" r="7" fill="#ffcc80"/><path d="M-7 -36 Q0 -46 7 -36Z" fill="#e53935"/></g></g>
      <g transform="translate(36 76)"><rect x="-14" y="-8" width="28" height="16" rx="4" fill="#fff" stroke="#e53935" stroke-width="2"/><text y="5" text-anchor="middle" font-size="12" font-weight="800" fill="#c62828">7</text></g>
      <g transform="translate(124 76)"><rect x="-14" y="-8" width="28" height="16" rx="4" fill="#fff" stroke="#1e88e5" stroke-width="2"/><text y="5" text-anchor="middle" font-size="12" font-weight="800" fill="#1565c0">3+4</text></g>`;
  },
  numberline(){
    return `<defs><linearGradient id="pvSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e88e5"/><stop offset="1" stop-color="#0d2b5e"/></linearGradient></defs><rect width="160" height="96" fill="url(#pvSea)"/>
      <path d="M0 84 Q80 76 160 84 V96 H0Z" fill="#c8a85e"/><path d="M60 40 L40 84 H90Z" fill="#fff59d" opacity=".35"/>
      <g transform="translate(60 34) scale(.42)"><g class="taSub">${ADV_ART.sub}</g></g><g transform="translate(66 82)"><rect x="-10" y="-10" width="20" height="12" rx="2" fill="#a0522d" stroke="#5d2e0f" stroke-width="2"/><rect x="-10" y="-10" width="20" height="3" fill="#ffca28"/></g>
      <g fill="none" stroke="#bbdefb" stroke-width="1.5"><circle class="taBubble" cx="30" cy="60" r="3"/><circle class="taBubble" style="animation-delay:-1.2s" cx="36" cy="50" r="2"/><circle class="taBubble" style="animation-delay:-.6s" cx="130" cy="70" r="3"/><circle class="taBubble" style="animation-delay:-1.8s" cx="124" cy="58" r="2"/></g>
      <path d="M140 84 Q136 70 142 60 Q148 70 144 84 M20 84 Q16 72 22 64" stroke="#43a047" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  },
  race(){
    return `<rect width="160" height="96" fill="#8fd3ff"/><rect y="50" width="160" height="46" fill="#1e88e5"/><path class="taWave3" d="M0 60 q10 -4 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#bbdefb" stroke-width="2" fill="none"/>
      <g class="taSwim"><g transform="translate(26 70) scale(.36)">${ADV_ART.fin}</g></g><g transform="translate(104 64) scale(.46)"><g class="taBoat">${ADV_ART.boat()}</g></g>
      <path d="M62 66 q-8 -6 -16 0 M62 72 q-10 -4 -20 2" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  },
  match(){
    const tile = (x, y, open) => open ? `<rect x="${x}" y="${y}" width="34" height="28" rx="4" fill="#d7b98a" stroke="#8d6e4a" stroke-width="2"/>` : `<rect x="${x}" y="${y}" width="34" height="28" rx="4" fill="#8d6e4a" stroke="#5d4037" stroke-width="2"/><circle cx="${x + 10}" cy="${y + 9}" r="2.5" fill="#6d4c33"/><circle cx="${x + 24}" cy="${y + 19}" r="2" fill="#6d4c33"/>`;
    let s = '<rect width="160" height="96" fill="#a1835a"/>';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) s += tile(6 + c * 38, 4 + r * 31, (r === 1 && c > 0) || (r === 0 && c === 1) || (r === 0 && c === 2));
    return s + `<g stroke="#fffde7" stroke-width="5" stroke-linecap="round" fill="none"><path d="M54 50 H130 M70 50 V62 M86 50 V62 M102 50 V62 M118 50 V62"/><path d="M130 50 Q138 30 128 22"/></g>
      <g class="taNod"><ellipse cx="124" cy="22" rx="12" ry="7" fill="#fffde7"/><circle cx="128" cy="20" r="2" fill="#5d4037"/></g>
      <g fill="#fff">${[[46, 10], [84, 40], [146, 70]].map(([x, y], i) => `<path class="taTwinkle" style="animation-delay:${i * .5}s" d="M${x} ${y - 5} L${x + 1.4} ${y - 1.4} L${x + 5} ${y} L${x + 1.4} ${y + 1.4} L${x} ${y + 5} L${x - 1.4} ${y + 1.4} L${x - 5} ${y} L${x - 1.4} ${y - 1.4}Z"/>`).join('')}</g>`;
  },
};
