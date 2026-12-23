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
      <g transform="translate(70 500)"><rect x="-26" y="-10" width="52" height="60" rx="10" fill="#8d5524"/><g stroke="#6d4c41" stroke-width="4"><line x1="-12" y1="-10" x2="-18" y2="-50"/><line x1="0" y1="-10" x2="0" y2="-56"/><line x1="12" y1="-10" x2="18" y2="-50"/></g><path d="M-26 -52 l12 -6 l-2 14z M-6 -58 l12 -2 l-6 14z M14 -52 l12 -4 l-6 14z" fill="#e53935"/></g>
    </svg>`;

    // three targets in a row: one for each puzzle. Hit ones keep their arrow.
    const faces = [0, 1, 2].map(() => el('div', { class: 'tgFace wait' }, el('span', null, '?')));
    const targetRow = el('div', { class: 'tgRow' }, ...faces.map(f => el('div', { class: 'tgStand' }, f, el('div', { class: 'tgLegs' }))));
    let targetFace = faces[0];
    const cardRow = el('div', { class: 'tgCards' });
    const opRow = el('div', { class: 'tgOps' });
    const work = el('div', { class: 'tgWork' });
    const tools = el('div', { class: 'tgTools' },
      el('button', { onclick: undo }, '↶ Undo'),
      el('button', { class: 'ghost', onclick: () => load() }, '⟲ Start over'),
      el('button', { class: 'ghost', onclick: hint }, '💡 Hint'));
    const left = el('div', { class: 'tgLeft' }, el('div', { class: 'tgTitle' }, 'Use all the numbers to make the target number'), cardRow, opRow, work, tools);
    stage.append(bg, el('div', { class: 'play tgPlay' }, targetRow, left));

    function newPuzzle(){
      puz = makeTarget(ctx.level); ctx.answer = puz;
      targetFace = faces[round]; targetFace.classList.remove('wait'); targetFace.classList.add('now');
      load(); ctx.info(`Target ${round + 1} / ${ROUNDS}`);
    }
    function stickArrow(face){
      const a = el('div', { class: 'tgStuck', style: { rotate: (rint(-12, 12)) + 'deg' } }); a.innerHTML = ART.arrow; face.append(a);
    }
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
          round++;
          const hitFace = targetFace;
          arrowInto(hitFace);
          setTimeout(() => { stickArrow(hitFace); hitFace.classList.remove('now'); hitFace.classList.add('hit', 'done'); cheerAt = centerOf(targetFace); cheer('great', pick(['Bullseye!', 'Right on target!', 'Perfect shot!'])); }, 480);
          if (round >= ROUNDS) setTimeout(() => ctx.finish(starsFromMistakes(mistakes, 0, 2), `You hit ${ROUNDS} bullseyes!`), 1700);
          else setTimeout(newPuzzle, 1900);
        } else { mistakes++; cheer('try', `That made ${r}. Try another way!`); setTimeout(load, 1600); }
      }
    }
    function undo(){ if (!history.length) return; cards = history.pop(); first = null; op = null; work.textContent = ''; paint(); }
    function hint(){ mistakes++; load(); toast(`Try: ${puz.steps[0]}`, 'good', 3000); say(`Try ${puz.steps[0].replace('−', 'minus').replace('×', 'times').replace('÷', 'divided by')}`); }
    newPuzzle();
  },
});
