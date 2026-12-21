/* Number Line Drop: estimate where a number goes on the line. */
'use strict';

MMG.games.push({
  id: 'numberline', name: 'Number Line Drop', icon: '📍', color: '#ffe6a8',
  desc: 'Drop the pin where the number belongs on the line.',
  help: 'Find the treasure! Drag the flag (or tap the line) to where you think the number goes, then press Drop. The red X shows where the treasure really is. The closer you are, the bigger the cheer! 10 numbers per round.',
  levels: [['0 to 10', 'A tick mark for every number'], ['0 to 100', 'Tick marks every 10'], ['0 to 1,000', 'Tick marks every 100'], ['Zoomed in', 'Lines like 300 to 400 or 2,000 to 3,000']],
  start(stage, ctx){
    const ROUNDS = 10, L = ctx.level;
    let n = 0, points = 0, lo, hi, tick, labelEvery, target, pin = null, locked = false;

    const W = 1000, H = 300, X0 = 70, X1 = W - 70, Y = 190;
    const sv = svg('svg', { viewBox: `0 0 ${W} ${H}`, style: 'width:100%;max-height:100%;touch-action:none' });
    const promptBox = el('div', { class: 'prompt', style: { fontSize: '44px' } });
    const dropBtn = el('button', { class: 'go', style: { fontSize: '28px', minWidth: '220px' }, onclick: drop }, '🚩 Drop');
    const msg = el('div', { style: { fontSize: '22px', textAlign: 'center', minHeight: '60px', fontWeight: 700 } });
    stage.append(el('div', { class: 'play', style: { flexDirection: 'column' } },
      el('div', { style: { display: 'flex', gap: '20px', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' } }, el('span', { style: { fontSize: '24px', fontWeight: 700 } }, 'Where does it go?'), promptBox),
      el('div', { class: 'board' }, sv),
      el('div', { style: { display: 'flex', gap: '20px', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' } }, msg, dropBtn)));

    const toX = v => X0 + (v - lo) / (hi - lo) * (X1 - X0);
    const toV = x => lo + clamp((x - X0) / (X1 - X0), 0, 1) * (hi - lo);

    function setup(){
      if (L === 1){ lo = 0; hi = 10; tick = 1; labelEvery = 10; target = rint(1, 9); }
      else if (L === 2){ lo = 0; hi = 100; tick = 10; labelEvery = 50; do target = rint(3, 97); while (target % 10 === 0 && Math.random() < .7); }
      else if (L === 3){ lo = 0; hi = 1000; tick = 100; labelEvery = 500; do target = rint(20, 980); while (target % 100 === 0); }
      else if (Math.random() < .5){ lo = rint(1, 9) * 100; hi = lo + 100; tick = 10; labelEvery = 50; target = lo + rint(3, 97); }
      else { lo = rint(1, 8) * 1000; hi = lo + 1000; tick = 100; labelEvery = 500; target = lo + rint(20, 980); }
      pin = null; locked = false; msg.textContent = ''; dropBtn.disabled = true;
      promptBox.textContent = fmt(target);
      ctx.info(`${n + 1} / ${ROUNDS}`);
      draw();
    }
    function draw(answer){
      sv.innerHTML = '';
      sv.append(svg('line', { x1: X0, y1: Y, x2: X1, y2: Y, stroke: '#6d4c41', 'stroke-width': 8, 'stroke-linecap': 'round' }));
      for (let v = lo; v <= hi + 1e-9; v += tick){
        const big = (v - lo) % labelEvery === 0;
        sv.append(svg('line', { x1: toX(v), y1: Y - (big ? 26 : 16), x2: toX(v), y2: Y + (big ? 26 : 16), stroke: '#6d4c41', 'stroke-width': big ? 5 : 3 }));
        if (big) sv.append(svg('text', { x: toX(v), y: Y + 66, 'text-anchor': 'middle', 'font-size': 36, 'font-weight': 700, fill: '#4e342e' }, fmt(v)));
      }
      // a fat invisible strip so taps near the line count
      sv.append(svg('rect', { x: X0 - 40, y: 20, width: X1 - X0 + 80, height: H - 20, fill: 'transparent' }));
      if (answer != null){
        const ax = toX(answer);
        sv.append(svg('path', { d: `M${ax - 16} ${Y - 16} L${ax + 16} ${Y + 16} M${ax + 16} ${Y - 16} L${ax - 16} ${Y + 16}`, stroke: '#c62828', 'stroke-width': 8, 'stroke-linecap': 'round' }),
          svg('text', { x: ax, y: Y - 34, 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 700, fill: '#c62828' }, `${fmt(answer)} ✓`));
      }
      if (pin != null){
        const x = toX(pin);
        sv.append(svg('g', { transform: `translate(${x} ${Y})` },
          svg('line', { x1: 0, y1: 4, x2: 0, y2: -100, stroke: '#5d4037', 'stroke-width': 6, 'stroke-linecap': 'round' }),
          svg('path', { d: 'M3 -100 Q30 -110 56 -98 Q40 -86 56 -72 Q30 -82 3 -74 Z', fill: '#1e88e5', stroke: '#0d47a1', 'stroke-width': 2 }),
          svg('circle', { cx: 0, cy: -102, r: 6, fill: '#ffd600' })));
        if (answer != null) sv.append(svg('text', { x, y: Y + 108, 'text-anchor': 'middle', 'font-size': 26, fill: '#dc323c', 'font-weight': 700 }, `you: ${fmt(Math.round(pin))}`));
      }
    }
    function place(e){
      if (locked) return;
      const pt = sv.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(sv.getScreenCTM().inverse());
      pin = toV(p.x); dropBtn.disabled = false; draw();
    }
    let dragging = false;
    sv.addEventListener('pointerdown', e => { dragging = true; sv.setPointerCapture(e.pointerId); place(e); });
    sv.addEventListener('pointermove', e => { if (dragging) place(e); });
    sv.addEventListener('pointerup', () => { dragging = false; });
    function drop(){
      if (pin == null || locked) return;
      locked = true; dropBtn.disabled = true;
      const err = Math.abs(pin - target) / (hi - lo);
      draw(target);
      if (err <= .05){ points += 2; msg.textContent = cheer('great', pick(['Bullseye!', 'Right on!', 'Amazing estimate!'])); }
      else if (err <= .10){ points += 1; msg.textContent = cheer('good', pick(['Great estimate!', 'So close!', 'Nice one!'])); }
      else { msg.textContent = cheer('try', 'Good try! See where it goes?'); }
      n++;
      setTimeout(() => {
        if (n >= ROUNDS){ const s = points >= 16 ? 3 : points >= 10 ? 2 : 1; ctx.finish(s, `You scored ${points} out of ${ROUNDS * 2} points.`); }
        else setup();
      }, err <= .10 ? 1700 : 2800);
    }
    setup();
  },
});
