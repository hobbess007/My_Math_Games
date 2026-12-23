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

// Star Shop picture pack: three more pictures to stitch
const STITCH_PACK = [
  { name: 'Dinosaur', pal: { G: '#43a047', D: '#1b5e20', Y: '#fdd835', W: '#fafafa' }, rows: [
    '......GGG.', '.....GWGGG', '.....GGGGG', '.....GGDD.', 'D...GGGG..', 'DD.GGYGGG.', '.DGGYYGGG.', '..GGGYGGG.', '...GD..GD.', '...DD..DD.'] },
  { name: 'Robot', pal: { S: '#90a4ae', D: '#455a64', Y: '#ffeb3b', R: '#e53935' }, rows: [
    '....RR....', '....DD....', '..SSSSSS..', '..SYSSYS..', '..SSDDSS..', '.DSSSSSSD.', 'D.SRSSRS.D', '..SSSSSS..', '..DD..DD..', '..DD..DD..'] },
  { name: 'Castle', pal: { G: '#9e9e9e', D: '#616161', B: '#8d5524', F: '#e53935' }, rows: [
    '.F......F.', '.G......G.', 'G.G.GG.G.G', 'GGGGGGGGGG', 'GGDGGGGDGG', 'GGGGGGGGGG', 'GGGGBBGGGG', 'GGGBBBBGGG', 'DGGBBBBGGD', 'DDDBBBBDDD'] },
];

MMG.games.push({
  id: 'stitch', name: 'Math Cross Stitch', icon: '🧵', color: '#ffc6d9',
  desc: 'Solve the squares to stitch a secret picture.',
  help: 'Every color has a number. Pick a color, then tap each square whose answer is that number. Stitch every square to see the picture!',
  levels: [['Easy', 'Answers up to 18, part of the picture is done'], ['Medium', 'Answers up to 60'], ['Hard', 'Answers up to 99, the whole picture']],
  start(stage, ctx){
    const L = ctx.level;
    const sk = Shop.skin('stitch'), gold = sk.thread === 'gold';
    // Star Shop adventure: stitching on the night sky, every stitch lights up, and a finished picture sets off fireworks
    const night = sk.look === 'stars';
    const pic = pick(sk.pics === 'pack' ? STITCH_PACK : STITCH_PICS);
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
    // a round wooden embroidery hoop holds the fabric
    const hoop = el('div', { class: 'csHoop' }, el('div', { class: 'csClasp' }), grid);
    const board = el('div', { class: 'board' }, hoop);
    const needle = el('div', { class: 'csNeedle' });
    needle.innerHTML = '<svg viewBox="0 0 120 120"><path d="M14 106 L100 20" stroke="#90a4ae" stroke-width="6" stroke-linecap="round"/><path d="M14 106 L100 20" stroke="#eceff1" stroke-width="2" stroke-linecap="round"/><ellipse cx="94" cy="26" rx="4" ry="9" transform="rotate(45 94 26)" fill="none" stroke="#78909c" stroke-width="3"/><path class="thr" d="M94 26 C120 40 96 70 116 96" fill="none" stroke-width="4" stroke-linecap="round"/></svg>';
    const swatches = el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '10px', width: '100%', maxWidth: '320px' } });
    const swBtns = {};
    for (const k of letters){
      // each color is a spool of thread
      const spool = el('span', { class: 'csSpool' });
      spool.innerHTML = `<svg viewBox="0 0 60 44"><rect x="4" y="2" width="52" height="7" rx="3" fill="#c4935a"/><rect x="4" y="35" width="52" height="7" rx="3" fill="#c4935a"/><rect x="10" y="9" width="40" height="26" fill="${pic.pal[k]}"/><path d="M10 15H50M10 21H50M10 27H50" stroke="rgba(0,0,0,.18)" stroke-width="2"/><path d="M10 12H50" stroke="rgba(255,255,255,.35)" stroke-width="2"/></svg>`;
      swBtns[k] = el('button', { class: 'csSw', style: { flexDirection: 'column', fontSize: '28px', minHeight: '92px' }, onclick: () => { color = k; Sound.play('tap'); paintSwatches(); needleColor(); } },
        spool, String(targets[k]));
      swatches.append(swBtns[k]);
    }
    const tip = el('div', { class: 'prompt', style: { fontSize: '20px' } }, night ? 'Pick a color, then tap its answers to light up the stars' : 'Pick a color, then tap its answers');
    // sewing table odds and ends around the edges
    const table = el('div', { class: 'scene csTable' });
    table.innerHTML = `<div class="csTape"></div>
      <svg class="csBtn1" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#ef5350"/><circle cx="20" cy="20" r="13" fill="none" stroke="rgba(0,0,0,.15)" stroke-width="2"/><g fill="#b71c1c"><circle cx="15" cy="15" r="3"/><circle cx="25" cy="15" r="3"/><circle cx="15" cy="25" r="3"/><circle cx="25" cy="25" r="3"/></g></svg>
      <svg class="csBtn2" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#42a5f5"/><g fill="#0d47a1"><circle cx="16" cy="20" r="3"/><circle cx="24" cy="20" r="3"/></g></svg>
      <svg class="csBtn3" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#ffca28"/><g fill="#e65100"><circle cx="15" cy="15" r="3"/><circle cx="25" cy="15" r="3"/><circle cx="15" cy="25" r="3"/><circle cx="25" cy="25" r="3"/></g></svg>
      <svg class="csCushion" viewBox="0 0 100 90"><ellipse cx="50" cy="56" rx="44" ry="30" fill="#e53935"/><path d="M50 26 V86 M14 44 Q50 70 86 44" stroke="#b71c1c" stroke-width="3" fill="none"/><path d="M40 28 l10 -10 l10 10 l-10 4z" fill="#43a047"/><g stroke="#90a4ae" stroke-width="3"><line x1="30" y1="40" x2="22" y2="10"/><line x1="66" y1="42" x2="78" y2="12"/></g><circle cx="22" cy="10" r="5" fill="#ffd600"/><circle cx="78" cy="12" r="5" fill="#1e88e5"/></svg>
      <svg class="csScissors" viewBox="0 0 120 70"><g fill="none" stroke="#e91e63" stroke-width="8"><circle cx="20" cy="18" r="13"/><circle cx="20" cy="52" r="13"/></g><path d="M31 24 L112 44 L108 48 L30 30Z M31 46 L112 26 L108 22 L30 40Z" fill="#b0bec5" stroke="#78909c" stroke-width="2"/><circle cx="62" cy="35" r="4" fill="#546e7a"/></svg>`;
    stage.append(table, needle);
    stage.append(el('div', { class: 'play' }, board, el('div', { class: 'side' }, tip, swatches)));
    function needleColor(){ needle.querySelector('.thr').setAttribute('stroke', pic.pal[color]); }
    function needleTo(n){
      const r = n.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      needle.style.transform = `translate(${r.left - sr.left + r.width * .5}px, ${r.top - sr.top + r.height * .5 - 70}px)`;
    }

    function paintSwatches(){
      for (const k of letters) swBtns[k].style.outline = k === color ? (night ? '3px solid #ffeb3b' : '5px solid #1e286e') : 'none';
    }
    const nodes = cells.map(c => {
      const n = el('div', { class: 'cell', style: { borderRadius: '6px', aspectRatio: '1', lineHeight: '1.05', textAlign: 'center', padding: '1px' } });
      if (c.bg){ n.style.background = night ? '#0b1530' : '#fbf6ea'; n.style.boxShadow = 'none'; }
      else n.addEventListener('click', () => tap(c, n));
      return n;
    });
    grid.append(...nodes);
    function paintCell(c, n){
      if (c.bg) return;
      if (c.done){
        // a real cross stitch: two strands of thread crossing in an X
        n.textContent = '';
        const col = pic.pal[c.k];
        n.innerHTML = `<svg viewBox="0 0 20 20" class="csX"><g stroke-linecap="round"><path d="M3 3 L17 17" stroke="${gold ? '#ffc107' : 'rgba(0,0,0,.25)'}" stroke-width="6.5"/><path d="M3 3 L17 17" stroke="${col}" stroke-width="5"/><path d="M17 3 L3 17" stroke="${gold ? '#ffc107' : 'rgba(0,0,0,.25)'}" stroke-width="6.5"/><path d="M17 3 L3 17" stroke="${col}" stroke-width="5"/><path d="M5 4.5 L15.5 15" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/><path d="M15 4.5 L4.5 15" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/></g></svg>`;
        n.style.background = 'transparent'; n.classList.add('csDone');
        n.style.boxShadow = 'none';
      } else {
        // first number, then the rest; on phones the rest drops to a second line so it fits the bigger square
        const t = c.p.text, i = t.indexOf(' ');
        if (!isPhone()) n.textContent = t.replace(' ', '').replace(' ', '');
        else { n.textContent = ''; n.append(t.slice(0, i), el('span', { class: 'csRest' }, t.slice(i).replace(/ /g, ''))); }
      }
    }
    cells.forEach((c, i) => paintCell(c, nodes[i]));
    function tap(c, n){
      if (c.done) return;
      if (c.p.ans === targets[color]){
        c.done = true; paintCell(c, n); needleTo(n); n.classList.add('csNew'); Sound.play('good');
        const left = todo();
        ctx.info(`${left} left`);
        if (left === 0){
          cheer('great', `You made ${an(pic.name)}!`);
          grid.style.gap = '0'; nodes.forEach(x => x.style.borderRadius = '0');
          hoop.classList.add('csWin'); needle.style.opacity = 0;
          if (night) for (let i = 0; i < 8; i++) setTimeout(() => {
            const f = el('div', { class: 'advBoom', style: { left: rint(8, 88) + '%', top: rint(10, 70) + '%', color: pick(['#ff4081', '#40c4ff', '#ffeb3b', '#69f0ae', '#e040fb']) } });
            for (let k = 0; k < 12; k++) f.append(el('i', { style: { transform: `rotate(${k * 30}deg)` } }));
            stage.append(f); Sound.play('tap'); setTimeout(() => f.remove(), 1400);
          }, i * 220);
          setTimeout(() => ctx.finish(starsFromMistakes(mistakes, 1, 4), `You stitched ${an(pic.name)}!`), night ? 2600 : 1600);
        }
      } else {
        mistakes++; shake(n);
        const other = letters.find(k => targets[k] === c.p.ans);
        toast(other ? 'Not that color' : 'Try again', 'try'); Sound.play('bad');
      }
    }
    function resize(){
      const r = board.getBoundingClientRect();
      if (isPhone()){
        // phones: a square frame that fills the space, so every answer is big enough to read and tap
        const d = Math.floor(Math.min(r.width - 12, r.height - 12));
        hoop.style.width = hoop.style.height = d + 'px';
        const s = d - 10;
        grid.style.width = grid.style.height = s + 'px';
        grid.style.fontSize = Math.max(12, Math.floor(s / 10 * .36)) + 'px';
        return;
      }
      const d = Math.floor(Math.min(r.width - 60, r.height - 90));
      hoop.style.width = hoop.style.height = d + 'px';
      const s = Math.floor(d * .7);
      grid.style.width = grid.style.height = s + 'px';
      grid.style.fontSize = Math.max(11, Math.floor(s / 10 * .25)) + 'px';
    }
    const ro = new ResizeObserver(resize); ro.observe(board);
    ctx.cheat = () => cells.forEach((c, i) => { if (!c.bg && !c.done){ color = letters.find(k => targets[k] === c.p.ans); tap(c, nodes[i]); } });
    paintSwatches(); needleColor(); ctx.info(`${todo()} left`);
    return () => ro.disconnect();
  },
});
