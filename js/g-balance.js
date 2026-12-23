/* Balance Scale: find the missing number so both sides weigh the same. */
'use strict';

function makeBalance(level, ops){
  for (let t = 0; t < 500; t++){
    const left = makeProblem(level, ops);
    const V = left.ans;
    const op = ops.length > 1 ? pick(ops.filter(o => o !== left.op)) : ops[0];
    const maxDiv = level === 1 ? 3 : level === 2 ? 5 : 9;
    let c, q, firstMissing = Math.random() < .4;
    if (op === 'add'){ if (V < 2) continue; c = rint(1, V - 1); q = V - c; }
    else if (op === 'sub'){
      if (firstMissing){ c = rint(1, level === 1 ? 9 : 30); q = V + c; }
      else { q = rint(1, level === 1 ? 9 : 30); c = V + q; }
    } else if (op === 'mul'){
      const f = []; for (let d = 2; d <= 9; d++) if (V % d === 0 && V / d >= 2) f.push(d);
      if (!f.length) continue; c = pick(f); q = V / c;
    } else {
      if (firstMissing){ c = rint(2, maxDiv); q = V * c; }
      else { q = rint(2, maxDiv); c = V * q; }
    }
    if (op === 'add' || op === 'mul') firstMissing = Math.random() < .5;
    const right = firstMissing ? { a: null, b: c } : { a: c, b: null };
    const calc = x => { const a = firstMissing ? x : c, b = firstMissing ? c : x; return op === 'div' ? (b ? a / b : NaN) : OPS[op].f(a, b); };
    const ra = firstMissing ? q : c, rb = firstMissing ? c : q;
    const same = op === left.op && ((ra === left.a && rb === left.b) || ((op === 'add' || op === 'mul') && ra === left.b && rb === left.a));
    if (same) continue;
    const swap = Math.random() < .5;
    return { left, op, right, q, V, calc, swap };
  }
  return makeBalance(1, ['add']);
}

MMG.games.push({
  id: 'balance', name: 'Balance Scale', icon: '⚖️', color: '#c8f0ec',
  desc: 'Find the missing number that makes the scale balance.',
  help: 'Both sides of the scale must weigh the same. Work out one side, then find the missing number on the other side. The scale tips as you type. Press ✔ to check. 10 scales per round. A grown-up can turn + − × ÷ on or off in settings.',
  levels: [['Easy', 'Small numbers'], ['Medium', 'Two-digit numbers, times tables'], ['Hard', 'Bigger numbers']],
  start(stage, ctx){
    const ROUNDS = 10;
    const ops = enabledOps('balanceOps');
    let n = 0, mistakes = 0, tries = 0, p, typed = null, busy = false;

    const W = 720, H = 380, ARM = 230;
    const beam = svg('g', { class: 'blSwing' });
    const panL = svg('g', { class: 'blSwing' }), panR = svg('g', { class: 'blSwing' });
    // Star Shop adventure: a tightrope walker in the circus; the scale's beam is their balance pole
    const rope = Shop.skin('balance').look === 'rope';
    const walker = svg('g', { class: 'blSwing' }), rig = svg('g', { class: 'advRig' });
    if (rope){
      const cx = W / 2, cy = H - 200, fy = cy + 84;
      walker.innerHTML = `<path d="M${cx - 4} ${fy} L${cx - 10} ${cy + 40} M${cx + 4} ${fy} L${cx + 10} ${cy + 40}" stroke="#1e286e" stroke-width="9" stroke-linecap="round"/>
        <path d="M${cx - 16} ${cy + 46} L${cx - 20} ${cy - 18} Q${cx} ${cy - 26} ${cx + 20} ${cy - 18} L${cx + 16} ${cy + 46}Z" fill="#1e88e5" stroke="#0d47a1" stroke-width="3"/>
        <path d="M${cx - 16} ${cy + 46} L${cx} ${cy + 20} L${cx + 16} ${cy + 46}Z" fill="#ffca28"/>
        <path d="M${cx - 18} ${cy - 12} L${cx - 46} ${cy} M${cx + 18} ${cy - 12} L${cx + 46} ${cy}" stroke="#ffcc80" stroke-width="8" stroke-linecap="round"/>
        <circle cx="${cx}" cy="${cy - 42}" r="18" fill="#ffcc80" stroke="#c17d3c" stroke-width="2"/><circle cx="${cx - 6}" cy="${cy - 44}" r="2.6" fill="#222"/><circle cx="${cx + 6}" cy="${cy - 44}" r="2.6" fill="#222"/>
        <path d="M${cx - 7} ${cy - 35} Q${cx} ${cy - 30} ${cx + 7} ${cy - 35}" stroke="#a0522d" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <path d="M${cx - 20} ${cy - 54} Q${cx} ${cy - 92} ${cx + 20} ${cy - 54}Z" fill="#e53935"/><circle cx="${cx}" cy="${cy - 78}" r="6" fill="#fff"/>`;
      walker.style.transformOrigin = `${cx}px ${fy}px`;
    }
    const sv = svg('svg', { viewBox: `0 0 ${W} ${H}`, style: 'width:100%;height:100%' + (rope ? ';overflow:visible' : '') },
      svg('defs', null, svg('linearGradient', { id: 'brass', x1: 0, y1: 0, x2: 0, y2: 1 }, svg('stop', { offset: 0, 'stop-color': '#f7d774' }), svg('stop', { offset: 1, 'stop-color': '#b8860b' }))),
      ...(rope ? [
        svg('line', { x1: -600, y1: H - 116, x2: W + 600, y2: H - 116, stroke: '#6d4c41', 'stroke-width': 6 }),
        svg('line', { x1: -600, y1: H - 118, x2: W + 600, y2: H - 118, stroke: '#bcaaa4', 'stroke-width': 2 })]
      : [svg('rect', { x: W / 2 - 90, y: H - 24, width: 180, height: 18, rx: 8, fill: '#8a6414' }),
        svg('polygon', { points: `${W / 2 - 34},${H - 24} ${W / 2 + 34},${H - 24} ${W / 2 + 8},${H - 200} ${W / 2 - 8},${H - 200}`, fill: 'url(#brass)', stroke: '#8a6414', 'stroke-width': 3 })]),
      rig);
    rig.append(...(rope ? [walker] : []), beam, panL, panR);
    const textL = svg('text', { 'text-anchor': 'middle', 'font-size': 40, 'font-weight': 700, fill: '#1e286e' });
    const textR = svg('text', { 'text-anchor': 'middle', 'font-size': 40, 'font-weight': 700, fill: '#1e286e' });
    const drawPan = (g, text) => { g.append(
      svg('line', { x1: -80, y1: 0, x2: 0, y2: -90, stroke: '#8a6414', 'stroke-width': 3 }),
      svg('line', { x1: 80, y1: 0, x2: 0, y2: -90, stroke: '#8a6414', 'stroke-width': 3 }),
      svg('path', { d: 'M-110 0 L110 0 Q100 30 0 32 Q-100 30 -110 0 Z', fill: 'url(#brass)', stroke: '#8a6414', 'stroke-width': 3 }),
      svg('rect', { x: -115, y: -62, width: 230, height: 56, rx: 14, fill: '#fff', stroke: '#d6def5', 'stroke-width': 3 }), g.box, text, g.tot); text.setAttribute('y', -20); };
    // a box around the number being typed, and a bubble that shows the side's total after a wrong answer
    for (const g of [panL, panR]){
      g.box = svg('rect', { class: 'blBox', y: -54, height: 46, rx: 8, fill: '#fce4ec', stroke: '#c2185b', 'stroke-width': 3, display: 'none' });
      g.totTxt = svg('text', { y: 74, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 900, fill: '#1e286e' });
      g.tot = svg('g', { class: 'blTot', display: 'none' }, svg('rect', { x: -78, y: 42, width: 156, height: 46, rx: 23, fill: '#fff59d', stroke: '#1e286e', 'stroke-width': 3 }), g.totTxt);
    }
    drawPan(panL, textL); drawPan(panR, textR);
    beam.append(svg('rect', { x: W / 2 - ARM - 12, y: -8, width: 2 * ARM + 24, height: 16, rx: 8, fill: 'url(#brass)', stroke: '#8a6414', 'stroke-width': 2 }), svg('circle', { cx: W / 2, cy: 0, r: 15, fill: '#8a6414' }), svg('circle', { cx: W / 2, cy: 0, r: 6, fill: '#f7d774' }));

    const kp = Keypad({ max: 4, onInput: v => { typed = v === '' ? null : +v; show(); }, onEnter: check });
    const status = el('div', { class: 'prompt', style: { fontSize: '22px' } }, 'Make it balance!');
    // market stall: striped awning, wooden counter, fruit crates
    const crate = (fruit, side) => el('div', { class: 'blCrate', style: { [side]: '3%' } }, el('span', null, fruit.repeat(3)), el('span', null, fruit.repeat(2)));
    stage.append(el('div', { class: 'scene blScene' }, el('div', { class: 'blAwning' }), el('div', { class: 'blCounter' }), ...(rope ? [el('div', { class: 'advPost' }), el('div', { class: 'advPost r' })] : Shop.skin('balance').look === 'candy' ? [crate('🧁', 'left'), crate('🍩', 'right')] : [crate('🍎', 'left'), crate('🍊', 'right')])));
    const BAL = rope ? 'Help them balance!' : 'Make it balance!';
    // clapping hands that pop up from the audience
    const hands = el('div', { class: 'advHands' });
    if (rope){ for (let i = 0; i < 12; i++) hands.append(el('span', { style: { left: (4 + i * 8 + (i % 2) * 2) + '%', animationDelay: (i % 4) * .09 + 's' } }, '👏')); stage.querySelector('.blScene').append(hands); }
    function clapHands(){ hands.classList.remove('on'); void hands.offsetWidth; hands.classList.add('on'); }
    stage.append(el('div', { class: 'play' }, el('div', { class: 'board' }, sv), el('div', { class: 'side' }, status, kp.node)));

    function sideText(isUnknown){
      const r = p.right;
      const qtxt = typed == null ? '?' : fmt(typed);
      return `${r.a == null ? qtxt : r.a} ${OPS[p.op].sym} ${r.b == null ? qtxt : r.b}`;
    }
    function show(){
      // the side with the missing number shows what is being typed in its own color, inside a box
      const [unkText, unkPan, knownText, knownPan] = p.swap ? [textL, panL, textR, panR] : [textR, panR, textL, panL];
      knownText.textContent = p.left.text; knownPan.box.setAttribute('display', 'none');
      const r = p.right, q = typed == null ? '?' : fmt(typed), sym = OPS[p.op].sym;
      const before = r.a == null ? '' : `${r.a} ${sym} `, after = r.a == null ? ` ${sym} ${r.b}` : '';
      unkText.textContent = '';
      unkText.append(svg('tspan', null, before), svg('tspan', { fill: '#c2185b', 'font-weight': 900 }, q), svg('tspan', null, after));
      try {
        const s = unkText.getStartPositionOfChar(before.length).x, e = unkText.getEndPositionOfChar(before.length + q.length - 1).x;
        unkPan.box.setAttribute('x', s - 5); unkPan.box.setAttribute('width', e - s + 10); unkPan.box.setAttribute('display', '');
      } catch (err) { unkPan.box.setAttribute('display', 'none'); }
      hideTotals();
      const rv = typed == null ? 0 : p.calc(typed);
      let diff = (isFinite(rv) ? rv : 0) - p.V; // >0 means unknown side heavier
      if (p.swap) diff = -diff;
      const ang = clamp(diff / Math.max(p.V, 4) * 12, -12, 12); // + tips right side down
      const cx = W / 2, cy = H - 200;
      // CSS transforms so the beam swings and settles smoothly
      beam.style.transform = `translate(${cx}px, ${cy}px) rotate(${ang}deg) translate(${-cx}px, 0px)`;
      const rad = ang * Math.PI / 180, arm = ARM;
      panL.style.transform = `translate(${cx - arm * Math.cos(rad)}px, ${cy - arm * Math.sin(rad) + 90}px)`;
      panR.style.transform = `translate(${cx + arm * Math.cos(rad)}px, ${cy + arm * Math.sin(rad) + 90}px)`;
      if (rope) walker.style.transform = `rotate(${ang * .8}deg)`;
    }
    function hideTotals(){ panL.tot.setAttribute('display', 'none'); panR.tot.setAttribute('display', 'none'); }
    // after a wrong answer: pop up each side's total, so he can see which way to change his guess
    function showTotals(rv){
      const even = Number.isInteger(rv);
      const unk = even ? fmt(rv) : 'not even';
      const [vL, vR] = p.swap ? [unk, fmt(p.V)] : [fmt(p.V), unk];
      panL.totTxt.textContent = '= ' + vL; panR.totTxt.textContent = '= ' + vR;
      for (const g of [panL, panR]){ g.tot.setAttribute('display', ''); g.tot.classList.remove('goPop'); void g.tot.getBBox(); g.tot.classList.add('goPop'); }
      const [tL, tR] = p.swap ? [sideText(), p.left.text] : [p.left.text, sideText()];
      status.innerHTML = '';
      status.append(el('div', null, `${tL} = ${vL}`), el('div', null, `${tR} = ${vR}`));
    }
    function next(){
      if (n >= ROUNDS){ ctx.finish(starsFromMistakes(mistakes, 1, 3), rope ? `You walked ${ROUNDS} tightropes!` : `You balanced ${ROUNDS} scales!`); return; }
      p = makeBalance(ctx.level, ops); typed = null; tries = 0; busy = false; kp.clear(); hideTotals();
      status.textContent = BAL;
      if (rope && n){ rig.classList.remove('walkOff'); rig.classList.remove('walkIn'); void rig.getBBox(); rig.classList.add('walkIn'); }
      ctx.info(`Scale ${n + 1} / ${ROUNDS}`); show();
      ctx.answer = p.q;
    }
    function check(){
      if (busy || typed == null) return;
      if (typed === p.q){
        busy = true; n++; cheerAt = centerOf(beam);
        if (rope){
          // the circus crowd cheers and claps instead of the voice
          toast(pick(['Ta-da!', 'The crowd goes wild!', 'Bravo!', 'Perfect balance!']), tries ? 'good' : 'great'); Sound.play('crowd'); celebrateAt(tries ? 'good' : 'great'); clapHands();
        } else cheer(tries ? 'good' : 'great');
        status.textContent = `${p.left.text} = ${sideText()} = ${fmt(p.V)}`;
        if (rope) setTimeout(() => rig.classList.add('walkOff'), 500);
        setTimeout(next, rope ? 1700 : 1500); return;
      }
      mistakes++; tries++;
      const rv = p.calc(typed);
      if (tries >= 2){
        busy = true; typed = p.q; show(); kp.set(p.q);
        cheer('try', `It was ${p.q}`); status.textContent = `${p.left.text} = ${sideText()}`;
        n++; if (rope) setTimeout(() => rig.classList.add('walkOff'), 1500); setTimeout(next, 2600); return;
      }
      cheer('try', rv > p.V ? 'Too heavy!' : 'Too light!');
      showTotals(rv);
    }
    next();
  },
});
