/* Background art for each game, drawn with SVG. Nothing here can be tapped. */
'use strict';

const ART = {
  chest: `<svg viewBox="0 0 240 200">
    <ellipse cx="120" cy="190" rx="110" ry="9" fill="rgba(0,0,0,.25)"/>
    <path d="M34 92 Q34 22 120 22 Q206 22 206 92 Z" fill="#8d5524" stroke="#4e2c10" stroke-width="5" transform="translate(0 -14) skewX(-4)"/>
    <path d="M60 78 Q60 42 120 40 Q180 42 180 78" fill="none" stroke="#e0a800" stroke-width="9" transform="translate(0 -14) skewX(-4)"/>
    <rect x="30" y="90" width="180" height="12" fill="#3a1f08"/>
    <g><circle cx="70" cy="92" r="16" fill="#ffc107" stroke="#e08e00" stroke-width="3"/><circle cx="100" cy="82" r="17" fill="#ffd54f" stroke="#e08e00" stroke-width="3"/>
      <circle cx="134" cy="80" r="17" fill="#ffc107" stroke="#e08e00" stroke-width="3"/><circle cx="166" cy="90" r="16" fill="#ffd54f" stroke="#e08e00" stroke-width="3"/>
      <circle cx="118" cy="66" r="15" fill="#ffe082" stroke="#e08e00" stroke-width="3"/><circle cx="86" cy="64" r="12" fill="#ffc107" stroke="#e08e00" stroke-width="3"/><circle cx="150" cy="64" r="12" fill="#ffe082" stroke="#e08e00" stroke-width="3"/>
      <path d="M92 48 H112 L118 56 L102 74 L86 56Z" fill="#e53935" stroke="#fff" stroke-width="2"/><path d="M134 44 L148 52 L144 68 L128 68 L124 52Z" fill="#1e88e5" stroke="#fff" stroke-width="2"/>
      <path d="M160 72 L172 66 L180 76 L168 84Z" fill="#43a047" stroke="#fff" stroke-width="2"/><path d="M58 74 L70 70 L74 82 L62 86Z" fill="#ab47bc" stroke="#fff" stroke-width="2"/></g>
    <rect x="28" y="98" width="184" height="88" rx="10" fill="#a0632b" stroke="#4e2c10" stroke-width="5"/>
    <path d="M30 128 H210 M30 158 H210" stroke="#7a4518" stroke-width="3"/>
    <rect x="46" y="98" width="16" height="88" fill="#e0a800" stroke="#9a6b00" stroke-width="2"/><rect x="178" y="98" width="16" height="88" fill="#e0a800" stroke="#9a6b00" stroke-width="2"/>
    <rect x="102" y="108" width="36" height="40" rx="6" fill="#ffc400" stroke="#9a6b00" stroke-width="3"/><circle cx="120" cy="124" r="5" fill="#4e2c10"/><rect x="118" y="126" width="4" height="12" fill="#4e2c10"/>
    <g fill="#fff" class="twinkle"><path d="M196 40 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z"/><path d="M40 50 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z"/></g></svg>`,
  bee: `<svg viewBox="0 0 60 44"><g class="wings"><ellipse cx="24" cy="12" rx="11" ry="8" fill="#fff" opacity=".85" stroke="#90a4ae"/><ellipse cx="36" cy="11" rx="10" ry="7" fill="#fff" opacity=".85" stroke="#90a4ae"/></g>
    <ellipse cx="30" cy="28" rx="20" ry="13" fill="#ffc107" stroke="#3e2723" stroke-width="2"/>
    <path d="M22 17v22M31 15.5v25M40 18v20" stroke="#3e2723" stroke-width="5"/>
    <circle cx="47" cy="25" r="2.4" fill="#3e2723"/><path d="M10 28h-7" stroke="#3e2723" stroke-width="3" stroke-linecap="round"/></svg>`,
  drips: `<svg viewBox="0 0 400 46" preserveAspectRatio="none"><path d="M0 0H400V14Q390 14 388 22Q386 40 378 40Q370 40 369 22Q368 14 350 14H300Q292 14 291 26Q290 46 280 46Q270 46 270 26Q270 14 258 14H190Q182 14 181 20Q180 32 173 32Q166 32 165 20Q164 14 150 14H96Q88 14 87 24Q86 42 77 42Q68 42 67 24Q66 14 56 14H0Z" fill="#f5a623"/></svg>`,
  leaf: c => `<svg viewBox="0 0 120 120"><path d="M10 110 Q20 20 110 10 Q100 100 10 110Z" fill="${c}"/><path d="M10 110 L100 20" stroke="rgba(0,0,0,.2)" stroke-width="3"/></svg>`,
  needle: `<svg viewBox="0 0 160 160"><path d="M20 140 L130 30" stroke="#9e9e9e" stroke-width="6" stroke-linecap="round"/><ellipse cx="124" cy="36" rx="5" ry="10" transform="rotate(45 124 36)" fill="none" stroke="#9e9e9e" stroke-width="3"/>
    <path d="M124 36 C150 60 100 90 130 120 S150 150 120 158" fill="none" stroke="#e91e63" stroke-width="4"/></svg>`,
  spool: `<svg viewBox="0 0 100 120"><rect x="10" y="4" width="80" height="14" rx="4" fill="#c4935a"/><rect x="10" y="102" width="80" height="14" rx="4" fill="#c4935a"/><rect x="20" y="18" width="60" height="84" fill="#7e57c2"/><path d="M20 30H80M20 44H80M20 58H80M20 72H80M20 86H80" stroke="#5e35b1" stroke-width="3"/></svg>`,
  pencil: `<svg viewBox="0 0 220 40"><rect x="30" y="6" width="150" height="28" fill="#ffc107"/><rect x="30" y="6" width="150" height="9" fill="#ffd54f"/><path d="M30 6 L4 20 L30 34Z" fill="#f3d2a2"/><path d="M4 20 L12 16 L12 24Z" fill="#333"/><rect x="180" y="6" width="14" height="28" fill="#bdbdbd"/><rect x="194" y="6" width="22" height="28" rx="6" fill="#f48fb1"/></svg>`,
  desert: `<svg viewBox="0 0 1000 300" preserveAspectRatio="xMidYMax slice">
    <circle cx="880" cy="60" r="42" fill="#ffd54f"/><circle cx="880" cy="60" r="58" fill="#ffd54f" opacity=".25"/>
    <path d="M40 200 L130 90 L220 200Z" fill="#d9a85a"/><path d="M130 90 L220 200 H160Z" fill="#b98a3e"/>
    <path d="M180 200 L240 128 L300 200Z" fill="#e0b46a"/><path d="M240 128 L300 200 H262Z" fill="#c09048"/>
    <path d="M740 200 L820 100 L900 200Z" fill="#d9a85a"/><path d="M820 100 L900 200 H846Z" fill="#b98a3e"/>
    <path d="M0 210 Q160 170 320 205 T640 200 T1000 195 V300 H0Z" fill="#eccb85"/>
    <path d="M0 250 Q200 225 420 250 T1000 240 V300 H0Z" fill="#e3b96c"/>
    <g fill="#8d6e3a" class="camel"><!-- camel facing right -->
      <path d="M584 228 Q574 234 577 246" stroke="#8d6e3a" stroke-width="3" fill="none"/>
      <rect class="leg a" x="589" y="236" width="5" height="25" rx="2"/><rect class="leg b" x="598" y="237" width="5" height="24" rx="2"/>
      <rect class="leg b" x="618" y="237" width="5" height="24" rx="2"/><rect class="leg a" x="627" y="236" width="5" height="25" rx="2"/>
      <ellipse cx="610" cy="230" rx="28" ry="12"/><ellipse cx="604" cy="216" rx="13" ry="11"/>
      <path d="M628 226 Q641 214 642 196 L652 196 Q652 220 637 236Z"/>
      <ellipse cx="651" cy="193" rx="11" ry="7"/><ellipse cx="661" cy="196" rx="7" ry="4.5"/>
      <path d="M644 188 L641 181 L648 186Z"/>
      <circle cx="652" cy="191" r="1.6" fill="#3e2723"/></g></svg>`,
  rings: `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="#fff"/><circle cx="100" cy="100" r="78" fill="#222"/><circle cx="100" cy="100" r="60" fill="#1e88e5"/><circle cx="100" cy="100" r="42" fill="#e53935"/><circle cx="100" cy="100" r="22" fill="#ffd600"/>
    <rect x="94" y="196" width="12" height="60" fill="#8d6e63"/></svg>`,
  arrow: `<svg viewBox="0 0 160 30"><path d="M4 15 H140" stroke="#6d4c41" stroke-width="5"/><path d="M140 5 L158 15 L140 25Z" fill="#607d8b"/><path d="M4 15 L-2 4 H18 L24 15 L18 26 H-2Z" fill="#e53935"/></svg>`,
  quiver: `<svg viewBox="0 0 80 160"><g stroke="#6d4c41" stroke-width="4"><path d="M24 40 L18 4"/><path d="M40 40 V2"/><path d="M56 40 L62 6"/></g><path d="M12 6 l12 -6 l-2 14z M34 2 l12 -2 l-6 14z M56 6 l12 -4 l-6 14z" fill="#e53935"/><rect x="14" y="36" width="52" height="118" rx="12" fill="#8d5524"/><rect x="14" y="60" width="52" height="10" fill="#6d4423"/></svg>`,
  shelf: `<svg viewBox="0 0 300 120"><rect x="0" y="92" width="300" height="14" fill="#8d6e63"/><rect x="0" y="106" width="300" height="6" fill="#6d4c41"/>
    <g fill="#546e7a"><path d="M30 92 L36 60 H64 L70 92Z"/><rect x="44" y="50" width="12" height="12" rx="3"/></g><text x="50" y="84" font-size="14" text-anchor="middle" fill="#fff" font-weight="700">5</text>
    <g fill="#607d8b"><path d="M90 92 L95 68 H117 L122 92Z"/><rect x="101" y="59" width="10" height="10" rx="3"/></g><text x="106" y="86" font-size="12" text-anchor="middle" fill="#fff" font-weight="700">2</text>
    <g fill="#78909c"><path d="M140 92 L144 76 H160 L164 92Z"/><rect x="148" y="68" width="8" height="9" rx="3"/></g>
    <rect x="200" y="40" width="70" height="52" rx="6" fill="#c9a227"/><circle cx="235" cy="66" r="16" fill="#fff8e1"/><path d="M235 66 L246 58" stroke="#333" stroke-width="3"/></svg>`,
  compass: `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="none" stroke="#8d6e3a" stroke-width="4"/><path d="M60 8 L70 60 L60 112 L50 60Z" fill="#8d6e3a"/><path d="M8 60 L60 50 L112 60 L60 70Z" fill="#b08d57"/><path d="M60 8 L70 60 H50Z" fill="#c62828"/><text x="60" y="6" font-size="14" text-anchor="middle" fill="#5d4037" font-weight="700">N</text></svg>`,
  island: `<svg viewBox="0 0 200 120"><ellipse cx="100" cy="100" rx="90" ry="20" fill="#e8c88a"/><path d="M100 98 Q96 60 108 30" stroke="#8d6e3a" stroke-width="7" fill="none"/><path d="M108 30 Q80 20 64 40 M108 30 Q120 10 146 22 M108 30 Q140 34 150 54 M108 30 Q96 44 84 62" stroke="#43a047" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M30 100 Q60 90 70 104" stroke="#6fa3c8" stroke-width="3" fill="none"/></svg>`,
  chip: c => `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="27" fill="${c}"/><circle cx="30" cy="30" r="27" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="10 10"/><circle cx="30" cy="30" r="15" fill="none" stroke="#fff" stroke-width="2"/></svg>`,
  gem: c => `<svg viewBox="0 0 60 60"><path d="M14 8 H46 L58 24 L30 56 L2 24Z" fill="${c}"/><path d="M2 24 H58 M14 8 L22 24 L30 56 L38 24 L46 8" stroke="rgba(255,255,255,.55)" stroke-width="2" fill="none"/></svg>`,
};

function decorate(stage, id){
  const add = (html, style, cls = '') => {
    const d = el('div', { class: 'decor ' + cls, style }); d.innerHTML = html; stage.append(d); return d;
  };
  if (id === 'snake'){
    add(ART.leaf('#4caf50'), { left: '-20px', top: '-20px', width: '130px' });
    add(ART.leaf('#66bb6a'), { right: '-20px', bottom: '-20px', width: '150px', transform: 'rotate(180deg)' });
    add(ART.leaf('#388e3c'), { right: '-10px', top: '-24px', width: '110px', transform: 'rotate(90deg)' });
    add(ART.leaf('#81c784'), { left: '-24px', bottom: '-16px', width: '120px', transform: 'rotate(-90deg)' });
  } else if (id === 'honeycomb'){
    add(ART.drips, { left: 0, top: 0, width: '100%', height: '46px' });
    for (let i = 0; i < 4; i++){ const b = add(ART.bee, {}, 'bee'); b.style.animationDelay = `-${i * 4}s`; }
  } else if (id === 'stitch'){
    add(ART.needle, { right: '8px', top: '8px', width: '110px' });
    add(ART.spool, { left: '10px', bottom: '10px', width: '64px' });
  } else if (id === 'crossword'){
    add(ART.pencil, { left: '70px', bottom: '14px', width: '200px', transform: 'rotate(-8deg)' });
  } else if (id === 'pyramid'){
    add(ART.desert, { left: 0, right: 0, bottom: 0, height: '100%' });
  } else if (id === 'kenken'){
    add(ART.chest, { right: '3%', top: '2%', width: 'min(230px,22vw)' }, 'kkChest');
    ['#ab47bc', '#29b6f6', '#66bb6a', '#ef5350', '#ffca28'].forEach((c, i) =>
      add(ART.gem(c), { width: '46px', left: i % 2 ? 'auto' : `${10 + i * 6}px`, right: i % 2 ? `${10 + i * 6}px` : 'auto', top: `${8 + i * 18}%`, opacity: .9 }));
  } else if (id === 'match'){
    ['#e53935', '#1e88e5', '#212121'].forEach((c, i) => add(ART.chip(c), { left: `${10 + i * 22}px`, bottom: `${10 + i * 8}px`, width: '44px' }));
  }
}

/* An arrow that flies across the screen into the given element. */
function arrowInto(target){
  const r = target.getBoundingClientRect();
  const a = el('div', { class: 'arrowFly', style: { position: 'fixed', left: (r.left + r.width / 2 - 150) + 'px', top: (r.top + r.height / 2 - 15) + 'px' } });
  a.innerHTML = ART.arrow; document.body.append(a);
  setTimeout(() => a.remove(), 1400);
}
