/* Monster Maker: build a monster one part at a time. Each part shows a number,
   and you pick it by finding two numbers that multiply to make that number. */
'use strict';

const MonsterArt = (() => {
  /* ---------- colors ---------- */
  const mix = (hex, to, t) => { const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
    const c = [16, 8, 0].map(s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t));
    return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };
  const light = (h, t = .4) => mix(h, '#ffffff', t), dark = (h, t = .4) => mix(h, '#000000', t);
  let uid = 0;
  // every picture gets its own shading ids, so many monsters can sit on one page
  const hue = hex => { const v = [16, 8, 0].map(k => ((parseInt(hex.slice(1), 16) >> k) & 255) / 255), mx = Math.max(...v), mn = Math.min(...v), d = mx - mn;
    if (!d) return 0; const [r, g, b] = v; return ((mx === r ? (g - b) / d + 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60) % 360; };
  // light from the top left; blur the shape's outline into a soft bump, then light it (makes every part look rounded, like clay)
  const clay = (id, sd, sc) => `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation="${sd}" result="b"/>
    <feDiffuseLighting in="b" surfaceScale="${sc}" diffuseConstant="1.15" lighting-color="#fff" result="d"><feDistantLight azimuth="235" elevation="50"/></feDiffuseLighting>
    <feSpecularLighting in="b" surfaceScale="${sc}" specularConstant=".6" specularExponent="16" lighting-color="#fff" result="s"><feDistantLight azimuth="235" elevation="50"/></feSpecularLighting>
    <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1.05" k2="0" k3="0" k4="0" result="m"/>
    <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
    <feComposite in="m" in2="s2" operator="arithmetic" k2="1" k3=".75" result="o"/>
    <feComposite in="o" in2="SourceAlpha" operator="in"/></filter>`;
  function defs(skin){
    const n = ++uid, rg = (id, a, b, c) => `<radialGradient id="${id}${n}" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
    const G = { n, skin, o: dark(skin, .5), hl: light(skin, .45), lo: dark(skin, .2) };
    const grads = { sk: [light(skin, .4), skin, dark(skin, .3)], mt: ['#f4f7fa', '#a9b6c2', '#5d6b78'], wt: ['#ffffff', '#eef0f6', '#b9bccc'],
      rd: ['#ff8a80', '#e53935', '#8e1b1b'], yl: ['#fff59d', '#fdd835', '#b28704'], pk: ['#ffc1d6', '#f06292', '#a12358'],
      bk: ['#5a5a6e', '#1e1e2c', '#000000'], ir: (hue(skin) < 70 || hue(skin) > 290) ? ['#b9f6ca', '#26a69a', '#004d40'] : ['#fff3b0', '#ffa726', '#8d4a00'], tl: ['#a7ffeb', '#1de9b6', '#00796b'], or: ['#ffcc80', '#ff7043', '#a33a0b'], iv: ['#fffde7', '#f5e6c4', '#b8a27a'] };
    let s = '<defs>';
    for (const [k, v] of Object.entries(grads)){ s += rg(k, ...v); G[k] = `url(#${k}${n})`; }
    s += `<filter id="ds${n}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#1e1e3c" flood-opacity=".28"/></filter>${clay('cb' + n, 14, 6)}${clay('cs' + n, 5, 4)}</defs>`;
    G.defs = s; G.ds = `url(#ds${n})`; G.cb = `url(#cb${n})`; G.cs = `url(#cs${n})`;
    return G;
  }
  // a rounded tube with a dark edge and a shiny top, for arms, legs and stalks
  const tube = (G, d, w, fill = G.skin, edge = G.o, shine = G.hl) =>
    `<path d="${d}" fill="none" stroke="${edge}" stroke-width="${w + 5}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${shine}" stroke-width="${Math.max(3, w * .28)}" stroke-linecap="round" stroke-linejoin="round" opacity=".55" transform="translate(-${w * .16} -${w * .18})"/>`;
  const eyeball = (G, x, y, r, px = 0, py = 0) => { const X = x + px * .8, Y = y + py * .8;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${G.wt}" stroke="${G.o}" stroke-width="2.5"/><path d="M${x - r * .92} ${y - r * .2} A${r} ${r} 0 0 1 ${x + r * .92} ${y - r * .2} A${r * 1.1} ${r * .8} 0 0 0 ${x - r * .92} ${y - r * .2}Z" fill="${G.o}" opacity=".18"/>` +
    `<g class="mmPupil"><circle cx="${X}" cy="${Y}" r="${r * .6}" fill="${G.ir}"/><circle cx="${X}" cy="${Y}" r="${r * .33}" fill="#140b1f"/>` +
    `<ellipse cx="${X - r * .24}" cy="${Y - r * .26}" rx="${r * .2}" ry="${r * .16}" fill="#fff"/><circle cx="${X + r * .22}" cy="${Y + r * .2}" r="${r * .08}" fill="#fff" opacity=".85"/></g>`; };

  /* ---------- the parts ----------
     Bodies give the joints (neck, shoulders, hips). Heads give where the eyes and mouth go.
     Arms and legs are drawn for the right side and mirrored for the left; they give where
     the hand or foot joins. So any part fits any other part. */
  const BODY = [
    { id: 'blob', name: 'Blobby body', skin: '#5ccf6a', neck: [200, 215], sh: [[118, 262], [282, 262]], hip: [[152, 362], [248, 362]],
      draw: G => `<ellipse cx="200" cy="290" rx="95" ry="85" fill="${G.sk}" stroke="${G.o}" stroke-width="3.5"/><ellipse cx="200" cy="308" rx="56" ry="44" fill="${G.hl}" opacity=".75"/>
        <circle cx="200" cy="318" r="5" fill="${G.o}" opacity=".5"/>` },
    { id: 'pear', name: 'Pear body', skin: '#9c6ade', neck: [200, 208], sh: [[142, 252], [258, 252]], hip: [[160, 370], [240, 370]],
      draw: G => `<path d="M200 200 C152 200 142 240 136 270 C120 320 98 362 140 377 L260 377 C302 362 280 320 264 270 C258 240 248 200 200 200Z" fill="${G.sk}" stroke="${G.o}" stroke-width="3.5"/>
        ${[[168, 300, 11], [232, 330, 14], [190, 350, 8], [226, 262, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${G.lo}" opacity=".7"/>`).join('')}` },
    { id: 'box', name: 'Boxy body', skin: '#ff9f43', neck: [200, 210], sh: [[114, 248], [286, 248]], hip: [[152, 364], [248, 364]],
      draw: G => `<rect x="110" y="205" width="180" height="162" rx="32" fill="${G.sk}" stroke="${G.o}" stroke-width="3.5"/>
        <path d="M114 268 H286 M114 306 H286" stroke="${G.lo}" stroke-width="10" opacity=".55"/><rect x="170" y="318" width="60" height="34" rx="10" fill="${G.hl}" opacity=".8"/>` },
    { id: 'fuzz', name: 'Fuzzy body', skin: '#4aa3f0', neck: [200, 205], sh: [[120, 255], [280, 255]], hip: [[156, 372], [244, 372]],
      draw: G => { let p = ''; for (let i = 0; i < 44; i++){ const a = i / 44 * Math.PI * 2, r = i % 2 ? 90 : 104; p += `${i ? 'L' : 'M'}${(200 + Math.cos(a) * r).toFixed(1)} ${(290 + Math.sin(a) * r * .95).toFixed(1)} `; }
        return `<path d="${p}Z" fill="${G.sk}" stroke="${G.o}" stroke-width="3.5" stroke-linejoin="round"/><ellipse cx="200" cy="305" rx="50" ry="44" fill="${G.hl}" opacity=".7"/>`; } },
    { id: 'worm', name: 'Bumpy body', skin: '#ff7eb6', neck: [200, 196], sh: [[146, 280], [254, 280]], hip: [[166, 398], [234, 398]],
      draw: G => [[200, 360, 58], [200, 298, 64], [200, 240, 54]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${G.sk}" stroke="${G.o}" stroke-width="3.5"/><ellipse cx="${x - r * .3}" cy="${y - r * .35}" rx="${r * .35}" ry="${r * .22}" fill="#fff" opacity=".35"/>`).join('') },
    { id: 'star', wild: 1, name: 'Star body', skin: '#ffc93c', neck: [200, 212], sh: [[114, 262], [286, 262]], hip: [[152, 372], [248, 372]],
      draw: G => { let p = ''; for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 62 : 112; p += `${i ? 'L' : 'M'}${(200 + Math.cos(a) * r).toFixed(1)} ${(298 + Math.sin(a) * r).toFixed(1)} `; }
        return `<path d="${p}Z" fill="${G.sk}" stroke="${G.sk}" stroke-width="26" stroke-linejoin="round"/><path d="${p}Z" fill="none" stroke="${G.o}" stroke-width="3.5" stroke-linejoin="round" transform="translate(200 298) scale(1.11) translate(-200 -298)"/>`; } },
    // Star Shop sets
    { id: 'robot', set: 'robot', name: 'Robot body', skin: '#a9b6c2', neck: [200, 205], sh: [[116, 250], [284, 250]], hip: [[156, 368], [244, 368]],
      draw: G => `<rect x="112" y="200" width="176" height="170" rx="16" fill="${G.mt}" stroke="#37474f" stroke-width="5"/>
        <rect x="140" y="232" width="120" height="80" rx="10" fill="#263238" stroke="#37474f" stroke-width="4"/>
        ${[[160, 255, '#ff5252'], [190, 255, '#ffd740'], [220, 255, '#69f0ae']].map(([x, y, c]) => `<circle class="mmBlinkLight" cx="${x}" cy="${y}" r="8" fill="${c}"/>`).join('')}
        <path d="M152 290 H248" stroke="#4fc3f7" stroke-width="5" stroke-dasharray="10 6"/>
        ${[[124, 212], [276, 212], [124, 358], [276, 358]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#78909c" stroke="#37474f" stroke-width="2"/>`).join('')}` },
    { id: 'shell', set: 'sea', name: 'Shell body', skin: '#2ec4b6', neck: [200, 205], sh: [[120, 262], [280, 262]], hip: [[158, 370], [242, 370]],
      draw: G => `<ellipse cx="200" cy="292" rx="92" ry="86" fill="${G.sk}" stroke="${G.o}" stroke-width="3.5"/>
        <path d="M200 292 m0 -6 a6 6 0 1 1 -6 6 a14 14 0 1 1 14 14 a26 26 0 1 1 -26 -26 a42 42 0 1 1 42 42 a60 60 0 1 1 -60 -60" fill="none" stroke="${G.o}" stroke-width="3.5" opacity=".6"/>` },
  ];
  const HEAD = [
    { id: 'round', name: 'Round head', eyes: [0, -88], ew: 90, mouth: [0, -40], mw: 60,
      draw: G => `<circle cx="-62" cy="-92" r="18" fill="${G.sk}" stroke="${G.o}" stroke-width="3"/><circle cx="62" cy="-92" r="18" fill="${G.sk}" stroke="${G.o}" stroke-width="3"/>
        <circle cx="0" cy="-72" r="70" fill="${G.sk}" stroke="${G.o}" stroke-width="3.5"/>` },
    { id: 'wide', name: 'Wide head', eyes: [0, -66], ew: 130, mouth: [0, -30], mw: 90,
      draw: G => `<ellipse cx="0" cy="-56" rx="100" ry="56" fill="${G.sk}" stroke="${G.o}" stroke-width="3.5"/>` },
    { id: 'cone', name: 'Pointy head', eyes: [0, -62], ew: 80, mouth: [0, -24], mw: 56,
      draw: G => `<path d="M-64 0 Q-76 -62 0 -160 Q76 -62 64 0 Z" fill="${G.sk}" stroke="${G.o}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M-40 -100 Q0 -112 40 -100 M-26 -128 Q0 -136 26 -128" stroke="${G.lo}" stroke-width="7" fill="none" opacity=".6"/><circle cx="0" cy="-166" r="10" fill="${G.yl}" stroke="${G.o}" stroke-width="3"/>` },
    { id: 'square', name: 'Square head', eyes: [0, -84], ew: 110, mouth: [0, -36], mw: 76,
      draw: G => `<rect x="-72" y="-138" width="144" height="138" rx="24" fill="${G.sk}" stroke="${G.o}" stroke-width="3.5"/>
        <path d="M-40 -138 Q-30 -160 -16 -140 Q-4 -166 8 -140 Q22 -162 34 -138" fill="${G.sk}" stroke="${G.o}" stroke-width="3" stroke-linejoin="round"/>` },
    { id: 'bean', name: 'Tall head', eyes: [0, -104], ew: 76, mouth: [0, -48], mw: 52,
      draw: G => `<ellipse cx="0" cy="-80" rx="54" ry="82" fill="${G.sk}" stroke="${G.o}" stroke-width="3.5"/><ellipse cx="-22" cy="-128" rx="16" ry="10" fill="#fff" opacity=".35"/>` },
    { id: 'horns', name: 'Horned head', eyes: [0, -72], ew: 96, mouth: [0, -32], mw: 64,
      draw: G => `<path d="M-40 -100 Q-90 -120 -78 -172 Q-64 -136 -24 -120Z M40 -100 Q90 -120 78 -172 Q64 -136 24 -120Z" fill="${G.iv}" stroke="${G.o}" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="0" cy="-64" r="64" fill="${G.sk}" stroke="${G.o}" stroke-width="3.5"/>` },
    { id: 'shroom', wild: 1, name: 'Mushroom head', eyes: [0, -48], ew: 84, mouth: [0, -16], mw: 50,
      draw: G => `<rect x="-54" y="-100" width="108" height="100" rx="42" fill="${G.iv}" stroke="${G.o}" stroke-width="3.5"/>
        <path d="M-104 -80 Q-108 -186 0 -188 Q108 -186 104 -80 Q0 -60 -104 -80Z" fill="${G.sk}" stroke="${G.o}" stroke-width="3.5" stroke-linejoin="round"/>
        ${[[-56, -132, 17], [8, -156, 21], [60, -114, 14], [-14, -104, 10], [80, -150, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fffdf5" opacity=".92"/>`).join('')}` },
    { id: 'tv', set: 'robot', name: 'TV head', eyes: [0, -78], ew: 100, mouth: [0, -36], mw: 70,
      draw: G => `<path d="M-30 -132 L-54 -176 M30 -132 L54 -176" stroke="#37474f" stroke-width="5"/><circle class="mmBlinkLight" cx="-54" cy="-178" r="8" fill="#ff5252"/><circle class="mmBlinkLight" cx="54" cy="-178" r="8" fill="#69f0ae" style="animation-delay:-.6s"/>
        <rect x="-82" y="-134" width="164" height="134" rx="18" fill="${G.mt}" stroke="#37474f" stroke-width="5"/><rect x="-66" y="-120" width="132" height="106" rx="14" fill="#b3e5fc" stroke="#37474f" stroke-width="4"/>` },
    { id: 'fish', set: 'sea', name: 'Fishy head', eyes: [0, -76], ew: 100, mouth: [0, -32], mw: 64,
      draw: G => `<path d="M-30 -126 Q0 -186 30 -126Z" fill="${G.or}" stroke="${G.o}" stroke-width="3"/><path d="M-70 -64 L-104 -94 L-100 -40Z M70 -64 L104 -94 L100 -40Z" fill="${G.or}" stroke="${G.o}" stroke-width="3" stroke-linejoin="round"/>
        <ellipse cx="0" cy="-66" rx="78" ry="66" fill="${G.sk}" stroke="${G.o}" stroke-width="3.5"/>${[[-30, -110], [26, -116], [44, -26], [-48, -30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${G.hl}"/>`).join('')}` },
  ];
  const EYES = [
    { id: 'one', name: 'One big eye', draw: (G, w) => eyeball(G, 0, 0, Math.min(40, w * .36), 4, 3) },
    { id: 'googly', name: 'Googly eyes', draw: (G, w) => eyeball(G, -w * .24, 0, 24, -5, 6) + eyeball(G, w * .24, -2, 26, 6, -4) },
    { id: 'three', name: 'Three eyes', draw: (G, w) => eyeball(G, -w * .32, 4, 16, 2, 2) + eyeball(G, 0, -10, 19, 2, 2) + eyeball(G, w * .32, 4, 16, 2, 2) },
    { id: 'stalks', name: 'Eye stalks', draw: (G, w) => tube(G, `M${-w * .16} 6 Q${-w * .2} -30 ${-w * .32} -52`, 9) + tube(G, `M${w * .16} 6 Q${w * .2} -30 ${w * .32} -52`, 9) + eyeball(G, -w * .32, -58, 17, 0, -3) + eyeball(G, w * .32, -58, 17, 0, -3) },
    { id: 'sleepy', name: 'Sleepy eyes', draw: (G, w) => [-1, 1].map(s => eyeball(G, s * w * .24, 0, 23, 0, 6) + `<path d="M${s * w * .24 - 24} 0 A24 24 0 0 1 ${s * w * .24 + 24} 0 Z" fill="${G.sk}" stroke="${G.o}" stroke-width="3"/>`).join('') },
    { id: 'spider', name: 'Spider eyes', draw: (G, w) => [[-w * .3, 2], [-w * .1, -6], [w * .1, -6], [w * .3, 2], [-w * .18, 18], [w * .18, 18]].map(([x, y], i) => eyeball(G, x, y, i < 4 ? 10 : 8, 1, 1)).join('') },
    { id: 'shades', wild: 1, name: 'Cool sunglasses', draw: (G, w) => `<path d="M${-w * .48} -4 H${w * .48}" stroke="#111" stroke-width="6" stroke-linecap="round"/>` +
      [-1, 1].map(s => `<rect x="${s * w * .23 - w * .19}" y="-16" width="${w * .38}" height="30" rx="12" fill="${G.bk}" stroke="#111" stroke-width="3"/><path d="M${s * w * .23 - w * .1} -10 l12 0 l-16 18" stroke="#fff" stroke-width="4" opacity=".5" fill="none"/>`).join('') },
    { id: 'camera', set: 'robot', name: 'Camera eye', draw: (G, w) => `<rect x="${-w * .38}" y="-24" width="${w * .76}" height="48" rx="12" fill="#37474f"/><circle cx="0" cy="0" r="20" fill="${G.mt}" stroke="#263238" stroke-width="4"/><g class="mmPupil"><circle cx="0" cy="0" r="11" fill="#ff1744"/><circle cx="-4" cy="-4" r="3" fill="#fff"/></g>` },
    { id: 'goggles', set: 'sea', name: 'Diving goggles', draw: (G, w) => `<path d="M${-w * .4} 0 H${w * .4}" stroke="#263238" stroke-width="6"/>` + [-1, 1].map(s => `<circle cx="${s * w * .2}" cy="0" r="22" fill="#b3e5fc" stroke="#ffb300" stroke-width="6"/>` + eyeball(G, s * w * .2, 0, 12, 2, 2)).join('') },
  ];
  const MOUTH = [
    { id: 'grin', name: 'Toothy grin', draw: (G, w) => `<path d="M${-w / 2} -6 Q0 ${w * .55} ${w / 2} -6 Z" fill="#7a1f2b" stroke="${G.o}" stroke-width="3" stroke-linejoin="round"/>` +
      Array.from({ length: 5 }, (_, i) => `<rect x="${-w / 2 + 6 + i * (w - 12) / 5}" y="-6" width="${(w - 12) / 5 - 3}" height="12" rx="2" fill="${G.wt}"/>`).join('') },
    { id: 'fangs', name: 'Little fangs', draw: (G, w) => `<path d="M${-w / 2} 0 Q0 ${w * .3} ${w / 2} 0" fill="none" stroke="${G.o}" stroke-width="6" stroke-linecap="round"/><path d="M${-w * .2} ${w * .1} l7 18 l7 -16 Z M${w * .2} ${w * .1} l-7 18 l-7 -16 Z" fill="${G.wt}" stroke="${G.o}" stroke-width="2"/>` },
    { id: 'tongue', name: 'Silly tongue', draw: (G, w) => `<path d="M${-w / 2} -4 Q0 ${w * .45} ${w / 2} -4 Z" fill="#7a1f2b" stroke="${G.o}" stroke-width="3"/><path class="mmTongue" d="M${-w * .16} ${w * .12} Q${-w * .2} ${w * .5} 0 ${w * .5} Q${w * .2} ${w * .5} ${w * .16} ${w * .12} Z" fill="${G.pk}" stroke="${G.o}" stroke-width="3"/>` },
    { id: 'ooh', name: 'Ooh mouth', draw: (G, w) => `<ellipse cx="0" cy="6" rx="${w * .22}" ry="${w * .26}" fill="#7a1f2b" stroke="${G.o}" stroke-width="3"/><ellipse cx="0" cy="${6 + w * .12}" rx="${w * .12}" ry="${w * .08}" fill="${G.pk}"/>` },
    { id: 'zigzag', name: 'Zigzag teeth', draw: (G, w) => `<rect x="${-w / 2}" y="-12" width="${w}" height="30" rx="14" fill="#7a1f2b" stroke="${G.o}" stroke-width="3"/>` +
      `<path d="M${-w / 2 + 6} -8 ${Array.from({ length: 6 }, (_, i) => `L${-w / 2 + 6 + (i + .5) * (w - 12) / 6} 6 L${-w / 2 + 6 + (i + 1) * (w - 12) / 6} -8`).join(' ')} Z" fill="${G.wt}"/>` },
    { id: 'buck', name: 'Buck teeth', draw: (G, w) => `<path d="M${-w * .4} -2 Q0 ${w * .25} ${w * .4} -2" fill="none" stroke="${G.o}" stroke-width="6" stroke-linecap="round"/><rect x="-14" y="${w * .06}" width="13" height="20" rx="3" fill="${G.wt}" stroke="${G.o}" stroke-width="2.5"/><rect x="1" y="${w * .06}" width="13" height="20" rx="3" fill="${G.wt}" stroke="${G.o}" stroke-width="2.5"/>` },
    { id: 'stache', wild: 1, name: 'Fancy mustache', draw: (G, w) => `<path d="M-10 12 Q0 22 10 12" fill="none" stroke="${G.o}" stroke-width="4" stroke-linecap="round"/><g transform="scale(${(w / 110).toFixed(2)})"><path d="M0 -10 C-10 -22 -30 -20 -44 -6 C-50 2 -58 0 -62 -10 C-62 10 -42 16 -24 8 C-12 2 -4 -2 0 -4 C4 -2 12 2 24 8 C42 16 62 10 62 -10 C58 0 50 2 44 -6 C30 -20 10 -22 0 -10Z" fill="#7b4a2c" stroke="#3e2216" stroke-width="3" stroke-linejoin="round"/></g>` },
    { id: 'grill', set: 'robot', name: 'Speaker mouth', draw: (G, w) => `<rect x="${-w * .42}" y="-12" width="${w * .84}" height="26" rx="6" fill="#263238"/>` + Array.from({ length: 5 }, (_, i) => `<rect class="mmTalk" style="animation-delay:${i * -.13}s" x="${-w * .36 + i * w * .15}" y="-6" width="${w * .1}" height="14" rx="2" fill="#69f0ae"/>`).join('') },
    { id: 'lips', set: 'sea', name: 'Fishy lips', draw: (G, w) => `<ellipse cx="0" cy="4" rx="${w * .3}" ry="14" fill="${G.pk}" stroke="${G.o}" stroke-width="3"/><path d="M${-w * .26} 4 H${w * .26}" stroke="${G.o}" stroke-width="3"/>` + `<circle class="mmBubble" cx="${w * .4}" cy="-10" r="6" fill="none" stroke="#e1f5fe" stroke-width="2"/>` },
  ];
  const ARMS = [
    { id: 'noodle', name: 'Noodle arms', hand: [92, 58], draw: G => tube(G, 'M0 0 C40 -12 52 40 92 58', 20) },
    { id: 'muscle', name: 'Strong arms', hand: [70, -70], draw: G => tube(G, 'M0 0 Q50 4 66 -22 Q78 -46 70 -70', 24) + `<ellipse cx="44" cy="-12" rx="22" ry="17" fill="${G.sk}" stroke="${G.o}" stroke-width="3"/><ellipse cx="38" cy="-18" rx="8" ry="5" fill="#fff" opacity=".4"/>` },
    { id: 'stubby', name: 'Stubby arms', hand: [42, 26], draw: G => tube(G, 'M0 0 L42 26', 34) },
    { id: 'bendy', name: 'Bendy arms', hand: [62, 84], draw: G => tube(G, 'M0 0 L48 30 L62 84', 20) + `<circle cx="48" cy="30" r="14" fill="${G.sk}" stroke="${G.o}" stroke-width="3"/>` },
    { id: 'wings', wild: 1, name: 'Feathery wings', hand: [112, -52], draw: G => `<path d="M0 0 C24 -44 74 -76 118 -58 C108 -44 104 -36 96 -30 C106 -22 102 -12 92 -8 C98 2 92 12 80 12 C84 20 74 26 62 22 C40 26 18 20 0 14Z" fill="${G.sk}" stroke="${G.o}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M22 4 Q60 -6 96 -30 M26 14 Q60 8 92 -8 M30 -10 Q70 -36 112 -54" stroke="${G.o}" stroke-width="2.5" fill="none" opacity=".45"/>` },
    { id: 'spring', set: 'robot', name: 'Spring arms', hand: [96, 40], draw: G => `<path d="M0 0 ${Array.from({ length: 8 }, (_, i) => `q6 ${i % 2 ? 16 : -16} 12 5`).join(' ')}" fill="none" stroke="#546e7a" stroke-width="7" stroke-linecap="round"/><path d="M0 0 ${Array.from({ length: 8 }, (_, i) => `q6 ${i % 2 ? 16 : -16} 12 5`).join(' ')}" fill="none" stroke="#cfd8dc" stroke-width="3" stroke-linecap="round"/>` },
    { id: 'tentacle', set: 'sea', name: 'Tentacle arms', hand: [108, 80], draw: G => tube(G, 'M0 0 C30 32 70 -12 92 30 C100 48 96 68 108 80', 18) + [[30, 18], [62, 6], [90, 40], [100, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y + 5}" r="4" fill="${G.hl}"/>`).join('') },
  ];
  const HANDS = [
    { id: 'mitten', name: 'Mitten hands', draw: G => `<circle cx="6" cy="8" r="18" fill="${G.sk}" stroke="${G.o}" stroke-width="3"/><ellipse cx="-10" cy="-4" rx="8" ry="11" fill="${G.sk}" stroke="${G.o}" stroke-width="3" transform="rotate(-30 -10 -4)"/>` },
    { id: 'claws', name: 'Clawed hands', draw: G => `<circle cx="4" cy="6" r="15" fill="${G.sk}" stroke="${G.o}" stroke-width="3"/>` + [[-8, 18, 160], [6, 22, 180], [18, 16, 200]].map(([x, y, a]) => `<path d="M${x - 5} ${y - 2} L${x} ${y + 16} L${x + 5} ${y - 2}Z" fill="${G.iv}" stroke="${G.o}" stroke-width="2.5" stroke-linejoin="round"/>`).join('') },
    { id: 'glove', name: 'Cartoon gloves', draw: G => `<rect x="-14" y="-6" width="34" height="28" rx="12" fill="${G.wt}" stroke="#444" stroke-width="4"/>` + [-8, 2, 12].map(x => `<rect x="${x - 4}" y="16" width="10" height="20" rx="5" fill="${G.wt}" stroke="#444" stroke-width="3"/>`).join('') + `<ellipse cx="-18" cy="6" rx="7" ry="10" fill="${G.wt}" stroke="#444" stroke-width="3"/>` },
    { id: 'paw', name: 'Fluffy paws', draw: G => `<circle cx="4" cy="8" r="19" fill="${G.sk}" stroke="${G.o}" stroke-width="3"/><ellipse cx="4" cy="14" rx="9" ry="7" fill="${G.pk}"/>` + [[-8, -2], [4, -6], [16, -2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${G.pk}"/>`).join('') },
    { id: 'boxing', wild: 1, name: 'Boxing gloves', draw: G => `<rect x="-13" y="-12" width="26" height="16" rx="5" fill="${G.wt}" stroke="#555" stroke-width="3"/><ellipse cx="4" cy="16" rx="24" ry="21" fill="${G.rd}" stroke="#6d0f0f" stroke-width="3"/><ellipse cx="-17" cy="10" rx="9" ry="12" fill="${G.rd}" stroke="#6d0f0f" stroke-width="3"/><path d="M-2 4 Q8 0 18 6" stroke="#6d0f0f" stroke-width="2.5" fill="none" opacity=".6"/>` },
    { id: 'grabber', set: 'robot', name: 'Robot grabbers', draw: G => `<circle cx="0" cy="0" r="9" fill="#546e7a"/><path d="M-4 4 L-16 26 L-6 34 M4 4 L16 26 L6 34" fill="none" stroke="#78909c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` },
    { id: 'pincer', set: 'sea', name: 'Crab pincers', draw: G => `<path d="M-6 -4 Q-28 18 -6 40 Q4 28 0 16 Q14 24 18 14 Q22 -6 -6 -4Z" fill="${G.or}" stroke="#8e2a0b" stroke-width="4" stroke-linejoin="round"/>` },
  ];
  const LEGS = [
    { id: 'straight', name: 'Long legs', foot: [0, 74], draw: G => tube(G, 'M0 0 L0 74', 24) },
    { id: 'chicken', name: 'Bendy legs', foot: [4, 78], draw: G => tube(G, 'M0 0 L22 36 L4 78', 16) },
    { id: 'stubby', name: 'Stumpy legs', foot: [0, 34], draw: G => tube(G, 'M0 0 L0 30', 42) },
    { id: 'shaggy', name: 'Furry legs', foot: [0, 62], draw: G => `<path d="M-22 0 H22 V50 l-6 10 l-6 -8 l-5 9 l-5 -9 l-5 9 l-5 -9 l-6 8 l-6 -10Z" fill="${G.sk}" stroke="${G.o}" stroke-width="3" stroke-linejoin="round"/><path d="M-12 10 V40 M0 8 V44 M12 10 V40" stroke="${G.lo}" stroke-width="4" opacity=".6"/>` },
    { id: 'birdlegs', wild: 1, name: 'Bird legs', foot: [2, 80], draw: G => tube(G, 'M0 0 L10 40 L2 80', 9, '#ffa726', '#a65400', '#ffe0b2') + `<circle cx="10" cy="40" r="7" fill="#ffa726" stroke="#a65400" stroke-width="2.5"/>` },
    { id: 'springs', set: 'robot', name: 'Spring legs', foot: [0, 74], draw: G => `<path d="M0 0 ${Array.from({ length: 7 }, (_, i) => `q${i % 2 ? 18 : -18} 5 0 10.5`).join(' ')}" fill="none" stroke="#546e7a" stroke-width="7" stroke-linecap="round"/><path d="M0 0 ${Array.from({ length: 7 }, (_, i) => `q${i % 2 ? 18 : -18} 5 0 10.5`).join(' ')}" fill="none" stroke="#cfd8dc" stroke-width="3"/>` },
    { id: 'wiggly', set: 'sea', name: 'Tentacle legs', foot: [0, 76], draw: G => tube(G, 'M0 0 C-16 24 16 46 0 76', 20) + [[-4, 20], [6, 46], [-2, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="${G.hl}"/>`).join('') },
  ];
  const FEET = [
    { id: 'sneaker', name: 'Sneakers', draw: G => `<path d="M-18 -6 Q-20 -14 -8 -14 L10 -14 Q14 -2 30 0 Q48 4 46 14 L-20 14 Z" fill="${G.rd}" stroke="#5d1010" stroke-width="4" stroke-linejoin="round"/><path d="M-21 10 H47" stroke="#fff" stroke-width="7"/><path d="M0 -10 l8 6 M6 -12 l8 6" stroke="#fff" stroke-width="3"/>` },
    { id: 'bigclaw', name: 'Big monster feet', draw: G => `<ellipse cx="12" cy="4" rx="34" ry="16" fill="${G.sk}" stroke="${G.o}" stroke-width="3"/>` + [16, 30, 42].map(x => `<path d="M${x - 5} 12 L${x + 3} 24 L${x + 7} 10Z" fill="${G.iv}" stroke="${G.o}" stroke-width="2"/>`).join('') },
    { id: 'pawfoot', name: 'Paw feet', draw: G => `<ellipse cx="8" cy="6" rx="28" ry="15" fill="${G.sk}" stroke="${G.o}" stroke-width="3"/>` + [-6, 8, 22].map(x => `<circle cx="${x}" cy="0" r="4" fill="${G.pk}"/>`).join('') },
    { id: 'boots', name: 'Rain boots', draw: G => `<path d="M-14 -16 H14 V0 Q30 0 34 10 V16 H-16 Z" fill="${G.yl}" stroke="#8a6d00" stroke-width="4" stroke-linejoin="round"/><path d="M-16 12 H34" stroke="#8a6d00" stroke-width="4"/>` },
    { id: 'clown', wild: 1, name: 'Clown shoes', draw: G => `<path d="M-20 -10 Q-22 -18 -8 -16 L8 -16 Q14 -6 40 -6 Q70 -6 70 10 Q68 22 44 22 L-22 22 Q-30 6 -20 -10Z" fill="${G.rd}" stroke="#6d0f0f" stroke-width="3" stroke-linejoin="round"/><path d="M-24 17 H64" stroke="#fff" stroke-width="5"/><circle cx="22" cy="-10" r="8" fill="${G.yl}" stroke="#8a6d00" stroke-width="2.5"/>` },
    { id: 'wheels', set: 'robot', name: 'Roller wheels', draw: G => `<rect x="-16" y="-14" width="44" height="20" rx="6" fill="${G.mt}" stroke="#37474f" stroke-width="4"/>` + [-6, 18].map(x => `<g class="mmWheel" style="transform-origin:${x}px 14px"><circle cx="${x}" cy="14" r="10" fill="#263238"/><circle cx="${x}" cy="14" r="4" fill="#cfd8dc"/><path d="M${x} 6 V22" stroke="#cfd8dc" stroke-width="2"/></g>`).join('') },
    { id: 'flipper', set: 'sea', name: 'Flippers', draw: G => `<path d="M-14 -8 Q20 -14 52 2 L48 18 Q12 18 -16 10 Z" fill="${G.tl}" stroke="#00695c" stroke-width="4" stroke-linejoin="round"/><path d="M8 -6 L18 14 M26 -4 L32 16 M40 -2 L42 17" stroke="#00695c" stroke-width="2.5"/>` },
  ];
  const STAGES = [
    { key: 'body', list: BODY, ask: 'Pick a body!' },
    { key: 'head', list: HEAD, ask: 'Pick a head!' },
    { key: 'eyes', list: EYES, ask: 'Pick some eyes!' },
    { key: 'mouth', list: MOUTH, ask: 'Pick a mouth!' },
    { key: 'arms', list: ARMS, ask: 'Pick some arms!' },
    { key: 'hands', list: HANDS, ask: 'Pick some hands!' },
    { key: 'legs', list: LEGS, ask: 'Pick some legs!' },
    { key: 'feet', list: FEET, ask: 'Pick some feet!' },
  ];

  /* Put the monster together. m = {body, head, eyes, mouth, arms, hands, legs, feet}; any can be missing.
     fresh = the part that was just added (it pops in). */
  // a part's family: the Star Shop set it comes from, 'wild' for the silly mix-up parts, or 'base'
  const fam = p => p ? p.set || (p.wild ? 'wild' : 'base') : 'base';
  // which part a part takes its color from, unless it was given its own
  const PARENT = { head: 'body', eyes: 'head', mouth: 'head', arms: 'body', hands: 'arms', legs: 'body', feet: 'legs' };
  function skinOf(m, k){ const sk = m.skins || {}; while (k !== 'body' && !sk[k]) k = PARENT[k]; return sk[k] || (m.body || BODY[0]).skin; }
  function draw(m, fresh = '', view = '0 0 400 540'){
    const body = m.body || BODY[0], Gs = {}, Gk = k => { const c = skinOf(m, k); return Gs[c] || (Gs[c] = defs(c)); }, G = Gk('body');
    const tag = k => `class="mmPart${fresh === k ? ' mmNew' : ''}"`;
    const [nx, ny] = body.neck, hd = m.head;
    let s = '';
    // legs and feet sit behind the body
    const GL = Gk('legs'), GF = Gk('feet'), GA = Gk('arms'), GH = Gk('hands'), GD = Gk('head'), GE = Gk('eyes'), GM = Gk('mouth');
    if (m.legs) s += `<g ${tag('legs')}><g filter="${GL.cs}">` + body.hip.map(([x, y], i) => `<g transform="translate(${x} ${y - 6})${i ? '' : ' scale(-1 1)'}">${m.legs.draw(GL)}</g>`).join('') + '</g></g>';
    if (m.legs && m.feet) s += `<g ${tag('feet')}><g filter="${GF.cs}">` + body.hip.map(([x, y], i) => `<g transform="translate(${x} ${y - 6})${i ? '' : ' scale(-1 1)'}"><g transform="translate(${m.legs.foot[0]} ${m.legs.foot[1]})">${m.feet.draw(GF)}</g></g>`).join('') + '</g></g>';
    // arms tuck behind the body's edge
    if (m.arms) s += `<g ${tag('arms')}>` + body.sh.map(([x, y], i) => `<g transform="translate(${x + (i ? -8 : 8)} ${y})${i ? '' : ' scale(-1 1)'}"><g class="${i ? 'mmArmR' : 'mmArmL'}"><g filter="${GA.cs}">${m.arms.draw(GA)}</g>${m.hands ? `<g ${tag('hands')} transform="translate(${m.arms.hand[0]} ${m.arms.hand[1]})"><g filter="${GH.cs}">${m.hands.draw(GH)}</g></g>` : ''}</g></g>`).join('') + '</g>';
    if (m.body) s += `<g ${tag('body')}><g filter="${G.cb}">${m.body.draw(G)}</g></g>`;
    if (hd){
      s += `<g transform="translate(${nx} ${ny + 8})"><g class="mmHead"><g ${tag('head')}><g filter="${GD.cb}">${hd.draw(GD)}</g></g>`;
      // rosy cheeks on every face that isn't a machine
      if (m.mouth && fam(hd) !== 'robot') s += [-1, 1].map(k => `<ellipse cx="${hd.mouth[0] + k * hd.mw * .72}" cy="${hd.mouth[1] - 10}" rx="${hd.mw * .17}" ry="${hd.mw * .11}" fill="#ff5c8a" opacity=".3"/>`).join('');
      if (m.eyes) s += `<g ${tag('eyes')} transform="translate(${hd.eyes[0]} ${hd.eyes[1]})"><g class="mmBlink">${m.eyes.draw(GE, hd.ew)}</g></g>`;
      if (m.mouth) s += `<g ${tag('mouth')} transform="translate(${hd.mouth[0]} ${hd.mouth[1]})">${m.mouth.draw(GM, hd.mw)}</g>`;
      s += '</g></g>';
    }
    const ground = `<ellipse cx="200" cy="${Math.max(...body.hip.map(h => h[1])) + (m.legs ? m.legs.foot[1] + 12 : 18)}" rx="130" ry="16" fill="#1e1e3c" opacity=".18"/>`;
    return `<svg viewBox="${view}" preserveAspectRatio="xMidYMid meet">${Object.values(Gs).map(g => g.defs).join('')}${ground}<g filter="${G.ds}">${s}</g></svg>`;
  }
  // where to zoom a part card, so small parts like eyes are easy to see
  function cardView(stage, m){
    const b = m.body || BODY[0], [nx, ny] = b.neck, box = (x, y, w, h) => `${x - w / 2} ${y - h / 2} ${w} ${h}`;
    if (stage === 'head') return `${nx - 130} ${ny - 200} 260 240`;
    if (stage === 'eyes') return box(nx + m.head.eyes[0], ny + 8 + m.head.eyes[1] - 12, 190, 160);
    if (stage === 'mouth') return box(nx + m.head.mouth[0], ny + 8 + m.head.mouth[1] - 10, 170, 140);
    if (stage === 'arms') return '-10 140 420 300';
    if (stage === 'hands'){ const [x, y] = b.sh[1]; return box(x - 8 + m.arms.hand[0], y + m.arms.hand[1] + 6, 150, 130); }
    if (stage === 'legs') return '60 250 280 280';
    if (stage === 'feet'){ const [x, y] = b.hip[1]; return box(x + m.legs.foot[0] + 12, y - 6 + m.legs.foot[1] + 2, 150, 120); }
    return '90 180 220 220';
  }
  return { BODY, HEAD, EYES, MOUTH, ARMS, HANDS, LEGS, FEET, STAGES, draw, cardView, fam, hue };
})();

// a friendly monster for the menu tile and the shop cards
const MONSTER_DEMO = (set) => {
  const A = MonsterArt, f = (list, id) => list.find(p => p.id === id);
  if (set === 'robot') return { body: f(A.BODY, 'robot'), head: f(A.HEAD, 'tv'), eyes: f(A.EYES, 'camera'), mouth: f(A.MOUTH, 'grill'), arms: f(A.ARMS, 'spring'), hands: f(A.HANDS, 'grabber'), legs: f(A.LEGS, 'springs'), feet: f(A.FEET, 'wheels') };
  if (set === 'sea') return { body: f(A.BODY, 'shell'), head: f(A.HEAD, 'fish'), eyes: f(A.EYES, 'goggles'), mouth: f(A.MOUTH, 'lips'), arms: f(A.ARMS, 'tentacle'), hands: f(A.HANDS, 'pincer'), legs: f(A.LEGS, 'wiggly'), feet: f(A.FEET, 'flipper') };
  return { body: f(A.BODY, 'fuzz'), head: f(A.HEAD, 'horns'), eyes: f(A.EYES, 'googly'), mouth: f(A.MOUTH, 'grin'), arms: f(A.ARMS, 'noodle'), hands: f(A.HANDS, 'mitten'), legs: f(A.LEGS, 'stubby'), feet: f(A.FEET, 'sneaker') };
};
const MONSTER_LAB = (wall = '#d9c8ff', floor = '#8e7cc3') => `<rect width="200" height="150" fill="${wall}"/><rect y="112" width="200" height="38" fill="${floor}"/>
  <g opacity=".9"><rect x="8" y="40" width="40" height="6" rx="2" fill="#8d6e63"/><path d="M14 40 v-14 h8 v14z" fill="#b2ebf2" stroke="#37474f" stroke-width="1.5"/><path d="M28 40 q-6 -16 6 -16 q12 0 6 16z" fill="#c5e1a5" stroke="#37474f" stroke-width="1.5"/>
  <circle class="taBubble" cx="34" cy="20" r="2.5" fill="none" stroke="#7cb342" stroke-width="1.5"/></g>`;
TILE_ART.monster = MONSTER_LAB() + `<g class="mmTileMon">${MonsterArt.draw(MONSTER_DEMO()).replace('<svg ', '<svg x="48" y="4" width="112" height="146" ')}</g>`
  + [[30, 0], [38, -.7], [24, -1.4]].map(([x, d]) => `<circle class="taBubble" style="animation-delay:${d}s" cx="${x}" cy="22" r="2.5" fill="#c5e1a5" stroke="#7cb342" stroke-width="1.2"/>`).join('')
  + `<path class="mmTileZap" d="M150 30 l8 -10 l-2 8 l8 -2 l-10 12 l2 -8z" fill="#ffd54f" stroke="#f57f17" stroke-width="1"/>`;

MMG.games.push({
  id: 'monster', name: 'Monster Maker', icon: '👾', color: '#e3d4ff',
  desc: 'Build a monster! Multiply to pick each part.',
  help: 'Build your own monster, one part at a time! Each part has a number. Tap the part you want, then find two numbers that multiply to make that number, like 4 × 6 = 24. Type them in the two boxes and press Check.',
  levels: [['Easy', 'numbers 2 to 5'], ['Medium', 'one number up to 9'], ['Hard', 'both numbers up to 9']],
  // the "My Monsters" button on the start screen
  extra(){
    const saved = Store.get('monsters', []);
    return el('button', { class: 'mmGalBtn', onclick: () => MonsterGallery() }, `👾 My Monsters (${saved.length})`);
  },
  start(stage, ctx){
    const L = ctx.level, A = MonsterArt;
    const [aLo, aHi, bLo, bHi] = L === 1 ? [2, 5, 2, 5] : L === 2 ? [2, 9, 2, 5] : [2, 9, 2, 9];
    const sets = ['robot', 'sea'].filter(k => Shop.skin('monster')[k] === 'on');
    const m = {}; let si = 0, mistakes = 0, choice = null, vals = [null, null], box = 0, cards = [], busy = false;

    const pic = el('div', { class: 'mmMonster' });
    const ask = el('div', { class: 'prompt mmAsk' });
    const row = el('div', { class: 'mmCards' });
    const bA = el('button', { class: 'cell blank mmBox', onclick: () => pickBox(0) }), bB = el('button', { class: 'cell blank mmBox', onclick: () => pickBox(1) });
    const target = el('span', { class: 'mmTarget' });
    const eq = el('div', { class: 'mmEq' }, bA, el('span', null, '×'), bB, el('span', null, '='), target);
    const kp = Keypad({ max: 2, onInput: x => { if (!choice) return; vals[box] = x === '' ? null : +x; paintEq(); }, onEnter: () => enter() });
    const checkBtn = el('button', { class: 'go', style: { fontSize: '24px', width: '100%', maxWidth: '320px' }, onclick: check }, 'Check');
    const side = el('div', { class: 'side mmSide' }, ask, row, eq, kp.node, checkBtn);
    stage.append(el('div', { class: 'mmLab' }), el('div', { class: 'play' }, el('div', { class: 'board' }, pic), side));

    function product(used){
      for (let t = 0; t < 200; t++){ const v = rint(aLo, aHi) * rint(bLo, bHi); if (!used.includes(v)) return v; }
      return rint(aLo, aHi) * rint(bLo, bHi) + used.length; // never happens in practice
    }
    const COLORS = ['#5ccf6a', '#9c6ade', '#ff9f43', '#4aa3f0', '#ff7eb6', '#2ec4b6', '#ffc93c', '#ef476f', '#8bc34a', '#7e57c2'];
    // a color far around the color wheel from the monster's body
    const clash = () => { const h = A.hue(m.body.skin), d = c => { const x = Math.abs(A.hue(c) - h); return Math.min(x, 360 - x); };
      return pick(COLORS.slice().sort((a, b) => d(b) - d(a)).slice(0, 3)); };
    function newStage(){
      const st = A.STAGES[si], all = st.list.filter(p => !p.set || sets.includes(p.set)), owned = all.filter(p => p.set);
      let opts;
      if (!m.body){
        // bodies: two regular ones and one wild one (or a Star Shop body)
        opts = shuffle(all.filter(p => !p.wild && !p.set)).slice(0, 2).concat(pick(owned.length && Math.random() < .6 ? owned : all.filter(p => p.wild)));
        opts = opts.map(p => ({ part: p }));
      } else {
        // two parts that fit what the monster is so far, and one crazy mix-up
        const f = A.fam(m.body), same = shuffle(all.filter(p => A.fam(p) === f)), base = shuffle(all.filter(p => A.fam(p) === 'base'));
        const fit = [...new Set(same.concat(base))].slice(0, 2);
        const odd = all.filter(p => !fit.includes(p) && A.fam(p) !== f);
        // a Star Shop part shows up as the mix-up about half the time on a regular monster
        const oddSet = odd.filter(p => p.set), oddWild = odd.filter(p => p.wild);
        const w = pick(oddSet.length && (!oddWild.length || Math.random() < .5) ? oddSet : oddWild.length ? oddWild : odd);
        opts = fit.map(p => ({ part: p })).concat({ part: w, skin: clash(), wild: true });
        opts = shuffle(opts);
      }
      const used = []; cards = opts.map(o => { const v = product(used); used.push(v); return Object.assign(o, { value: v }); });
      choice = null; vals = [null, null]; box = 0;
      row.innerHTML = '';
      cards.forEach((c, i) => {
        const prev = Object.assign({}, m, { [st.key]: c.part, skins: Object.assign({}, m.skins, c.skin ? { [st.key]: c.skin } : {}) });
        c.node = el('button', { class: 'mmCard', onclick: () => choose(i), 'aria-label': `${c.part.name}, ${c.value}` });
        c.node.innerHTML = A.draw(prev, '', A.cardView(st.key, prev)) + `<b>${c.value}</b>`;
        row.append(c.node);
      });
      ask.textContent = st.ask + ' Tap one.';
      ctx.info(`Part ${si + 1} of ${A.STAGES.length}`);
      paintEq();
    }
    function choose(i){
      if (busy) return;
      choice = cards[i]; vals = [null, null]; box = 0; kp.clear(); Sound.play('tap');
      cards.forEach((c, j) => c.node.classList.toggle('on', j === i));
      ask.textContent = `${choice.part.name}! What times what makes ${choice.value}?`;
      paintEq();
    }
    function pickBox(i){ if (!choice) return; box = i; kp.set(vals[i] ?? ''); Sound.play('tap'); paintEq(); }
    function enter(){
      if (!choice) return;
      if (vals[0] == null){ pickBox(0); return; }
      if (vals[1] == null){ pickBox(1); return; }
      check();
    }
    function paintEq(){
      eq.classList.toggle('off', !choice);
      target.textContent = choice ? choice.value : '?';
      [bA, bB].forEach((b, i) => { b.textContent = vals[i] ?? ''; b.className = 'cell blank mmBox' + (choice && box === i ? ' sel' : ''); });
    }
    function check(){
      if (busy) return;
      if (!choice){ toast('Tap a part first', 'good'); return; }
      if (vals[0] == null || vals[1] == null){ toast('Put a number in both boxes', 'good'); enter(); return; }
      const [a, b] = vals, p = a * b;
      if (a < 2 || b < 2){ cheer('try', 'Use two numbers bigger than 1'); return; }
      if (p !== choice.value){
        mistakes++; eq.classList.remove('shake'); void eq.offsetWidth; eq.classList.add('shake');
        cheer('try', `${a} times ${b} is ${p}. Try again!`); vals = [null, null]; box = 0; kp.clear(); paintEq(); return;
      }
      // right! the part joins the monster
      busy = true; const st = A.STAGES[si];
      m[st.key] = choice.part; if (choice.skin) m.skins = Object.assign({}, m.skins, { [st.key]: choice.skin }); pic.innerHTML = A.draw(m, st.key);
      cheerAt = centerOf(pic); cheer('good');
      si++;
      if (si < A.STAGES.length){ setTimeout(() => { busy = false; newStage(); }, 900); return; }
      // the monster is finished: give it a name and let it dance
      const NAMES = ['Glorbo', 'Zibble', 'Snorkle', 'Wuzzle', 'Blorp', 'Fizzwump', 'Grumbo', 'Squidge', 'Bonko', 'Mopsy', 'Gloop', 'Tizzle', 'Wobblesnort', 'Plunk', 'Zorp', 'Muffin', 'Kerplop', 'Snazzle', 'Bubbo', 'Flimflam'];
      const taken = Store.get('monsters', []).map(x => x.name), name = pick(NAMES.filter(n => !taken.includes(n)));
      pic.classList.add('mmDance'); row.innerHTML = ''; side.classList.add('mmDone'); eq.classList.add('off'); ask.textContent = `Meet ${name}!`;
      const saved = Store.get('monsters', []); saved.push({ id: Date.now(), name, skins: m.skins || {}, parts: Object.fromEntries(A.STAGES.map(st => [st.key, m[st.key].id])) }); Store.set('monsters', MonsterKeep(saved));
      setTimeout(() => { cheer('great'); celebrateAt && celebrateAt(centerOf(pic)); }, 400);
      setTimeout(() => ctx.finish(starsFromMistakes(mistakes, 1, 3), `Meet ${name}! You built a monster with ${A.STAGES.length} multiplications!`), 2600);
    }
    pic.innerHTML = `<div class="mmEmpty">?</div>`;
    ctx.cheat = () => { if (!choice) choose(0); const v = choice.value; for (let a = 2; a <= 9; a++) if (v % a === 0 && v / a >= 2){ vals = [a, v / a]; break; } check(); };
    Object.defineProperty(ctx, 'answer', { get: () => choice ? choice.value : null, configurable: true });
    newStage();
  },
});
