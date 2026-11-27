'use strict';
// Original SVG destination artwork. Drop a real photo at
// public/images/<slug>-hero.jpg (or .jpeg/.webp/.png) to override any scene.

const W = 1200;
const H = 600;

// Deterministic pseudo-random so the art never changes between requests.
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function wrap(id, defs, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${id} illustration"><defs>${defs}</defs>${body}</svg>`;
}

function grad(id, stops, vertical = true) {
  const s = stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('');
  return `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${s}</linearGradient>`;
}

function stars(seed, n, maxY) {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = (r() * W).toFixed(0);
    const y = (r() * maxY).toFixed(0);
    const rad = (0.6 + r() * 1.6).toFixed(1);
    out += `<circle cx="${x}" cy="${y}" r="${rad}" fill="#fff" opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`;
  }
  return out;
}

function pine(x, y, h, fill) {
  const w = h * 0.38;
  return `<path d="M${x} ${y - h} L${x + w} ${y - h * 0.45} L${x + w * 0.55} ${y - h * 0.45} L${x + w * 1.1} ${y} L${x - w * 1.1} ${y} L${x - w * 0.55} ${y - h * 0.45} L${x - w} ${y - h * 0.45} Z" fill="${fill}"/>`;
}

function palm(x, y, h, lean, fill) {
  const tx = x + lean;
  const ty = y - h;
  let leaves = '';
  const angles = [-160, -125, -90, -55, -20, 15];
  angles.forEach((a) => {
    const rad = (a * Math.PI) / 180;
    const len = h * 0.62;
    const ex = tx + Math.cos(rad) * len;
    const ey = ty + Math.sin(rad) * len * 0.7 + len * 0.28;
    const mx = tx + Math.cos(rad) * len * 0.5;
    const my = ty + Math.sin(rad) * len * 0.5 - 18;
    leaves += `<path d="M${tx} ${ty} Q${mx} ${my} ${ex} ${ey} Q${mx} ${my + 16} ${tx} ${ty + 4} Z" fill="${fill}"/>`;
  });
  return `<path d="M${x} ${y} Q${x + lean * 0.2} ${y - h * 0.5} ${tx} ${ty}" stroke="${fill}" stroke-width="${Math.max(5, h / 22)}" fill="none" stroke-linecap="round"/>${leaves}`;
}

function waves(y, color, amp, seed, opacity = 1) {
  const r = rng(seed);
  let d = `M0 ${y}`;
  for (let x = 0; x <= W; x += 100) {
    const cy = y + (r() - 0.5) * amp * 2;
    d += ` Q${x + 50} ${cy.toFixed(0)} ${x + 100} ${y}`;
  }
  d += ` L${W} ${H} L0 ${H} Z`;
  return `<path d="${d}" fill="${color}" opacity="${opacity}"/>`;
}

function windowGrid(x, y, w, h, cols, rows, lit, seed) {
  const r = rng(seed);
  let out = '';
  const cw = w / cols;
  const rh = h / rows;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      if (r() < lit) {
        out += `<rect x="${(x + i * cw + cw * 0.22).toFixed(1)}" y="${(y + j * rh + rh * 0.22).toFixed(1)}" width="${(cw * 0.5).toFixed(1)}" height="${(rh * 0.5).toFixed(1)}" fill="#ffd27a" opacity="${(0.55 + r() * 0.45).toFixed(2)}"/>`;
      }
    }
  }
  return out;
}

const scenes = {
  'catskills-cabin'() {
    const defs = grad('sky', [[0, '#1d2b4d'], [0.55, '#8a5a6b'], [1, '#f2a65a']]);
    let b = `<rect width="${W}" height="${H}" fill="url(#sky)"/>` + stars(11, 70, 220);
    b += `<circle cx="930" cy="150" r="46" fill="#fff4d6" opacity="0.92"/>`;
    b += `<path d="M0 380 L160 250 L300 340 L470 200 L650 350 L820 240 L1000 350 L1200 270 L1200 600 L0 600Z" fill="#3b3f63" opacity="0.8"/>`;
    b += `<path d="M0 440 L130 330 L260 420 L420 310 L600 430 L780 330 L960 430 L1200 340 L1200 600 L0 600Z" fill="#24304f"/>`;
    b += `<path d="M0 600 L0 500 Q300 450 600 500 T1200 480 L1200 600Z" fill="#141c33"/>`;
    for (let i = 0; i < 16; i++) b += pine(30 + i * 75 + (i % 3) * 14, 560 + (i % 2) * 14, 110 + (i % 4) * 22, i % 2 ? '#0e1526' : '#16213a');
    b += `<g transform="translate(520 380)"><path d="M0 130 L0 50 L130 -20 L260 50 L260 130Z" fill="#4a2e22"/><path d="M-20 56 L130 -36 L280 56 L270 66 L130 -14 L-10 66Z" fill="#2b1a14"/><rect x="40" y="70" width="52" height="46" fill="#ffc861"/><rect x="170" y="70" width="52" height="46" fill="#ffc861"/><rect x="108" y="84" width="46" height="46" fill="#2b1a14"/><rect x="198" y="-40" width="28" height="60" fill="#2b1a14"/></g>`;
    b += `<g opacity="0.45" fill="#fff"><circle cx="735" cy="320" r="14"/><circle cx="752" cy="292" r="19"/><circle cx="774" cy="258" r="24"/></g>`;
    b += `<circle cx="470" cy="520" r="18" fill="#ff8a3d"/><circle cx="470" cy="520" r="30" fill="#ff8a3d" opacity="0.25"/>`;
    return wrap('Catskills', defs, b);
  },

  'montreal-weekend'() {
    const defs = grad('sky', [[0, '#101a3a'], [0.7, '#3b3f7a'], [1, '#d68a7d']]);
    let b = `<rect width="${W}" height="${H}" fill="url(#sky)"/>` + stars(21, 55, 200);
    b += `<circle cx="210" cy="140" r="38" fill="#f5f0e0" opacity="0.9"/>`;
    // far skyline
    b += `<path d="M0 420 L0 330 L60 330 L60 290 L110 290 L110 340 L190 340 L190 270 L240 270 L240 350 L330 350 L330 300 L400 300 L400 360 L500 360 L500 310 L560 310 L560 350 L700 350 L700 280 L760 280 L760 340 L860 340 L860 300 L940 300 L940 360 L1040 360 L1040 290 L1100 290 L1100 340 L1200 340 L1200 420Z" fill="#232a55" opacity="0.9"/>`;
    // old stone buildings with mansard roofs
    const cols = ['#3a2f4a', '#2e2740', '#443654', '#2a2438'];
    for (let i = 0; i < 9; i++) {
      const x = i * 140 - 20;
      const h = 150 + ((i * 53) % 90);
      const y = 560 - h;
      b += `<rect x="${x}" y="${y}" width="130" height="${h}" fill="${cols[i % 4]}"/>`;
      b += `<path d="M${x - 6} ${y} L${x + 20} ${y - 40} L${x + 110} ${y - 40} L${x + 136} ${y}Z" fill="#1c1a2b"/>`;
      b += windowGrid(x + 8, y + 12, 114, h - 30, 4, Math.round(h / 38), 0.7, 100 + i);
    }
    // basilica-like twin towers
    b += `<g transform="translate(520 150)"><rect x="0" y="40" width="46" height="370" fill="#4b3f5f"/><rect x="112" y="40" width="46" height="370" fill="#4b3f5f"/><rect x="46" y="140" width="66" height="270" fill="#3c3250"/><path d="M-4 40 L23 -20 L50 40Z" fill="#1c1a2b"/><path d="M108 40 L135 -20 L162 40Z" fill="#1c1a2b"/><path d="M66 140 Q79 100 92 140Z" fill="#ffc861"/><path d="M60 410 L60 300 Q79 270 98 300 L98 410Z" fill="#ffc861" opacity="0.8"/></g>`;
    b += `<rect y="560" width="${W}" height="40" fill="#14111f"/>`;
    // street lamps
    for (let i = 0; i < 6; i++) {
      const x = 80 + i * 210;
      b += `<rect x="${x}" y="500" width="4" height="62" fill="#0e0c18"/><circle cx="${x + 2}" cy="498" r="9" fill="#ffd27a"/><circle cx="${x + 2}" cy="498" r="26" fill="#ffd27a" opacity="0.18"/>`;
    }
    return wrap('Montréal', defs, b);
  },

  nashville() {
    const defs = grad('sky', [[0, '#1a0f2e'], [0.6, '#5b1f5f'], [1, '#e8546b']]);
    let b = `<rect width="${W}" height="${H}" fill="url(#sky)"/>` + stars(31, 40, 180);
    // skyline with a tall tower
    b += `<path d="M0 470 L0 340 L90 340 L90 300 L170 300 L170 360 L260 360 L260 280 L330 280 L330 350 L420 350 L420 320 L500 320 L500 470Z" fill="#1c1030"/>`;
    b += `<path d="M700 470 L700 330 L790 330 L790 290 L860 290 L860 350 L950 350 L950 260 L1010 260 L1010 340 L1100 340 L1100 300 L1200 300 L1200 470Z" fill="#1c1030"/>`;
    b += `<g transform="translate(535 90)"><path d="M65 0 L77 160 L110 160 L120 380 L10 380 L20 160 L53 160Z" fill="#24123a"/><rect x="58" y="-30" width="14" height="40" fill="#24123a"/></g>`;
    b += windowGrid(0, 340, 500, 130, 20, 5, 0.5, 301);
    b += windowGrid(700, 300, 500, 170, 20, 6, 0.5, 302);
    // Broadway strip
    b += `<rect y="470" width="${W}" height="130" fill="#12091f"/>`;
    const neon = ['#ff4d8d', '#4dd6ff', '#ffd23f', '#9b5cff'];
    for (let i = 0; i < 8; i++) {
      const x = 40 + i * 150;
      const c = neon[i % 4];
      b += `<rect x="${x}" y="500" width="120" height="100" fill="#1d1030"/><rect x="${x + 10}" y="510" width="100" height="24" rx="4" fill="none" stroke="${c}" stroke-width="3"/><rect x="${x + 10}" y="510" width="100" height="24" rx="4" fill="${c}" opacity="0.15"/>`;
      b += `<rect x="${x + 14}" y="550" width="28" height="50" fill="${c}" opacity="0.5"/>`;
    }
    // guitar
    b += `<g transform="translate(160 150) rotate(-24)"><ellipse cx="0" cy="96" rx="68" ry="58" fill="#c0642d"/><ellipse cx="0" cy="24" rx="48" ry="42" fill="#c0642d"/><circle cx="0" cy="62" r="18" fill="#2a1408"/><rect x="-8" y="-150" width="16" height="170" fill="#2a1408"/><rect x="-14" y="-182" width="28" height="40" rx="4" fill="#2a1408"/></g>`;
    return wrap('Nashville', defs, b);
  },

  'puerto-vallarta-hotels'() {
    const defs = grad('sky', [[0, '#3a2a6b'], [0.45, '#e0587a'], [1, '#ffc46b']]) + grad('sea', [[0, '#f0a35a'], [0.25, '#2a7a9b'], [1, '#0f3d63']]);
    let b = `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
    b += `<circle cx="600" cy="330" r="92" fill="#ffe7a3" opacity="0.95"/><circle cx="600" cy="330" r="150" fill="#ffe7a3" opacity="0.18"/>`;
    b += `<rect y="340" width="${W}" height="260" fill="url(#sea)"/>`;
    b += `<path d="M560 340 L640 340 L660 600 L540 600Z" fill="#ffe7a3" opacity="0.28"/>`;
    b += waves(420, '#1d6a8c', 10, 7, 0.55) + waves(480, '#134f72', 12, 9, 0.7);
    // hillside + town
    b += `<path d="M0 400 L0 250 Q120 190 260 260 Q330 300 380 400Z" fill="#2c1d44"/>`;
    const roof = ['#c8553d', '#e0883f', '#f2c14e', '#b84a6b'];
    for (let i = 0; i < 12; i++) {
      const x = 20 + i * 28;
      const y = 340 - Math.abs(Math.sin(i * 0.7)) * 70 + i * 4;
      b += `<rect x="${x}" y="${y}" width="24" height="26" fill="#f5e9d8"/><path d="M${x - 2} ${y} L${x + 12} ${y - 10} L${x + 26} ${y}Z" fill="${roof[i % 4]}"/>`;
    }
    // hotel with pool
    b += `<g transform="translate(790 260)"><rect width="300" height="150" fill="#f5e9d8"/><rect y="-16" width="300" height="16" fill="#e0883f"/>${[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((c) => `<rect x="${20 + c * 56}" y="${16 + r * 42}" width="30" height="24" fill="#2b4a6b"/>`).join('')).join('')}</g>`;
    b += `<path d="M0 600 L0 520 Q200 490 420 530 T800 520 L1200 520 L1200 600Z" fill="#d9a066"/>`;
    b += palm(120, 560, 280, 40, '#10241f') + palm(240, 575, 220, -30, '#17332a') + palm(1050, 570, 300, -50, '#10241f') + palm(1130, 580, 230, 30, '#17332a');
    return wrap('Puerto Vallarta', defs, b);
  },

  'costa-rica'() {
    const defs = grad('sky', [[0, '#4fb3d9'], [0.7, '#bfe7d4'], [1, '#fff3c4']]) + grad('sea', [[0, '#2ab0b5'], [1, '#0b5d7a']]);
    let b = `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
    b += `<circle cx="1000" cy="110" r="52" fill="#fff6c9"/>`;
    b += `<g fill="#fff" opacity="0.85"><ellipse cx="220" cy="120" rx="90" ry="22"/><ellipse cx="290" cy="105" rx="60" ry="20"/><ellipse cx="700" cy="170" rx="100" ry="20"/></g>`;
    // volcano + jungle ridges
    b += `<path d="M180 400 L470 130 Q500 118 530 130 L800 400Z" fill="#3f7f5a"/><path d="M448 150 L482 128 L516 150 Q482 168 448 150Z" fill="#6a4d3b"/>`;
    b += `<path d="M0 420 Q180 300 360 400 T700 380 T1040 400 T1200 360 L1200 600 L0 600Z" fill="#1f6b47"/>`;
    b += `<path d="M0 470 Q250 380 520 460 T1000 440 T1200 450 L1200 600 L0 600Z" fill="#14543a"/>`;
    // sea strip + waves + surfer
    b += `<rect y="470" width="${W}" height="130" fill="url(#sea)"/>`;
    b += waves(500, '#fff', 8, 3, 0.35) + waves(540, '#9fe3e0', 10, 5, 0.4);
    b += `<g transform="translate(760 500) rotate(-12)"><ellipse cx="0" cy="0" rx="62" ry="9" fill="#ff7a45"/><path d="M-40 -2 L40 -2" stroke="#fff" stroke-width="3"/></g>`;
    b += `<g transform="translate(760 470)"><circle cx="0" cy="-28" r="8" fill="#2b1a14"/><path d="M0 -20 L-6 6 M0 -20 L8 4 M-14 -14 L14 -8" stroke="#2b1a14" stroke-width="5" stroke-linecap="round" fill="none"/></g>`;
    // foreground jungle
    b += palm(90, 600, 330, 50, '#0b3a28') + palm(210, 600, 250, -40, '#115238') + palm(1090, 600, 350, -60, '#0b3a28') + palm(980, 600, 240, 40, '#115238');
    b += `<path d="M0 600 Q80 540 160 600Z M1040 600 Q1120 520 1200 600Z" fill="#0b3a28"/>`;
    return wrap('Costa Rica', defs, b);
  },

  'puerto-vallarta-villa'() {
    const defs = grad('sky', [[0, '#27235c'], [0.5, '#c8456e'], [1, '#ffb95e']]) + grad('pool', [[0, '#5fe3f2'], [1, '#1d9bc4']]);
    let b = `<rect width="${W}" height="${H}" fill="url(#sky)"/>` + stars(41, 26, 160);
    b += `<circle cx="300" cy="300" r="70" fill="#ffd98a" opacity="0.95"/>`;
    b += `<rect y="320" width="${W}" height="140" fill="#1a4a74"/>`;
    b += waves(350, '#245f8d', 8, 4, 0.7);
    // sailboat / yacht
    b += `<g transform="translate(180 330)"><path d="M0 40 L170 40 L145 70 L25 70Z" fill="#f5efe6"/><rect x="40" y="10" width="90" height="30" fill="#fff"/><rect x="60" y="-8" width="40" height="18" fill="#fff"/></g>`;
    // cliff terrace and villa
    b += `<path d="M0 600 L0 440 Q260 420 520 450 L1200 430 L1200 600Z" fill="#4a2f3c"/>`;
    b += `<g transform="translate(560 270)"><rect width="520" height="170" fill="#f7efe3"/><rect x="-20" y="-24" width="560" height="26" fill="#d98c4f"/><rect x="40" y="30" width="110" height="110" fill="#ffd27a"/><rect x="190" y="30" width="110" height="110" fill="#ffd27a"/><rect x="340" y="30" width="140" height="110" fill="#ffd27a"/><rect x="146" y="24" width="8" height="120" fill="#f7efe3"/><rect x="296" y="24" width="8" height="120" fill="#f7efe3"/></g>`;
    // pool
    b += `<path d="M520 520 L1160 520 L1200 560 L480 560Z" fill="url(#pool)"/><path d="M520 520 L1160 520" stroke="#fff" stroke-width="3" opacity="0.6"/>`;
    b += `<path d="M560 535 Q600 528 640 535 M760 545 Q800 538 840 545 M960 535 Q1000 528 1040 535" stroke="#fff" stroke-width="3" fill="none" opacity="0.5"/>`;
    b += palm(450, 560, 300, 30, '#0d1f1d') + palm(1170, 580, 340, -40, '#0d1f1d') + palm(60, 600, 260, 40, '#0d1f1d');
    // string lights
    b += `<path d="M560 290 Q820 340 1080 290" stroke="#2a1a22" stroke-width="2" fill="none"/>`;
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const x = 560 + 520 * t;
      const y = 290 + Math.sin(t * Math.PI) * 38;
      b += `<circle cx="${x.toFixed(0)}" cy="${(y + 4).toFixed(0)}" r="5" fill="#ffd27a"/><circle cx="${x.toFixed(0)}" cy="${(y + 4).toFixed(0)}" r="13" fill="#ffd27a" opacity="0.25"/>`;
    }
    return wrap('Puerto Vallarta villa', defs, b);
  },

  'cabo-villa'() {
    const defs = grad('sky', [[0, '#ff8a5c'], [0.55, '#ffc07a'], [1, '#ffe8b8']]) + grad('sea', [[0, '#1e8fb8'], [1, '#08466e']]);
    let b = `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
    b += `<circle cx="820" cy="260" r="80" fill="#fff3cf"/><circle cx="820" cy="260" r="140" fill="#fff3cf" opacity="0.25"/>`;
    b += `<rect y="320" width="${W}" height="280" fill="url(#sea)"/>`;
    b += waves(360, '#37a7c9', 8, 12, 0.45) + waves(430, '#1b7aa6', 12, 14, 0.5);
    // the Arch rock at Land's End
    b += `<g transform="translate(700 250)"><path d="M0 130 L20 40 L60 -10 L110 -10 L150 30 L170 130Z" fill="#7a4a32"/><path d="M60 130 Q60 60 85 60 Q110 60 110 130Z" fill="#2a8fb3"/></g>`;
    b += `<path d="M780 380 L840 330 L900 380Z" fill="#8f5a3d"/>`;
    // yacht
    b += `<g transform="translate(300 400)"><path d="M0 30 L210 30 L180 64 L30 64Z" fill="#fff"/><rect x="50" y="4" width="110" height="26" fill="#f1f1f1"/><rect x="76" y="-12" width="56" height="16" fill="#fff"/><path d="M-60 66 Q100 52 280 66" stroke="#fff" stroke-width="4" fill="none" opacity="0.6"/></g>`;
    // cliffs and desert foreground
    b += `<path d="M0 600 L0 380 L120 340 L200 380 L280 360 L360 480 L440 600Z" fill="#a86a43"/>`;
    b += `<path d="M1200 600 L1200 400 L1100 380 L1010 430 L930 480 L900 600Z" fill="#8f5a3d"/>`;
    b += `<rect y="540" width="${W}" height="60" fill="#6b3f28"/>`;
    // cactus
    const cactus = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#2d6b3f"><rect x="-10" y="-120" width="20" height="120" rx="10"/><path d="M10 -70 q30 0 30 -30 v-20 h-14 v20 q0 14 -16 14Z"/><path d="M-10 -50 q-28 0 -28 -26 v-18 h14 v18 q0 12 14 12Z"/></g>`;
    b += cactus(90, 580, 1.3) + cactus(1110, 590, 1.1) + cactus(200, 590, 0.8);
    // villa on the cliff
    b += `<g transform="translate(560 430)"><rect width="200" height="80" fill="#fff7ea"/><rect y="-10" width="200" height="12" fill="#c76f3a"/><rect x="18" y="20" width="44" height="40" fill="#2b4a6b"/><rect x="78" y="20" width="44" height="40" fill="#2b4a6b"/><rect x="138" y="20" width="44" height="40" fill="#2b4a6b"/></g>`;
    return wrap('Cabo', defs, b);
  }
};

function render(slug) {
  const fn = scenes[slug];
  return fn ? fn() : null;
}

module.exports = { render, slugs: Object.keys(scenes) };
