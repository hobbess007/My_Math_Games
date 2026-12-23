/* Race Car: a turn-based race. Each right answer moves your car ahead. */
'use strict';

/* A side-view race car facing right, about 120 wide, centered on 0,0. */
function raceCar(color, label, num, you, opt = {}){
  const dark = 'rgba(0,0,0,.28)';
  // Star Shop extras: big monster wheels lift the car up; flame paint adds flames down the side
  const big = opt.monster, WR = big ? 21 : 13;
  const wheel = x => svg('g', { transform: `translate(${x} ${big ? 20 : 13})` }, svg('g', { class: 'wheel' },
    svg('circle', { r: WR, fill: '#1b1b1b' }), big ? svg('circle', { r: WR, fill: 'none', stroke: '#424242', 'stroke-width': 4, 'stroke-dasharray': '5 4' }) : null, svg('circle', { r: big ? 9 : 7, fill: '#cfd8dc' }),
    svg('path', { d: 'M-6 0 H6 M0 -6 V6', stroke: '#607d8b', 'stroke-width': 2.5 })));
  const lift = big ? 'translate(0 -10)' : '';
  return svg('g', { class: 'car' },
    svg('ellipse', { cx: 0, cy: big ? 40 : 26, rx: 58, ry: 6, fill: 'rgba(0,0,0,.25)' }), svg('g', { transform: lift },
    svg('path', { d: 'M-58 -24 H-40 V-19 H-46 L-44 -6 H-50 L-54 -19 H-58 Z', fill: '#263238' }),
    svg('path', { d: 'M-56 10 V-6 Q-56 -12 -48 -12 H-26 L-12 -25 H14 L30 -12 H44 Q60 -10 62 2 V10 Z', fill: color, stroke: dark, 'stroke-width': 2 }),
    opt.flame ? svg('path', { d: 'M-54 6 Q-40 -10 -30 2 Q-24 -14 -12 0 Q-6 -12 4 0 Q8 -8 16 2 Q18 -4 24 4 L24 8 H-54Z', fill: '#ffca28', stroke: '#ff6f00', 'stroke-width': 2 }) : svg('path', { d: 'M-56 0 H62', stroke: 'rgba(255,255,255,.75)', 'stroke-width': 4 }),
    svg('path', { d: 'M-9 -22 H12 L25 -12 H-20 Z', fill: '#b3e5fc', stroke: '#455a64', 'stroke-width': 1.5 }),
    svg('path', { d: 'M54 -6 h7 v5 h-7 z', fill: '#fff59d' }),
    svg('circle', { cx: -30, cy: -3, r: 9, fill: '#fff', stroke: dark, 'stroke-width': 1.5 }),
    svg('text', { x: -30, y: 1, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#222' }, num),
    ), wheel(-34), wheel(38),
    you ? svg('g', { transform: `translate(0 ${big ? -50 : -40})` },
      svg('path', { d: 'M-24 -14 H24 V4 H6 L0 11 L-6 4 H-24 Z', fill: '#ffd600', stroke: '#1e286e', 'stroke-width': 2 }),
      svg('text', { x: 0, y: 0, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#1e286e' }, 'YOU'))
      : svg('text', { x: 14, y: 8, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#fff', 'paint-order': 'stroke', stroke: 'rgba(0,0,0,.35)', 'stroke-width': 2 }, label));
}

/* Star Shop adventure: a speedboat instead of a car, about 120 wide, centered on 0,0 at the waterline. */
function raceBoat(color, label, num, you){
  const g = svg('g', { class: 'car rcBoat' });
  const body = svg('g', { class: 'rcBob', transform: 'translate(0 8) scale(.78)' }); body.innerHTML = ADV_ART.boat(color);
  g.append(svg('ellipse', { cx: 0, cy: 14, rx: 62, ry: 6, fill: 'rgba(255,255,255,.45)' }), body,
    svg('circle', { cx: -26, cy: -2, r: 9, fill: '#fff', stroke: 'rgba(0,0,0,.3)', 'stroke-width': 1.5 }),
    svg('text', { x: -26, y: 2, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#222' }, num),
    you ? svg('g', { transform: 'translate(0 -48)' },
      svg('path', { d: 'M-24 -14 H24 V4 H6 L0 11 L-6 4 H-24 Z', fill: '#ffd600', stroke: '#1e286e', 'stroke-width': 2 }),
      svg('text', { x: 0, y: 0, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#1e286e' }, 'YOU'))
      : svg('text', { x: 18, y: 4, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#fff', 'paint-order': 'stroke', stroke: 'rgba(0,0,0,.4)', 'stroke-width': 2 }, label));
  return g;
}

MMG.games.push({
  id: 'race', name: 'Race Car', icon: '🏎️', color: '#ffb3b3',
  desc: 'Answer questions to race 4 other cars. No timer!',
  help: 'The race waits for you on every question, so take your time. Each right answer moves your car ahead. Your place depends on how many you get right: 90% or more wins 1st place, 80% gets 2nd, 70% gets 3rd, and 40% gets 4th.',
  levels: [['Easy', 'Small numbers, ×2 ×5 ×10, ÷2 ÷3'], ['Medium', 'Two-digit add and subtract, times tables'], ['Hard', 'Bigger numbers, all tables']],
  start(stage, ctx){
    const Q = +Settings.get('raceLength') || 10;
    const ops = enabledOps();
    // Star Shop: the player's car color, and the moon or volcano race
    const sk = Shop.skin('race'), look = sk.look;
    const MY = { blue: ['#1e88e5', 'BLUE'], gold: ['#ffc107', 'GOLD'], pink: ['#ec407a', 'PINK'] }[sk.color] || ['#e53935', 'RED'];
    const myOpt = { flame: sk.color === 'flame', monster: sk.wheels === 'monster' };
    // Star Shop adventure: speedboats on the sea, with a shark chasing you. Right answers pull you ahead.
    const sea = look === 'shark';
    const vehicle = (c, opt) => sea ? raceBoat(c.color === 'flame' ? '#e53935' : c.color, c.name, c.num, c.you) : raceCar(c.color, c.name, c.num, c.you, opt);
    const cars = [
      { name: 'YOU', color: MY[0], num: '1', you: true },
      { name: 'Zoom', color: sk.color === 'blue' ? '#e53935' : '#1e88e5', num: '7', skill: .87 },
      { name: 'Flash', color: '#43a047', num: '3', skill: .75 },
      { name: 'Turbo', color: '#8e24aa', num: '9', skill: .65 },
      { name: 'Bolt', color: '#fb8c00', num: '5', skill: .35 },
    ];
    cars.forEach((c, i) => { c.pos = 0; c.phase = Math.random() * 6; c.lane = i; });
    shuffle(cars.slice(1)).forEach((c, i) => c.lane = i + 1);
    let k = 0, correct = 0, prob, busy = true;
    const timers = [];
    const later = (f, ms) => timers.push(setTimeout(f, ms));

    const W = 1000, TOP = 262, LANE = 86, H = TOP + LANE * 5 + 120, START = 140, END = 860, FINISH = 920;
    // The scene is drawn far past the edges of the viewBox, so it fills the whole screen on any shape of tablet.
    const XL = -1200, XR = 2200, YT = -700, YB = H + 700, RUN = 900; // RUN: how far the track scrolls over the race
    const sv = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'raceSvg', style: 'width:100%;height:100%;overflow:visible' });
    const crowdCols = ['#e53935', '#fdd835', '#1e88e5', '#43a047', '#ffffff', '#ff7043', '#ab47bc', '#26c6da'];
    if (look === 'moon') drawMoonSky();
    else if (look === 'volcano') drawVolcanoSky();
    else if (sea) drawSeaSky();
    else drawNormalSky();
    function drawSeaSky(){
      // bright sky, a far island with a lighthouse, seagulls, and the sea right up to the race lanes
      sv.innerHTML = `<defs><linearGradient id="rcSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fb0f5"/><stop offset="1" stop-color="#c8ecff"/></linearGradient></defs>
        <rect x="${XL}" y="${YT}" width="${XR - XL}" height="${TOP - YT}" fill="url(#rcSea)"/>
        <circle cx="900" cy="60" r="34" fill="#ffe066"/><circle cx="900" cy="60" r="50" fill="#ffe066" opacity=".25"/>
        <g fill="#fff" class="nlCloud"><ellipse cx="420" cy="50" rx="60" ry="18"/><ellipse cx="450" cy="38" rx="36" ry="20"/></g>
        <path d="M${XL} 170 H${XR} V${TOP} H${XL}Z" fill="#29b6f6"/>
        <path d="M560 172 Q640 120 760 172Z" fill="#81c784"/><rect x="680" y="112" width="16" height="50" fill="#fff"/><rect x="680" y="124" width="16" height="10" fill="#e53935"/><rect x="680" y="144" width="16" height="10" fill="#e53935"/><path d="M676 112 L688 98 L700 112Z" fill="#e53935"/>
        <path d="M200 172 L230 120 L232 172Z M236 172 L232 128 L256 172Z" fill="#fff"/><path d="M196 172 H262 L254 180 H204Z" fill="#8d5524"/>
        <g stroke="#37474f" stroke-width="3" fill="none"><path d="M340 70 q8 -8 16 0 q8 -8 16 0"/><path d="M-80 100 q8 -8 16 0 q8 -8 16 0"/><path d="M1100 80 q8 -8 16 0 q8 -8 16 0"/></g>
        <g stroke="#e1f5fe" stroke-width="3" fill="none" opacity=".8">${[0, 1, 2].map(r => `<path d="M${XL} ${190 + r * 22} ${'q20 -8 40 0 t40 0 '.repeat(90)}"/>`).join('')}</g>`;
      // a dock full of cheering fans
      sv.append(svg('rect', { x: XL, y: 222, width: XR - XL, height: 16, fill: '#a1887f' }));
      for (let x = XL + 20; x < XR; x += 34){
        sv.append(svg('rect', { x: x - 2, y: 236, width: 6, height: 26, fill: '#6d4c41' }));
        const f = svg('g', { class: Math.random() < .4 ? 'fan' : '' }, svg('circle', { cx: x, cy: 206, r: 7, fill: '#ffcc80' }), svg('rect', { x: x - 7, y: 212, width: 14, height: 11, rx: 4, fill: pick(crowdCols) }));
        f.style.animationDelay = (Math.random() * 1.2).toFixed(2) + 's'; sv.append(f);
      }
    }
    function drawNormalSky(){
      // sky with sun, clouds and far hills
      sv.innerHTML = `<defs><linearGradient id="rcSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fb0f5"/><stop offset=".75" stop-color="#bfe6ff"/><stop offset="1" stop-color="#d4f0ff"/></linearGradient></defs>
        <rect x="${XL}" y="${YT}" width="${XR - XL}" height="${TOP - YT}" fill="url(#rcSky)"/>
        <circle cx="900" cy="60" r="34" fill="#ffe066"/><circle cx="900" cy="60" r="50" fill="#ffe066" opacity=".25"/>
        <g fill="#fff" class="nlCloud"><ellipse cx="420" cy="50" rx="60" ry="18"/><ellipse cx="450" cy="38" rx="36" ry="20"/></g>
        <g fill="#fff" opacity=".85" class="nlCloud2"><ellipse cx="700" cy="80" rx="50" ry="15"/><ellipse cx="724" cy="70" rx="30" ry="16"/></g>
        <g fill="#fff" opacity=".8" class="nlCloud"><ellipse cx="-200" cy="40" rx="60" ry="18"/><ellipse cx="1250" cy="90" rx="60" ry="18"/></g>
        <path d="M${XL} 150 Q${XL + 200} 90 -500 140 T-100 130 T260 140 T560 125 T1000 135 T1500 130 T${XR} 140 V160 H${XL}Z" fill="#a5d6a7"/>`;
      const GS = 140; // grandstand top
      sv.append(svg('rect', { x: XL, y: GS, width: XR - XL, height: 14, fill: '#37474f' }));
      sv.append(svg('rect', { x: XL, y: GS + 14, width: XR - XL, height: 78, fill: '#90a4ae' }));
      for (let r = 0; r < 4; r++){
        sv.append(svg('rect', { x: XL, y: GS + 20 + r * 18, width: XR - XL, height: 4, fill: '#78909c' }));
        for (let x = XL + 10 + (r % 2) * 9; x < XR; x += 18){
          const g = svg('g', { class: Math.random() < .3 ? 'fan' : '' },
            svg('circle', { cx: x, cy: GS + 30 + r * 18, r: 6, fill: '#ffcc80' }),
            svg('rect', { x: x - 6, y: GS + 35 + r * 18, width: 12, height: 6, rx: 3, fill: pick(crowdCols) }));
          g.style.animationDelay = (Math.random() * 1.2).toFixed(2) + 's';
          sv.append(g);
        }
      }
      // fans holding up signs, cheering the racers on
      // signs for the other cars by name (in that car's color), and lots of GO RED! for the player
      const CAR_SIGNS = { [`GO ${MY[1]}!`]: MY[0], 'GO ZOOM!': cars[1].color, 'GO FLASH!': '#43a047', 'GO TURBO!': '#8e24aa', 'GO BOLT!': '#fb8c00' };
      const CHEERS = [`GO ${MY[1]}!`, `GO ${MY[1]}!`, `GO ${MY[1]}!`, 'GO ZOOM!', 'GO FLASH!', 'GO TURBO!', 'GO BOLT!', 'GO!', 'YAY!', 'WOW', '★★★', 'FAST!', 'WIN!'];
      let lastCheer = '';
      for (let x = XL + 40; x < XR; x += rint(70, 110)){
        const r = rint(0, 2), y = GS + 14 + r * 18;
        let word; do word = pick(CHEERS); while (word === lastCheer); lastCheer = word;
        const c = CAR_SIGNS[word] || pick(['#e53935', '#1e88e5', '#43a047', '#8e24aa', '#fb8c00']);
        const w = word.length * 9 + 14;
        const g = svg('g', { class: 'rcSign' },
          svg('line', { x1: x, y1: y + 10, x2: x, y2: y + 20, stroke: '#5d4037', 'stroke-width': 2 }),
          svg('rect', { x: x - w / 2, y: y - 8, width: w, height: 19, rx: 3, fill: '#fff', stroke: c, 'stroke-width': 2.5 }),
          svg('text', { x, y: y + 7, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 900, fill: c }, word));
        g.style.animationDelay = (Math.random() * 1.4).toFixed(2) + 's';
        sv.append(g);
      }
      for (let x = XL + 40; x < XR; x += 160){
        sv.append(svg('line', { x1: x, y1: GS, x2: x, y2: GS - 22, stroke: '#455a64', 'stroke-width': 3 }),
          svg('path', { d: `M${x} ${GS - 22} L${x + 26} ${GS - 16} L${x} ${GS - 10} Z`, fill: pick(crowdCols), class: 'flag' }));
      }
      sv.append(svg('rect', { x: XL, y: GS + 92, width: XR - XL, height: TOP - GS - 92, fill: '#66bb6a' }));
    }
    function drawMoonSky(){
      // black sky full of stars, the Earth, gray mountains and a moon base where the crowd would be
      let stars = '';
      for (let i = 0; i < 160; i++) stars += `<circle cx="${rint(XL, XR)}" cy="${rint(YT, 230)}" r="${pick([1, 1.5, 2, 2.5])}" fill="#fff" opacity="${(0.5 + Math.random() * .5).toFixed(2)}"/>`;
      sv.innerHTML = `<rect x="${XL}" y="${YT}" width="${XR - XL}" height="${TOP - YT}" fill="#0b1026"/>${stars}
        <g transform="translate(860 70)"><circle r="44" fill="#1e88e5"/><path d="M-30 -20 q14 -14 30 -6 q8 12 -6 18 q-14 4 -18 16 q-14 -6 -6 -28z M10 10 q16 -4 22 8 q-6 18 -22 14z" fill="#43a047"/><circle r="44" fill="none" stroke="#bbdefb" stroke-width="4" opacity=".6"/></g>
        <path d="M${XL} 200 L-700 120 L-500 190 L-260 110 L-60 196 L160 124 L380 198 L620 116 L860 196 L1100 130 L1400 190 L1700 120 L${XR} 196 V${TOP} H${XL}Z" fill="#6d6d78"/>
        <path d="M${XL} 230 Q0 196 500 222 T${XR} 220 V${TOP} H${XL}Z" fill="#9e9ea8"/>`;
      for (const x of [-300, 300, 700, 1300]) sv.append(svg('g', { transform: `translate(${x} 214)` },
        svg('path', { d: 'M-46 0 A46 40 0 0 1 46 0 Z', fill: '#e0e0e0', stroke: '#90a4ae', 'stroke-width': 3 }),
        svg('rect', { x: -10, y: -18, width: 20, height: 18, rx: 4, fill: '#4fc3f7' }),
        svg('line', { x1: 30, y1: -26, x2: 30, y2: -58, stroke: '#b0bec5', 'stroke-width': 3 }), svg('circle', { cx: 30, cy: -60, r: 5, fill: '#ff5252', class: 'twinkle' })));
      // astronauts and goofy aliens cheering between the habitat modules, hopping in low gravity
      const FANS = {
        astro: c => `<path d="M-9 0 V-14 M9 0 V-14" stroke="#eceff1" stroke-width="9" stroke-linecap="round"/><rect x="-13" y="-34" width="26" height="24" rx="9" fill="#eceff1" stroke="#90a4ae" stroke-width="2"/>
          <rect x="-7" y="-28" width="14" height="8" rx="2" fill="${c}"/><path d="M11 -30 L24 -50 M-11 -30 L-22 -40" stroke="#eceff1" stroke-width="7" stroke-linecap="round"/>
          <path d="M24 -50 V-74 L44 -68 L24 -62" fill="${c}" stroke="#90a4ae" stroke-width="2"/>
          <circle cy="-46" r="14" fill="#eceff1" stroke="#90a4ae" stroke-width="2"/><rect x="-10" y="-53" width="20" height="13" rx="6" fill="#ffb300"/><rect x="-7" y="-51" width="6" height="4" rx="2" fill="#fff" opacity=".8"/>`,
        green: () => `<path d="M-8 0 V-10 M8 0 V-10" stroke="#43a047" stroke-width="7" stroke-linecap="round"/><ellipse cy="-26" rx="18" ry="20" fill="#66bb6a" stroke="#2e7d32" stroke-width="2"/>
          <path d="M-16 -30 L-32 -50 M16 -30 L32 -50" stroke="#66bb6a" stroke-width="6" stroke-linecap="round"/>
          ${[-10, 0, 10].map((x, i) => `<path d="M${x} -42 L${x * 1.6} -60" stroke="#2e7d32" stroke-width="3"/><circle cx="${x * 1.6}" cy="-62" r="6" fill="#fff" stroke="#2e7d32" stroke-width="2"/><circle cx="${x * 1.6 + (i - 1)}" cy="-62" r="3" fill="#222"/>`).join('')}
          <path d="M-9 -20 Q0 -8 9 -20Z" fill="#1b5e20"/><path d="M-4 -19 h8 v4 h-8z" fill="#fff"/>`,
        purple: () => `<path d="M-16 0 Q-18 -10 -10 -12 M0 0 V-12 M16 0 Q18 -10 10 -12" stroke="#8e24aa" stroke-width="6" fill="none" stroke-linecap="round"/>
          <path d="M-20 -10 Q-22 -46 0 -48 Q22 -46 20 -10Z" fill="#ab47bc" stroke="#6a1b9a" stroke-width="2"/>
          <circle cy="-32" r="11" fill="#fff" stroke="#6a1b9a" stroke-width="2"/><circle cy="-30" r="5" fill="#222"/><circle cx="2" cy="-32" r="1.6" fill="#fff"/>
          <path d="M-8 -16 Q0 -10 8 -16" stroke="#4a148c" stroke-width="3" fill="none" stroke-linecap="round"/>
          <path d="M-18 -30 Q-34 -40 -30 -58 M18 -30 Q34 -40 30 -58" stroke="#ab47bc" stroke-width="6" fill="none" stroke-linecap="round"/>
          <path d="M-6 -48 Q-12 -62 -4 -66 M6 -48 Q12 -62 4 -66" stroke="#6a1b9a" stroke-width="3" fill="none"/><circle cx="-4" cy="-67" r="4" fill="#ffeb3b"/><circle cx="4" cy="-67" r="4" fill="#ffeb3b"/>`,
      };
      const crowd = [[-720, 'astro', '#e53935'], [-660, 'green'], [-130, 'purple'], [-70, 'astro', '#1e88e5'], [-10, 'green'], [440, 'astro', '#43a047'], [500, 'purple'], [560, 'green'],
        [960, 'green'], [1020, 'astro', '#ffb300'], [1080, 'purple'], [1560, 'purple'], [1620, 'astro', '#8e24aa']];
      crowd.forEach(([x, kind, c], i) => {
        const fan = svg('g', { transform: `translate(${x} 226) scale(1.15)` }), hop = svg('g', { class: 'rcHop' });
        hop.innerHTML = FANS[kind](c); hop.style.animationDelay = `-${(i * .37 % 1.6).toFixed(2)}s`; fan.append(hop); sv.append(fan);
      });
    }
    function drawVolcanoSky(){
      // a smoky red sky, a volcano throwing out lava behind the start, and dark rocks
      sv.innerHTML = `<defs><linearGradient id="rcHot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4e1a12"/><stop offset=".6" stop-color="#d84315"/><stop offset="1" stop-color="#ffab40"/></linearGradient></defs>
        <rect x="${XL}" y="${YT}" width="${XR - XL}" height="${TOP - YT}" fill="url(#rcHot)"/>
        <g fill="#3e2723" opacity=".55" class="nlCloud"><ellipse cx="200" cy="40" rx="120" ry="30"/><ellipse cx="320" cy="22" rx="80" ry="26"/></g>
        <path d="M40 ${TOP} L220 60 H330 L520 ${TOP}Z" fill="#3e2723"/><path d="M220 60 Q275 34 330 60 L300 104 Q275 88 250 104Z" fill="#ff5722"/>
        <path d="M262 100 Q236 160 214 ${TOP}" stroke="#ff7043" stroke-width="14" fill="none"/><path d="M290 100 Q320 170 352 ${TOP}" stroke="#ff7043" stroke-width="10" fill="none"/>
        <path d="M${XL} 210 L-80 170 L200 200 L480 160 L760 204 L1040 168 L1400 206 L${XR} 180 V${TOP} H${XL}Z" fill="#4e342e"/>
        <path d="M${XL} 236 Q300 216 700 234 T${XR} 230 V${TOP} H${XL}Z" fill="#3e2723"/>`;
      for (let i = 0; i < 6; i++){
        const b = svg('circle', { cx: 275 + rint(-24, 24), cy: 62, r: rint(8, 16), fill: pick(['#ff5722', '#ffab00', '#ff7043']), class: 'rcBlob' });
        b.style.animationDelay = (i * .45).toFixed(2) + 's'; b.style.setProperty('--dx', rint(-120, 160) + 'px'); sv.append(b);
      }
    }
    // your place, shown big in the sky
    const badgeWrap = svg('g', { transform: 'translate(70 70)' }), badge = svg('g'); badgeWrap.append(badge);
    const badgeTxt = svg('text', { y: 12, 'text-anchor': 'middle', 'font-size': 40, 'font-weight': 900, fill: '#1e286e' }, '');
    badge.append(svg('circle', { r: 52, fill: '#ffd600', stroke: '#fff', 'stroke-width': 6 }), badgeTxt,
      svg('text', { y: 38, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#1e286e' }, 'PLACE'));
    // the track and everything beside it scrolls left as the race goes on
    sv.append(svg('rect', { x: XL, y: TOP, width: XR - XL, height: LANE * 5, fill: sea ? '#1e88e5' : look === 'moon' ? '#8f8f99' : look === 'volcano' ? '#2b2b30' : '#4a4f5c' }));
    sv.append(svg('rect', { x: XL, y: TOP + LANE * 5 + 10, width: XR - XL, height: YB - TOP - LANE * 5 - 10, fill: sea ? '#f3d58e' : look === 'moon' ? '#b4b4bd' : look === 'volcano' ? '#3e2723' : '#66bb6a' }));
    const world = svg('g', { class: 'rcScroll' });
    const curb = y => { for (let x = XL; x < XR + RUN; x += 28) world.append(svg('rect', { x, y, width: 28, height: 10, fill: ((x - XL) / 28) % 2 ? '#fff' : sea ? '#ff7043' : look === 'moon' ? '#5c6bc0' : look === 'volcano' ? '#ff6d00' : '#e53935' })); };
    curb(TOP - 10); curb(TOP + LANE * 5);
    for (let i = 1; i < 5; i++) world.append(svg('line', { x1: XL, y1: TOP + i * LANE, x2: XR + RUN, y2: TOP + i * LANE, stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '30 22', opacity: .8 }));
    world.append(svg('rect', { x: START - 6, y: TOP, width: 6, height: LANE * 5, fill: '#fff' }));
    if (sea) for (let x = XL; x < XR + RUN; x += rint(80, 160)) world.append(svg('path', { d: `M${x} ${TOP + rint(12, LANE * 5 - 12)} q10 -6 20 0 t20 0`, stroke: '#bbdefb', 'stroke-width': 3, fill: 'none', opacity: .8 }));
    if (look === 'moon') for (let x = XL; x < XR + RUN; x += rint(90, 200)) world.append(svg('ellipse', { cx: x, cy: TOP + rint(10, LANE * 5 - 10), rx: rint(10, 22), ry: rint(4, 7), fill: '#7a7a84', opacity: .8 }));
    if (look === 'volcano') for (let x = XL; x < XR + RUN; x += rint(120, 260)) world.append(svg('path', { d: `M${x} ${TOP + rint(10, LANE * 5 - 10)} l18 6 l-10 10 l22 4`, stroke: '#ff6d00', 'stroke-width': 3, fill: 'none', opacity: .7 }));
    // trackside trees and signs (a sign never says the same thing as the sign before it)
    const BY = TOP + LANE * 5 + 10;
    const WORDS = ['+ − × ÷', 'GO!', '1 2 3', 'ZOOM', 'FAST!', 'MATH!', '★★★', 'VROOM'];
    let lastWord = '', lastCol = '';
    for (let x = XL; x < XR + RUN; x += 150){
      if (Math.round((x - XL) / 150) % 3 === 1){
        let word; do word = pick(WORDS); while (word === lastWord); lastWord = word;
        let c; do c = pick(crowdCols.slice(0, 4)); while (c === lastCol); lastCol = c;
        world.append(svg('rect', { x, y: BY + 18, width: 120, height: 40, rx: 6, fill: '#fff', stroke: c, 'stroke-width': 5 }), svg('text', { x: x + 60, y: BY + 46, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 900, fill: c }, word));
      } else if (sea) world.append(svg('path', { d: `M${x + 72} ${BY + 86} Q${x + 66} ${BY + 50} ${x + 80} ${BY + 26}`, stroke: '#8d6e3a', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }),
        svg('path', { d: `M${x + 80} ${BY + 26} q-26 -10 -40 10 M${x + 80} ${BY + 26} q-6 -26 22 -26 M${x + 80} ${BY + 26} q28 -4 34 22 M${x + 80} ${BY + 26} q-20 6 -26 26`, stroke: '#2e9d4a', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round' }));
      else if (look === 'moon') world.append(svg('ellipse', { cx: x + 72, cy: BY + 60, rx: 44, ry: 13, fill: '#9a9aa4' }), svg('ellipse', { cx: x + 72, cy: BY + 57, rx: 36, ry: 9, fill: '#85858f' }));
      else if (look === 'volcano') world.append(svg('path', { d: `M${x + 36} ${BY + 80} L${x + 52} ${BY + 34} L${x + 84} ${BY + 26} L${x + 108} ${BY + 80} Z`, fill: '#212121' }), svg('path', { d: `M${x + 56} ${BY + 50} L${x + 70} ${BY + 64} L${x + 84} ${BY + 46}`, stroke: '#ff6d00', 'stroke-width': 4, fill: 'none', class: 'twinkle' }));
      else world.append(svg('rect', { x: x + 66, y: BY + 50, width: 12, height: 36, fill: '#795548' }), svg('circle', { cx: x + 72, cy: BY + 40, r: 28, fill: pick(['#2e7d32', '#388e3c', '#43a047']) }));
    }
    sv.append(world);
    // the finish line waits off to the right, then slides in over the second half of the race
    const finishG = svg('g', { class: 'rcScroll' });
    for (let r = 0; r < LANE * 5 / 15; r++) for (let c = 0; c < 3; c++)
      finishG.append(svg('rect', { x: FINISH + c * 15, y: TOP + r * 15, width: 15, height: 15, fill: (r + c) % 2 ? '#fff' : '#111' }));
    finishG.append(svg('rect', { x: FINISH + 18, y: TOP - 120, width: 8, height: 112, fill: '#455a64' }),
      svg('rect', { x: FINISH - 40, y: TOP - 150, width: 124, height: 38, rx: 8, fill: '#111' }),
      svg('text', { x: FINISH + 22, y: TOP - 123, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 900, fill: '#fff' }, 'FINISH'));
    sv.append(finishG, badgeWrap);
    function scroll(t, animate){
      world.style.transition = finishG.style.transition = animate ? '' : 'none';
      world.style.transform = `translateX(${-t * RUN}px)`;
      finishG.style.transform = `translateX(${t < .5 ? 1300 : 1300 * (1 - t) / .5}px)`;
    }
    const fx = svg('g'); // speed lines and exhaust sit under the cars
    sv.append(fx);
    // volcano: a wall of lava creeps in from the left as the race goes on
    let lava = null;
    if (look === 'volcano'){
      lava = svg('g', { class: 'rcLava' });
      lava.append(svg('path', { d: `M${XL} ${TOP - 40} H-20 Q20 ${TOP + 40} -10 ${TOP + 120} Q30 ${TOP + 200} -10 ${TOP + 280} Q30 ${TOP + 360} -10 ${TOP + 440} Q20 ${TOP + 480} -20 ${YB} H${XL}Z`, fill: '#ff5722' }),
        svg('path', { d: `M-40 ${TOP} Q-10 ${TOP + 60} -36 ${TOP + 120} Q-6 ${TOP + 200} -36 ${TOP + 280} Q-6 ${TOP + 360} -36 ${TOP + 440}`, stroke: '#ffd54f', 'stroke-width': 10, fill: 'none', opacity: .8 }),
        svg('path', { d: `M-80 ${TOP + 30} q14 -10 28 0 M-120 ${TOP + 180} q14 -10 28 0 M-90 ${TOP + 330} q14 -10 28 0`, stroke: '#ffeb3b', 'stroke-width': 5, fill: 'none' }));
      sv.append(lava);
    }
    function lavaTo(t){ if (lava){ lava.style.transition = 'transform 1s ease-in-out'; lava.style.transform = `translateX(${10 + 150 * t}px)`; } }
    // volcano: every wrong answer leaves a scorch mark, a crack or more smoke on your car
    const dmg = svg('g'); let hurt = 0;
    function damage(){
      hurt++;
      const spots = [[-40, -4, 'scorch'], [20, 2, 'crack'], [-6, -16, 'scorch'], [44, -4, 'scorch'], [-20, 6, 'crack'], [6, -6, 'scorch']];
      const [x, y, kind] = spots[(hurt - 1) % spots.length];
      if (kind === 'scorch') dmg.append(svg('ellipse', { cx: x, cy: y, rx: 14, ry: 8, fill: 'rgba(25,15,5,.8)' }), svg('ellipse', { cx: x - 3, cy: y - 2, rx: 6, ry: 3, fill: 'rgba(255,120,0,.55)' }));
      else dmg.append(svg('path', { d: `M${x - 10} ${y - 6} l6 6 l-4 4 l8 6`, stroke: '#111', 'stroke-width': 4, fill: 'none', 'stroke-linejoin': 'round' }));
      if (hurt === 1 || hurt === 3 || hurt === 5){ const sm = svg('g', { class: 'rcSmoke' }); for (let j = 0; j < 3; j++){ const c = svg('circle', { cx: -50, cy: -14, r: 10 + j * 4, fill: '#bdbdbd' }); c.style.animationDelay = j * .3 + 's'; sm.append(c); } dmg.append(sm); }
    }
    const laneY = c => TOP + c.lane * LANE + LANE / 2 + 2;
    const xOf = c => START + c.pos * (END - START) - 60;
    // a shark swims along behind every boat; yours closes in when you miss and falls back when you answer right
    const sharks = [];
    if (sea) cars.forEach(() => { const sh = svg('g', { class: 'rcShark' }); const fin = svg('g', { class: 'rcFin' }); fin.innerHTML = `<ellipse cx="0" cy="6" rx="70" ry="10" fill="rgba(13,71,161,.45)"/>${ADV_ART.fin}`; fin.style.animationDelay = `-${(Math.random() * 1.6).toFixed(2)}s`; sh.append(fin); sv.append(sh); sharks.push(sh); });
    const shark = sharks[0] || null;
    function sharkTo(animate){
      cars.forEach((c, i) => {
        const sh = sharks[i]; if (!sh) return;
        const px = c.x ?? xOf(c);
        const x = c.you ? Math.min(START - 150 + (k / Q) * (END - START) * .62, px - 112) : px - 118;
        sh.style.transition = animate ? 'transform 1.1s ease-in-out' : 'none';
        sh.style.transform = `translate(${x}px, ${laneY(c) + 10}px) scale(.8)`;
      });
    }
    const carG = cars.map(c => { const g = vehicle(c, c.you ? myOpt : {}); sv.append(g); return g; });
    carG[0].append(dmg);
    // start lights
    const lights = [];
    const gantry = svg('g', { transform: `translate(${W / 2 - 110} ${TOP + 40})` },
      svg('rect', { width: 220, height: 64, rx: 14, fill: '#212121', stroke: '#000', 'stroke-width': 3 }));
    for (let i = 0; i < 5; i++){ const l = svg('circle', { cx: 26 + i * 42, cy: 32, r: 15, fill: '#424242' }); lights.push(l); gantry.append(l); }
    const goText = svg('text', { x: W / 2, y: TOP + 220, 'text-anchor': 'middle', 'font-size': 110, 'font-weight': 900, fill: '#ffd600', stroke: '#1e286e', 'stroke-width': 6, 'paint-order': 'stroke', opacity: 0 }, 'GO!');
    sv.append(gantry, goText);

    const lastXY = [];
    function place(animate){
      cars.forEach((c, i) => {
        const x = c.x ?? xOf(c), y = laneY(c), to = `translate(${x}px, ${y}px) scale(1.2)`;
        const from = lastXY[i]; lastXY[i] = [x, y];
        if (look === 'moon' && animate && from && Math.abs(from[0] - x) > 1){
          // a slow hop: up and over, then a soft little bounce on landing
          const mx = (from[0] + x) / 2, top = y - 70 - Math.min(60, Math.abs(x - from[0]) * .4);
          carG[i].style.transition = 'none';
          carG[i].animate([
            { transform: `translate(${from[0]}px, ${y}px) scale(1.2)`, easing: 'ease-out' },
            { transform: `translate(${mx}px, ${top}px) scale(1.2) rotate(-7deg)`, easing: 'ease-in' },
            { transform: `translate(${x}px, ${y}px) scale(1.2) rotate(3deg)`, offset: .86, easing: 'ease-out' },
            { transform: `translate(${x}px, ${y - 10}px) scale(1.2)`, offset: .93, easing: 'ease-in' },
            { transform: to }], { duration: 1500 });
          carG[i].style.transform = to;
          later(() => moonDust(x, y), 1290);
          return;
        }
        carG[i].style.transition = animate ? 'transform .9s ease-in-out' : 'none';
        carG[i].style.transform = to;
      });
    }
    function moonDust(x, y){
      for (const d of [-1, 1]){ const p = svg('circle', { cx: x + d * 30, cy: y + 26, r: 10, fill: '#cfcfd6', class: 'puff' }); fx.append(p); later(() => p.remove(), 1000); }
    }
    function moving(i, on){ carG[i].classList.toggle('moving', on); }
    function puff(c){
      const x = (c.x ?? xOf(c)) - 64, y = laneY(c) + 4;
      for (let j = 0; j < 3; j++){
        const p = svg('circle', { cx: x - j * 12, cy: y - j * 3, r: 6 + j * 2, fill: sea ? '#e3f2fd' : '#cfd8dc', class: 'puff' });
        p.style.animationDelay = j * .08 + 's'; fx.append(p); later(() => p.remove(), 1000);
      }
    }
    function flame(){
      const f = svg('g', { class: 'rcFlame' }, svg('path', { d: 'M-60 -2 Q-92 -14 -110 2 Q-92 16 -60 8 Z', fill: '#ff9100' }), svg('path', { d: 'M-60 0 Q-80 -6 -90 3 Q-80 11 -60 6 Z', fill: '#ffea00' }));
      carG[0].append(f); later(() => f.remove(), 1000);
    }
    function showPlace(){
      const me = cars[0];
      const r = 1 + cars.filter(c => !c.you && c.pos > me.pos + .001).length;
      badgeTxt.textContent = ['1st', '2nd', '3rd', '4th', '5th'][r - 1];
      badge.classList.remove('goPop'); void badge.getBBox(); badge.classList.add('goPop');
    }
    function speedLines(c){
      const x = (c.x ?? xOf(c)) - 70, y = laneY(c);
      for (let j = -1; j <= 1; j++){
        const l = svg('line', { x1: x - 90, y1: y + j * 14, x2: x, y2: y + j * 14, stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', class: 'speedline' });
        fx.append(l); later(() => l.remove(), 800);
      }
    }

    const promptBox = el('div', { class: 'prompt' }, 'Get ready…');
    const ans = el('div', { class: 'answer' });
    const kp = Keypad({ max: 4, onInput: v => ans.textContent = v, onEnter: submit });
    stage.append(el('div', { class: 'play' }, el('div', { class: 'board' }, sv), el('div', { class: 'side' }, promptBox, ans, kp.node)));

    function countdown(){
      lights.forEach((l, i) => later(() => { l.setAttribute('fill', '#ff1744'); Sound.play('tap'); }, 400 + i * 450));
      later(() => {
        lights.forEach(l => l.setAttribute('fill', '#00e676')); Sound.play('good');
        goText.setAttribute('opacity', 1); goText.classList.add('goPop');
      }, 400 + 5 * 450);
      later(() => { gantry.remove(); goText.remove(); ask(); }, 400 + 5 * 450 + 900);
    }
    function ask(){
      prob = makeProblem(ctx.level, ops);
      promptBox.textContent = `${prob.text} = ?`; kp.clear(); busy = false;
      ctx.info(`Question ${k + 1} / ${Q}`);
      ctx.answer = prob.ans;
      Music.setRate(0.8 + 0.45 * k / Math.max(1, Q - 1)); // 0.8x on question 1 up to 1.25x on the last
    }
    function submit(v){
      if (busy) return; busy = true;
      k++;
      const right = v === prob.ans;
      if (right){ correct++; cheer(pick(['good', 'good', 'great'])); }
      else { toast(sea ? `${prob.text} = ${prob.ans}. Chomp! The shark got closer!` : `${prob.text} = ${prob.ans}`, 'try', 1600); Sound.play('bad'); if (look === 'volcano') damage(); }
      const t = k / Q;
      cars.forEach((c, i) => {
        const before = c.pos;
        if (c.you) c.pos = correct / Q;
        else c.pos = clamp(c.skill * t + 0.07 * (1 - t) * Math.sin(c.phase + k * 1.3), 0, 1);
        if (c.pos > before + .001){ moving(i, true); puff(c); later(() => moving(i, false), 900); }
      });
      place(true);
      if (right){ later(() => speedLines(cars[0]), 350); flame(); }
      scroll(t, true); lavaTo(t); sharkTo(true);
      if (shark && !right){ shark.firstChild.classList.remove('snap'); void shark.getBBox(); shark.firstChild.classList.add('snap'); }
      later(showPlace, 950);
      if (k >= Q) later(finishRace, 1200); else later(ask, 1100);
    }
    function finishRace(){
      const pct = correct / Q;
      const rank = 1 + cars.filter(c => !c.you && c.skill > pct).length;
      const score = c => c.you ? pct : c.skill;
      const order = cars.slice().sort((a, b) => score(b) - score(a));
      order.forEach((c, i) => later(() => { c.x = FINISH; moving(cars.indexOf(c), true); puff(c); place(true); Sound.play('eat'); }, i * 450));
      sharks.forEach(sh => later(() => { sh.style.transition = 'transform 1.5s ease-in, opacity 1.5s'; sh.style.opacity = 0; sh.style.transform += ' translateY(60px)'; }, 400));
      later(() => podium(order, rank, pct), order.length * 450 + 1000);
    }
    function podium(order, rank, pct){
      const g = svg('g');
      g.append(svg('rect', { x: XL, y: YT, width: XR - XL, height: YB - YT, fill: 'rgba(20,30,80,.72)' }));
      for (let i = 0; i < 40; i++){
        const cf = svg('rect', { x: rint(0, W), y: -20, width: 8, height: 14, fill: pick(crowdCols), class: 'confetti' });
        cf.style.animationDelay = (Math.random() * 2.5).toFixed(2) + 's'; cf.style.animationDuration = (2 + Math.random() * 2).toFixed(2) + 's';
        g.append(cf);
      }
      const base = H - 40;
      const steps = [[1, W / 2, 150, '#ffd600'], [2, W / 2 - 190, 110, '#cfd8dc'], [3, W / 2 + 190, 80, '#ffab73']];
      for (const [place, cx, h, col] of steps){
        g.append(svg('rect', { x: cx - 90, y: base - h, width: 180, height: h, rx: 8, fill: col, stroke: '#1e286e', 'stroke-width': 3 }),
          svg('text', { x: cx, y: base - h + 60, 'text-anchor': 'middle', 'font-size': 52, 'font-weight': 900, fill: '#1e286e' }, String(place)));
        const c = order[place - 1];
        const car = vehicle(c, c.you ? myOpt : {});
        if (c.you) car.append(dmg.cloneNode(true));
        car.setAttribute('transform', `translate(${cx} ${base - h - 28})`);
        g.append(car);
      }
      g.append(svg('g', { transform: `translate(${W / 2} ${base - 150 - 120})` },
        svg('path', { d: 'M-30 -40 H30 V-10 Q30 18 0 22 Q-30 18 -30 -10 Z', fill: '#ffca28', stroke: '#b8860b', 'stroke-width': 3 }),
        svg('path', { d: 'M-30 -32 Q-52 -30 -44 -8 Q-38 4 -26 4 M30 -32 Q52 -30 44 -8 Q38 4 26 4', fill: 'none', stroke: '#ffca28', 'stroke-width': 6 }),
        svg('rect', { x: -6, y: 22, width: 12, height: 14, fill: '#ffca28' }), svg('rect', { x: -22, y: 34, width: 44, height: 10, rx: 3, fill: '#8d6e63' })));
      const flag = (x, flip) => {
        const f = svg('g', { transform: `translate(${x} 90) scale(${flip ? -1 : 1} 1)` }, svg('line', { x1: 0, y1: 0, x2: 0, y2: 130, stroke: '#eee', 'stroke-width': 5 }));
        const cloth = svg('g', { class: 'flag' });
        for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) cloth.append(svg('rect', { x: c * 16, y: r * 14, width: 16, height: 14, fill: (r + c) % 2 ? '#fff' : '#111' }));
        f.append(cloth); return f;
      };
      g.append(flag(70, false), flag(W - 70, true));
      const word = ['1st', '2nd', '3rd', '4th', '5th'][rank - 1];
      g.append(svg('text', { x: W / 2, y: 64, 'text-anchor': 'middle', 'font-size': 46, 'font-weight': 900, fill: '#fff' }, rank <= 3 ? `You came in ${word}!` : `You finished ${word}!`));
      sv.append(g);
      Sound.play('great');
      later(() => {
        const stars = rank === 1 ? 3 : rank <= 3 ? 2 : 1;
        const extra = rank === 5 ? ' Let\'s race again!' : '';
        ctx.finish(stars, `You got ${correct} of ${Q} right (${Math.round(pct * 100)}%) and came in ${word} place!${extra}`);
      }, 3200);
    }
    place(false); scroll(0, false); sharkTo(false); showPlace(); if (lava) lava.style.transform = 'translateX(10px)'; Music.setRate(0.8); countdown();
    return () => timers.forEach(clearTimeout);
  },
});
