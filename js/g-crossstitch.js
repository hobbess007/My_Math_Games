/* Math Cross Stitch: solve each square and stitch it in the color with that answer. */
'use strict';

const an = s => (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s.toLowerCase();

const STITCH_PICS = [
  // Each picture has 3+ colors and no color covers more than about half of it.
  { name: 'Heart', pal: { D: '#9b1b30', R: '#e53935', P: '#ff9ec0' }, rows: [
    '..........', '.DDD..DDD.', 'DPPRDDRRRD', 'DPPPRRRRRD', 'DPPRRRRRRD', 'DPRRRRRRRD', '.DRRRRRRD.', '..DRRRRD..', '...DRRD...', '....DD....'] },
  { name: 'House', pal: { R: '#d84315', G: '#7cb342', Y: '#ffd54f', B: '#42a5f5', D: '#8d5524' }, rows: [
    '....RR....', '...RRRR...', '..RRRRRR..', '.RRRRRRRR.', 'GGGGGGGGGG', '.YYYYYYYY.', '.YBBYYBBY.', '.YBBDDBBY.', '.YYYDDYYY.', '.YYYDDYYY.'] },
  { name: 'Tree', pal: { G: '#2e7d32', L: '#8bc34a', T: '#8d5524' }, rows: [
    '...GLLG...', '..GLLGLG..', '.GLLGGLLG.', '.GGGGLLGG.', 'GLLGGGGLLG', '.GGLLGGGG.', '..GGGGLL..', '....TT....', '....TT....', '..TTTTTT..'] },
  { name: 'Sword', pal: { S: '#607d8b', W: '#b3e5fc', H: '#ffb300', D: '#6d4c41' }, rows: [
    '........SS', '.......SWS', '......SWS.', '.....SWS..', '....SWS...', '.H.SWS....', '..HHS.....', '..DHH.....', '.DD.H.....', 'DD........'] },
  { name: 'Diamond', pal: { N: '#006978', L: '#b2ebf2', C: '#00acc1' }, rows: [
    '..........', '..NNNNNN..', '.NLLCCLLN.', 'NLLCCCCLLN', 'NCCCCCCCCN', '.NCCLLCCN.', '..NCCCCN..', '...NCCN...', '....NN....', '..........'] },
  { name: 'Race car', pal: { R: '#e53935', B: '#81d4fa', W: '#fafafa', K: '#263238' }, rows: [
    '..........', '...RRRR...', '..RBBRBR..', '.RRBBRBBR.', 'RRRRRRRRRR', 'WRWWWWWWRW', 'RRRRRRRRRR', '.KKK..KKK.', '.KWK..KWK.', '.KKK..KKK.'] },
  { name: 'Rocket', pal: { R: '#e53935', W: '#eceff1', B: '#1e88e5', O: '#ff9800' }, rows: [
    '....RR....', '...RWWR...', '...WBBW...', '...WBBW...', '...WWWW...', '..RWWWWR..', '.RRWWWWRR.', '.R.WWWW.R.', '...OOOO...', '...O..O...'] },
  { name: 'Apple', pal: { L: '#558b2f', R: '#e53935', W: '#ffcdd2', D: '#9b1b30' }, rows: [
    '.....L....', '....LLL...', '..RRLRRR..', '.RWWRRRRD.', 'RWWRRRRRDD', 'RWWRRRRDDD', 'RRRRRRRDDD', '.RRRRRDDD.', '..DRRRDD..', '...DD.DD..'] },
  { name: 'Sun', pal: { Y: '#fdd835', O: '#fb8c00', R: '#e53935' }, rows: [
    '....Y.....', '.Y..Y..Y..', '..YOOOOY..', '..OORROO..', 'YYORRRROYY', '..ORRRRO..', '..OOOOOO..', '..Y.OO.Y..', '.Y..Y..Y..', '....Y.....'] },
];

MMG.games.push({
  id: 'stitch', name: 'Math Cross Stitch', icon: '🧵', color: '#ffc6d9',
  desc: 'Solve the squares to stitch a secret picture.',
  help: 'Every color has a number. Pick a color, then tap each square whose answer is that number. Stitch every square to see the picture!',
  levels: [['Easy', 'Answers up to 18, part of the picture is done'], ['Medium', 'Answers up to 60'], ['Hard', 'Answers up to 99, the whole picture']],
  start(stage, ctx){
    const L = ctx.level;
    const pic = pick(STITCH_PICS);
    const ops = enabledOps();
    const letters = Object.keys(pic.pal);
    const [lo, hi] = L === 1 ? [3, 18] : L === 2 ? [10, 60] : [20, 99];
    const targets = {};
    const used = new Set();
    for (const k of letters){ let t; do t = rint(lo, hi); while (used.has(t)); used.add(t); targets[k] = t; }
    const prefill = L === 1 ? .4 : L === 2 ? .25 : 0;
    const cells = [];
    pic.rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === '.') cells.push({ x, y, bg: true });
      else cells.push({ x, y, k: ch, done: false, p: problemFor(targets[ch], L, ops) });
    }));
    // start some squares already stitched, the same share of every color, so no color is ever all done
    for (const k of letters){
      const mine = shuffle(cells.filter(c => c.k === k));
      mine.slice(0, Math.floor(mine.length * prefill)).forEach(c => c.done = true);
    }
    let color = letters[0], mistakes = 0;
    const todo = () => cells.filter(c => !c.bg && !c.done).length;

    const grid = el('div', { class: 'stitchGrid', style: { display: 'grid', gridTemplateColumns: 'repeat(10,1fr)', gap: '3px', background: '#e7dcc4', padding: '6px', borderRadius: '14px' } });
    const board = el('div', { class: 'board' }, grid);
    const swatches = el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '10px', width: '100%', maxWidth: '320px' } });
    const swBtns = {};
    for (const k of letters){
      swBtns[k] = el('button', { style: { flexDirection: 'column', fontSize: '28px', minHeight: '84px' }, onclick: () => { color = k; Sound.play('tap'); paintSwatches(); } },
        el('span', { style: { width: '44px', height: '26px', borderRadius: '8px', background: pic.pal[k], boxShadow: 'inset 0 0 0 2px rgba(0,0,0,.2)' } }), String(targets[k]));
      swatches.append(swBtns[k]);
    }
    const tip = el('div', { class: 'prompt', style: { fontSize: '20px' } }, 'Pick a color, then tap its answers');
    stage.append(el('div', { class: 'play' }, board, el('div', { class: 'side' }, tip, swatches)));

    function paintSwatches(){
      for (const k of letters) swBtns[k].style.outline = k === color ? '5px solid #1e286e' : 'none';
    }
    const nodes = cells.map(c => {
      const n = el('div', { class: 'cell', style: { borderRadius: '6px', aspectRatio: '1', lineHeight: '1.05', textAlign: 'center', padding: '1px' } });
      if (c.bg){ n.style.background = '#fbf6ea'; n.style.boxShadow = 'none'; }
      else n.addEventListener('click', () => tap(c, n));
      return n;
    });
    grid.append(...nodes);
    function paintCell(c, n){
      if (c.bg) return;
      if (c.done){
        n.textContent = '';
        n.style.background = `linear-gradient(45deg,transparent 42%,rgba(255,255,255,.35) 42% 58%,transparent 58%),linear-gradient(-45deg,transparent 42%,rgba(0,0,0,.12) 42% 58%,transparent 58%),${pic.pal[c.k]}`;
        n.style.boxShadow = 'none';
      } else { n.textContent = c.p.text.replace(' ', '').replace(' ', ''); }
    }
    cells.forEach((c, i) => paintCell(c, nodes[i]));
    function tap(c, n){
      if (c.done) return;
      if (c.p.ans === targets[color]){
        c.done = true; paintCell(c, n); pop(n); Sound.play('good');
        const left = todo();
        ctx.info(`${left} left`);
        if (left === 0){
          cheer('great', `You made ${an(pic.name)}!`);
          grid.style.gap = '0'; nodes.forEach(x => x.style.borderRadius = '0');
          setTimeout(() => ctx.finish(starsFromMistakes(mistakes, 1, 4), `You stitched ${an(pic.name)}!`), 1600);
        }
      } else {
        mistakes++; shake(n);
        const other = letters.find(k => targets[k] === c.p.ans);
        toast(other ? 'Not that color' : 'Try again', 'try'); Sound.play('bad');
      }
    }
    function resize(){
      const r = board.getBoundingClientRect();
      const s = Math.floor(Math.min(r.width, r.height) - 40);
      grid.style.width = grid.style.height = s + 'px';
      grid.style.fontSize = Math.max(10, Math.floor(s / 10 * .2)) + 'px';
    }
    const ro = new ResizeObserver(resize); ro.observe(board);
    ctx.cheat = () => cells.forEach((c, i) => { if (!c.bg && !c.done){ color = letters.find(k => targets[k] === c.p.ans); tap(c, nodes[i]); } });
    paintSwatches(); ctx.info(`${todo()} left`);
    return () => ro.disconnect();
  },
});
