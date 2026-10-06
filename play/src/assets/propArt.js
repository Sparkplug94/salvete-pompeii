// Multi-tile props (y-sorted with characters), wall decals, critters and
// the Line 2 train. All drawn procedurally and cached.

import { Painter, makeCanvas } from './painter.js';
import { P, shade } from './palette.js';
import { mulberry32 } from '../core/rng.js';

const SHADOW = 'rgba(28,18,34,0.22)';

// ---------------------------------------------------------------- props ---
// w/h: sprite size. ox: x offset of sprite relative to anchor tile.
// foot: solid tiles relative to anchor. Sprite bottom sits on the anchor
// tile's bottom edge (+ oy).

export const PROP_DEFS = {
  planeTree: {
    w: 48, h: 66, ox: -16, foot: [[0, 0]], outline: true, variants: 4,
    draw(p, rand) {
      p.rect(21, 38, 6, 26, '#8d7d60');
      p.rect(19, 58, 10, 5, '#8d7d60');
      p.speckle(19, 38, 10, 25, ['#cfc39c', '#a99b75', '#6e6048'], 0.4, rand);
      p.vline(26, 40, 62, '#5e5040');
      p.line(23, 42, 15, 30, '#7a6a50');
      p.line(24, 42, 33, 29, '#7a6a50');
      const blobs = [[24, 22, 19, 15], [11, 29, 10, 9], [37, 29, 10, 9], [17, 13, 11, 9], [32, 12, 11, 9], [24, 35, 14, 7]];
      for (const [x, y, rx, ry] of blobs) p.ellipse(x, y + 2, rx, ry, '#2f6a2e');
      for (const [x, y, rx, ry] of blobs) p.ellipse(x, y, rx - 1, ry - 1, '#4f943f');
      for (const [x, y, rx, ry] of blobs) p.ellipse(x - 2, y - 3, Math.max(2, rx - 6), Math.max(2, ry - 5), '#6fb24f');
      for (let i = 0; i < 70; i++) {
        const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * 17;
        const x = 24 + Math.cos(a) * r * 1.15, y = 22 + Math.sin(a) * r * 0.9;
        p.px(x, y, rand() < 0.5 ? '#94d06a' : '#3d7a36');
      }
    },
    shadow: (p) => p.ellipse(24, 62, 15, 3, SHADOW),
  },
  magnolia: {
    w: 32, h: 44, ox: -8, foot: [[0, 0]], outline: true, variants: 3,
    draw(p, rand) {
      p.rect(14, 26, 4, 16, '#6e5040');
      p.line(15, 30, 9, 22, '#6e5040');
      p.line(16, 29, 23, 21, '#6e5040');
      p.ellipse(16, 17, 13, 12, '#4f8a3f');
      p.ellipse(15, 15, 11, 10, '#67a64c');
      p.ellipse(13, 12, 6, 5, '#82bf5f');
      for (let i = 0; i < 26; i++) {
        const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * 11;
        const x = 16 + Math.cos(a) * r, y = 16 + Math.sin(a) * r * 0.9;
        p.rect(x, y, 2, 2, rand() < 0.7 ? '#fbf3ee' : '#f4c6d4');
        p.px(x + 1, y + 1, '#e7d2c8');
      }
    },
    shadow: (p) => p.ellipse(16, 41, 10, 2, SHADOW),
  },
  bench: {
    w: 32, h: 22, ox: 0, foot: [[0, 0], [1, 0]], outline: true,
    draw(p) {
      const iron = '#3a3440';
      p.rect(4, 2, 2, 16, iron);
      p.rect(26, 2, 2, 16, iron);
      p.rect(2, 3, 28, 2, P.woodHi);
      p.rect(2, 6, 28, 2, P.wood);
      p.hline(2, 29, 5, P.woodDk);
      p.hline(2, 29, 8, P.woodDk);
      p.rect(1, 11, 30, 3, P.woodHi);
      p.rect(1, 14, 30, 2, P.wood);
      p.hline(1, 30, 16, P.woodDk);
      p.rect(3, 16, 2, 5, iron);
      p.rect(27, 16, 2, 5, iron);
    },
    shadow: (p) => p.rect(2, 20, 28, 2, SHADOW),
  },
  planter: {
    w: 16, h: 20, ox: 0, foot: [[0, 0]], outline: true, variants: 2,
    draw(p, rand) {
      p.rect(2, 10, 12, 9, P.stone);
      p.hline(2, 13, 10, P.stoneHi);
      p.rect(2, 17, 12, 2, P.stoneDk);
      p.ellipse(8, 8, 6, 5, '#3f7c37');
      p.ellipse(7, 7, 4, 3, '#5c9c43');
      if (rand() < 0.6) for (let i = 0; i < 4; i++) p.px(4 + rand() * 8, 4 + rand() * 6, rand() < 0.5 ? P.red : P.gold);
    },
  },
  // ---- Stage 2 · French Concession
  diningTable: {
    w: 32, h: 28, ox: 0, foot: [[0, 0], [1, 0]], outline: true, variants: 3,
    draw(p, rand) {
      for (const x of [7, 25]) {
        p.rect(x - 3, 21, 7, 5, '#5b3620');
        p.ellipse(x, 21, 4, 2, '#7a4b29');
      }
      p.rect(3, 15, 3, 7, P.woodDeep);
      p.rect(26, 15, 3, 7, P.woodDeep);
      p.rect(1, 4, 30, 12, '#8a4f2a');
      p.rect(1, 4, 30, 2, '#a86a3a');
      p.hline(1, 30, 15, '#5b3620');
      const fills = ['#f6f0e0', '#e0a05a', '#7fb85a', '#d9894a', '#f2e0b0'];
      const dish = (x, y) => {
        p.ellipse(x, y, 3, 2, P.white);
        p.ellipse(x, y - 1, 2, 1, fills[Math.floor(rand() * fills.length)]);
      };
      dish(7, 10);
      dish(15, 8);
      dish(24, 10);
      p.rect(11, 11, 3, 2, '#e9e1d6');
      p.line(18, 12, 22, 11, '#c9a24a');
      p.line(18, 13, 22, 12, '#c9a24a');
    },
    shadow: (p) => p.rect(1, 25, 30, 3, SHADOW),
  },
  birdcage: {
    w: 16, h: 30, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      const bamboo = '#c9a24a';
      p.rect(7, 17, 2, 11, '#6b4a2a');
      p.rect(4, 27, 8, 2, '#5b3620');
      p.rect(6, 9, 4, 3, P.gold);
      p.px(9, 9, P.ink);
      p.px(10, 10, P.orange);
      p.rect(5, 11, 3, 2, '#e0a82a');
      for (let x = 2; x <= 14; x += 2) p.vline(x, 4 + Math.round(Math.abs(x - 8) * 0.6), 14, bamboo);
      p.hline(4, 12, 3, bamboo);
      p.rect(1, 15, 14, 2, '#6b4a2a');
      p.vline(8, 0, 2, bamboo);
    },
    shadow: (p) => p.ellipse(8, 29, 5, 1, SHADOW),
  },
  // ---- Stage 3 · Jing'an, Yu Garden & the Bund
};

// ---------------------------------------------------------- metro extras ---
Object.assign(PROP_DEFS, {
  // Pole-mounted LCD showing the next trains (text is a crisp map label).
  // A wall-standing network map (crisp title label; examine opens the map).
  // Ceiling-hung signs over platforms and stairwells: the panel floats ~3
  // tiles above the anchor tile (no collision). Text = crisp labels.
});

const spriteCache = new Map();
const DEFAULT_THEME = { line: P.line2, lineDk: P.line2Dk, lineHi: P.line2Hi };

// theme: the map's accent colours (metro line colour) for props that use them.
export function propSprite(type, seed = 0, theme = null) {
  const def = PROP_DEFS[type];
  if (!def) throw new Error(`Unknown prop "${type}"`);
  const variant = def.variants ? seed % def.variants : 0;
  const th = def.themed ? theme ?? DEFAULT_THEME : null;
  const key = `${type}:${variant}:${th?.line ?? ''}`;
  if (spriteCache.has(key)) return spriteCache.get(key);
  const p = new Painter(def.w, def.h);
  def.draw(p, mulberry32(variant * 7919 + type.length * 31), th);
  if (def.outline) p.outline(P.outline);
  def.shadow?.(p);
  spriteCache.set(key, p.canvas);
  return p.canvas;
}

// --------------------------------------------------------------- decals ---
// Pixel-art painted straight onto the prerendered ground layer.

export function drawDecal(p, d) {
  const x = Math.round(d.x * 16), y = Math.round(d.y * 16);
  switch (d.type) {
    case 'court': {
      const w = d.w * 16, h = d.h * 16, L = 'rgba(245,242,232,0.9)';
      p.rect(x + 2, y + 2, w - 4, 1, L);
      p.rect(x + 2, y + h - 3, w - 4, 1, L);
      p.rect(x + 2, y + 2, 1, h - 4, L);
      p.rect(x + w - 3, y + 2, 1, h - 4, L);
      p.rect(x + 2, y + Math.floor(h / 2), w - 4, 1, L);
      ringPx(p, x + w / 2, y + h / 2, 12, L);
      p.rect(x + w / 2 - 12, y + 2, 24, 30, 'rgba(176,85,63,0.55)');
      p.rect(x + w / 2 - 12, y + h - 32, 24, 30, 'rgba(176,85,63,0.55)');
      ringPx(p, x + w / 2, y + 32, 10, L);
      ringPx(p, x + w / 2, y + h - 32, 10, L);
      break;
    }
    case 'sign': {
      const w = d.w * 16, h = d.h * 16;
      p.rect(x, y, w, h, d.border ?? P.woodDeep);
      p.rect(x + 1, y + 1, w - 2, h - 2, d.bg ?? P.red);
      p.hline(x + 1, x + w - 2, y + 1, shade(d.bg ?? P.red, 0.25));
      break;
    }
    case 'lantern': {
      p.vline(x + 3, y - 3, y, P.ink);
      p.rect(x + 1, y, 5, 1, P.gold);
      p.rect(x, y + 1, 7, 6, P.red);
      p.rect(x + 1, y + 1, 2, 5, P.redHi);
      p.vline(x + 3, y + 1, y + 6, P.redDk);
      p.rect(x + 1, y + 7, 5, 1, P.gold);
      p.vline(x + 3, y + 8, y + 10, P.gold);
      break;
    }
    case 'roundel': {
      p.circle(x + 7, y + 7, 7, P.white);
      p.circle(x + 7, y + 7, 6, P.metroRed);
      const W = P.white;
      p.vline(x + 3, y + 4, y + 10, W); p.vline(x + 11, y + 4, y + 10, W);
      p.line(x + 3, y + 4, x + 7, y + 8, W); p.line(x + 11, y + 4, x + 7, y + 8, W);
      break;
    }
    case 'line2map': {
      const w = d.w * 16, h = d.h * 16;
      p.rect(x, y, w, h, P.steelDk);
      p.rect(x + 1, y + 1, w - 2, h - 2, P.white);
      p.rect(x + 4, y + Math.floor(h / 2), w - 8, 2, P.line2);
      const n = d.stops ?? 6;
      for (let i = 0; i < n; i++) {
        const sx = x + 5 + Math.round((i * (w - 11)) / (n - 1));
        p.rect(sx - 1, y + Math.floor(h / 2) - 1, 3, 4, i === d.here ? P.metroRed : P.white);
        p.px(sx, y + Math.floor(h / 2), i === d.here ? P.metroRed : P.line2Dk);
      }
      break;
    }
    case 'poster': {
      const w = d.w * 16, h = d.h * 16;
      p.rect(x, y, w, h, P.steelDk);
      p.rect(x + 1, y + 1, w - 2, h - 2, d.bg ?? '#f2c14e');
      p.rect(x + 3, y + 3, w - 6, Math.floor(h / 2), shade(d.bg ?? '#f2c14e', -0.2));
      break;
    }
    case 'mat': {
      p.rect(x + 2, y + 3, 12, 10, '#5a5f6a');
      p.rect(x + 3, y + 4, 10, 8, '#6d7380');
      break;
    }
    case 'awning': {
      const w = Math.round(d.w * 16);
      const [a, b] = d.colors ?? ['#2f5d4a', '#f1ece2'];
      for (let i = 0; i < w; i++) {
        const col = Math.floor(i / 4) % 2 ? a : b;
        p.vline(x + i, y, y + 4, col);
        if (i % 4 !== 3) p.px(x + i, y + 5, col);
      }
      p.hline(x, x + w - 1, y, shade(a, -0.2));
      p.rect(x, y + 6, w, 1, 'rgba(28,18,34,0.25)');
      break;
    }
    case 'shadowRect': {
      p.rect(x, y, d.w * 16, d.h * 16, 'rgba(28,18,34,0.18)');
      break;
    }
    // Coloured guide line painted on the floor (towards a line's platforms).
    case 'stripe': {
      p.rect(x, y, Math.round(d.w * 16), Math.round(d.h * 16), d.color ?? P.line2);
      break;
    }
    // A line roundel: coloured disc with a white rim (number = crisp label).
    case 'linebadge': {
      const r = d.r ?? 5;
      p.circle(x + r, y + r, r, P.white);
      p.circle(x + r, y + r, r - 1, d.color ?? P.line2);
      break;
    }
    // Strip map: every station of a line, the current one highlighted.
    case 'linestrip': {
      const w = Math.round(d.w * 16), h = Math.round(d.h * 16);
      p.rect(x, y, w, h, P.steelDk);
      p.rect(x + 1, y + 1, w - 2, h - 2, P.white);
      const cy = y + Math.floor(h / 2);
      p.rect(x + 3, cy - 1, w - 6, 3, d.color ?? P.line2);
      const n = Math.max(2, d.n ?? 8);
      for (let i = 0; i < n; i++) {
        const sx = x + 4 + Math.round((i * (w - 9)) / (n - 1));
        const past = d.dir ? i < d.here : i > d.here;
        p.rect(sx - 1, cy - 2, 3, 5, i === d.here ? P.metroRed : P.white);
        p.px(sx, cy, i === d.here ? P.white : past ? P.steel : d.dark ?? P.line2Dk);
      }
      break;
    }
    // ---- homes
    case 'rug': {
      const w = Math.round(d.w * 16), h = Math.round(d.h * 16);
      const c = d.color ?? '#b3423a';
      p.rect(x, y, w, h, shade(c, -0.2));
      p.rect(x + 2, y + 2, w - 4, h - 4, c);
      p.rect(x + 5, y + 5, w - 10, h - 10, shade(c, 0.15));
      p.rect(x + 8, y + 8, w - 16, h - 16, c);
      break;
    }
    case 'frame': {
      const w = Math.round(d.w * 16), h = Math.round(d.h * 16);
      p.rect(x, y, w, h, d.border ?? P.woodDeep);
      p.rect(x + 1, y + 1, w - 2, h - 2, d.bg ?? '#d9c9a0');
      if (d.photo) {
        // a sepia family photo: two heads and shoulders
        p.circle(x + Math.round(w * 0.35), y + Math.round(h * 0.42), 2, '#7a5a3a');
        p.circle(x + Math.round(w * 0.65), y + Math.round(h * 0.42), 2, '#7a5a3a');
        p.rect(x + 2, y + h - 4, w - 4, 2, '#8a6a4a');
      }
      break;
    }
    case 'winWall': {
      const w = Math.round(d.w * 16), h = Math.round(d.h * 16);
      p.rect(x, y, w, h, '#f4f1ea');
      p.rect(x + 1, y + 1, w - 2, h - 2, d.night ? '#2a3360' : '#9fd0ec');
      p.rect(x + 1, y + h - 5, w - 2, 4, d.night ? '#3a4278' : '#c8e6f4');
      p.vline(x + Math.floor(w / 2), y + 1, y + h - 2, '#f4f1ea');
      p.hline(x + 1, x + w - 2, y + Math.floor(h / 2), '#f4f1ea');
      break;
    }
    case 'fu': {
      const cx = x + 6, cy = y + 6;
      for (let i = 0; i <= 6; i++) {
        p.hline(cx - i, cx + i, cy - 6 + i, P.red);
        p.hline(cx - i, cx + i, cy + 6 - i, P.red);
      }
      p.px(cx, cy - 6, P.gold);
      p.px(cx, cy + 6, P.gold);
      break;
    }
    default:
  }
}

function ringPx(p, cx, cy, r, c) {
  for (let a = 0; a < 64; a++) {
    const t = (a / 64) * Math.PI * 2;
    p.px(Math.round(cx + Math.cos(t) * r), Math.round(cy + Math.sin(t) * r), c);
  }
}

// -------------------------------------------------------------- critters ---

let pigeonFrames = null;
export function pigeonSprites() {
  if (pigeonFrames) return pigeonFrames;
  const frames = [];
  const body = '#8f93a0', wing = '#6c7080', neck = '#5b8f86';
  for (let f = 0; f < 4; f++) {
    const p = new Painter(10, 9);
    if (f < 2) {
      const peck = f === 1;
      p.ellipse(5, 5, 3, 2, body);
      p.rect(4, 4, 3, 2, wing);
      p.rect(peck ? 1 : 2, peck ? 5 : 2, 2, 3, neck);
      p.px(peck ? 0 : 1, peck ? 7 : 2, P.orange);
      p.px(8, 5, wing);
      p.px(4, 7, P.orange);
      p.px(6, 7, P.orange);
    } else {
      const up = f === 2;
      p.ellipse(5, 5, 2, 2, body);
      p.rect(1, up ? 1 : 5, 3, 2, wing);
      p.rect(6, up ? 1 : 5, 3, 2, wing);
      p.px(5, 3, neck);
    }
    p.outline(P.outline);
    frames.push(p.canvas);
  }
  pigeonFrames = frames;
  return frames;
}

// Speech/emote bubbles above heads.
const bubbleCache = new Map();
export function bubbleSprite(kind) {
  if (bubbleCache.has(kind)) return bubbleCache.get(kind);
  const p = new Painter(12, 13);
  p.rect(1, 0, 10, 10, P.white);
  p.rect(0, 1, 12, 8, P.white);
  p.rect(4, 10, 3, 1, P.white);
  p.px(5, 11, P.white);
  const ink = kind === '!' ? P.red : P.ink;
  if (kind === '!') {
    p.rect(5, 2, 2, 4, ink);
    p.rect(5, 7, 2, 1, ink);
  } else if (kind === '?') {
    p.hline(4, 7, 2, ink); p.px(8, 3, ink); p.px(7, 4, ink); p.px(6, 5, ink); p.px(6, 7, ink);
  } else if (kind === '…') {
    p.px(3, 5, ink); p.px(6, 5, ink); p.px(9, 5, ink);
  } else if (kind === '♪') {
    p.vline(7, 2, 6, ink); p.rect(5, 6, 3, 2, ink); p.px(8, 2, ink); p.px(9, 3, ink);
  } else if (kind === '♥') {
    const r = '#e0457a';
    p.rect(3, 3, 2, 3, r); p.rect(7, 3, 2, 3, r); p.rect(2, 4, 8, 2, r); p.rect(3, 6, 6, 1, r); p.rect(4, 7, 4, 1, r); p.rect(5, 8, 2, 1, r);
    p.px(3, 3, '#f48aab');
  } else if (kind === '★') {
    p.px(6, 2, P.goldDk); p.hline(3, 9, 4, P.goldDk); p.hline(4, 8, 5, P.goldDk); p.rect(5, 3, 3, 4, P.gold); p.px(4, 7, P.goldDk); p.px(8, 7, P.goldDk);
  }
  p.outline(P.outline);
  bubbleCache.set(kind, p.canvas);
  return p.canvas;
}

let shadowSprite = null;
export function characterShadow() {
  if (shadowSprite) return shadowSprite;
  const p = new Painter(14, 5);
  p.ellipse(7, 2, 6, 2, 'rgba(28,18,34,0.28)');
  shadowSprite = p.canvas;
  return shadowSprite;
}

// --------------------------------------------------------------- train ---
// A Line 2 train seen from the platform. doorCols: tile columns (map space)
// where the doors must line up when the train is stopped at x=0.

export function buildTrainSprite(widthTiles, doorCols, theme = DEFAULT_THEME) {
  const w = widthTiles * 16, h = 38;
  const p = new Painter(w, h);
  p.rect(0, 2, w, 8, '#cfd3d9');
  p.hline(0, w - 1, 2, P.steelHi);
  for (let x = 6; x < w; x += 24) p.rect(x, 4, 10, 3, '#b3b8c0');
  p.rect(0, 10, w, 26, '#eceef1');
  // lit windows with passengers' silhouettes
  p.rect(0, 13, w, 9, '#f1e3b4');
  p.rect(0, 13, w, 2, '#d9c58e');
  const rand = mulberry32(widthTiles * 131 + doorCols.length);
  for (let x = 3; x < w - 6; x += 7 + Math.floor(rand() * 9)) {
    if (doorCols.some((c) => x >= c * 16 - 3 && x < c * 16 + 16)) continue;
    const tone = rand() < 0.5 ? '#5a5260' : '#3e3946';
    p.circle(x + 2, 16, 2, tone);
    p.rect(x, 18, 5, 4, tone);
    if (rand() < 0.3) p.rect(x + 1, 13, 1, 3, '#8a8f98');
  }
  for (let x = 0; x < w; x += 12) p.vline(x, 13, 21, '#cfd3d9');
  p.rect(0, 26, w, 3, theme.line);
  p.hline(0, w - 1, 29, theme.lineDk);
  p.rect(0, 34, w, 2, '#9aa0aa');
  for (let x = 80; x < w; x += 80) p.rect(x - 1, 8, 2, 28, '#4a4f5a');
  for (const col of doorCols) {
    const dx = col * 16;
    p.rect(dx, 11, 16, 25, P.steel);
    p.vline(dx + 7, 11, 35, P.steelDk);
    p.vline(dx + 8, 11, 35, P.steelHi);
    p.rect(dx + 2, 14, 4, 7, '#27303e');
    p.rect(dx + 10, 14, 4, 7, '#27303e');
    p.px(dx + 7, 11, P.gold);
    p.px(dx + 8, 11, P.gold);
  }
  // driver's cabs at both ends
  for (const cx of [0, w - 6]) {
    p.rect(cx, 10, 6, 26, '#e0e3e7');
    p.rect(cx + 1, 13, 4, 6, '#f6e7b0');
    p.rect(cx + 1, 30, 4, 2, theme.line);
  }
  p.outline(P.outline);
  return p.canvas;
}

// The Shanghai Maglev: a sleek white train riding on its concrete guideway.
export function buildMaglevSprite(widthTiles, doorCols) {
  const w = widthTiles * 16, h = 40;
  const p = new Painter(w, h);
  const blue = '#1f78c8', blueDk = '#155591';
  p.rect(10, 4, w - 20, 8, '#e7ecf2');
  p.hline(10, w - 11, 4, P.white);
  p.rect(4, 10, w - 8, 22, '#f4f6f9');
  p.rect(4, 13, w - 8, 7, '#233044');
  for (let x = 12; x < w - 12; x += 10) p.vline(x, 13, 19, '#d9dfe7');
  p.rect(4, 24, w - 8, 3, blue);
  p.hline(4, w - 5, 27, blueDk);
  // streamlined noses
  for (let y = 0; y < 22; y++) {
    const k = Math.round((1 - (y / 22) ** 0.6) * 10);
    if (k > 0) {
      p.ctx.clearRect(0, 10 + y, k, 1);
      p.ctx.clearRect(w - k, 10 + y, k, 1);
    }
  }
  p.rect(6, 14, 6, 5, '#5f97b3');
  p.rect(w - 12, 14, 6, 5, '#5f97b3');
  for (const col of doorCols) {
    const dx = col * 16;
    p.rect(dx + 1, 11, 14, 21, '#dfe5ec');
    p.vline(dx + 8, 11, 31, '#aab4c0');
    p.rect(dx + 3, 14, 4, 6, '#233044');
    p.rect(dx + 10, 14, 4, 6, '#233044');
  }
  p.rect(4, 32, w - 8, 4, '#9aa3ae');
  p.outline(P.outline);
  return p.canvas;
}

export function cloneCanvas(src) {
  const c = makeCanvas(src.width, src.height);
  c.getContext('2d').drawImage(src, 0, 0);
  return c;
}
