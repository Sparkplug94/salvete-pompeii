// Pompeii's tiles: lava-stone streets with high kerbs and stepping stones,
// painted plaster walls, shop shutters, mosaics, an atrium pool, a street
// fountain, a mill and an oven. Registers into the shared tile table
// (imported once by world/tilemap.js), like homeArt.js does for Shanghai.
//
// Tile chars: β σ π ρ ω ξ δ Δ Ξ ο χ ϕ φ μ ε Π Λ ι κ ψ ϙ τ ν ϒ

import { TILE_DEFS } from './tileArt.js';
import { PROP_DEFS } from './propArt.js';
import { P, shade } from './palette.js';

export const R = {
  basalt: '#4a4a52', basaltB: '#55555e', basaltDk: '#38383f', basaltHi: '#6a6a74',
  kerb: '#b9ad97', kerbDk: '#8c8170',
  walk: '#a8786a', walkB: '#9b6c5e', walkChip: '#e4d8c8',
  tufa: '#c7b48c', tufaB: '#b9a57b', tufaDk: '#8f7f5c',
  plaster: '#ece2cf', plasterDk: '#d6c9b0',
  red: '#a8332b', redDk: '#7c2420', ochre: '#d8a542', black: '#2a2224',
  wood: '#7a5332', woodDk: '#5a3b22', woodHi: '#9a6c43',
  travertine: '#ddd5c4', travertineB: '#d2c9b6', travertineLine: '#b8ae9a',
  marble: '#efece4', marbleDk: '#cfcabf',
  water: '#4f9fc4', waterDk: '#3b7fa3', waterHi: '#9fd3e8',
  straw: '#d6b86a', strawDk: '#b8964a',
};

const STREET = 'βσ';
const isStreet = (ch) => STREET.includes(ch);

function basalt(p, c) {
  p.rect(0, 0, 16, 16, R.basaltDk);
  // irregular polygonal blocks, set in a staggered pattern
  const off = (c.ty % 2) * 4;
  for (let y = 0; y < 16; y += 8) {
    for (let x = -off; x < 16; x += 8) {
      const v = c.rand();
      const col = v < 0.3 ? R.basaltB : v > 0.8 ? R.basaltHi : R.basalt;
      p.rect(x + 1, y + 1, 6 + (v > 0.5 ? 1 : 0), 6, col);
      p.px(x + 2, y + 2, shade(col, 0.15));
    }
  }
  // cart ruts along the street
  if (c.ty % 3 === 1) { p.hline(0, 15, 5, R.basaltDk); p.hline(0, 15, 11, R.basaltDk); }
  // high kerbs where the street meets the pavement
  if (!isStreet(c.n(0, -1))) { p.rect(0, 0, 16, 3, R.kerb); p.hline(0, 15, 3, R.kerbDk); }
  if (!isStreet(c.n(0, 1))) { p.rect(0, 13, 16, 3, R.kerb); p.hline(0, 15, 12, R.kerbDk); }
  if (!isStreet(c.n(-1, 0))) { p.rect(0, 0, 3, 16, R.kerb); p.vline(3, 0, 15, R.kerbDk); }
  if (!isStreet(c.n(1, 0))) { p.rect(13, 0, 3, 16, R.kerb); p.vline(12, 0, 15, R.kerbDk); }
}

function walkway(p, c) {
  p.rect(0, 0, 16, 16, R.walk);
  p.speckle(0, 0, 16, 16, [R.walkB, R.walkChip], 0.12, c.rand);
}

function plasterWall(p, c, panel, panelDk, frame) {
  p.rect(0, 0, 16, 16, panel);
  p.speckle(0, 0, 16, 16, [panelDk], 0.04, c.rand);
  const above = c.n(0, -1), below = c.n(0, 1);
  const top = !WALLS.includes(above);
  const bottom = !WALLS.includes(below);
  if (top) { p.rect(0, 0, 16, 2, R.black); p.hline(0, 15, 2, frame); }
  // painted panel frames (Fourth Style), one panel per two tiles
  if (c.tx % 2 === 0) p.vline(0, 0, 15, frame);
  if (bottom) {
    p.rect(0, 11, 16, 5, R.black); // the dark dado at the foot of the wall
    p.hline(0, 15, 11, frame);
  }
}

const WALLS = 'ρωξΞΠΛϒΔ';

function fresco(p, c, field, dado, line) {
  p.rect(0, 0, 16, 16, field);
  const top = !WALLS.includes(c.n(0, -1));
  if (top) { p.rect(0, 0, 16, 3, R.black); p.hline(0, 15, 3, R.ochre); }
  if (c.tx % 3 === 0) p.vline(1, 4, 12, line);
  if (c.tx % 3 === 2) p.vline(14, 4, 12, line);
  if ((c.tx + c.ty) % 5 === 0) { p.px(7, 7, line); p.px(8, 7, line); p.px(7, 8, line); } // a little painted motif
  if (!WALLS.includes(c.n(0, 1))) { p.rect(0, 12, 16, 4, dado); p.hline(0, 15, 12, line); }
}

Object.assign(TILE_DEFS, {
  // ---- streets
  'β': { name: 'basalt-street', surface: 'stone', draw: basalt },
  'σ': {
    name: 'stepping-stones', surface: 'stone',
    draw(p, c) {
      basalt(p, c);
      p.ellipse(8, 8, 5, 4, R.tufaDk);
      p.ellipse(8, 7, 5, 4, R.tufa);
      p.hline(5, 10, 5, shade(R.tufa, 0.2));
    },
  },
  'π': { name: 'pavement', surface: 'stone', draw: walkway },
  // ---- outside walls
  'ρ': { name: 'red-plaster', solid: true, draw: (p, c) => plasterWall(p, c, R.red, R.redDk, R.ochre) },
  'ω': { name: 'white-plaster', solid: true, draw: (p, c) => plasterWall(p, c, R.plaster, R.plasterDk, R.red) },
  'ξ': {
    name: 'shop-shutter', solid: true,
    draw(p) {
      p.rect(0, 0, 16, 16, R.wood);
      for (let x = 0; x < 16; x += 4) { p.vline(x, 0, 15, R.woodDk); p.vline(x + 1, 0, 15, R.woodHi); }
      p.rect(0, 0, 16, 2, R.black);
      p.hline(0, 15, 8, R.woodDk);
    },
  },
  'δ': {
    name: 'doorway', surface: 'wood',
    draw(p) {
      p.rect(0, 0, 16, 16, '#2a1e18');
      p.rect(0, 0, 2, 16, R.tufa);
      p.rect(14, 0, 2, 16, R.tufa);
      p.rect(0, 0, 16, 2, R.tufaDk);
      p.rect(2, 13, 12, 3, R.travertine); // threshold
      p.hline(2, 13, 13, R.travertineLine);
    },
  },
  'Δ': {
    name: 'closed-door', solid: true,
    draw(p) {
      p.rect(0, 0, 16, 16, R.wood);
      p.rect(0, 0, 2, 16, R.tufa);
      p.rect(14, 0, 2, 16, R.tufa);
      p.rect(0, 0, 16, 2, R.tufaDk);
      for (const y of [4, 9]) p.hline(2, 13, y, R.woodDk);
      p.vline(8, 2, 15, R.woodDk);
      p.px(10, 8, '#e2b84f'); // bronze ring
    },
  },
  'Ξ': {
    name: 'city-wall', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, R.tufa);
      const off = (c.ty % 2) * 8;
      p.hline(0, 15, 7, R.tufaDk);
      p.hline(0, 15, 15, R.tufaDk);
      p.vline((off + 4) % 16, 0, 7, R.tufaDk);
      p.vline((off + 12) % 16, 8, 15, R.tufaDk);
      p.speckle(0, 0, 16, 16, [R.tufaB, shade(R.tufa, 0.12)], 0.1, c.rand);
    },
  },
  'ο': {
    name: 'gate-passage', surface: 'stone',
    draw(p, c) {
      basalt(p, c);
      p.rect(0, 0, 16, 16, 'rgba(20,14,20,0.35)');
    },
  },
  'χ': {
    name: 'column', solid: true,
    draw(p) {
      p.rect(0, 0, 16, 16, R.travertine);
      p.rect(4, 0, 8, 16, R.marble);
      p.vline(6, 0, 15, R.marbleDk);
      p.vline(9, 0, 15, R.marbleDk);
      p.rect(3, 13, 10, 3, R.marbleDk);
      p.rect(3, 0, 10, 2, R.marbleDk);
    },
  },
  'ϕ': {
    name: 'forum-paving', surface: 'stone',
    draw(p, c) {
      p.rect(0, 0, 16, 16, (c.tx + c.ty) % 2 ? R.travertine : R.travertineB);
      p.hline(0, 15, 0, R.travertineLine);
      p.vline(0, 0, 15, R.travertineLine);
      if (c.rand() < 0.2) p.px(5 + Math.floor(c.rand() * 6), 5 + Math.floor(c.rand() * 6), R.travertineLine);
    },
  },
  'φ': {
    name: 'street-fountain', solid: true,
    draw(p, c) {
      walkway(p, c);
      p.rect(1, 4, 14, 11, R.tufaDk);
      p.rect(2, 5, 12, 9, R.tufa);
      p.rect(3, 7, 10, 6, R.water);
      p.hline(4, 11, 8, R.waterHi);
      p.rect(6, 0, 4, 6, R.tufaB); // the carved head
      p.px(7, 2, R.black);
      p.px(8, 2, R.black);
      p.vline(8, 5, 7, R.waterHi); // the spout
    },
  },
  // ---- interiors
  'μ': {
    name: 'mosaic', surface: 'tile',
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#efe9dd');
      for (let y = 0; y < 16; y += 2) for (let x = (y / 2) % 2; x < 16; x += 2) p.px(x, y, '#e2dacb');
      if ((c.tx + c.ty) % 2 === 0) { p.rect(5, 5, 6, 6, '#2e2a2c'); p.rect(7, 7, 2, 2, '#efe9dd'); }
    },
  },
  'ε': {
    name: 'cocciopesto', surface: 'tile',
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#a35e48');
      p.speckle(0, 0, 16, 16, ['#e9dcc8', '#8a4c3a'], 0.08, c.rand);
    },
  },
  'Π': { name: 'fresco-red', solid: true, draw: (p, c) => fresco(p, c, R.red, R.black, R.ochre) },
  'Λ': { name: 'fresco-black', solid: true, draw: (p, c) => fresco(p, c, R.black, R.red, R.ochre) },
  'ι': {
    name: 'impluvium', solid: true, animated: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, R.marble);
      p.rect(2, 2, 12, 12, R.water);
      p.rect(2, 2, 12, 2, R.waterDk);
      const k = c.frame ?? 0;
      p.hline(4 + k, 8 + k, 7 + (k % 2), R.waterHi);
      p.hline(0, 15, 15, R.marbleDk);
    },
  },
  'κ': {
    name: 'counter', solid: true,
    draw(p) {
      p.rect(0, 0, 16, 16, R.plaster);
      p.rect(0, 0, 16, 4, R.marble);
      p.hline(0, 15, 4, R.marbleDk);
      p.rect(2, 6, 12, 8, R.red);
      p.rect(4, 8, 8, 4, R.ochre);
      p.hline(0, 15, 15, R.plasterDk);
    },
  },
  'ψ': {
    name: 'millstone', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#a35e48');
      p.speckle(0, 0, 16, 16, ['#8a4c3a'], 0.06, c.rand);
      p.rect(3, 9, 10, 6, R.basalt); // the base (meta)
      p.rect(4, 1, 8, 9, R.basaltB); // the hourglass (catillus)
      p.rect(6, 4, 4, 2, R.basaltDk);
      p.rect(1, 4, 3, 2, R.wood); // the bar a donkey pushes
      p.rect(12, 4, 3, 2, R.wood);
    },
  },
  'ϙ': {
    name: 'oven', solid: true,
    draw(p) {
      p.rect(0, 0, 16, 16, R.tufaDk);
      p.ellipse(8, 9, 7, 6, R.tufa);
      p.ellipse(8, 11, 4, 3, '#2a1a14');
      p.rect(5, 11, 6, 2, '#e07a30');
    },
  },
  'τ': {
    name: 'straw', surface: 'grass',
    draw(p, c) {
      p.rect(0, 0, 16, 16, R.straw);
      for (let i = 0; i < 10; i++) {
        const x = Math.floor(c.rand() * 15), y = Math.floor(c.rand() * 15);
        p.hline(x, Math.min(15, x + 2), y, R.strawDk);
      }
    },
  },
  'ν': {
    name: 'bed', solid: true,
    draw(p) {
      p.rect(0, 0, 16, 16, '#a35e48');
      p.rect(1, 2, 14, 13, R.woodDk);
      p.rect(2, 3, 12, 11, '#d9cdb5');
      p.rect(2, 3, 12, 3, '#efe6d2');
      p.rect(2, 8, 12, 6, '#7d5aa6');
    },
  },
  'ϒ': {
    name: 'lararium', solid: true,
    draw(p) {
      p.rect(0, 0, 16, 16, R.red);
      p.rect(2, 1, 12, 3, R.plaster); // the little pediment
      p.rect(3, 4, 10, 8, R.plaster);
      p.rect(4, 5, 8, 6, '#f3e6c8');
      p.line(4, 10, 11, 9, '#3f7c37'); // the painted snake
      p.line(4, 9, 11, 10, '#3f7c37');
      p.rect(3, 12, 10, 4, R.black);
      p.px(7, 13, R.ochre);
    },
  },
});

// ------------------------------------------------------------------ props ---

const SHADOW = 'rgba(28,18,34,0.22)';

Object.assign(PROP_DEFS, {
  amphorae: {
    w: 16, h: 26, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      for (const [x, y] of [[1, 6], [8, 4]]) {
        p.ellipse(x + 3, y + 8, 3, 7, '#b5653f');
        p.rect(x + 2, y, 3, 3, '#9c5233');
        p.vline(x + 1, y + 1, y + 4, '#9c5233');
        p.vline(x + 5, y + 1, y + 4, '#9c5233');
        p.vline(x + 2, y + 5, y + 12, '#cf8458');
        p.px(x + 3, y + 16, '#9c5233');
      }
    },
    shadow: (p) => p.ellipse(8, 24, 7, 2, SHADOW),
  },
  boat: {
    w: 48, h: 26, ox: 0, foot: [[0, 0], [1, 0], [2, 0]], outline: true,
    draw(p) {
      p.rect(4, 12, 40, 7, '#7a5332');
      p.rect(2, 10, 44, 3, '#9a6c43');
      p.rect(8, 19, 32, 3, '#5a3b22');
      p.hline(4, 43, 15, '#a8332b');
      p.vline(24, 0, 11, '#5a3b22'); // mast
      p.rect(18, 1, 12, 7, '#ece2cf'); // furled sail
      p.hline(18, 29, 4, '#d6c9b0');
      p.px(5, 13, '#2a2224'); // the painted eye at the bow
    },
  },
  cart: {
    w: 32, h: 22, ox: 0, foot: [[0, 0], [1, 0]], outline: true,
    draw(p) {
      p.rect(2, 4, 28, 9, '#7a5332');
      p.hline(2, 29, 4, '#9a6c43');
      p.circle(9, 16, 5, '#5a3b22');
      p.circle(9, 16, 2, '#9a6c43');
      p.circle(23, 16, 5, '#5a3b22');
      p.circle(23, 16, 2, '#9a6c43');
    },
    shadow: (p) => p.rect(3, 20, 26, 2, SHADOW),
  },
  lampStall: { // a trestle table of clay oil lamps, for the lamp seller on the via
    w: 16, h: 20, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      p.rect(1, 8, 14, 3, '#9a6c43');
      p.hline(1, 14, 8, '#b98a5a');
      p.vline(2, 11, 19, '#5a3b22');
      p.vline(13, 11, 19, '#5a3b22');
      for (const [x, y] of [[2, 5], [7, 4], [11, 5], [5, 1]]) {
        p.rect(x, y + 1, 4, 2, '#c97c4a'); // the lamp's body
        p.px(x + 4, y + 1, '#c97c4a'); // its nozzle
        p.px(x + 1, y, '#a85f35');
      }
      p.px(10, 4, '#f2c14e'); // one of them is lit
      p.px(10, 3, '#fff1b8');
    },
    shadow: (p) => p.rect(2, 18, 12, 2, SHADOW),
  },
  shrine: { // a statue on a plinth, for the forum
    w: 16, h: 40, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      p.rect(2, 26, 12, 14, '#ddd5c4');
      p.hline(2, 13, 26, '#efece4');
      p.rect(5, 6, 6, 20, '#cfcabf');
      p.circle(8, 4, 3, '#cfcabf');
      p.rect(3, 9, 2, 8, '#cfcabf');
      p.line(5, 8, 10, 22, '#b8ae9a');
    },
  },
});
