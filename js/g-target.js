/* Target Number: combine all the numbers to hit the target, on an archery range. */
'use strict';

function makeTarget(level){
  const count = level === 1 ? 3 : 4;
  const ops = level === 1 ? ['add', 'sub'] : level === 2 ? ['add', 'sub', 'mul'] : ['add', 'sub', 'mul', 'div'];
  const maxT = level === 1 ? 25 : level === 2 ? 60 : 100;
  for (let t = 0; t < 5000; t++){
    const nums = Array.from({ length: count }, () => rint(1, level === 3 ? 12 : 9));
    let cards = nums.slice(); const steps = [];
    let ok = true;
    while (cards.length > 1){
      const i = rint(0, cards.length - 1); let j = rint(0, cards.length - 2); if (j >= i) j++;
      let a = cards[i], b = cards[j];
      const op = pick(ops);
      if ((op === 'sub' || op === 'div') && a < b) [a, b] = [b, a];
      let r;
      if (op === 'add') r = a + b; else if (op === 'sub') r = a - b; else if (op === 'mul') r = a * b;
      else { if (b < 2 || a % b) { ok = false; break; } r = a / b; }
      if (op === 'mul' && (a === 1 || b === 1)) { ok = false; break; }
      if (r <= 0 && cards.length > 2) { ok = false; break; }
      steps.push(`${a} ${OPS[op].sym} ${b} = ${r}`);
      cards = cards.filter((_, k) => k !== i && k !== j); cards.push(r);
    }
    const target = cards[0];
    if (!ok || target < 2 || target > maxT || nums.includes(target)) continue;
    return { nums, target, steps, ops };
  }
  return { nums: [2, 3, 4], target: 10, steps: ['2 × 3 = 6', '6 + 4 = 10'], ops: ['add', 'sub', 'mul'] };
}

MMG.games.push({
  id: 'target', name: 'Target Number', icon: '🎯', color: '#ffcdc2',
  desc: 'Use all the numbers to make the target.',
  help: 'Tap a number arrow, tap a sign, then tap another number arrow. They join into a new number. Keep going until you use every number. Make the number on the target to hit the bullseye! Undo takes back a step. 3 targets per round.',
  levels: [['Easy', '3 numbers, + and −'], ['Medium', '4 numbers, + − ×'], ['Hard', '4 numbers, all operations']],
  start(stage, ctx){
    const ROUNDS = 3;
    let round = 0, mistakes = 0, puz, cards, history, first, op;

    // background scene: sky, hills, fence and pennants
    const bg = el('div', { class: 'tgScene' });
    bg.innerHTML = `<svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMax slice" style="width:100%;height:100%;display:block">
      <defs><linearGradient id="tgSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#d9f1ff"/></linearGradient></defs>
      <rect width="1000" height="600" fill="url(#tgSky)"/>
      <g fill="#fff" class="nlCloud"><ellipse cx="220" cy="90" rx="70" ry="24"/><ellipse cx="260" cy="74" rx="44" ry="26"/></g>
      <g fill="#fff" opacity=".9" class="nlCloud2"><ellipse cx="720" cy="70" rx="56" ry="20"/><ellipse cx="750" cy="58" rx="34" ry="20"/></g>
      <path d="M0 360 Q200 280 420 340 T1000 320 V600 H0Z" fill="#9ccc65"/>
      <path d="M0 410 Q260 360 520 400 T1000 390 V600 H0Z" fill="#7cb342"/>
      <path d="M0 470 H1000 V600 H0Z" fill="#8bc34a"/>
      <g stroke="#8d6e63" stroke-width="8">${Array.from({ length: 21 }, (_, i) => `<line x1="${i * 50}" y1="430" x2="${i * 50}" y2="480"/>`).join('')}</g>
      <g stroke="#a1887f" stroke-width="7"><line x1="0" y1="442" x2="1000" y2="442"/><line x1="0" y1="464" x2="1000" y2="464"/></g>
      <path d="M0 40 Q250 90 500 40 T1000 40" stroke="#6d4c41" stroke-width="3" fill="none"/>
      ${Array.from({ length: 13 }, (_, i) => { const x = 20 + i * 80, y = 40 + Math.sin(i / 12 * Math.PI * 2) * 0 + (i % 2 ? 22 : 20); const c = ['#e53935', '#fdd835', '#1e88e5', '#43a047'][i % 4];
        return `<path class="tgPennant" d="M${x} ${y + 4} L${x + 36} ${y + 4} L${x + 18} ${y + 40} Z" fill="${c}"/>`; }).join('')}
    </svg>`;

    // the quiver is its own picture so it stays in the bottom corner on every screen shape
    const quiver = el('div', { class: 'tgQuiver' }); quiver.innerHTML = `<svg viewBox="-34 -64 68 120" style="width:100%;display:block"><g><rect x="-26" y="-10" width="52" height="60" rx="10" fill="#8d5524"/><g stroke="#6d4c41" stroke-width="4"><line x1="-12" y1="-10" x2="-18" y2="-50"/><line x1="0" y1="-10" x2="0" y2="-56"/><line x1="12" y1="-10" x2="18" y2="-50"/></g><path d="M-26 -52 l12 -6 l-2 14z M-6 -58 l12 -2 l-6 14z M14 -52 l12 -4 l-6 14z" fill="#e53935"/></g></svg>`;
    // Star Shop rainbow arrows: every fletching a different color
    if (Shop.skin('target').arrows === 'rainbow') quiver.innerHTML = quiver.innerHTML.replace('<path d="M-26 -52 l12 -6 l-2 14z M-6 -58 l12 -2 l-6 14z M14 -52 l12 -4 l-6 14z" fill="#e53935"',
      '<path d="M-26 -52 l12 -6 l-2 14z" fill="#43a047"/><path d="M14 -52 l12 -4 l-6 14z" fill="#1e88e5"/><path d="M-6 -58 l12 -2 l-6 14z" fill="#fdd835"');
    bg.append(quiver);
    // Star Shop adventure: a spaceship flies past asteroids instead of shooting arrows
    const ship = Shop.skin('target').look === 'ship';
    const shipEl = el('div', { class: 'tgShip' }); shipEl.innerHTML = `<svg viewBox="-90 -40 170 80" style="width:100%;display:block;overflow:visible">${ADV_ART.ship}</svg>`;
    if (ship) bg.append(shipEl);

    const targetFace = el('div', { class: 'tgFace' }, el('span'));
    const targetBox = el('div', { class: 'tgStand' }, targetFace, el('div', { class: 'tgLegs' }));
    const hits = el('div', { class: 'tgHits' });
    const cardRow = el('div', { class: 'tgCards' });
    const opRow = el('div', { class: 'tgOps' });
    const work = el('div', { class: 'tgWork' });
    const tools = el('div', { class: 'tgTools' },
      el('button', { onclick: undo }, '↶ Undo'),
      el('button', { class: 'ghost', onclick: () => load() }, '⟲ Start over'),
      el('button', { class: 'ghost', onclick: hint }, '💡 Hint'));
    const left = el('div', { class: 'tgLeft' }, el('div', { class: 'tgTitle' }, ship ? 'Use all the numbers to make the asteroid\'s number' : 'Use all the numbers to make the target number'), cardRow, opRow, work, tools);
    stage.append(bg, el('div', { class: 'play tgPlay' }, left, el('div', { class: 'tgRight' }, hits, targetBox)));

    function paintHits(){
      hits.innerHTML = '';
      for (let i = 0; i < ROUNDS; i++) hits.append(el('span', { class: i < round ? 'on' : '' }, ship ? '☄️' : '🎯'));
    }
    function newPuzzle(){ puz = makeTarget(ctx.level); ctx.answer = puz; load(); ctx.info(`Target ${round + 1} / ${ROUNDS}`); paintHits(); }
    function load(){
      cards = puz.nums.map((v, i) => ({ v, id: i })); history = []; first = null; op = null; work.textContent = '';
      targetFace.firstChild.textContent = puz.target; targetFace.classList.remove('hit'); paint();
    }
    function paint(){
      cardRow.innerHTML = '';
      for (const c of cards){
        cardRow.append(el('button', { class: 'tgArrow' + (first === c ? ' on' : ''), onclick: () => tapCard(c) },
          el('span', { class: 'tip' }), el('b', null, String(c.v)), el('span', { class: 'fl' })));
      }
      opRow.innerHTML = '';
      for (const k of puz.ops) opRow.append(el('button', { class: 'tgShield' + (op === k ? ' on' : ''), onclick: () => { if (first){ op = k; Sound.play('tap'); paint(); } else toast('Pick a number first', 'good'); } }, OPS[k].sym));
    }
    function tapCard(c){
      Sound.play('tap');
      if (!first || !op){ first = c; op = null; return paint(); }
      if (c === first){ first = null; op = null; return paint(); }
      let a = first.v, b = c.v, r;
      if (op === 'add') r = a + b;
      else if (op === 'sub'){ r = a - b; if (r < 0){ toast('Too small! Try the bigger number first', 'try', 1800); return; } }
      else if (op === 'mul') r = a * b;
      else { if (b === 0 || a % b){ toast(`${a} ÷ ${b} does not come out even`, 'try', 1800); return; } r = a / b; }
      history.push(cards.slice());
      cards = cards.filter(x => x !== first && x !== c); cards.push({ v: r, id: Math.random() });
      work.textContent = `${a} ${OPS[op].sym} ${b} = ${r}`;
      first = null; op = null; paint();
      if (cards.length === 1){
        if (r === puz.target){
          round++; paintHits();
          if (ship){
            // dodge early, then the "camera" follows the ship to the right: the stars and the old asteroid slide away left
            shipPass();
            setTimeout(() => { cheerAt = centerOf(targetFace); cheer('great', pick(['Zoom! You flew right past it!', 'Great flying!', 'Safe! Nice dodge!'])); }, 450);
            setTimeout(() => { targetFace.classList.add('hit'); const st = $('stage'); st.classList.remove('advPan'); void st.offsetWidth; st.classList.add('advPan'); }, 950);
          }
          else {
            arrowInto(targetFace);
            setTimeout(() => { targetFace.classList.add('hit'); cheerAt = centerOf(targetFace); cheer('great', pick(['Bullseye!', 'Right on target!', 'Perfect shot!'])); }, 480);
          }
          if (round >= ROUNDS) setTimeout(() => ctx.finish(starsFromMistakes(mistakes, 0, 2), ship ? `You flew past ${ROUNDS} asteroids!` : `You hit ${ROUNDS} bullseyes!`), 1700);
          else setTimeout(newPuzzle, ship ? 1850 : 1900);
        } else {
          mistakes++; cheer('try', ship ? `That made ${r}. Bonk! Your shield held. Try another way!` : `That made ${r}. Try another way!`);
          if (ship){ for (const x of [targetFace, shipEl]){ x.classList.remove('bump'); void x.offsetWidth; x.classList.add('bump'); } }
          setTimeout(load, 1600);
        }
      }
    }
    // the ship veers up early on a steep angle, clears the asteroid with room to spare,
    // cruises while the view pans after it, then glides back to its corner as the next asteroid arrives
    function shipPass(){
      const s = shipEl.getBoundingClientRect(), a = targetFace.getBoundingClientRect();
      const sx = s.left + s.width / 2, sy = s.top + s.height / 2, ax = a.left + a.width / 2, ay = a.top + a.height / 2, r = a.width / 2;
      const fly = el('div', { class: 'tgShipFly', style: { width: s.width + 'px', left: sx - s.width / 2 + 'px', top: sy - s.height / 2 + 'px' } }); fly.innerHTML = shipEl.innerHTML;
      document.body.append(fly); shipEl.style.transition = 'none'; shipEl.style.opacity = 0;
      const hi = Math.max(s.height * .7, ay - r * 1.55), cruise = Math.min(innerWidth - s.width * .8, ax + r * 1.1);
      const at = (x, y, deg, offset, easing = 'ease-in-out') => ({ transform: `translate(${x - sx}px, ${y - sy}px) rotate(${deg}deg)`, offset, easing });
      const anim = fly.animate([
        at(sx, sy, 0, 0, 'ease-out'),
        at(sx + (ax - sx) * .25, sy - (sy - hi) * .55, -38, .12),          // sharp early turn upward
        at(ax - r * .9, hi, -14, .26),                                     // already above the asteroid's height
        at(ax + r * .2, hi - 8, 0, .36),                                   // sails over it with room to spare
        at(cruise, hi + r * .35, 8, .48),                                  // levels off on the right
        at(cruise - 20, hi + r * .45, 4, .66),                             // cruising while the view pans
        at((cruise + sx) / 2, (hi + sy) / 2 + r * .3, -6, .84),            // the view catches up: ship glides back
        at(sx, sy, 0, 1)], { duration: 2300, fill: 'forwards' });
      Sound.play('tap');
      anim.onfinish = () => { fly.remove(); shipEl.style.opacity = 1; };
    }
    function undo(){ if (!history.length) return; cards = history.pop(); first = null; op = null; work.textContent = ''; paint(); }
    function hint(){ mistakes++; load(); toast(`Try: ${puz.steps[0]}`, 'good', 3000); say(`Try ${puz.steps[0].replace('−', 'minus').replace('×', 'times').replace('÷', 'divided by')}`); }
    newPuzzle();
  },
});
