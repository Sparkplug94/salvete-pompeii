// The city behind the metro map, in a clean "maps app" style: soft land,
// building footprints downtown, parks, the Huangpu and Suzhou Creek, the
// elevated ring roads and expressways in yellow, white arterial roads,
// district names, bridges and flat landmark silhouettes at roughly their
// real places on the schematic (station x/y in network.js). Muted, so the
// coloured lines stay on top. Returns an SVG fragment for networkSvg().

// Huangpu River: north of the Bund, past Lujiazui, bending south-west.
export const RIVER = 'M700,120 C690,200 668,260 668,310 C668,360 700,380 690,420 C676,470 600,520 560,600 C530,660 520,700 500,760';
const CREEK = 'M150,316 C210,300 250,326 300,318 C350,310 380,300 430,306 C480,312 520,300 560,302 C610,304 640,292 672,284';

// Roads: [path, kind] — 'hwy' elevated/expressway (yellow), 'art' arterial (white).
const ROADS = [
  // 内环 Inner Ring (crosses the river on the Yangpu and Nanpu bridges)
  ['M340,250 C340,190 470,180 560,190 C640,200 690,170 700,168 C760,170 860,220 900,320 C930,400 900,440 880,470 C820,520 720,480 674,462 C620,480 520,580 440,580 C360,580 330,520 330,440 C330,360 340,300 340,250 Z', 'hwy'],
  // 中环 Middle Ring
  ['M210,300 C200,190 360,160 520,158 C680,156 770,150 860,190 C960,240 990,360 960,450 C930,540 820,560 760,600 C680,650 560,690 430,690 C300,690 230,640 215,560 C200,480 215,400 210,300 Z', 'hwy'],
  ['M40,392 C200,380 300,372 420,368 C520,364 600,372 656,358', 'hwy'], // 延安高架
  ['M532,140 C534,250 538,320 542,360 C548,450 556,540 562,700', 'hwy'], // 南北高架
  ['M900,440 C980,500 1060,560 1130,650', 'hwy'], // 迎宾高速 to Pudong Airport
  ['M380,420 C450,414 520,412 600,404', 'art'], // 淮海路
  ['M652,250 C648,300 652,360 664,404', 'art'], // 中山东一路 (the Bund)
  ['M720,372 C800,372 880,382 960,392', 'art'], // 张杨路
  ['M200,470 C280,470 360,470 430,470', 'art'], // 虹桥路
  ['M650,250 C700,220 760,200 830,168', 'art'], // 四平路
  ['M300,190 C305,300 320,420 330,560', 'art'], // 中山西路
  ['M590,176 C588,300 600,420 602,520', 'art'], // 西藏路
  ['M880,300 C890,360 902,432 912,520', 'art'], // 龙阳路
  ['M120,520 C200,520 300,530 420,520', 'art'],
  ['M760,420 C800,470 840,520 880,600', 'art'],
];

const C = {
  bld: '#dccfb7', bld2: '#cfc0a4', roof: '#e3c46e', pink: '#e9a9c1', steel: '#b8c9d8',
  glass: '#bcd3e6', lilac: '#bdb5cb', park: '#cfe8b8', parkEdge: '#bcdca0', tree: '#b9d99b', water: '#aad6f3',
  waterEdge: '#93c6ea', waterHi: '#c9e6f8', ink: '#a8987f', plane: '#bcc5cf',
  land: '#f4f1ea', foot: '#e7e2d8', road: '#ffffff', roadEdge: '#dfd9cd', hwy: '#fbd66b', hwyEdge: '#e8b84a',
};

const at = (x, y, body, k = 1) => `<g class="mm-lm" transform="translate(${x},${y})${k !== 1 ? ` scale(${k})` : ''}">${body}</g>`;
const trees = (pts) => pts.map(([x, y, r = 4]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.tree}"/>`).join('');

const LM = {
  pearl: `<path d="M-6 0 L-1 -12 M6 0 L1 -12" stroke="#b9a1ae" stroke-width="2" fill="none"/>
    <rect x="-1" y="-58" width="2" height="48" fill="#b9a1ae"/>
    <circle cy="-14" r="6.5" fill="${C.pink}"/><circle cy="-35" r="4.5" fill="${C.pink}"/><circle cy="-49" r="2" fill="${C.pink}"/>
    <rect x="-0.5" y="-68" width="1" height="10" fill="#b9a1ae"/>`,
  jinmao: `<path d="M-5 0V-38h1v-8h1v-6h1v-5h1v-6h1v6h1v5h1v6h1v8h1V0z" fill="${C.lilac}"/>`,
  swfc: `<path d="M-5 0L-3 -62h6L5 0z" fill="${C.steel}"/><rect x="-2" y="-58" width="4" height="3" fill="#f7f3ea"/>`,
  shtower: `<path d="M-6 0C-5 -26 -3 -52 -1 -76h3C4 -52 5 -26 7 0z" fill="${C.glass}"/><path d="M-1 -70C-2 -48 -3 -24 -3 0h2C-1 -24 0 -48 0 -70z" fill="#d6e5f1"/>`,
  bund: `<rect x="-17" y="-11" width="6" height="11" fill="${C.bld}"/><rect x="-11" y="-14" width="6" height="14" fill="${C.bld2}"/>
    <rect x="-5" y="-17" width="8" height="17" fill="${C.bld}"/><rect x="-2" y="-24" width="3" height="7" fill="${C.bld2}"/><circle cx="-0.5" cy="-21" r="1" fill="#f7f3ea"/>
    <rect x="3" y="-13" width="6" height="13" fill="${C.bld2}"/><path d="M3 -13a3 3 0 0 1 6 0z" fill="${C.roof}"/><rect x="9" y="-10" width="7" height="10" fill="${C.bld}"/>`,
  temple: `<rect x="-11" y="-8" width="22" height="8" fill="${C.bld}"/><path d="M-14 -8L-10 -13H10L14 -8z" fill="${C.roof}"/>
    <rect x="-6" y="-19" width="12" height="6" fill="${C.bld}"/><path d="M-9 -19L-6 -23H6L9 -19z" fill="${C.roof}"/><rect x="-1" y="-28" width="2" height="5" fill="${C.roof}"/>`,
  museum: `<rect x="-15" y="-9" width="30" height="9" fill="${C.bld}"/><path d="M-11 -9A11 8 0 0 1 11 -9z" fill="${C.bld2}"/>`,
  pavilion: `<rect x="-8" y="-8" width="2" height="8" fill="#c98a7a"/><rect x="6" y="-8" width="2" height="8" fill="#c98a7a"/>
    <path d="M-15 -11L-9 -15H9L15 -11L11 -9H-11z" fill="#9f9184"/><rect x="-9" y="-3" width="18" height="1.5" fill="#c98a7a"/>`,
  shikumen: `<rect x="-16" y="-9" width="10" height="9" fill="${C.bld2}"/><rect x="-5" y="-9" width="10" height="9" fill="${C.bld}"/><rect x="6" y="-9" width="10" height="9" fill="${C.bld2}"/>
    <rect x="-13" y="-6" width="4" height="6" fill="#b3a48a"/><rect x="-2" y="-6" width="4" height="6" fill="#b3a48a"/><rect x="9" y="-6" width="4" height="6" fill="#b3a48a"/>`,
  cathedral: `<rect x="-9" y="-13" width="18" height="13" fill="${C.bld2}"/>
    <rect x="-9" y="-27" width="5" height="14" fill="${C.bld}"/><path d="M-9 -27L-6.5 -37L-4 -27z" fill="${C.bld2}"/>
    <rect x="4" y="-27" width="5" height="14" fill="${C.bld}"/><path d="M4 -27L6.5 -37L9 -27z" fill="${C.bld2}"/>
    <circle cy="-8" r="2.5" fill="#f7f3ea"/>`,
  station: `<rect x="-22" y="-8" width="44" height="8" fill="${C.bld}"/><rect x="-3" y="-17" width="6" height="9" fill="${C.bld2}"/><circle cy="-13" r="1.6" fill="#f7f3ea"/>`,
  plane: `<path d="M14 0L12 -1.5H2L-5 -9H-8.5L-4 -1.5H-10.5L-13 -4.5H-15L-13.5 0L-15 4.5H-13L-10.5 1.5H-4L-8.5 9H-5L2 1.5H12z" fill="${C.plane}"/>`,
  compass: `<circle r="17" fill="#f7f3ea" stroke="#d9cdb6" stroke-width="1.5"/><path d="M0 -13L4 0L0 -3L-4 0z" fill="#c2b393"/><path d="M0 13L4 0L0 3L-4 0z" fill="#e2d8c4"/>
    <text y="-20" class="mm-cs-t" text-anchor="middle">N</text>`,
};

// Points along the Huangpu path (for keeping footprints off the water).
function riverPoints() {
  const segs = [[[700, 120], [690, 200], [668, 260], [668, 310]], [[668, 310], [668, 360], [700, 380], [690, 420]], [[690, 420], [676, 470], [600, 520], [560, 600]], [[560, 600], [530, 660], [520, 700], [500, 760]]];
  const pts = [];
  for (const [p0, p1, p2, p3] of segs) {
    for (let i = 0; i <= 12; i++) {
      const t = i / 12, u = 1 - t;
      pts.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]);
    }
  }
  return pts;
}

// Building footprints, densest around People's Square and Lujiazui.
function footprints() {
  let seed = 7;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const gauss = () => (r() + r() + r() - 1.5) / 1.5;
  const river = riverPoints();
  let out = '';
  for (let i = 0; i < 700; i++) {
    const pud = r() < 0.3;
    const x = (pud ? 800 : 520) + gauss() * (pud ? 140 : 230);
    const y = (pud ? 380 : 400) + gauss() * 170;
    if (x < 30 || x > 1170 || y < 150 || y > 690) continue;
    if (river.some(([rx, ry]) => Math.hypot(rx - x, ry - y) < 24)) continue;
    const w = 4 + Math.floor(r() * 8), h = 3 + Math.floor(r() * 6);
    out += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w}" height="${h}" rx="1"/>`;
  }
  return `<g fill="${C.foot}">${out}</g>`;
}

export function cityscapeSvg() {
  let s = '';
  // land, buildings, parks
  s += `<rect x="0" y="100" width="1200" height="640" fill="${C.land}"/>`;
  s += footprints();
  const park = (shape) => shape.replace('<', `<`).replace('/>', ` fill="${C.park}" stroke="${C.parkEdge}" stroke-width="1"/>`);
  s += park('<rect x="520" y="340" width="58" height="40" rx="10"/>'); // People's Park
  s += park('<ellipse cx="300" cy="374" rx="28" ry="16"/>'); // Zhongshan Park
  s += park('<ellipse cx="848" cy="460" rx="40" ry="24"/>'); // Century Park
  s += park('<ellipse cx="200" cy="512" rx="32" ry="18"/>'); // the zoo
  s += park('<ellipse cx="522" cy="476" rx="16" ry="10"/>'); // Fuxing Park
  s += park('<ellipse cx="736" cy="350" rx="14" ry="9"/>'); // Lujiazui green
  s += park('<path d="M640 560 C660 580 690 600 712 612 L704 626 C680 614 650 596 630 572 Z"/>'); // Expo riverside
  s += park('<ellipse cx="460" cy="600" rx="14" ry="9"/>'); // Xujiahui Park
  s += park('<path d="M500 690 C520 660 540 640 556 620 L566 630 C552 650 534 676 516 700 Z"/>'); // West Bund
  s += park('<ellipse cx="440" cy="322" rx="12" ry="7"/>'); // Jing'an Park
  s += trees([[528, 350], [570, 350], [527, 372], [289, 370], [312, 378, 5], [826, 452, 5], [842, 470, 6], [866, 448, 5], [872, 470], [188, 508, 5], [210, 516, 5], [516, 474], [528, 478]]);
  // rivers
  s += `<path d="${CREEK}" fill="none" stroke="${C.waterEdge}" stroke-width="11" stroke-linecap="round"/>`;
  s += `<path d="${CREEK}" fill="none" stroke="${C.water}" stroke-width="8" stroke-linecap="round"/>`;
  s += `<path d="${RIVER}" fill="none" stroke="${C.waterEdge}" stroke-width="33" stroke-linecap="round"/>`;
  s += `<path d="${RIVER}" fill="none" stroke="${C.water}" stroke-width="30" stroke-linecap="round"/>`;
  // roads: casings first, then fills (expressways on top)
  for (const kind of ['art', 'hwy']) {
    const [cw, fw, cc, fc] = kind === 'hwy' ? [8, 5.5, C.hwyEdge, C.hwy] : [6, 4, C.roadEdge, C.road];
    for (const [d, k] of ROADS) if (k === kind) s += `<path d="${d}" fill="none" stroke="${cc}" stroke-width="${cw}" stroke-linejoin="round" stroke-linecap="round"/>`;
    for (const [d, k] of ROADS) if (k === kind) s += `<path d="${d}" fill="none" stroke="${fc}" stroke-width="${fw}" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  // bridges over the Huangpu (Nanpu, and the Yangpu up north)
  s += at(674, 462, '<path d="M-26 6L26 -6" stroke="#b8a98e" stroke-width="3"/><rect x="-18" y="-10" width="3" height="16" fill="#b8a98e"/><rect x="15" y="-17" width="3" height="16" fill="#b8a98e"/><path d="M-17 -10L-4 3M-17 -10L-26 6M16 -17L4 -2M16 -17L26 -6" stroke="#cbbd9f" stroke-width="1"/>');
  s += at(694, 168, '<path d="M-24 4L24 -4" stroke="#b8a98e" stroke-width="3"/><path d="M-14 -8V6M14 -14V0" stroke="#b8a98e" stroke-width="3"/><path d="M-14 -8L-24 4M-14 -8L0 2M14 -14L24 -4M14 -14L0 0" stroke="#cbbd9f" stroke-width="1"/>');
  // landmarks
  s += at(694, 306, LM.pearl, 1.45);
  s += at(742, 306, LM.jinmao, 1.45);
  s += at(762, 306, LM.swfc, 1.45);
  s += at(786, 306, LM.shtower, 1.45);
  s += at(650, 374, LM.bund);
  s += at(398, 322, LM.temple, 1.4);
  s += at(549, 373, LM.museum, 1.25);
  s += at(654, 428, LM.pavilion, 1.3);
  s += at(560, 484, LM.shikumen, 1.2);
  s += at(398, 606, LM.cathedral, 1.4);
  s += at(470, 190, LM.station, 1.2);
  s += at(104, 432, LM.plane.replace('<path', '<path transform="rotate(-18)"'), 1.5);
  s += at(1080, 662, LM.plane.replace('<path', '<path transform="rotate(20)"'), 1.9);
  s += at(78, 196, LM.compass);
  // a few names for orientation
  s += '<text x="676" y="214" class="mm-river-t">黄浦江</text>';
  s += '<text x="236" y="300" class="mm-river-t small">苏州河</text>';
  s += '<text x="619" y="366" class="mm-lm-t" text-anchor="end">外滩 The Bund</text>';
  s += '<text x="800" y="262" class="mm-lm-t">东方明珠 · 上海中心</text>';
  for (const [x, y, zh, en] of [[470, 252, '静安区', 'JING’AN'], [240, 252, '普陀区', 'PUTUO'], [214, 432, '长宁区', 'CHANGNING'], [352, 548, '徐汇区', 'XUHUI'], [604, 594, '黄浦区', 'HUANGPU'], [770, 178, '杨浦区', 'YANGPU'], [960, 300, '浦东新区', 'PUDONG'], [300, 676, '闵行区', 'MINHANG']]) {
    s += `<text x="${x}" y="${y}" class="mm-area">${zh}<tspan x="${x}" dy="12" class="mm-area-en">${en}</tspan></text>`;
  }
  s += '<text x="356" y="190" class="mm-road-t">内环高架 Inner Ring</text>';
  s += '<text x="120" y="384" class="mm-road-t">延安高架 Yan’an Elevated</text>';
  s += '<text x="1000" y="566" class="mm-road-t" transform="rotate(38 1000 566)">迎宾高速 → 机场</text>';
  return s;
}
