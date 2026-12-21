/* Race Car: a turn-based race. Each right answer moves your car ahead. */
'use strict';

MMG.games.push({
  id: 'race', name: 'Race Car', icon: '🏎️', color: '#ffb3b3',
  desc: 'Answer questions to race 4 other cars. No timer!',
  help: 'The race waits for you on every question, so take your time. Each right answer moves your red car ahead. Your place depends on how many you get right: 90% or more wins 1st place, 80% gets 2nd, 70% gets 3rd, and 40% gets 4th.',
  levels: [['Easy', 'Small numbers, ×2 ×5 ×10, ÷2 ÷3'], ['Medium', 'Two-digit add and subtract, times tables'], ['Hard', 'Bigger numbers, all tables']],
  start(stage, ctx){
    const Q = +Settings.get('raceLength') || 10;
    const ops = enabledOps();
    const cars = [
      { name: 'YOU', color: '#e53935', you: true },
      { name: 'Zoom', color: '#1e88e5', skill: .87 },
      { name: 'Flash', color: '#43a047', skill: .75 },
      { name: 'Turbo', color: '#8e24aa', skill: .65 },
      { name: 'Bolt', color: '#fb8c00', skill: .35 },
    ];
    cars.forEach((c, i) => { c.pos = 0; c.phase = Math.random() * 6; c.lane = i; });
    shuffle(cars.slice(1)).forEach((c, i) => c.lane = i + 1);
    let k = 0, correct = 0, prob, busy = false;

    const W = 1000, laneH = 70, H = laneH * 5 + 20, START = 60, END = 860, FINISH = 920;
    const sv = svg('svg', { viewBox: `0 0 ${W} ${H}`, style: 'width:100%;max-height:100%' });
    sv.append(svg('rect', { x: 0, y: 0, width: W, height: H, rx: 20, fill: '#555b6e' }));
    for (let i = 1; i < 5; i++) sv.append(svg('line', { x1: 10, y1: 10 + i * laneH, x2: W - 10, y2: 10 + i * laneH, stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '24 18' }));
    for (let r = 0; r < Math.ceil((H - 20) / 14); r++) for (let c = 0; c < 3; c++)
      sv.append(svg('rect', { x: FINISH + c * 14, y: 10 + r * 14, width: 14, height: 14, fill: (r + c) % 2 ? '#fff' : '#111' }));
    const carG = cars.map(c => {
      const g = svg('g', {},
        svg('rect', { x: -46, y: -16, width: 92, height: 32, rx: 12, fill: c.color }),
        svg('path', { d: 'M-14 -16 L10 -16 L22 -2 L-20 -2 Z', fill: '#b3e5fc' }),
        svg('circle', { cx: -26, cy: 16, r: 10, fill: '#222' }), svg('circle', { cx: 26, cy: 16, r: 10, fill: '#222' }),
        svg('text', { x: 0, y: 12, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: '#fff' }, c.name));
      sv.append(g); return g;
    });
    const xOf = c => START + c.pos * (END - START);
    function place(animate){
      cars.forEach((c, i) => {
        carG[i].style.transition = animate ? 'transform .9s ease-in-out' : 'none';
        carG[i].style.transform = `translate(${c.x ?? xOf(c)}px, ${10 + c.lane * laneH + laneH / 2 - 4}px)`;
      });
    }
    const promptBox = el('div', { class: 'prompt' });
    const ans = el('div', { class: 'answer' });
    const kp = Keypad({ max: 4, onInput: v => ans.textContent = v, onEnter: submit });
    stage.append(el('div', { class: 'play' }, el('div', { class: 'board' }, sv), el('div', { class: 'side' }, promptBox, ans, kp.node)));

    function ask(){
      prob = makeProblem(ctx.level, ops);
      promptBox.textContent = `${prob.text} = ?`; kp.clear(); busy = false;
      ctx.answer = prob.ans;
      ctx.info(`Question ${k + 1} / ${Q}`);
    }
    function submit(v){
      if (busy) return; busy = true;
      k++;
      if (v === prob.ans){ correct++; cheer(pick(['good', 'good', 'great'])); }
      else { toast(`${prob.text} = ${prob.ans}`, 'try', 1600); Sound.play('bad'); }
      const t = k / Q;
      for (const c of cars){
        if (c.you) c.pos = correct / Q;
        else c.pos = clamp(c.skill * t + 0.07 * (1 - t) * Math.sin(c.phase + k * 1.3), 0, 1);
      }
      place(true);
      if (k >= Q) setTimeout(finishRace, 1200); else setTimeout(ask, 1100);
    }
    function finishRace(){
      const pct = correct / Q;
      const rank = 1 + cars.filter(c => !c.you && c.skill > pct).length;
      const order = cars.slice().sort((a, b) => (a.you ? pct : a.skill) > (b.you ? pct : b.skill) ? -1 : 1);
      order.forEach((c, i) => setTimeout(() => { c.x = FINISH + 70; place(true); }, i * 450));
      const word = ['1st', '2nd', '3rd', '4th', '5th'][rank - 1];
      setTimeout(() => {
        const stars = rank === 1 ? 3 : rank <= 3 ? 2 : 1;
        const extra = rank === 5 ? ' Let\'s race again!' : '';
        ctx.finish(stars, `You got ${correct} of ${Q} right (${Math.round(pct * 100)}%) and came in ${word} place!${extra}`);
      }, order.length * 450 + 1200);
    }
    place(false); ask();
  },
});
