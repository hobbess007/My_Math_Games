/* Number Line Drop: estimate where a number goes on the line, on a treasure island. */
'use strict';

MMG.games.push({
  id: 'numberline', name: 'Number Line Drop', icon: '📍', color: '#ffe6a8',
  desc: 'Plant the flag where the number belongs on the line.',
  help: 'Find the treasure! Drag the flag (or tap the path) to where you think the number goes, then press Dig. The treasure chest shows where it really is. The closer you are, the more gold you get! 10 numbers per round.',
  levels: [['0 to 10', 'A tick mark for every number'], ['0 to 100', 'Tick marks every 10'], ['0 to 1,000', 'Tick marks every 100'], ['Zoomed in', 'Lines like 300 to 400 or 2,000 to 3,000']],
  start(stage, ctx){
    const ROUNDS = 10, L = ctx.level;
    let n = 0, points = 0, lo, hi, tick, labelEvery, target, pin = null, locked = false, flagG = null, dropIn = false;
    const results = [];

    const W = 1000, H = 600, X0 = 120, X1 = 880, Y = 390;
    const sv = svg('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid meet', style: 'width:100%;height:100%;touch-action:none;display:block;overflow:visible' });
    const digBtn = el('button', { class: 'go nlDig', style: { fontSize: '30px', minWidth: '240px', minHeight: '70px' }, onclick: drop }, Shop.skin('numberline').look === 'sub' ? '🔦 Search!' : '⛏️ Dig!');
    stage.append(el('div', { class: 'play nlPlay', style: { flexDirection: 'column', gap: '8px', padding: '80px 8px 12px' } },
      el('div', { class: 'board' }, sv),
      el('div', { style: { display: 'flex', justifyContent: 'center', position: 'relative', zIndex: 2 } }, digBtn)));

    // phones: crop the empty sky and sea so the island and its numbers are bigger
    const board = sv.parentNode;
    const fitView = () => {
      const r = board.getBoundingClientRect();
      sv.setAttribute('viewBox', !isPhone() ? `0 0 ${W} ${H}` : r.height > r.width ? '70 96 860 424' : '30 96 940 424');
    };
    new ResizeObserver(fitView).observe(board); fitView();

    const toX = v => X0 + (v - lo) / (hi - lo) * (X1 - X0);
    const toV = x => lo + clamp((x - X0) / (X1 - X0), 0, 1) * (hi - lo);

    // ---------- the scene that never changes ----------
    const scene = svg('g');
    scene.innerHTML = `
      <defs>
        <linearGradient id="nlSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0ff"/><stop offset="1" stop-color="#c9ecff"/></linearGradient>
        <linearGradient id="nlSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2fa4d9"/><stop offset="1" stop-color="#1b6fa8"/></linearGradient>
      </defs>
      <rect x="-1500" y="-900" width="4000" height="1130" fill="url(#nlSky)"/>
      <circle cx="900" cy="80" r="46" fill="#ffd54f"/><circle cx="900" cy="80" r="64" fill="#ffd54f" opacity=".25"/>
      <g fill="#fff" opacity=".95" class="nlCloud"><ellipse cx="160" cy="80" rx="60" ry="22"/><ellipse cx="200" cy="66" rx="40" ry="24"/><ellipse cx="120" cy="70" rx="30" ry="18"/></g>
      <g fill="#fff" opacity=".85" class="nlCloud2"><ellipse cx="640" cy="60" rx="50" ry="18"/><ellipse cx="672" cy="48" rx="32" ry="20"/></g>
      <path d="M520 120 q8 -8 16 0 q8 -8 16 0 M580 100 q6 -6 12 0 q6 -6 12 0" stroke="#37474f" stroke-width="3" fill="none"/>
      <rect x="-1500" y="230" width="4000" height="${H + 900}" fill="url(#nlSea)"/><rect x="-1500" y="520" width="4000" height="${H + 900}" fill="#1b6fa8"/>
      <g class="nlWaves" stroke="#bfe9ff" stroke-width="4" fill="none" opacity=".7">
        <path d="M-1500 260 q25 -12 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0"/>
        <path d="M-1525 560 q25 -12 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0"/><path d="M-1500 700 q25 -12 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0"/>
      </g>
      <g class="nlBoat" transform="translate(860 280)"><path d="M-40 0 H40 L28 18 H-28 Z" fill="#8d5524"/><path d="M0 0 V-46" stroke="#5d4037" stroke-width="4"/><path d="M2 -44 L30 -8 H2 Z" fill="#fff"/></g>
      <path d="M40 ${Y + 10} Q60 ${Y - 90} 500 ${Y - 96} Q940 ${Y - 90} 960 ${Y + 10} Q960 ${Y + 110} 500 ${Y + 118} Q40 ${Y + 110} 40 ${Y + 10} Z" fill="#f3d58e"/>
      <path d="M70 ${Y + 40} Q500 ${Y + 120} 930 ${Y + 40}" stroke="#e5c070" stroke-width="10" fill="none" opacity=".6"/>
      ${[[90, Y - 10, 1], [930, Y - 10, -1]].map(([x, y, f]) => `
        <g transform="translate(${x} ${y}) scale(${f} 1)">
          <path d="M0 0 Q-8 -70 14 -130" stroke="#8d6e3a" stroke-width="12" fill="none" stroke-linecap="round"/>
          <path d="M14 -130 Q-30 -150 -60 -110 M14 -130 Q20 -175 70 -160 M14 -130 Q70 -130 84 -92 M14 -130 Q-10 -110 -30 -78" stroke="#2e9d4a" stroke-width="16" fill="none" stroke-linecap="round"/>
          <circle cx="10" cy="-122" r="8" fill="#6d4c41"/><circle cx="22" cy="-118" r="8" fill="#6d4c41"/>
        </g>`).join('')}
      <g fill="#7cb342">${[200, 330, 470, 610, 760].map(x => `<path d="M${x} ${Y - 60} l6 -16 l4 14 l6 -12 l2 14 z"/>`).join('')}</g>`;
    sv.append(scene);
    // Star Shop: snowy island
    const sk = Shop.skin('numberline');
    if (sk.look === 'snow'){
      scene.innerHTML = scene.innerHTML.replace(/#f3d58e/g, '#fbfdff').replace(/#e5c070/g, '#cfe3f2').replace(/#7cb342/g, '#ffffff')
        .replace('stop-color="#7fd0ff"', 'stop-color="#9cc3e6"').replace('stop-color="#c9ecff"', 'stop-color="#e8f3fc"').replace(/#ffd54f/g, '#fffde7')
        + Array.from({ length: 40 }, (_, i) => `<circle class="nlSnow" cx="${(i * 137) % 1000}" cy="${(i * 71) % 330}" r="${2 + i % 3}" fill="#fff" opacity=".9"/>`).join('');
    }
    // Star Shop adventure: a submarine searches the sea floor for sunken treasure
    const sub = sk.look === 'sub';
    if (sub){
      scene.innerHTML = `
        <defs><linearGradient id="nlDeep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fc3f7"/><stop offset=".45" stop-color="#1976d2"/><stop offset="1" stop-color="#0b2e66"/></linearGradient></defs>
        <rect x="-1500" y="-900" width="4000" height="2400" fill="#0b2e66"/><rect x="-1500" y="-900" width="4000" height="1500" fill="url(#nlDeep)"/>
        <rect x="-1500" y="-900" width="4000" height="930" fill="#81d4fa"/>
        <g class="nlWaves" stroke="#e1f5fe" stroke-width="5" fill="none"><path d="M-1500 30 ${'q25 -12 50 0 t50 0 '.repeat(80)}"/></g>
        <g fill="#fff" opacity=".07">${[80, 300, 560, 780].map(x => `<path d="M${x} 30 L${x + 60} 30 L${x + 200} 600 L${x + 60} 600Z"/>`).join('')}</g>
        <g class="nlCloud" fill="#ff8a65"><path d="M180 200 q20 -16 40 0 q-20 16 -40 0Z M220 200 l12 -10 v20Z"/></g>
        <g class="nlCloud2" fill="#ffd54f"><path d="M700 120 q16 -12 32 0 q-16 12 -32 0Z M732 120 l10 -8 v16Z"/><path d="M760 150 q14 -10 28 0 q-14 10 -28 0Z M788 150 l8 -7 v14Z"/></g>
        <path d="M-1500 ${Y + 20} Q60 ${Y - 70} 500 ${Y - 76} Q940 ${Y - 70} 2500 ${Y + 20} V1500 H-1500Z" fill="#d8c08a"/>
        <path d="M70 ${Y + 40} Q500 ${Y + 120} 930 ${Y + 40}" stroke="#c4a66a" stroke-width="10" fill="none" opacity=".6"/>
        ${[[70, 0], [930, 1], [250, 2], [760, 3]].map(([x, k]) => `<g class="advWeed" style="animation-delay:-${k * .7}s;transform-origin:${x}px ${Y - 30}px">
          <path d="M${x} ${Y - 30} q-18 -40 0 -80 q18 -40 0 -80" stroke="#2e7d32" stroke-width="12" fill="none" stroke-linecap="round"/>
          <path d="M${x + 16} ${Y - 30} q14 -30 0 -60 q-14 -30 0 -60" stroke="#43a047" stroke-width="10" fill="none" stroke-linecap="round"/></g>`).join('')}
        <g>${[[160, '#ff7043'], [840, '#ec407a']].map(([x, c]) => `<path d="M${x} ${Y - 40} v-24 m0 10 l-14 -14 m14 4 l14 -16" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('')}</g>
        <g fill="none" stroke="#e1f5fe" stroke-width="3" opacity=".8">${[[120, 0], [880, 1.5], [460, 3], [620, 4.2]].map(([x, d]) => `<circle class="advBubble" style="animation-delay:-${d}s" cx="${x}" cy="${Y - 40}" r="7"/>`).join('')}</g>`;
    }
    const FLAG = { blue: ['#1e88e5', '#0d3c75'], purple: ['#8e24aa', '#4a148c'], gold: ['#ffb300', '#a86b00'] }[sk.color] || ['#e53935', '#8e1b1b'];
    const lineG = svg('g'), markG = svg('g'), topG = svg('g');
    sv.append(lineG, markG, topG);
    sv.append(svg('rect', { x: X0 - 50, y: Y - 160, width: X1 - X0 + 100, height: 260, fill: 'transparent' }));

    function drawTop(){
      topG.innerHTML = '';
      // scroll with the number to find
      topG.append(svg('g', { transform: 'translate(500 150)' },
        svg('rect', { x: -170, y: -46, width: 340, height: 92, rx: 16, fill: '#fff6dc', stroke: '#a0743a', 'stroke-width': 4 }),
        svg('rect', { x: -186, y: -52, width: 22, height: 104, rx: 11, fill: '#d7a86e', stroke: '#a0743a', 'stroke-width': 3 }),
        svg('rect', { x: 164, y: -52, width: 22, height: 104, rx: 11, fill: '#d7a86e', stroke: '#a0743a', 'stroke-width': 3 }),
        svg('text', { x: 0, y: -12, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#7a5320' }, 'Find the treasure at'),
        svg('text', { x: 0, y: 32, 'text-anchor': 'middle', 'font-size': 48, 'font-weight': 900, fill: '#4e342e' }, fmt(target))));
      // gold coins for each round
      for (let i = 0; i < ROUNDS; i++){
        const r = results[i];
        const col = r === 2 ? '#ffca28' : r === 1 ? '#cfd8dc' : r === 0 ? '#a1887f' : 'rgba(255,255,255,.55)';
        topG.append(svg('circle', { cx: 40 + i * 38, cy: 36, r: 15, fill: col, stroke: r == null ? '#ffffff' : '#8d6e3a', 'stroke-width': 3 }));
        if (r === 2) topG.append(svg('text', { x: 40 + i * 38, y: 42, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 900, fill: '#8d6e3a' }, '★'));
      }
    }
    function drawLine(){
      lineG.innerHTML = '';
      lineG.append(svg('line', { x1: X0, y1: Y + 4, x2: X1, y2: Y + 4, stroke: '#5d4037', 'stroke-width': 18, 'stroke-linecap': 'round', opacity: .35 }),
        svg('line', { x1: X0, y1: Y, x2: X1, y2: Y, stroke: '#8d5524', 'stroke-width': 14, 'stroke-linecap': 'round' }),
        svg('line', { x1: X0, y1: Y - 3, x2: X1, y2: Y - 3, stroke: '#c49a6c', 'stroke-width': 4, 'stroke-linecap': 'round' }));
      for (let v = lo; v <= hi + 1e-9; v += tick){
        const big = (v - lo) % labelEvery === 0, x = toX(v);
        lineG.append(svg('rect', { x: x - (big ? 5 : 3), y: Y - (big ? 30 : 18), width: big ? 10 : 6, height: big ? 60 : 36, rx: 3, fill: '#6d4c41' }));
        if (big){
          const label = fmt(v), w = 22 + label.length * 20;
          lineG.append(svg('rect', { x: x - w / 2, y: Y + 44, width: w, height: 46, rx: 12, fill: '#fff', stroke: '#8d5524', 'stroke-width': 3 }),
            svg('text', { x, y: Y + 78, 'text-anchor': 'middle', 'font-size': 32, 'font-weight': 800, fill: '#4e342e' }, label));
        }
      }
    }
    function drawMarks(answer, grade){
      markG.innerHTML = '';
      if (answer != null){
        const ax = toX(answer), px = toX(pin);
        // footprints from the flag to the treasure
        const steps = sub ? 0 : Math.floor(Math.abs(ax - px) / 26);
        for (let i = 1; i < steps; i++){
          const x = px + Math.sign(ax - px) * i * 26;
          markG.append(svg('ellipse', { cx: x, cy: Y - 40 + (i % 2 ? -6 : 6), rx: 6, ry: 4, fill: '#8d6e3a', opacity: .6 }));
        }
        const chest = svg('g', { class: 'nlChest' },
          svg('rect', { x: -30, y: -30, width: 60, height: 36, rx: 6, fill: '#a0522d', stroke: '#5d2e0f', 'stroke-width': 3 }),
          svg('rect', { x: -30, y: -30, width: 60, height: 8, fill: '#ffca28' }),
          grade > 0 ? svg('g', null,
            svg('path', { d: 'M-30 -30 Q0 -70 30 -30', fill: '#b5652e', stroke: '#5d2e0f', 'stroke-width': 3 }),
            svg('circle', { cx: -12, cy: -34, r: 9, fill: '#ffd54f', stroke: '#c79100', 'stroke-width': 2 }),
            svg('circle', { cx: 8, cy: -38, r: 9, fill: '#ffd54f', stroke: '#c79100', 'stroke-width': 2 }),
            svg('circle', { cx: 0, cy: -28, r: 9, fill: '#ffe082', stroke: '#c79100', 'stroke-width': 2 }))
            : svg('path', { d: 'M-30 -30 L30 -30 L26 -44 L-26 -44 Z', fill: '#b5652e', stroke: '#5d2e0f', 'stroke-width': 3 }),
          svg('text', { x: 0, y: -84, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 900, fill: '#fff', stroke: '#5d2e0f', 'stroke-width': 6, 'paint-order': 'stroke' }, fmt(answer)));
        markG.append(svg('g', { transform: `translate(${ax} ${Y - 18})` }, chest));
        if (grade === 2) for (let i = 0; i < 8; i++){
          const a = i / 8 * Math.PI * 2;
          const s = svg('path', { class: 'nlSpark', d: 'M0 -9 L2.5 -2.5 L9 0 L2.5 2.5 L0 9 L-2.5 2.5 L-9 0 L-2.5 -2.5 Z', fill: '#fff59d',
            transform: `translate(${ax + Math.cos(a) * 60} ${Y - 60 + Math.sin(a) * 50})` });
          s.style.animationDelay = (i * .05) + 's'; markG.append(s);
        }
      }
      if (pin != null){
        const x = toX(pin);
        flagG = svg('g', { transform: `translate(${x} ${Y})` });
        markG.append(flagG);
        if (sub){
          // light beam: pale while steering, bright toward the treasure after the search
          if (answer != null){ const dx = toX(answer) - x; markG.insertBefore(svg('path', { class: 'advBeam', d: `M${x - 14} ${Y - 118} L${x + 14} ${Y - 118} L${x + dx + 70} ${Y - 4} L${x + dx - 70} ${Y - 4}Z`, fill: '#fff59d', opacity: .45 }), markG.firstChild); }
          const g = svg('g', { class: locked || !dropIn ? '' : 'nlFlag' },
            svg('path', { d: `M-16 -116 L16 -116 L40 -4 L-40 -4Z`, fill: '#fff59d', opacity: answer != null ? 0 : .28 }),
            svg('ellipse', { cx: 0, cy: 0, rx: 18, ry: 6, fill: 'none', stroke: '#fff59d', 'stroke-width': 4 }),
            svg('g', { transform: 'translate(0 -142) scale(.85)', class: 'advSub' }),
            answer != null ? svg('text', { x: 0, y: 140, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 800, fill: '#fff', stroke: '#0b2e66', 'stroke-width': 5, 'paint-order': 'stroke' }, `your sub: ${fmt(Math.round(pin))}`) : null);
          g.querySelector('.advSub').innerHTML = ADV_ART.sub;
          flagG.append(g); dropIn = false; return;
        }
        flagG.append(svg('g', { class: locked || !dropIn ? '' : 'nlFlag' },
          svg('ellipse', { cx: 0, cy: 4, rx: 16, ry: 5, fill: 'rgba(0,0,0,.25)' }),
          svg('line', { x1: 0, y1: 4, x2: 0, y2: -120, stroke: '#5d4037', 'stroke-width': 7, 'stroke-linecap': 'round' }),
          svg('path', { d: 'M3 -120 Q36 -132 66 -116 Q46 -102 66 -86 Q36 -98 3 -90 Z', fill: FLAG[0], stroke: FLAG[1], 'stroke-width': 2 }),
          svg('circle', { cx: 0, cy: -122, r: 7, fill: '#ffd600' }),
          answer != null ? svg('text', { x: 0, y: 140, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 800, fill: '#fff', stroke: '#8e1b1b', 'stroke-width': 5, 'paint-order': 'stroke' }, `your flag: ${fmt(Math.round(pin))}`) : null));
        dropIn = false;
      } else {
        flagG = null;
        markG.append(svg('text', { x: 500, y: Y - 110, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: sub ? '#fff' : '#7a5320', class: 'nlHint' }, sub ? '👆 Tap the sea floor to steer your submarine' : '👆 Tap the path to plant your flag'));
      }
    }
    function setup(){
      if (L === 1){ lo = 0; hi = 10; tick = 1; labelEvery = 10; target = rint(1, 9); }
      else if (L === 2){ lo = 0; hi = 100; tick = 10; labelEvery = 50; do target = rint(3, 97); while (target % 10 === 0 && Math.random() < .7); }
      else if (L === 3){ lo = 0; hi = 1000; tick = 100; labelEvery = 500; do target = rint(20, 980); while (target % 100 === 0); }
      else if (Math.random() < .5){ lo = rint(1, 9) * 100; hi = lo + 100; tick = 10; labelEvery = 50; target = lo + rint(3, 97); }
      else { lo = rint(1, 8) * 1000; hi = lo + 1000; tick = 100; labelEvery = 500; target = lo + rint(20, 980); }
      pin = null; locked = false; digBtn.disabled = true;
      ctx.info(`${n + 1} / ${ROUNDS}`);
      drawTop(); drawLine(); drawMarks();
    }
    function place(e){
      if (locked) return;
      const pt = sv.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(sv.getScreenCTM().inverse());
      const first = pin == null;
      pin = toV(p.x); digBtn.disabled = false;
      // while dragging, just slide the flag that is already there
      if (!first && flagG) flagG.setAttribute('transform', `translate(${toX(pin)} ${Y})`);
      else { dropIn = true; drawMarks(); }
    }
    let dragging = false;
    sv.addEventListener('pointerdown', e => { dragging = true; sv.setPointerCapture(e.pointerId); place(e); });
    sv.addEventListener('pointermove', e => { if (dragging) place(e); });
    sv.addEventListener('pointerup', () => { dragging = false; });
    function drop(){
      if (pin == null || locked) return;
      locked = true; digBtn.disabled = true;
      const err = Math.abs(pin - target) / (hi - lo);
      const grade = err <= .05 ? 2 : err <= .10 ? 1 : 0;
      results.push(grade); points += grade;
      drawMarks(target, grade); drawTop();
      const ch = sv.querySelector('.nlChest'); if (ch) cheerAt = centerOf(ch);
      if (grade === 2) cheer('great', pick(['Bullseye!', 'Right on!', 'Amazing estimate!']));
      else if (grade === 1) cheer('good', pick(['Great estimate!', 'So close!', 'Nice one!']));
      else cheer('try', 'Good try! See where it goes?');
      n++;
      setTimeout(() => {
        if (n >= ROUNDS){ const s = points >= 16 ? 3 : points >= 10 ? 2 : 1; ctx.finish(s, `You found ${points} gold coins out of ${ROUNDS * 2}!`); }
        else setup();
      }, grade ? 1900 : 2900);
    }
    setup();
  },
});
