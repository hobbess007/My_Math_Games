/* Race Car: a turn-based race. Each right answer moves your car ahead. */
'use strict';

/* A side-view race car facing right, about 120 wide, centered on 0,0. */
function raceCar(color, label, num, you){
  const dark = 'rgba(0,0,0,.28)';
  const wheel = x => svg('g', { transform: `translate(${x} 13)` }, svg('g', { class: 'wheel' },
    svg('circle', { r: 13, fill: '#1b1b1b' }), svg('circle', { r: 7, fill: '#cfd8dc' }),
    svg('path', { d: 'M-6 0 H6 M0 -6 V6', stroke: '#607d8b', 'stroke-width': 2.5 })));
  return svg('g', { class: 'car' },
    svg('ellipse', { cx: 0, cy: 26, rx: 58, ry: 6, fill: 'rgba(0,0,0,.25)' }),
    svg('path', { d: 'M-58 -24 H-40 V-19 H-46 L-44 -6 H-50 L-54 -19 H-58 Z', fill: '#263238' }),
    svg('path', { d: 'M-56 10 V-6 Q-56 -12 -48 -12 H-26 L-12 -25 H14 L30 -12 H44 Q60 -10 62 2 V10 Z', fill: color, stroke: dark, 'stroke-width': 2 }),
    svg('path', { d: 'M-56 0 H62', stroke: 'rgba(255,255,255,.75)', 'stroke-width': 4 }),
    svg('path', { d: 'M-9 -22 H12 L25 -12 H-20 Z', fill: '#b3e5fc', stroke: '#455a64', 'stroke-width': 1.5 }),
    svg('path', { d: 'M54 -6 h7 v5 h-7 z', fill: '#fff59d' }),
    svg('circle', { cx: -30, cy: -3, r: 9, fill: '#fff', stroke: dark, 'stroke-width': 1.5 }),
    svg('text', { x: -30, y: 1, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#222' }, num),
    wheel(-34), wheel(38),
    you ? svg('g', { transform: 'translate(0 -40)' },
      svg('path', { d: 'M-24 -14 H24 V4 H6 L0 11 L-6 4 H-24 Z', fill: '#ffd600', stroke: '#1e286e', 'stroke-width': 2 }),
      svg('text', { x: 0, y: 0, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#1e286e' }, 'YOU'))
      : svg('text', { x: 14, y: 8, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#fff', 'paint-order': 'stroke', stroke: 'rgba(0,0,0,.35)', 'stroke-width': 2 }, label));
}

MMG.games.push({
  id: 'race', name: 'Race Car', icon: '🏎️', color: '#ffb3b3',
  desc: 'Answer questions to race 4 other cars. No timer!',
  help: 'The race waits for you on every question, so take your time. Each right answer moves your car ahead. Your place depends on how many you get right: 90% or more wins 1st place, 80% gets 2nd, 70% gets 3rd, and 40% gets 4th.',
  levels: [['Easy', 'Small numbers, ×2 ×5 ×10, ÷2 ÷3'], ['Medium', 'Two-digit add and subtract, times tables'], ['Hard', 'Bigger numbers, all tables']],
  start(stage, ctx){
    const Q = +Settings.get('raceLength') || 10;
    const ops = enabledOps();
    const cars = [
      { name: 'YOU', color: '#e53935', num: '1', you: true },
      { name: 'Zoom', color: '#1e88e5', num: '7', skill: .87 },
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
    const sv = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'raceSvg', style: 'width:100%;height:100%' });
    // sky with sun, clouds and far hills
    sv.innerHTML = `<defs><linearGradient id="rcSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6ec1ff"/><stop offset="1" stop-color="#d4f0ff"/></linearGradient></defs>
      <rect width="${W}" height="${TOP}" fill="url(#rcSky)"/>
      <circle cx="900" cy="60" r="34" fill="#ffe066"/><circle cx="900" cy="60" r="50" fill="#ffe066" opacity=".25"/>
      <g fill="#fff" class="nlCloud"><ellipse cx="420" cy="50" rx="60" ry="18"/><ellipse cx="450" cy="38" rx="36" ry="20"/></g>
      <g fill="#fff" opacity=".85" class="nlCloud2"><ellipse cx="700" cy="80" rx="50" ry="15"/><ellipse cx="724" cy="70" rx="30" ry="16"/></g>
      <path d="M0 150 Q120 95 260 140 T560 125 T1000 135 V160 H0Z" fill="#a5d6a7"/>`;
    const GS = 140; // grandstand top
    sv.append(svg('rect', { x: 0, y: GS, width: W, height: 14, fill: '#37474f' }));
    sv.append(svg('rect', { x: 0, y: GS + 14, width: W, height: 78, fill: '#90a4ae' }));
    const crowdCols = ['#e53935', '#fdd835', '#1e88e5', '#43a047', '#ffffff', '#ff7043', '#ab47bc', '#26c6da'];
    for (let r = 0; r < 4; r++){
      sv.append(svg('rect', { x: 0, y: GS + 20 + r * 18, width: W, height: 4, fill: '#78909c' }));
      for (let x = 10 + (r % 2) * 9; x < W; x += 18){
        const g = svg('g', { class: Math.random() < .3 ? 'fan' : '' },
          svg('circle', { cx: x, cy: GS + 30 + r * 18, r: 6, fill: '#ffcc80' }),
          svg('rect', { x: x - 6, y: GS + 35 + r * 18, width: 12, height: 6, rx: 3, fill: pick(crowdCols) }));
        g.style.animationDelay = (Math.random() * 1.2).toFixed(2) + 's';
        sv.append(g);
      }
    }
    for (let x = 40; x < W; x += 160){
      sv.append(svg('line', { x1: x, y1: GS, x2: x, y2: GS - 22, stroke: '#455a64', 'stroke-width': 3 }),
        svg('path', { d: `M${x} ${GS - 22} L${x + 26} ${GS - 16} L${x} ${GS - 10} Z`, fill: pick(crowdCols), class: 'flag' }));
    }
    sv.append(svg('rect', { x: 0, y: GS + 92, width: W, height: TOP - GS - 92, fill: '#66bb6a' }));
    // your place, shown big in the sky
    const badgeWrap = svg('g', { transform: 'translate(70 70)' }), badge = svg('g'); badgeWrap.append(badge);
    const badgeTxt = svg('text', { y: 12, 'text-anchor': 'middle', 'font-size': 40, 'font-weight': 900, fill: '#1e286e' }, '');
    badge.append(svg('circle', { r: 52, fill: '#ffd600', stroke: '#fff', 'stroke-width': 6 }), badgeTxt,
      svg('text', { y: 38, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#1e286e' }, 'PLACE'));
    sv.append(badgeWrap);
    // trackside scenery that scrolls a little with every question
    const scenery = svg('g', { class: 'rcScroll' });
    const BY = TOP + LANE * 5 + 10;
    for (let x = 0; x < 3000; x += 150){
      if ((x / 150) % 3 === 1){ const c = pick(crowdCols.slice(0, 4)); scenery.append(svg('rect', { x, y: BY + 18, width: 120, height: 40, rx: 6, fill: '#fff', stroke: c, 'stroke-width': 5 }), svg('text', { x: x + 60, y: BY + 46, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 900, fill: c }, pick(['+ − × ÷', 'GO!', '1 2 3', 'ZOOM']))); }
      else scenery.append(svg('rect', { x: x + 66, y: BY + 50, width: 12, height: 36, fill: '#795548' }), svg('circle', { cx: x + 72, cy: BY + 40, r: 28, fill: pick(['#2e7d32', '#388e3c', '#43a047']) }));
    }
    // curbs and track
    const curb = y => { for (let x = 0; x < W; x += 28) sv.append(svg('rect', { x, y, width: 28, height: 10, fill: (x / 28) % 2 ? '#fff' : '#e53935' })); };
    curb(TOP - 10);
    sv.append(svg('rect', { x: 0, y: TOP, width: W, height: LANE * 5, fill: '#4a4f5c' }));
    for (let i = 1; i < 5; i++) sv.append(svg('line', { x1: 0, y1: TOP + i * LANE, x2: W, y2: TOP + i * LANE, stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '30 22', opacity: .8 }));
    curb(TOP + LANE * 5);
    sv.append(svg('rect', { x: 0, y: TOP + LANE * 5 + 10, width: W, height: 120, fill: '#66bb6a' }), scenery);
    sv.append(svg('rect', { x: START - 6, y: TOP, width: 6, height: LANE * 5, fill: '#fff' }));
    for (let r = 0; r < LANE * 5 / 15; r++) for (let c = 0; c < 3; c++)
      sv.append(svg('rect', { x: FINISH + c * 15, y: TOP + r * 15, width: 15, height: 15, fill: (r + c) % 2 ? '#fff' : '#111' }));
    const fx = svg('g'); // speed lines and exhaust sit under the cars
    sv.append(fx);
    const laneY = c => TOP + c.lane * LANE + LANE / 2 + 2;
    const xOf = c => START + c.pos * (END - START) - 60;
    const carG = cars.map(c => { const g = raceCar(c.color, c.name, c.num, c.you); sv.append(g); return g; });
    // start lights
    const lights = [];
    const gantry = svg('g', { transform: `translate(${W / 2 - 110} ${TOP + 40})` },
      svg('rect', { width: 220, height: 64, rx: 14, fill: '#212121', stroke: '#000', 'stroke-width': 3 }));
    for (let i = 0; i < 5; i++){ const l = svg('circle', { cx: 26 + i * 42, cy: 32, r: 15, fill: '#424242' }); lights.push(l); gantry.append(l); }
    const goText = svg('text', { x: W / 2, y: TOP + 220, 'text-anchor': 'middle', 'font-size': 110, 'font-weight': 900, fill: '#ffd600', stroke: '#1e286e', 'stroke-width': 6, 'paint-order': 'stroke', opacity: 0 }, 'GO!');
    sv.append(gantry, goText);

    function place(animate){
      cars.forEach((c, i) => {
        carG[i].style.transition = animate ? 'transform .9s ease-in-out' : 'none';
        carG[i].style.transform = `translate(${c.x ?? xOf(c)}px, ${laneY(c)}px) scale(1.2)`;
      });
    }
    function moving(i, on){ carG[i].classList.toggle('moving', on); }
    function puff(c){
      const x = (c.x ?? xOf(c)) - 64, y = laneY(c) + 4;
      for (let j = 0; j < 3; j++){
        const p = svg('circle', { cx: x - j * 12, cy: y - j * 3, r: 6 + j * 2, fill: '#cfd8dc', class: 'puff' });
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
      else { toast(`${prob.text} = ${prob.ans}`, 'try', 1600); Sound.play('bad'); }
      const t = k / Q;
      cars.forEach((c, i) => {
        const before = c.pos;
        if (c.you) c.pos = correct / Q;
        else c.pos = clamp(c.skill * t + 0.07 * (1 - t) * Math.sin(c.phase + k * 1.3), 0, 1);
        if (c.pos > before + .001){ moving(i, true); puff(c); later(() => moving(i, false), 900); }
      });
      place(true);
      if (right){ later(() => speedLines(cars[0]), 350); flame(); }
      scenery.style.transform = `translateX(${-k * 90}px)`;
      later(showPlace, 950);
      if (k >= Q) later(finishRace, 1200); else later(ask, 1100);
    }
    function finishRace(){
      const pct = correct / Q;
      const rank = 1 + cars.filter(c => !c.you && c.skill > pct).length;
      const score = c => c.you ? pct : c.skill;
      const order = cars.slice().sort((a, b) => score(b) - score(a));
      order.forEach((c, i) => later(() => { c.x = FINISH; moving(cars.indexOf(c), true); puff(c); place(true); Sound.play('eat'); }, i * 450));
      later(() => podium(order, rank, pct), order.length * 450 + 1000);
    }
    function podium(order, rank, pct){
      const g = svg('g');
      g.append(svg('rect', { width: W, height: H, fill: 'rgba(20,30,80,.72)' }));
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
        const car = raceCar(c.color, c.name, c.num, c.you);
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
    place(false); showPlace(); Music.setRate(0.8); countdown();
    return () => timers.forEach(clearTimeout);
  },
});
