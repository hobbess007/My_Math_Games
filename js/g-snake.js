/* Math Snake: steer to the food with the right answer. */
'use strict';

function wrongAnswers(ans, n){
  const out = new Set();
  const near = [1, 2, 10, 3, 5, 11, 9, 20];
  let guard = 0;
  while (out.size < n && guard++ < 200){
    const d = pick(near) * (Math.random() < .5 ? -1 : 1);
    const v = ans + d;
    if (v >= 0 && v !== ans) out.add(v);
  }
  while (out.size < n) out.add(ans + out.size + 1);
  return [...out];
}

MMG.games.push({
  id: 'snake', name: 'Math Snake', icon: '🐍', color: '#c9f2c7',
  desc: 'Steer the snake to the food with the right answer.',
  help: 'Solve the problem, then steer the snake to the food with the answer. Swipe on the board, use the arrow buttons, or the arrow keys. Right answers make the snake grow. A wrong answer only shrinks its tail. Eat 10 right answers to win!',
  levels: [['Add & Subtract', 'Only + and −, numbers up to 20'], ['Easy', 'Small numbers, ×2 ×5 ×10, ÷2 ÷3'], ['Medium', 'Two-digit add and subtract, times tables'], ['Hard', 'Bigger numbers, all tables']],
  start(stage, ctx){
    const COLS = 12, ROWS = 8, GOAL = 10;
    const speed = { slow: 650, medium: 460, fast: 330 }[Settings.get('snakeSpeed')] || 650;
    const ops = ctx.level === 1 ? ['add', 'sub'] : enabledOps();
    const mathLevel = Math.max(1, ctx.level - 1);
    let snake, dir, nextDir, foods, prob, score = 0, mistakes = 0, timer = null, running = false;

    const canvas = el('canvas');
    const board = el('div', { class: 'board' }, canvas);
    const promptBox = el('div', { class: 'prompt' });
    const goBtn = el('button', { class: 'go', style: { fontSize: '26px', minWidth: '200px' }, onclick: () => go() }, '▶ Start');
    const arrow = (d, label) => el('button', { style: { fontSize: '32px', minHeight: '68px' }, 'aria-label': label, onpointerdown: e => { e.preventDefault(); turn(d); } }, label);
    const pad = el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3,72px)', gap: '8px' } },
      el('span'), arrow([0, -1], '▲'), el('span'), arrow([-1, 0], '◀'), el('span'), arrow([1, 0], '▶'), el('span'), arrow([0, 1], '▼'), el('span'));
    const side = el('div', { class: 'side' }, promptBox, goBtn, pad);
    stage.append(el('div', { class: 'play' }, board, side));

    const g = canvas.getContext('2d');
    let cs = 40;
    function resize(){
      const r = board.getBoundingClientRect();
      cs = Math.floor(Math.min(r.width / COLS, r.height / ROWS));
      const dpr = window.devicePixelRatio || 1;
      canvas.width = cs * COLS * dpr; canvas.height = cs * ROWS * dpr;
      canvas.style.width = cs * COLS + 'px'; canvas.style.height = cs * ROWS + 'px';
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    const occupied = (x, y) => snake.some(s => s[0] === x && s[1] === y) || foods.some(f => f.x === x && f.y === y);
    function placeFoods(){
      prob = makeProblem(mathLevel, ops);
      promptBox.textContent = `${prob.text} = ?`;
      const values = shuffle([prob.ans, ...wrongAnswers(prob.ans, 2)]);
      foods = [];
      const [hx, hy] = snake[0];
      for (const v of values){
        let x, y, guard = 0;
        do { x = rint(0, COLS - 1); y = rint(0, ROWS - 1); guard++; }
        while (guard < 500 && (occupied(x, y) || Math.abs(x - hx) + Math.abs(y - hy) < 3));
        foods.push({ x, y, v });
      }
    }
    function reset(){
      snake = [[4, 4], [3, 4], [2, 4]]; dir = [1, 0]; nextDir = dir; foods = [];
      placeFoods(); ctx.info(`★ 0 / ${GOAL}`);
    }
    function turn(d){
      if (!running) go();
      if (d[0] === -dir[0] && d[1] === -dir[1]) return;
      nextDir = d;
    }
    function go(){
      if (running) return;
      running = true; goBtn.hidden = true;
      timer = setInterval(step, speed);
    }
    function step(){
      dir = nextDir;
      const h = [(snake[0][0] + dir[0] + COLS) % COLS, (snake[0][1] + dir[1] + ROWS) % ROWS];
      const hitSelf = snake.findIndex(s => s[0] === h[0] && s[1] === h[1]);
      snake.unshift(h);
      if (hitSelf > 0){ snake = snake.slice(0, Math.max(3, hitSelf + 1)); toast('Ouch! Watch your tail', 'try'); Sound.play('bad'); }
      const fi = foods.findIndex(f => f.x === h[0] && f.y === h[1]);
      if (fi >= 0){
        const f = foods[fi];
        if (f.v === prob.ans){
          score++; ctx.info(`★ ${score} / ${GOAL}`);
          Sound.play('eat'); cheer(score % 3 === 0 ? 'great' : 'good');
          if (score >= GOAL){ draw(); stop(); setTimeout(() => ctx.finish(starsFromMistakes(mistakes, 1, 4), `You ate ${GOAL} right answers!`), 700); return; }
          placeFoods();
          return draw(); // grows: keep the tail
        }
        mistakes++; foods.splice(fi, 1);
        toast(`Oops! ${prob.text} = ${prob.ans}`, 'try', 1800); Sound.play('bad');
        snake.pop(); if (snake.length > 2) snake.pop();
        return draw();
      }
      snake.pop();
      draw();
    }
    function stop(){ running = false; clearInterval(timer); }

    function draw(){
      if (!snake) return;
      g.clearRect(0, 0, cs * COLS, cs * ROWS);
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++){
        g.fillStyle = (x + y) % 2 ? '#e8f7d9' : '#dcf0cb'; g.fillRect(x * cs, y * cs, cs, cs);
      }
      for (const f of foods){
        // fruit: round body, stem and leaf
        const cx = f.x * cs + cs / 2, cy = f.y * cs + cs / 2 + cs * .04;
        g.fillStyle = f.color || (f.color = pick(['#e53935', '#fb8c00', '#8e24aa', '#f4511e']));
        g.beginPath(); g.arc(cx, cy, cs * .43, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(cx - cs * .16, cy - cs * .16, cs * .12, 0, 7); g.fill();
        g.strokeStyle = '#5d4037'; g.lineWidth = Math.max(2, cs * .05); g.beginPath(); g.moveTo(cx, cy - cs * .4); g.lineTo(cx + cs * .04, cy - cs * .52); g.stroke();
        g.fillStyle = '#43a047'; g.beginPath(); g.ellipse(cx + cs * .15, cy - cs * .48, cs * .12, cs * .06, -.5, 0, 7); g.fill();
        g.fillStyle = '#fff';
        const s = String(f.v);
        g.font = `700 ${Math.round(cs * (s.length > 3 ? .32 : s.length > 2 ? .4 : .5))}px system-ui, sans-serif`;
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, f.x * cs + cs / 2, f.y * cs + cs / 2 + 1);
      }
      snake.forEach(([x, y], i) => {
        g.fillStyle = i === 0 ? '#1f7a3f' : i % 2 ? '#2fa55a' : '#38b865';
        roundRect(x * cs + 2, y * cs + 2, cs - 4, cs - 4, cs * .18); g.fill();
      });
      const [hx, hy] = snake[0];
      g.fillStyle = '#fff';
      const ex = dir[1] !== 0 ? [.3, .7] : [dir[0] > 0 ? .68 : .32, dir[0] > 0 ? .68 : .32];
      const ey = dir[0] !== 0 ? [.3, .7] : [dir[1] > 0 ? .68 : .32, dir[1] > 0 ? .68 : .32];
      for (let i = 0; i < 2; i++){
        g.beginPath(); g.arc(hx * cs + ex[i] * cs, hy * cs + ey[i] * cs, cs * .11, 0, 7); g.fill();
      }
    }
    function roundRect(x, y, w, h, r){ g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }

    // swipe on the board
    let sx = null, sy = null;
    board.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
    board.addEventListener('pointerup', e => {
      if (sx == null) return;
      const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
      turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
    });
    const keys = e => {
      const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
      if (d){ e.preventDefault(); turn(d); }
    };
    document.addEventListener('keydown', keys);
    const ro = new ResizeObserver(resize); ro.observe(board);
    reset(); resize();
    return () => { stop(); ro.disconnect(); document.removeEventListener('keydown', keys); };
  },
});
