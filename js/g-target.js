/* Target Number: combine all the numbers to hit the target. */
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
  help: 'Tap a number, tap an operation, then tap another number. They join into a new number. Keep going until you use every number. Can you make the target? Undo takes back a step. 3 puzzles per round.',
  levels: [['Easy', '3 numbers, + and −'], ['Medium', '4 numbers, + − ×'], ['Hard', '4 numbers, all operations']],
  start(stage, ctx){
    const ROUNDS = 3;
    let round = 0, mistakes = 0, puz, cards, history, first, op;
    const targetBox = el('div', { class: 'tgt' });
    const cardRow = el('div', { style: { display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center' } });
    const opRow = el('div', { style: { display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' } });
    const work = el('div', { style: { fontSize: '22px', color: '#6a6f94', minHeight: '30px', textAlign: 'center' } });
    const board = el('div', { class: 'board', style: { flexDirection: 'column', gap: '22px' } },
      el('div', { style: { fontSize: '22px', fontWeight: 700 } }, 'Hit the target'), targetBox, cardRow, opRow, work);
    const undoBtn = el('button', { onclick: undo, style: { width: '100%', maxWidth: '300px' } }, '↶ Undo');
    const resetBtn = el('button', { class: 'ghost', onclick: () => { load(true); }, style: { width: '100%', maxWidth: '300px' } }, 'Start over');
    const hintBtn = el('button', { class: 'ghost', onclick: hint, style: { width: '100%', maxWidth: '300px' } }, '💡 Hint');
    stage.append(el('div', { class: 'play' }, board, el('div', { class: 'side' }, undoBtn, resetBtn, hintBtn)));

    function newPuzzle(){ puz = makeTarget(ctx.level); ctx.answer = puz; load(false); ctx.info(`Puzzle ${round + 1} / ${ROUNDS}`); }
    function load(keep){
      cards = puz.nums.map((v, i) => ({ v, id: i })); history = []; first = null; op = null;
      work.textContent = keep ? '' : '';
      targetBox.replaceChildren(el('span', null, String(puz.target))); paint();
    }
    function paint(){
      cardRow.innerHTML = '';
      for (const c of cards){
        cardRow.append(el('button', { class: 'numCard' + (first === c ? ' on' : ''), style: { fontSize: '40px', minWidth: '96px', minHeight: '96px', borderRadius: '22px' }, onclick: () => tapCard(c) }, String(c.v)));
      }
      opRow.innerHTML = '';
      for (const k of puz.ops) opRow.append(el('button', { style: { fontSize: '36px', minWidth: '80px', background: op === k ? '#bfe0ff' : '#f3f3f7' }, onclick: () => { if (first){ op = k; Sound.play('tap'); paint(); } else toast('Pick a number first', 'good'); } }, OPS[k].sym));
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
      const nc = { v: r, id: Math.random() };
      cards = cards.filter(x => x !== first && x !== c); cards.push(nc);
      work.textContent = `${a} ${OPS[op].sym} ${b} = ${r}`;
      first = null; op = null; paint();
      if (cards.length === 1){
        if (r === puz.target){
          round++; cheer('great', pick(['Bullseye!', 'Right on target!', 'Perfect shot!'])); arrowInto(targetBox);
          if (round >= ROUNDS) setTimeout(() => ctx.finish(starsFromMistakes(mistakes, 0, 2), `You hit ${ROUNDS} targets!`), 900);
          else setTimeout(newPuzzle, 1300);
        } else { mistakes++; cheer('try', `That made ${r}. Try another way!`); setTimeout(() => load(true), 1600); }
      }
    }
    function undo(){ if (!history.length) return; cards = history.pop(); first = null; op = null; work.textContent = ''; paint(); }
    function hint(){ mistakes++; load(true); toast(`Try: ${puz.steps[0]}`, 'good', 3000); say(`Try ${puz.steps[0].replace('−', 'minus').replace('×', 'times').replace('÷', 'divided by')}`); }
    newPuzzle();
  },
});
