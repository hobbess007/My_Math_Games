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
  desc: 'Steer the snake to the apple with the right answer.',
  help: 'Solve the problem, then steer the snake to the apple with the answer. Swipe on the board, use the arrow buttons, or the arrow keys. Right answers make the snake grow. A wrong answer only shrinks its tail. Eat 10 right answers to win!',
  levels: [['Add & Subtract', 'Only + and −, numbers up to 20'], ['Easy', 'Small numbers, ×2 ×5 ×10, ÷2 ÷3'], ['Medium', 'Two-digit add and subtract, times tables'], ['Hard', 'Bigger numbers, all tables']],
  start(stage, ctx){
    const COLS = 12, ROWS = 8, GOAL = 10;
    const speed = { slow: 650, medium: 460, fast: 330 }[Settings.get('snakeSpeed')] || 650;
    const ops = ctx.level === 1 ? ['add', 'sub'] : enabledOps();
    const mathLevel = Math.max(1, ctx.level - 1);
    let snake, dir, nextDir, foods, prob, score = 0, mistakes = 0, timer = null, running = false;

    // Star Shop looks: snake colors and the snowy garden
    const sk = Shop.skin('snake');
    const SC = { blue: ['#0d47a1', '#1e88e5', '#42a5f5', '#bbdefb'], purple: ['#4a148c', '#8e24aa', '#b04cc8', '#e1bee7'], orange: ['#a33a0b', '#f57c00', '#ffa040', '#ffe0b2'] }[sk.color] || ['#1b6e34', '#34b45c', '#3cc466', '#ffe082'];
    const snow = sk.look === 'snow', dragon = sk.look === 'dragon', berry = sk.food === 'berry' && !dragon;
    // Star Shop adventure: a dragon flying through the clouds, collecting gold coins and breathing fire
    if (dragon && !sk.color) SC.splice(0, 4, '#7f1010', '#e53935', '#ef5350', '#ffca28');
    let fire = 0;
    // patterned snakes: each body segment gets its own color
    const RB = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa'];
    const segCol = i => sk.color === 'rainbow' ? RB[i % 6] : sk.color === 'tiger' ? (i % 2 ? '#3e2723' : '#fb8c00') : null;
    if (sk.color === 'rainbow') SC.splice(0, 4, '#4a148c', '#8e24aa', '#ab47bc', '#ffffff');
    if (sk.color === 'tiger') SC.splice(0, 4, '#3e2723', '#fb8c00', '#ffa040', '#ffe0b2');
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
      dir = nextDir; tongue++;
      const h = [(snake[0][0] + dir[0] + COLS) % COLS, (snake[0][1] + dir[1] + ROWS) % ROWS];
      const hitSelf = snake.findIndex(s => s[0] === h[0] && s[1] === h[1]);
      snake.unshift(h);
      if (hitSelf > 0){ snake = snake.slice(0, Math.max(3, hitSelf + 1)); toast('Ouch! Watch your tail', 'try'); Sound.play('bad'); }
      const fi = foods.findIndex(f => f.x === h[0] && f.y === h[1]);
      if (fi >= 0){
        const f = foods[fi];
        if (f.v === prob.ans){
          crunch = { x: f.x * cs + cs / 2, y: f.y * cs + cs / 2, t: 3 }; if (dragon) fire = 3;
          const cr = canvas.getBoundingClientRect(); cheerAt = [cr.left + f.x * cs + cs / 2, cr.top + f.y * cs + cs / 2];
          score++; ctx.info(`★ ${score} / ${GOAL}`);
          Sound.play('eat'); cheer(score % 3 === 0 ? 'great' : 'good');
          if (score >= GOAL){ draw(); stop(); setTimeout(() => ctx.finish(starsFromMistakes(mistakes, 1, 4), dragon ? `Your dragon found ${GOAL} gold coins!` : `You ate ${GOAL} right answers!`), 700); return; }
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

    // garden decorations: flowers and grass tufts on a few squares, fixed for this game
    const deco = [];
    for (let k = 0; k < 14; k++) deco.push({ x: rint(0, COLS - 1), y: rint(0, ROWS - 1), kind: pick(['flower', 'flower', 'tuft']), c: pick(['#fff', '#ffeb3b', '#f8bbd0', '#ce93d8']), dx: Math.random() * .5 + .25, dy: Math.random() * .5 + .25 });
    let crunch = null; // {x, y, t} little burst where food was eaten
    let tongue = 0;
    function draw(){
      if (!snake) return;
      const W = cs * COLS, H = cs * ROWS;
      g.clearRect(0, 0, W, H);
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++){
        g.fillStyle = dragon ? ((x + y) % 2 ? '#a9dcfb' : '#9dd2f7') : snow ? ((x + y) % 2 ? '#f4f9ff' : '#e3f0fc') : ((x + y) % 2 ? '#a5d86e' : '#99cf62'); g.fillRect(x * cs, y * cs, cs, cs);
      }
      for (const d of deco){
        const cx = (d.x + d.dx) * cs, cy = (d.y + d.dy) * cs;
        if (dragon){
          // little puffy clouds drifting in the sky
          g.fillStyle = 'rgba(255,255,255,.85)';
          for (const [a, b, r] of [[-.14, 0, .1], [0, -.05, .13], [.14, 0, .1]]){ g.beginPath(); g.arc(cx + a * cs, cy + b * cs, r * cs, 0, 7); g.fill(); }
        } else if (snow){
          // snowflakes instead of flowers and grass
          g.strokeStyle = '#9cc9f0'; g.lineWidth = Math.max(1.5, cs * .035); g.lineCap = 'round';
          for (let k = 0; k < 3; k++){ const a = k / 3 * Math.PI; g.beginPath(); g.moveTo(cx - Math.cos(a) * cs * .12, cy - Math.sin(a) * cs * .12); g.lineTo(cx + Math.cos(a) * cs * .12, cy + Math.sin(a) * cs * .12); g.stroke(); }
        } else if (d.kind === 'tuft'){
          g.strokeStyle = '#6fae3c'; g.lineWidth = Math.max(2, cs * .05); g.lineCap = 'round';
          for (const a of [-.5, 0, .5]){ g.beginPath(); g.moveTo(cx, cy + cs * .1); g.lineTo(cx + a * cs * .2, cy - cs * .12); g.stroke(); }
        } else {
          g.fillStyle = d.c;
          for (let k = 0; k < 5; k++){ const a = k / 5 * Math.PI * 2; g.beginPath(); g.arc(cx + Math.cos(a) * cs * .07, cy + Math.sin(a) * cs * .07, cs * .055, 0, 7); g.fill(); }
          g.fillStyle = '#ffb300'; g.beginPath(); g.arc(cx, cy, cs * .045, 0, 7); g.fill();
        }
      }
      for (const f of foods){
        // a shiny red apple with the number on it
        const cx = f.x * cs + cs / 2, cy = f.y * cs + cs / 2 + cs * .05;
        g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.ellipse(cx, f.y * cs + cs * .93, cs * .32, cs * .07, 0, 0, 7); g.fill();
        // apple outline: two rounded shoulders with a dip for the stem, a little narrower at the bottom
        const P = (x, y) => [cx + x * cs, cy + y * cs];
        if (dragon){
          // a shiny gold coin with the number on it
          g.fillStyle = '#c79100'; g.beginPath(); g.arc(...P(0, .03), cs * .42, 0, 7); g.fill();
          g.fillStyle = '#ffd54f'; g.beginPath(); g.arc(...P(0, 0), cs * .4, 0, 7); g.fill();
          g.strokeStyle = '#f9a825'; g.lineWidth = Math.max(2, cs * .04); g.beginPath(); g.arc(...P(0, 0), cs * .31, 0, 7); g.stroke();
          g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(...P(-.18, -.2), cs * .07, cs * .12, .6, 0, 7); g.fill();
          g.fillStyle = '#5d3a00'; const s = String(f.v);
          g.font = `800 ${Math.round(cs * (s.length > 3 ? .26 : s.length > 2 ? .32 : .4))}px system-ui, sans-serif`;
          g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, cx, cy + cs * .02);
          continue;
        }
        if (berry){
          // a strawberry: rounded top, pointed bottom, yellow seeds and a green leafy cap
          g.fillStyle = '#e53935'; g.beginPath(); g.moveTo(...P(0, -.30));
          g.bezierCurveTo(...P(-.30, -.42), ...P(-.50, -.18), ...P(-.40, .04));
          g.bezierCurveTo(...P(-.30, .26), ...P(-.10, .42), ...P(0, .46));
          g.bezierCurveTo(...P(.10, .42), ...P(.30, .26), ...P(.40, .04));
          g.bezierCurveTo(...P(.50, -.18), ...P(.30, -.42), ...P(0, -.30)); g.fill();
          g.fillStyle = '#ffeb3b';
          for (const [a, b] of [[-.26, -.12], [.26, -.12], [-.30, .08], [.30, .08], [-.14, .30], [.14, .30], [0, -.18], [-.12, -.24], [.12, -.24]]){ g.beginPath(); g.ellipse(...P(a, b), cs * .025, cs * .04, 0, 0, 7); g.fill(); }
          g.fillStyle = '#43a047'; g.beginPath();
          for (let k = 0; k < 5; k++){ const ang = Math.PI + k / 4 * Math.PI; g.moveTo(...P(0, -.34)); g.lineTo(...P(Math.cos(ang) * .26, -.34 + Math.sin(ang) * .14)); g.lineTo(...P(Math.cos(ang + .3) * .12, -.30)); }
          g.fill();
          g.fillStyle = '#fff'; g.strokeStyle = 'rgba(120,0,0,.6)'; g.lineWidth = Math.max(2, cs * .06); g.lineJoin = 'round';
          const s = String(f.v);
          g.font = `800 ${Math.round(cs * (s.length > 3 ? .3 : s.length > 2 ? .36 : .44))}px system-ui, sans-serif`;
          g.textAlign = 'center'; g.textBaseline = 'middle';
          g.strokeText(s, cx, cy + cs * .06); g.fillText(s, cx, cy + cs * .06);
          continue;
        }
        const gr = g.createRadialGradient(...P(-.16, -.12), cs * .04, ...P(0, .02), cs * .5);
        gr.addColorStop(0, '#ff6f60'); gr.addColorStop(.55, '#d32f2f'); gr.addColorStop(1, '#8e1414');
        g.fillStyle = gr; g.beginPath(); g.moveTo(...P(0, -.30));
        g.bezierCurveTo(...P(-.12, -.42), ...P(-.47, -.42), ...P(-.47, -.08));
        g.bezierCurveTo(...P(-.47, .22), ...P(-.27, .44), ...P(-.13, .42));
        g.bezierCurveTo(...P(-.05, .40), ...P(.05, .40), ...P(.13, .42));
        g.bezierCurveTo(...P(.27, .44), ...P(.47, .22), ...P(.47, -.08));
        g.bezierCurveTo(...P(.47, -.42), ...P(.12, -.42), ...P(0, -.30));
        g.fill();
        g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(...P(-.27, -.16), cs * .06, cs * .12, .5, 0, 7); g.fill();
        g.strokeStyle = '#5d4037'; g.lineWidth = Math.max(2, cs * .065); g.lineCap = 'round';
        g.beginPath(); g.moveTo(...P(0, -.28)); g.quadraticCurveTo(...P(-.01, -.44), ...P(.06, -.52)); g.stroke();
        g.fillStyle = '#43a047'; g.beginPath(); g.moveTo(...P(.03, -.42));
        g.quadraticCurveTo(...P(.16, -.62), ...P(.36, -.5)); g.quadraticCurveTo(...P(.2, -.34), ...P(.03, -.42)); g.fill();
        g.strokeStyle = '#2e7d32'; g.lineWidth = Math.max(1, cs * .025); g.beginPath(); g.moveTo(...P(.05, -.43)); g.lineTo(...P(.3, -.49)); g.stroke();
        g.fillStyle = '#fff'; g.strokeStyle = 'rgba(120,0,0,.55)'; g.lineWidth = Math.max(2, cs * .06); g.lineJoin = 'round';
        const s = String(f.v);
        g.font = `800 ${Math.round(cs * (s.length > 3 ? .3 : s.length > 2 ? .38 : .48))}px system-ui, sans-serif`;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.strokeText(s, cx, cy + cs * .04); g.fillText(s, cx, cy + cs * .04);
      }
      // body: round, joined segments from tail to head, with a light belly stripe
      const near = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
      const c = ([x, y]) => [x * cs + cs / 2, y * cs + cs / 2];
      g.lineCap = 'round';
      for (const [w, col] of [[.8, SC[0]], [.66, SC[1]]]){
        g.strokeStyle = col; g.lineWidth = cs * w;
        for (let i = snake.length - 1; i > 0; i--){
          if (!near(snake[i], snake[i - 1])) continue;
          const [x1, y1] = c(snake[i]), [x2, y2] = c(snake[i - 1]);
          g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
        }
        g.fillStyle = col; for (const sg of snake){ const [x, y] = c(sg); g.beginPath(); g.arc(x, y, cs * w / 2, 0, 7); g.fill(); }
      }
      if (segCol(0)) for (let i = snake.length - 1; i > 0; i--){
        const [x, y] = c(snake[i]); g.fillStyle = segCol(i); g.beginPath(); g.arc(x, y, cs * .33, 0, 7); g.fill();
        if (near(snake[i], snake[i - 1])){ const [x2, y2] = c(snake[i - 1]); g.strokeStyle = segCol(i); g.lineWidth = cs * .66; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x, y); g.lineTo((x + x2) / 2, (y + y2) / 2); g.stroke(); g.lineCap = 'round'; }
      }
      if (!segCol(0)) snake.forEach((sg, i) => { if (i && i % 2 === 0){ const [x, y] = c(sg); g.fillStyle = SC[3]; g.beginPath(); g.arc(x, y, cs * .12, 0, 7); g.fill(); } });
      if (dragon){
        // spikes down the back, and flapping wings behind the head
        g.fillStyle = SC[3];
        snake.forEach((sg, i) => { if (!i) return; const [x, y] = c(sg); g.beginPath(); g.moveTo(x - cs * .12, y - cs * .2); g.lineTo(x, y - cs * .48); g.lineTo(x + cs * .12, y - cs * .2); g.fill(); });
        if (snake[1]){
          const [wx, wy] = c(snake[1]), flap = tongue % 2 ? .55 : .85, qx = -dir[1], qy = dir[0];
          for (const sgn of [-1, 1]){
            // a bat-like wing: out to the tip, then two scallops back to the body
            const W = (a, b) => [wx + qx * sgn * cs * a * flap - dir[0] * cs * b, wy + qy * sgn * cs * a * flap - dir[1] * cs * b];
            g.fillStyle = SC[2]; g.strokeStyle = SC[0]; g.lineWidth = Math.max(2, cs * .05); g.lineJoin = 'round';
            g.beginPath(); g.moveTo(...W(.2, -.25)); g.quadraticCurveTo(...W(1.1, -.3), ...W(1.5, .35));
            g.quadraticCurveTo(...W(1.1, .25), ...W(.95, .7)); g.quadraticCurveTo(...W(.6, .5), ...W(.45, 1)); g.quadraticCurveTo(...W(.3, .7), ...W(.2, .75)); g.closePath(); g.fill(); g.stroke();
            g.beginPath(); g.moveTo(...W(.25, -.15)); g.lineTo(...W(.95, .68)); g.moveTo(...W(.25, -.15)); g.lineTo(...W(.45, .95)); g.stroke();
          }
        }
      }
      // head
      const [hx, hy] = c(snake[0]);
      g.fillStyle = SC[0]; g.beginPath(); g.arc(hx, hy, cs * .47, 0, 7); g.fill();
      g.fillStyle = SC[2]; g.beginPath(); g.arc(hx, hy, cs * .4, 0, 7); g.fill();
      if (dragon){
        // little horns, and fire after a right answer
        const qx = -dir[1], qy = dir[0];
        g.fillStyle = SC[3];
        for (const sgn of [-1, 1]){ const bx = hx - dir[0] * cs * .15 + qx * sgn * cs * .25, by = hy - dir[1] * cs * .15 + qy * sgn * cs * .25; g.beginPath(); g.moveTo(bx - dir[0] * cs * .1, by - dir[1] * cs * .1); g.lineTo(bx - dir[0] * cs * .45 + qx * sgn * cs * .18, by - dir[1] * cs * .45 + qy * sgn * cs * .18); g.lineTo(bx + dir[0] * cs * .1, by + dir[1] * cs * .1); g.fill(); }
        if (fire > 0){
          const len = cs * (1.7 + (3 - fire) * .4);
          for (const [col, wd] of [['rgba(255,112,67,.9)', .5], ['rgba(255,202,40,.95)', .32], ['rgba(255,253,231,.95)', .14]]){
            g.fillStyle = col; g.beginPath(); g.moveTo(hx + dir[0] * cs * .35, hy + dir[1] * cs * .35);
            g.quadraticCurveTo(hx + dir[0] * len * .6 + qx * cs * wd, hy + dir[1] * len * .6 + qy * cs * wd, hx + dir[0] * len, hy + dir[1] * len);
            g.quadraticCurveTo(hx + dir[0] * len * .6 - qx * cs * wd, hy + dir[1] * len * .6 - qy * cs * wd, hx + dir[0] * cs * .35, hy + dir[1] * cs * .35); g.fill();
          }
          fire--;
        }
      } else if (tongue % 4 < 2){
        g.strokeStyle = '#e53935'; g.lineWidth = Math.max(2, cs * .05);
        const tx = hx + dir[0] * cs * .62, ty = hy + dir[1] * cs * .62;
        g.beginPath(); g.moveTo(hx + dir[0] * cs * .4, hy + dir[1] * cs * .4); g.lineTo(tx, ty);
        g.lineTo(tx + (dir[0] * .12 + dir[1] * .1) * cs, ty + (dir[1] * .12 + dir[0] * .1) * cs);
        g.moveTo(tx, ty); g.lineTo(tx + (dir[0] * .12 - dir[1] * .1) * cs, ty + (dir[1] * .12 - dir[0] * .1) * cs); g.stroke();
      }
      const px = -dir[1], py = dir[0];
      for (const sgn of [-1, 1]){
        const ex = hx + dir[0] * cs * .12 + px * sgn * cs * .18, ey = hy + dir[1] * cs * .12 + py * sgn * cs * .18;
        g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, cs * .12, 0, 7); g.fill();
        g.fillStyle = '#222'; g.beginPath(); g.arc(ex + dir[0] * cs * .04, ey + dir[1] * cs * .04, cs * .06, 0, 7); g.fill();
      }
      if (crunch && crunch.t > 0){
        const k = 1 - crunch.t / 3;
        g.fillStyle = `rgba(255,214,0,${crunch.t / 3})`;
        for (let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2; g.beginPath(); g.arc(crunch.x + Math.cos(a) * cs * (.3 + k * .5), crunch.y + Math.sin(a) * cs * (.3 + k * .5), cs * .08, 0, 7); g.fill(); }
        crunch.t--;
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
