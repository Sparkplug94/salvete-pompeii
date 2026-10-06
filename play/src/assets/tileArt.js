// Procedural 16×16 tiles. Each definition carries its gameplay properties
// (solid, footstep surface, warp-able) *and* a draw function, so a map only
// needs a grid of characters.
//
// draw(p, c)  – p: Painter with origin at the tile's top-left
//               c: { n(dx,dy) → neighbour tile char, rand(), tx, ty, frame }
// dynamic(p, c, world) – optional per-frame overlay (doors, gates, windows)

import { P, shade } from './palette.js';

const ROADLIKE = 'r:-z';
const WALLS = 'RQUMbWdDnyNvVEmslJHIKCXZ#ABcLj14678';

function isWallish(ch) {
  return WALLS.includes(ch);
}

// Metro tiles take their accent colour from the map's theme (the line colour).
const DEFAULT_THEME = { line: P.line2, lineDk: P.line2Dk, lineHi: P.line2Hi };
const TH = (c) => c.theme ?? DEFAULT_THEME;

// ---------------------------------------------------------------- ground ---

function pavement(p, c, base, alt, line) {
  p.rect(0, 0, 16, 16, base);
  for (const [sx, sy] of [[0, 0], [8, 0], [0, 8], [8, 8]]) {
    if (c.rand() < 0.45) p.rect(sx + 1, sy + 1, 7, 7, alt);
  }
  p.hline(0, 15, 0, line);
  p.hline(0, 15, 8, line);
  p.vline(0, 0, 15, line);
  p.vline(8, 0, 15, line);
  p.speckle(1, 1, 15, 15, [P.paveSpeck, line], 0.035, c.rand);
}

function roadBase(p, c) {
  p.rect(0, 0, 16, 16, P.asphalt);
  p.speckle(0, 0, 16, 16, [P.asphaltB, P.asphaltDk], 0.14, c.rand);
  if (!ROADLIKE.includes(c.n(0, -1))) {
    p.rect(0, 0, 16, 2, P.curb);
    p.hline(0, 15, 2, P.curbDk);
  }
  if (!ROADLIKE.includes(c.n(0, 1))) {
    p.hline(0, 15, 13, P.asphaltDk);
    p.rect(0, 14, 16, 2, P.curb);
  }
}

function grassBase(p, c) {
  p.rect(0, 0, 16, 16, P.grassA);
  for (let i = 0; i < 9; i++) {
    const x = Math.floor(c.rand() * 16), y = 1 + Math.floor(c.rand() * 15);
    p.px(x, y, P.grassB);
    p.px(x, y - 1, c.rand() < 0.5 ? P.grassC : P.grassB);
  }
  if (c.rand() < 0.22) {
    const x = 2 + Math.floor(c.rand() * 12), y = 2 + Math.floor(c.rand() * 12);
    const col = [P.white, P.gold, '#f5a3c0'][Math.floor(c.rand() * 3)];
    p.px(x, y, col);
  }
}

function brickCourses(p, c, grey, red) {
  p.rect(0, 0, 16, 16, P.mortar);
  for (let r = 0; r < 4; r++) {
    const course = c.ty * 4 + r;
    const off = course % 2 ? 4 : 0;
    const base = course % 3 === 2 ? red : grey;
    for (let bx = -off; bx < 16; bx += 8) {
      const v = c.rand();
      const col = v < 0.2 ? shade(base, 0.08) : v > 0.85 ? shade(base, -0.08) : base;
      p.rect(bx, r * 4, 7, 3, col);
    }
  }
}

function plinth(p, c) {
  if (!isWallish(c.n(0, 1))) {
    p.rect(0, 13, 16, 3, P.stoneDk);
    p.hline(0, 15, 13, P.stone);
  }
}

function roof(p, c, col, hi, dk, same) {
  p.rect(0, 0, 16, 16, col);
  for (let r = 0; r < 4; r++) {
    const y = r * 4;
    p.hline(0, 15, y + 3, dk);
    const off = r % 2 ? 2 : 0;
    for (let x = off; x < 16; x += 4) p.vline(x, y, y + 1, hi);
  }
  if (c.n(0, -1) !== same) {
    p.rect(0, 0, 16, 2, dk);
    p.hline(0, 15, 0, hi);
  }
  if (c.n(0, 1) !== same) {
    p.rect(0, 12, 16, 4, dk);
    p.hline(0, 15, 12, hi);
    for (let x = 1; x < 16; x += 4) p.rect(x, 14, 2, 2, hi);
    p.hline(0, 15, 15, P.outline);
  }
  if (c.n(-1, 0) !== same) p.vline(0, 0, 15, dk);
  if (c.n(1, 0) !== same) p.vline(15, 0, 15, dk);
}

function floorTile(p, c, a, b, line) {
  p.rect(0, 0, 16, 16, (c.tx + c.ty) % 2 ? a : b);
  p.hline(0, 15, 0, line);
  p.vline(0, 0, 15, line);
  if (c.rand() < 0.3) {
    p.px(4, 4, shade(a, 0.4));
    p.px(5, 5, shade(a, 0.4));
  }
}

function glassRail(p) {
  p.rect(0, 4, 16, 9, 'rgba(160,210,230,0.45)');
  p.hline(0, 15, 3, P.steelHi);
  p.hline(0, 15, 4, P.steelDk);
  p.vline(0, 3, 13, P.steelDk);
  p.vline(8, 3, 13, P.steelDk);
  p.line(3, 11, 6, 6, 'rgba(255,255,255,0.5)');
  p.rect(0, 13, 16, 1, 'rgba(20,20,30,0.18)');
}

// ------------------------------------------------------------ definitions ---

export const TILE_DEFS = {
  ' ': { name: 'void', solid: true, draw: (p) => p.rect(0, 0, 16, 16, '#17131d') },

  // ---- street & park
  '.': { name: 'pavement', surface: 'stone', draw: (p, c) => pavement(p, c, P.paveA, P.paveB, P.paveLine) },
  't': {
    name: 'tactile', surface: 'stone',
    draw(p) {
      p.rect(0, 0, 16, 16, P.tactile);
      p.hline(0, 15, 0, P.tactileDk);
      p.vline(0, 0, 15, P.tactileDk);
      p.hline(0, 15, 8, P.tactileDk);
      p.vline(8, 0, 15, P.tactileDk);
      for (const x of [2, 5, 10, 13]) {
        for (const y0 of [2, 10]) {
          p.vline(x, y0, y0 + 4, P.tactileHi);
          p.vline(x + 1, y0 + 1, y0 + 4, P.tactileDk);
        }
      }
    },
  },
  ',': {
    name: 'plaza', surface: 'stone',
    draw(p, c) {
      p.rect(0, 0, 16, 16, P.plazaA);
      if (c.rand() < 0.5) p.rect(1, 1, 15, 7, P.plazaB);
      if (c.rand() < 0.5) p.rect(1, 9, 15, 7, P.plazaB);
      p.hline(0, 15, 0, P.plazaLine);
      p.hline(0, 15, 8, P.plazaLine);
      p.vline(c.ty % 2 ? 8 : 0, 0, 7, P.plazaLine);
      p.vline(c.ty % 2 ? 0 : 8, 9, 15, P.plazaLine);
      p.speckle(1, 1, 15, 15, [shade(P.plazaA, 0.2), P.plazaLine], 0.03, c.rand);
    },
  },
  'r': { name: 'road', surface: 'stone', draw: roadBase },
  ':': {
    name: 'road-lane', surface: 'stone',
    draw(p, c) {
      roadBase(p, c);
      if (c.tx % 2 === 0) p.rect(2, 0, 11, 2, P.lane);
    },
  },
  '-': {
    name: 'road-railing', solid: true,
    draw(p, c) {
      roadBase(p, c);
      p.rect(0, 7, 16, 1, P.laneY);
      p.rect(0, 9, 16, 1, P.laneY);
      p.rect(0, 11, 16, 1, 'rgba(20,16,30,0.35)');
      for (const x of [2, 10]) p.rect(x, 3, 2, 8, P.steelDk);
      p.rect(0, 3, 16, 2, P.lane);
      p.hline(0, 15, 5, P.steelDk);
      p.rect(0, 8, 16, 1, P.lane);
      for (let x = 0; x < 16; x += 3) p.vline(x, 5, 8, 'rgba(235,230,219,0.75)');
    },
  },
  'z': {
    name: 'zebra', surface: 'stone',
    draw(p, c) {
      roadBase(p, c);
      const top = ROADLIKE.includes(c.n(0, -1)) ? 0 : 3;
      const bot = ROADLIKE.includes(c.n(0, 1)) ? 16 : 13;
      p.rect(1, top, 5, bot - top, P.lane);
      p.rect(9, top, 5, bot - top, P.lane);
    },
  },
  'g': {
    name: 'grass', surface: 'grass',
    draw(p, c) {
      grassBase(p, c);
      const open = (ch) => !'gFh'.includes(ch);
      if (open(c.n(0, -1))) p.hline(0, 15, 0, P.grassDk);
      if (open(c.n(0, 1))) p.hline(0, 15, 15, P.grassDk);
      if (open(c.n(-1, 0))) p.vline(0, 0, 15, P.grassDk);
      if (open(c.n(1, 0))) p.vline(15, 0, 15, P.grassDk);
    },
  },
  'F': {
    name: 'flowerbed', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, P.soil);
      p.speckle(0, 0, 16, 16, [P.soilDk], 0.2, c.rand);
      const cols = [P.red, '#f28cb1', P.gold, P.white, '#b77ee0'];
      for (let i = 0; i < 6; i++) {
        const x = 1 + Math.floor(c.rand() * 12), y = 2 + Math.floor(c.rand() * 11);
        p.rect(x - 1, y + 1, 4, 2, P.hedgeHi);
        p.px(x + 2, y, P.hedge);
        const col = cols[Math.floor(c.rand() * cols.length)];
        p.rect(x, y, 2, 2, col);
        p.px(x, y, shade(col, 0.4));
      }
      const edge = P.stoneDk;
      if (c.n(0, -1) !== 'F') p.hline(0, 15, 0, edge);
      if (c.n(0, 1) !== 'F') { p.hline(0, 15, 15, edge); p.hline(0, 15, 14, P.stone); }
      if (c.n(-1, 0) !== 'F') p.vline(0, 0, 15, edge);
      if (c.n(1, 0) !== 'F') p.vline(15, 0, 15, edge);
    },
  },
  'h': {
    name: 'hedge', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, P.hedge);
      p.speckle(0, 0, 16, 16, [P.hedgeHi], 0.2, c.rand);
      p.speckle(0, 0, 16, 16, [P.hedgeDk], 0.1, c.rand);
      if (c.n(0, -1) !== 'h') {
        p.hline(1, 14, 0, P.hedgeHi);
        p.hline(0, 15, 1, P.hedgeHi);
        p.px(0, 0, P.hedgeDk);
        p.px(15, 0, P.hedgeDk);
      }
      if (c.n(0, 1) !== 'h') {
        p.rect(0, 10, 16, 6, P.hedgeDk);
        p.speckle(0, 10, 16, 5, [P.hedge], 0.25, c.rand);
        p.hline(0, 15, 10, P.hedgeHi);
        p.hline(0, 15, 15, P.outline);
      }
    },
  },
  'w': {
    name: 'water', solid: true, animated: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, P.water);
      p.speckle(0, 0, 16, 16, [P.waterDk], 0.025, c.rand);
      for (let k = 0; k < 3; k++) {
        const bx = Math.floor(c.rand() * 16), y = 2 + Math.floor(c.rand() * 12);
        const x = (bx + c.frame * 2 + k) % 16;
        const len = 3;
        for (let i = 0; i < len; i++) p.px((x + i) % 16, y, P.waterHi);
      }
      if (c.n(0, -1) !== 'w') p.rect(0, 0, 16, 3, P.waterDk);
      if (c.n(-1, 0) !== 'w') p.vline(0, 0, 15, P.waterDk);
    },
  },
  'o': {
    name: 'stone-rim', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, P.stone);
      p.hline(0, 15, 0, P.stoneHi);
      p.hline(0, 15, 1, P.stoneHi);
      p.rect(0, 12, 16, 4, P.stoneDk);
      p.vline(c.tx % 2 ? 4 : 11, 2, 11, P.stoneDk);
      p.speckle(0, 2, 16, 10, [P.stoneDk], 0.05, c.rand);
      if (c.n(0, 1) === 'w') p.rect(0, 14, 16, 2, P.waterDk);
    },
  },
  'a': {
    name: 'court', surface: 'court',
    draw(p, c) {
      p.rect(0, 0, 16, 16, P.court);
      p.speckle(0, 0, 16, 16, [P.courtB, shade(P.court, -0.1)], 0.12, c.rand);
    },
  },
  'x': {
    name: 'fence', solid: true,
    draw(p, c) {
      const below = c.n(0, 1);
      if ('a'.includes(below) || 'a'.includes(c.n(0, -1))) p.rect(0, 0, 16, 16, P.court);
      else grassBase(p, c);
      const horiz = c.n(-1, 0) === 'x' || c.n(1, 0) === 'x';
      const vert = c.n(0, -1) === 'x' || c.n(0, 1) === 'x';
      if (horiz) {
        for (let x = -12; x < 16; x += 3) {
          p.line(x, 13, x + 10, 3, 'rgba(200,205,214,0.55)');
          p.line(x + 10, 13, x, 3, 'rgba(200,205,214,0.35)');
        }
        p.rect(0, 2, 16, 1, P.steelHi);
        p.rect(0, 3, 16, 1, P.steelDk);
        p.rect(0, 13, 16, 1, P.steelDk);
        p.rect(0, 14, 16, 1, 'rgba(20,16,30,0.3)');
        p.rect(0, 2, 2, 12, P.steelDk);
        p.px(0, 2, P.steelHi);
      }
      if (vert || !horiz) {
        p.rect(7, 0, 2, 16, P.steelDk);
        p.vline(7, 0, 15, P.steelHi);
        p.rect(9, 0, 1, 16, 'rgba(20,16,30,0.25)');
      }
    },
  },
  'k': {
    name: 'deck', surface: 'wood',
    draw(p, c) {
      p.rect(0, 0, 16, 16, P.wood);
      for (let y = 0; y < 16; y += 4) {
        p.hline(0, 15, y + 3, P.woodDk);
        p.vline(Math.floor(c.rand() * 16), y, y + 2, P.woodDk);
        p.hline(1, 6, y + 1, P.woodHi);
      }
    },
  },
  'i': {
    name: 'rail', solid: true,
    draw(p, c) {
      TILE_DEFS.k.draw(p, c);
      glassRail(p);
    },
  },

  // ---- buildings
  'R': { name: 'roof', solid: true, draw: (p, c) => roof(p, c, P.roof, P.roofHi, P.roofDk, 'R') },
  'Q': { name: 'roof-red', solid: true, draw: (p, c) => roof(p, c, P.roofRed, P.roofRedHi, P.roofRedDk, 'Q') },
  'U': {
    name: 'flat-roof', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, P.concrete);
      p.speckle(0, 0, 16, 16, [P.concreteDk, P.concreteHi], 0.08, c.rand);
      if (c.n(0, -1) !== 'U') { p.rect(0, 0, 16, 2, P.concreteHi); p.hline(0, 15, 2, P.concreteDk); }
      if (c.n(0, 1) !== 'U') {
        p.rect(0, 11, 16, 5, P.concreteDk);
        p.hline(0, 15, 11, P.concreteHi);
        p.hline(0, 15, 15, P.outline);
      }
      if (c.n(-1, 0) !== 'U') p.rect(0, 0, 2, 16, P.concreteHi);
      if (c.n(1, 0) !== 'U') p.rect(14, 0, 2, 16, P.concreteDk);
      if (c.rand() < 0.28 && c.n(0, 1) === 'U') {
        p.rect(4, 4, 8, 6, P.steel);
        p.rect(4, 4, 8, 1, P.steelHi);
        p.rect(4, 10, 8, 1, 'rgba(20,16,30,0.3)');
        p.circle(8, 7, 2, P.steelDk);
        p.px(8, 7, P.steel);
      }
    },
  },
  'M': {
    name: 'glass-canopy', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, P.glass);
      p.line(2, 14, 12, 2, P.glassHi);
      p.line(5, 14, 14, 4, 'rgba(230,246,252,0.6)');
      p.hline(0, 15, 0, P.steelDk);
      p.vline(0, 0, 15, P.steelDk);
      p.hline(0, 15, 8, P.steelDk);
      if (c.n(0, 1) !== 'M') {
        p.rect(0, 12, 16, 4, P.steelDk);
        p.hline(0, 15, 12, P.steelHi);
        p.hline(0, 15, 15, P.outline);
      }
      if (c.n(1, 0) !== 'M') p.vline(15, 0, 15, P.steelDk);
    },
  },
  'b': {
    name: 'shikumen-brick', solid: true,
    draw(p, c) {
      brickCourses(p, c, P.brickGrey, P.brickRed);
      plinth(p, c);
    },
  },
  'W': {
    name: 'shikumen-window', solid: true,
    draw(p, c) {
      brickCourses(p, c, P.brickGrey, P.brickRed);
      p.rect(2, 1, 12, 1, P.stone);
      p.rect(3, 2, 10, 10, '#5a2a26');
      p.rect(4, 3, 8, 8, P.glassDk);
      p.rect(4, 3, 8, 3, shade(P.glassDk, 0.2));
      p.vline(8, 3, 10, '#5a2a26');
      p.hline(4, 11, 6, '#5a2a26');
      p.px(5, 4, P.glassHi);
      p.px(6, 4, P.glassHi);
      p.px(5, 5, P.glassHi);
      p.rect(2, 12, 12, 1, P.stone);
      p.rect(2, 13, 12, 1, P.stoneDk);
      plinth(p, c);
    },
  },
  'd': {
    name: 'shikumen-pediment', solid: true,
    draw(p, c) {
      brickCourses(p, c, P.brickGrey, P.brickRed);
      p.hline(4, 11, 3, P.stone);
      p.hline(2, 13, 4, P.stone);
      p.rect(1, 5, 14, 11, P.stone);
      p.hline(2, 13, 4, P.stoneHi);
      p.rect(3, 7, 10, 5, P.stoneDk);
      p.rect(4, 8, 8, 3, shade(P.stoneDk, -0.1));
      p.px(7, 9, P.brass);
      p.px(8, 9, P.brass);
      p.rect(3, 13, 10, 3, P.lacquer);
    },
  },
  'D': {
    name: 'shikumen-door', solid: true,
    draw(p) {
      p.rect(0, 0, 16, 16, P.mortar);
      p.rect(1, 0, 14, 16, P.stone);
      p.rect(3, 0, 10, 15, P.lacquer);
      p.vline(7, 0, 14, P.ink);
      p.vline(4, 1, 13, '#43343d');
      p.vline(9, 1, 13, '#43343d');
      p.rect(5, 6, 2, 2, P.brass);
      p.rect(9, 6, 2, 2, P.brass);
      p.rect(0, 15, 16, 1, P.stoneDk);
    },
  },
  'n': {
    name: 'noodle-wall', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, P.wood);
      for (const x of [3, 7, 11, 15]) {
        p.vline(x, 0, 15, P.woodDk);
        p.vline(x - 2, 0, 15, P.woodHi);
      }
      plinth(p, c);
    },
  },
  'y': {
    name: 'noodle-window', solid: true,
    draw(p, c) {
      TILE_DEFS.n.draw(p, c);
      p.rect(2, 2, 12, 10, P.woodDeep);
      p.rect(3, 3, 10, 8, '#f6d897');
      p.rect(3, 8, 10, 3, '#eab86a');
      p.vline(6, 3, 10, P.woodDeep);
      p.vline(9, 3, 10, P.woodDeep);
      p.hline(3, 12, 6, P.woodDeep);
      p.rect(2, 12, 12, 1, P.woodHi);
    },
  },
  'N': {
    name: 'noodle-door', solid: true,
    draw(p) {
      p.rect(0, 0, 16, 16, P.wood);
      p.rect(1, 0, 14, 16, P.woodDeep);
      p.rect(2, 0, 12, 16, '#3a2418');
      p.rect(2, 0, 12, 9, '#2f4f8c');
      p.vline(6, 2, 8, '#223a69');
      p.vline(10, 2, 8, '#223a69');
      p.circle(8, 4, 2, P.white);
      p.px(8, 4, '#2f4f8c');
      p.rect(2, 0, 12, 1, P.woodHi);
      p.rect(0, 15, 16, 1, P.stoneDk);
    },
  },
  'v': {
    name: 'store-wall', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#eef0ef');
      p.speckle(0, 0, 16, 10, ['#e2e5e4'], 0.1, c.rand);
      p.rect(0, 10, 16, 2, P.teal);
      p.rect(0, 12, 16, 2, P.orange);
      p.rect(0, 14, 16, 2, '#dfe3e2');
      p.hline(0, 15, 15, P.steelDk);
    },
  },
  'V': {
    name: 'store-glass', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, P.steelDk);
      p.rect(1, 1, 14, 12, P.glass);
      p.hline(1, 14, 5, P.glassDk);
      p.hline(1, 14, 9, P.glassDk);
      const cols = [P.red, P.gold, P.teal, P.white, '#4a7fd0', '#5cb85c'];
      for (const y of [3, 7, 11]) {
        for (let x = 2; x < 14; x += 2) if (c.rand() < 0.75) p.rect(x, y, 1, 2, cols[Math.floor(c.rand() * cols.length)]);
      }
      p.line(3, 12, 10, 1, 'rgba(240,250,255,0.55)');
      p.line(6, 12, 13, 3, 'rgba(240,250,255,0.35)');
      p.rect(0, 13, 16, 3, P.concreteDk);
    },
  },
  'E': {
    name: 'store-door', surface: 'tile',
    draw(p) {
      p.rect(0, 0, 16, 16, P.steelDk);
      p.rect(1, 1, 6, 14, P.glass);
      p.rect(9, 1, 6, 14, P.glass);
      p.line(2, 12, 6, 3, 'rgba(240,250,255,0.6)');
      p.line(10, 12, 14, 3, 'rgba(240,250,255,0.6)');
      p.vline(6, 6, 9, P.steelHi);
      p.vline(9, 6, 9, P.steelHi);
      p.rect(0, 15, 16, 1, '#6b6f78');
    },
  },
  'm': {
    name: 'granite-wall', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, P.granite);
      p.speckle(0, 0, 16, 16, [P.graniteB, P.graniteDk, P.steelHi], 0.14, c.rand);
      p.hline(0, 15, 7, P.graniteDk);
      p.vline(c.ty % 2 ? 0 : 8, 0, 7, P.graniteDk);
      plinth(p, c);
    },
  },
  's': {
    name: 'stairs-down', surface: 'stone',
    draw(p) {
      p.rect(0, 0, 16, 16, P.granite);
      p.rect(2, 0, 12, 16, '#2c2b34');
      p.rect(3, 0, 10, 2, '#f4e6c3');
      for (let i = 0; i < 7; i++) {
        const y = 15 - i * 2;
        p.hline(2, 13, y, shade('#8a8993', -i * 0.09));
      }
      p.vline(1, 0, 15, P.steelHi);
      p.vline(14, 0, 15, P.steelHi);
    },
  },
  'S': {
    name: 'stairs-up', surface: 'tile',
    draw(p) {
      p.rect(0, 0, 16, 16, P.tileFloor);
      for (let y = 0; y < 16; y += 3) {
        p.hline(1, 14, y, P.white);
        p.hline(1, 14, y + 1, P.tileFloorLine);
        p.px(3, y + 1, P.tactile);
        p.px(12, y + 1, P.tactile);
      }
      p.vline(0, 0, 15, P.steelDk);
      p.vline(15, 0, 15, P.steelDk);
    },
  },

  // ---- metro interior
  'f': { name: 'station-floor', surface: 'tile', draw: (p, c) => floorTile(p, c, P.tileFloor, P.tileFloorB, P.tileFloorLine) },
  'l': {
    name: 'station-wall', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, P.wallPanel);
      p.vline(c.tx % 2 ? 0 : 8, 0, 15, P.wallPanelDk);
      if (!isWallish(c.n(0, -1))) { p.rect(0, 0, 16, 3, '#5d5a66'); p.hline(0, 15, 3, P.wallPanelDk); }
      if (!isWallish(c.n(0, 1))) {
        p.rect(0, 7, 16, 3, TH(c).line);
        p.hline(0, 15, 10, TH(c).lineDk);
        p.rect(0, 13, 16, 3, P.graniteDk);
        p.hline(0, 15, 13, P.granite);
      }
    },
  },
  '#': {
    name: 'glass-barrier', solid: true,
    draw(p, c) {
      floorTile(p, c, P.tileFloor, P.tileFloorB, P.tileFloorLine);
      glassRail(p);
    },
  },
  'C': {
    name: 'service-counter', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 6, '#f3f1ec');
      p.hline(0, 15, 0, P.white);
      p.hline(0, 15, 5, P.wallPanelDk);
      p.rect(0, 6, 16, 10, '#4f6275');
      p.rect(0, 8, 16, 2, TH(c).line);
      p.rect(0, 14, 16, 2, '#39485a');
    },
  },
  'G': {
    name: 'fare-gate', surface: 'tile',
    draw(p, c) {
      floorTile(p, c, P.tileFloor, P.tileFloorB, P.tileFloorLine);
      p.rect(3, 1, 10, 14, 'rgba(140,198,62,0.18)');
      for (const x of [0, 13]) {
        p.rect(x, 1, 3, 14, P.steel);
        p.rect(x, 1, 3, 2, P.steelHi);
        p.rect(x, 13, 3, 2, P.steelDk);
      }
    },
    dynamic(p, c, w) {
      const open = w.gatesOpen;
      p.px(1, 3, open ? P.line2Hi : P.red);
      p.px(14, 3, open ? P.line2Hi : P.red);
      if (!open) {
        p.rect(3, 7, 4, 3, P.redHi);
        p.rect(9, 7, 4, 3, P.redHi);
        p.hline(3, 6, 9, P.redDk);
        p.hline(9, 12, 9, P.redDk);
      } else {
        p.rect(3, 7, 1, 3, P.redHi);
        p.rect(12, 7, 1, 3, P.redHi);
      }
    },
  },
  'P': {
    name: 'platform', surface: 'tile',
    draw(p, c) {
      p.rect(0, 0, 16, 16, P.granite);
      p.speckle(0, 0, 16, 16, [P.graniteB, P.graniteDk, '#b4b6bc'], 0.2, c.rand);
      p.hline(0, 15, 0, P.graniteDk);
      p.vline(0, 0, 15, P.graniteDk);
    },
  },
  'Y': {
    name: 'platform-edge', surface: 'tile',
    draw(p) {
      p.rect(0, 0, 16, 16, P.tactile);
      for (let y = 2; y < 16; y += 4) for (let x = 2; x < 16; x += 4) {
        p.px(x, y, P.tactileHi);
        p.px(x + 1, y + 1, P.tactileDk);
      }
      p.hline(0, 15, 0, P.tactileDk);
      p.vline(0, 0, 15, P.tactileDk);
    },
  },
  '^': {
    name: 'tunnel-wall', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#34323c');
      p.speckle(0, 0, 16, 16, ['#3c3a45', '#2b2932'], 0.2, c.rand);
      p.hline(0, 15, 6, '#26242c');
      if (c.tx % 4 === 1) { p.rect(0, 1, 16, 4, '#4b4957'); p.rect(2, 2, 12, 2, '#e8e3cf'); }
      if (c.tx % 6 === 3) {
        p.rect(1, 8, 14, 7, P.white);
        p.rect(2, 9, 12, 5, ['#d95d4e', '#4f8fd6', '#f2c14e'][c.tx % 3]);
        p.rect(3, 10, 5, 1, P.white);
      }
    },
  },
  'T': {
    name: 'track', solid: true,
    draw(p) {
      p.rect(0, 0, 16, 16, '#2a2930');
      for (const x of [1, 5, 9, 13]) p.rect(x, 3, 2, 11, '#3e3630');
      for (const y of [5, 11]) {
        p.hline(0, 15, y, P.steelHi);
        p.hline(0, 15, y + 1, P.steelDk);
      }
      p.rect(0, 0, 16, 2, '#1f1e24');
    },
  },
  '|': {
    name: 'screen-door-glass', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, P.granite);
      p.rect(0, 3, 16, 12, 'rgba(90,110,130,0.55)');
      p.rect(0, 0, 16, 3, P.steelDk);
      p.hline(0, 15, 0, P.steelHi);
      p.rect(0, 15, 16, 1, P.steelDk);
      p.vline(0, 3, 14, P.steel);
      p.line(3, 13, 8, 5, 'rgba(230,246,252,0.45)');
      p.rect(6, 1, 4, 1, TH(c).line);
    },
  },
  'O': {
    name: 'screen-door', surface: 'tile',
    draw(p) {
      p.rect(0, 0, 16, 16, P.granite);
      p.rect(0, 0, 16, 3, P.steelDk);
      p.hline(0, 15, 0, P.steelHi);
      p.rect(0, 15, 16, 1, P.steelDk);
    },
    dynamic(p, c, w) {
      const open = w.doorsOpen ?? 0;
      p.rect(0, 3, 16, 12, w.trainDocked ? '#3a4452' : '#2a2930');
      if (w.trainDocked) {
        p.rect(0, 5, 16, 2, '#f4efe0');
        p.rect(2, 9, 3, 6, '#5d6776');
      }
      const pw = Math.round(8 * (1 - open));
      if (pw > 0) {
        p.rect(0, 3, pw, 12, 'rgba(120,140,160,0.9)');
        p.rect(16 - pw, 3, pw, 12, 'rgba(120,140,160,0.9)');
        p.vline(pw - 1, 3, 14, P.steel);
        p.vline(16 - pw, 3, 14, P.steel);
        p.line(1, 12, Math.max(1, pw - 2), 6, 'rgba(230,246,252,0.45)');
      }
      p.px(7, 1, open > 0 ? P.line2Hi : P.red);
      p.px(8, 1, open > 0 ? P.line2Hi : P.red);
    },
  },

  // ---- convenience store
  'q': {
    name: 'store-floor', surface: 'tile',
    draw(p, c) {
      for (const [sx, sy] of [[0, 0], [8, 0], [0, 8], [8, 8]]) {
        p.rect(sx, sy, 8, 8, ((sx + sy) / 8 + c.tx + c.ty) % 2 ? P.checkA : P.checkB);
      }
    },
  },
  'J': {
    name: 'store-back-wall', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#efe4ca');
      if (!isWallish(c.n(0, -1))) { p.rect(0, 0, 16, 3, '#8a7f6a'); }
      if (!isWallish(c.n(0, 1))) { p.rect(0, 13, 16, 3, P.woodDk); p.hline(0, 15, 13, P.woodHi); }
      p.rect(0, 5, 16, 1, '#dccfb0');
    },
  },
  'H': {
    name: 'shelf', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 3, P.shelf);
      p.hline(0, 15, 0, P.steelHi);
      p.rect(0, 3, 16, 13, '#8e98a5');
      const cols = [P.red, P.orange, P.teal, P.gold, P.white, '#4a7fd0', '#5cb85c', '#f28cb1', '#8b5a3c'];
      for (const y of [4, 8, 12]) {
        let x = 1;
        while (x < 15) {
          const w = 2 + Math.floor(c.rand() * 2);
          const h = 2 + Math.floor(c.rand() * 2);
          const col = cols[Math.floor(c.rand() * cols.length)];
          p.rect(x, y + 3 - h, Math.min(w, 15 - x), h, col);
          p.px(x, y + 3 - h, shade(col, 0.35));
          x += w + (c.rand() < 0.3 ? 1 : 0);
        }
        p.hline(0, 15, y + 3, P.shelfDk);
      }
      p.vline(0, 3, 15, P.shelfDk);
      p.vline(15, 3, 15, P.shelfDk);
    },
  },
  'I': {
    name: 'fridge', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, P.steelDk);
      p.rect(1, 1, 14, 14, '#c6e6f0');
      const cols = [P.red, P.teal, P.gold, '#4a7fd0', '#5cb85c', P.white, P.orange];
      for (const y of [2, 7, 11]) {
        for (let x = 2; x < 14; x += 2) {
          const col = cols[Math.floor(c.rand() * cols.length)];
          p.rect(x, y, 1, 3, col);
          p.px(x, y, shade(col, 0.4));
        }
        p.hline(1, 14, y + 3, '#9cc2ce');
      }
      p.line(3, 13, 9, 2, 'rgba(255,255,255,0.4)');
      p.vline(13, 5, 9, P.steelHi);
    },
  },
  'K': {
    name: 'checkout', solid: true,
    draw(p) {
      p.rect(0, 0, 16, 6, P.woodHi);
      p.hline(0, 15, 5, P.woodDk);
      p.rect(0, 6, 16, 10, '#e9ecea');
      p.rect(0, 8, 16, 2, P.teal);
      p.rect(0, 10, 16, 1, P.orange);
      p.rect(0, 14, 16, 2, P.steelDk);
    },
  },

  // ---- train
  'e': {
    name: 'train-floor', surface: 'metal',
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#8d96a3');
      for (let y = 1; y < 16; y += 4) for (let x = (y % 8 === 1 ? 1 : 3); x < 16; x += 4) p.px(x, y, '#a1a9b5');
      if (c.n(0, -1) === 'u') p.rect(0, 0, 16, 2, 'rgba(20,16,30,0.25)');
    },
  },
  'u': {
    name: 'train-seat', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#8d96a3');
      p.rect(0, 2, 16, 10, P.steel);
      p.hline(0, 15, 2, P.steelHi);
      p.hline(0, 15, 3, P.steelHi);
      p.vline(c.tx % 2 ? 15 : 7, 2, 11, P.steelDk);
      p.rect(0, 12, 16, 2, P.steelDk);
      p.rect(0, 14, 16, 2, '#5d6470');
    },
  },
  'X': {
    name: 'train-wall', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#e5e7ea');
      p.rect(0, 0, 16, 2, '#c3c7cd');
      p.rect(1, 3, 14, 8, P.steelDk);
      p.rect(0, 12, 16, 2, TH(c).line);
      p.rect(0, 14, 16, 2, '#c3c7cd');
    },
    dynamic(p, c, w) {
      const speed = w.trainSpeed ?? 0;
      p.rect(2, 4, 12, 6, '#1b1e27');
      if (w.trainStation || w.platformVis) {
        p.rect(2, 4, 12, 6, '#d9d4c6');
        p.rect(2, 8, 12, 2, P.tactile);
        const off = ((((c.tx * 16 + Math.round(w.scroll ?? 0)) % 64) + 64) % 64);
        if (off < 14) p.rect(2 + Math.max(0, 12 - off), 4, Math.min(3, off), 4, TH(c).line);
        return;
      }
      const t = w.time * (30 + speed * 260);
      if (w.passT != null && c.ty === 0) {
        // the train on the next track flashes past the windows
        p.rect(2, 4, 12, 6, '#c9ccd2');
        const ph = Math.floor(w.time * 40 + c.tx * 5) % 4;
        if (ph < 3) p.rect(2 + ph * 4, 5, 3, 3, '#f1e3b4');
        return;
      }
      if (w.trainDaylight) {
        // Above ground (the Maglev): sky, fields and streaking houses.
        p.rect(2, 4, 12, 3, '#9fd3ef');
        p.rect(2, 7, 12, 3, '#8fb86a');
        for (let k = 0; k < 2; k++) {
          const x = ((Math.floor((c.tx * 41 + k * 29) * 16 - t * 1.6) % 40) + 40) % 40 - 12;
          const len = 2 + Math.round(speed * 8);
          p.rect(Math.max(2, x), 6 + k * 2, Math.max(0, Math.min(14, x + len) - Math.max(2, x)), 1, k ? '#d8d1c1' : '#f4f1e6');
        }
        return;
      }
      for (let k = 0; k < 3; k++) {
        const x = Math.floor(((c.tx * 37 + k * 23) * 16 - t) % 48);
        const xx = ((x % 48) + 48) % 48 - 16;
        const len = 1 + Math.round(speed * 6);
        p.rect(Math.max(2, xx), 5 + k * 2, Math.max(0, Math.min(14, xx + len) - Math.max(2, xx)), 1, k === 1 ? '#f6e7b0' : '#5b6378');
      }
    },
  },
  '_': {
    name: 'car-shell', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#c3c7cd');
      p.rect(0, 0, 16, 3, '#8d96a3');
      p.hline(0, 15, 3, P.steelHi);
      p.rect(0, 8, 16, 3, TH(c).line);
      p.hline(0, 15, 11, TH(c).lineDk);
      p.rect(0, 13, 16, 3, '#5d6470');
    },
  },
  '=': {
    name: 'car-end-wall', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#c3c7cd');
      const inner = c.n(1, 0) === 'e' || c.n(1, 0) === 'u' ? 15 : 0;
      p.vline(inner, 0, 15, P.steelHi);
      p.vline(inner === 15 ? 14 : 1, 0, 15, '#8d96a3');
      p.rect(inner === 15 ? 4 : 8, 3, 4, 10, '#a9aeb6');
    },
  },
  'Z': {
    name: 'train-door', surface: 'metal',
    draw(p) {
      p.rect(0, 0, 16, 16, '#e5e7ea');
      p.rect(0, 0, 16, 2, '#c3c7cd');
    },
    dynamic(p, c, w) {
      const open = w.trainDoorsOpen ?? 0;
      const plat = w.trainStation || w.platformVis;
      p.rect(0, 2, 16, 14, plat ? '#e9e4d6' : w.trainDaylight ? '#9fd3ef' : '#232632');
      if (plat) p.rect(0, 10, 16, 3, P.tactile);
      const pw = Math.round(8 * (1 - open));
      if (pw > 0) {
        p.rect(0, 2, pw, 14, P.steel);
        p.rect(16 - pw, 2, pw, 14, P.steel);
        p.rect(Math.max(0, pw - 6), 4, Math.min(4, pw), 5, '#39404f');
        p.rect(16 - pw + 2, 4, Math.min(4, pw), 5, '#39404f');
        p.vline(pw - 1, 2, 15, P.steelDk);
        p.vline(16 - pw, 2, 15, P.steelDk);
      }
      p.px(7, 0, open > 0 ? P.line2Hi : P.redHi);
      p.px(8, 0, open > 0 ? P.line2Hi : P.redHi);
    },
  },
  // ---- Stage 2 · French Concession
  'A': {
    name: 'villa-brick', solid: true,
    draw(p, c) {
      brickCourses(p, c, '#b3563f', '#9c4634');
      plinth(p, c);
    },
  },
  'B': {
    name: 'villa-window', solid: true,
    draw(p, c) {
      brickCourses(p, c, '#b3563f', '#9c4634');
      p.rect(1, 1, 3, 12, '#3f7a52');
      p.rect(12, 1, 3, 12, '#3f7a52');
      for (let y = 2; y < 13; y += 2) {
        p.hline(1, 3, y, '#2f5d40');
        p.hline(12, 14, y, '#2f5d40');
      }
      p.rect(4, 1, 8, 12, '#f1ece2');
      p.rect(5, 2, 6, 10, P.glassDk);
      p.rect(5, 2, 6, 3, shade(P.glassDk, 0.2));
      p.vline(8, 2, 11, '#f1ece2');
      p.hline(5, 10, 6, '#f1ece2');
      p.px(6, 3, P.glassHi);
      p.rect(3, 13, 10, 1, '#f1ece2');
      p.rect(3, 14, 10, 1, P.stoneDk);
      plinth(p, c);
    },
  },
  'c': {
    name: 'cafe-wall', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#2f5d4a');
      for (const x of [3, 7, 11, 15]) {
        p.vline(x, 0, 15, '#244a3a');
        p.vline(x - 2, 0, 15, '#3b7059');
      }
      if (c.n(0, -1) !== 'c' && c.n(0, -1) !== 'L') p.hline(0, 15, 0, P.gold);
      plinth(p, c);
    },
  },
  'L': {
    name: 'cafe-window', solid: true,
    draw(p) {
      p.rect(0, 0, 16, 16, '#2f5d4a');
      p.rect(1, 1, 14, 12, '#244a3a');
      p.rect(2, 2, 12, 10, '#f6d897');
      p.rect(2, 8, 12, 4, '#e9b86a');
      p.hline(2, 13, 8, '#8a5a3a');
      p.rect(4, 6, 2, 2, P.white);
      p.px(6, 6, P.white);
      p.rect(9, 6, 2, 2, P.white);
      p.px(11, 6, P.white);
      p.vline(8, 2, 4, '#5b3620');
      p.rect(7, 4, 3, 1, P.gold);
      p.line(3, 11, 7, 3, 'rgba(255,255,255,0.35)');
      p.rect(0, 13, 16, 3, '#244a3a');
      p.hline(0, 15, 13, P.gold);
    },
  },
  'j': {
    name: 'bank-stone', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#d8d1c1');
      for (let y = 3; y < 16; y += 4) p.hline(0, 15, y, '#b9b09c');
      p.vline(c.ty % 2 ? 7 : 3, 0, 15, '#c7bfac');
      if (c.tx % 3 === 0) {
        p.rect(5, 0, 6, 16, '#e7e1d4');
        p.vline(5, 0, 15, '#f3efe6');
        p.vline(10, 0, 15, '#bdb4a0');
        if (c.n(0, -1) !== 'j') p.rect(4, 0, 8, 2, '#f3efe6');
      }
      plinth(p, c);
    },
  },
  '1': {
    name: 'bank-door', solid: true,
    draw(p) {
      p.rect(0, 0, 16, 16, '#d8d1c1');
      p.rect(1, 0, 14, 16, '#efe9dc');
      p.ellipse(8, 3, 5, 2, '#7a5a30');
      p.rect(3, 3, 10, 12, '#7a5a30');
      p.vline(8, 2, 14, '#4a3418');
      for (const [x, y] of [[4, 4], [9, 4], [4, 9], [9, 9]]) p.rect(x, y, 3, 4, '#946f3c');
      p.px(7, 8, P.gold);
      p.px(9, 8, P.gold);
      p.rect(0, 15, 16, 1, P.stoneDk);
    },
  },
  'p': {
    name: 'restaurant-door', surface: 'wood',
    draw(p) {
      p.rect(0, 0, 16, 16, P.redDk);
      p.rect(1, 0, 14, 16, '#3a1d18');
      p.rect(2, 12, 12, 4, '#5a3a2a');
      p.rect(2, 0, 12, 9, P.red);
      p.vline(6, 1, 8, P.redDk);
      p.vline(10, 1, 8, P.redDk);
      p.circle(8, 4, 2, P.gold);
      p.px(8, 4, P.red);
      p.hline(2, 13, 0, P.gold);
      p.rect(0, 15, 16, 1, P.stoneDk);
    },
  },
  '3': {
    name: 'cobbles', surface: 'stone',
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#8f8474');
      for (let y = 0; y < 16; y += 4) {
        const off = (y / 4 + c.ty) % 2 ? 2 : 0;
        for (let x = -off; x < 16; x += 5) {
          const v = c.rand();
          p.rect(x + 1, y + 1, 3, 2, v < 0.3 ? '#b3a795' : v < 0.7 ? '#a69a87' : '#9a8e7b');
          p.px(x + 1, y + 1, '#c4b9a8');
        }
      }
    },
  },
  '4': {
    name: 'restaurant-wall', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#f0e2c4');
      if (!isWallish(c.n(0, -1))) p.rect(0, 0, 16, 3, '#6b3a2a');
      if (!isWallish(c.n(0, 1))) {
        p.rect(0, 9, 16, 7, '#8f2f2a');
        p.hline(0, 15, 9, '#c9a24a');
        for (let x = 2; x < 16; x += 4) p.vline(x, 10, 14, '#7d2825');
        p.hline(0, 15, 15, '#5c1f1c');
      }
    },
  },
  // ---- Stage 3 · Jing'an Temple & the Bund
  '6': {
    name: 'temple-wall', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#e2b34c');
      p.speckle(0, 0, 16, 16, ['#d6a53f', '#ecc466'], 0.12, c.rand);
      if (!'68'.includes(c.n(0, -1))) {
        p.rect(0, 0, 16, 4, P.roof);
        p.hline(0, 15, 0, P.roofHi);
        for (let x = 1; x < 16; x += 4) p.rect(x, 2, 2, 2, P.roofHi);
        p.hline(0, 15, 4, '#9c7a2a');
      }
      if (!isWallish(c.n(0, 1))) {
        p.rect(0, 12, 16, 4, '#9f2b2f');
        p.hline(0, 15, 12, '#c9463f');
      }
    },
  },
  '8': {
    name: 'temple-gate', solid: true,
    draw(p) {
      p.rect(0, 0, 16, 16, '#9f2b2f');
      p.rect(1, 1, 14, 15, '#b8352f');
      p.vline(8, 1, 15, '#7d2226');
      for (const y of [3, 6, 9, 12]) for (const x of [3, 5, 11, 13]) p.px(x, y, P.gold);
      p.rect(6, 7, 1, 2, P.gold);
      p.rect(9, 7, 1, 2, P.gold);
    },
  },
  '7': {
    name: 'bund-window', solid: true,
    draw(p, c) {
      TILE_DEFS.j.draw(p, c);
      p.rect(4, 4, 8, 10, '#5b4a3a');
      p.ellipse(8, 4, 4, 3, '#5b4a3a');
      p.rect(5, 5, 6, 8, '#f6d897');
      p.ellipse(8, 5, 3, 2, '#f6d897');
      p.vline(8, 3, 12, '#5b4a3a');
      p.hline(5, 10, 8, '#5b4a3a');
      p.rect(3, 14, 10, 1, '#efe9dc');
    },
  },
};

export function tileDef(ch) {
  return TILE_DEFS[ch] ?? TILE_DEFS[' '];
}
