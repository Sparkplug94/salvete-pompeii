// Art for the Maglev expansion: the redesigned 龙阳路 Maglev terminal
// (terrazzo platform, glass walls, exhibit props) and the bird's-eye route
// to Pudong Airport (fields, canals, villages, wetlands, runways, the
// guideway seen from above) plus the train seen from above.
//
// Tile chars used here: Ξ Ш Ж ϟ ϡ Ϟ ϖ ϻ Ϻ ϼ ϵ Ϫ

import { TILE_DEFS } from './tileArt.js';
import { PROP_DEFS } from './propArt.js';
import { Painter } from './painter.js';
import { P, shade } from './palette.js';

const BLUE = '#1f78c8';
const BLUE_DK = '#155591';
const SHADOW = 'rgba(28,18,34,0.22)';

Object.assign(TILE_DEFS, {
  // ---- the terminal
  'Ξ': {
    name: 'maglev-terrazzo', surface: 'tile',
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#e9edf1');
      p.speckle(0, 0, 16, 16, ['#dfe4ea', '#f4f6f8', '#d4dbe3'], 0.18, c.rand);
      if (c.ty % 4 === 0) p.hline(0, 15, 0, '#c9d2dc');
      if (c.tx % 6 === 0) p.vline(0, 0, 15, '#d4dbe3');
      if (c.ty % 4 === 2) p.rect(0, 7, 16, 2, '#bcd7f0');
    },
  },
  'Ш': {
    name: 'maglev-hall', surface: 'tile',
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#efe9dd');
      p.hline(0, 15, 15, '#e0d8c8');
      p.vline(15, 0, 15, '#e0d8c8');
      if ((c.tx + c.ty) % 2 === 0) p.rect(1, 1, 14, 14, '#f4efe5');
      if (c.ty % 5 === 0) p.rect(0, 6, 16, 3, BLUE);
    },
  },
  'Ж': {
    name: 'glass-wall', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#9fd0ec');
      p.rect(0, 0, 16, 2, '#dfe9ee');
      p.vline(c.tx % 2 ? 15 : 0, 0, 15, '#e8f1f5');
      p.hline(0, 15, 8, '#c4e3f3');
      p.line(3, 13, 9, 3, '#c9e8f7');
      p.rect(0, 14, 16, 2, '#6b737c');
    },
  },
  // ---- the route, from above
  'ϟ': {
    name: 'crops', surface: 'grass',
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#7fae55');
      for (let y = (c.tx % 2); y < 16; y += 3) p.hline(0, 15, y, '#6d9a46');
      if (c.rand() < 0.2) p.px(Math.floor(c.rand() * 16), Math.floor(c.rand() * 16), '#9cc472');
    },
  },
  'ϡ': {
    name: 'rapeseed', surface: 'grass',
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#e8cf4a');
      for (let x = (c.ty % 2); x < 16; x += 3) p.vline(x, 0, 15, '#d4b83a');
      p.speckle(0, 0, 16, 16, ['#f5e27a', '#b9a032'], 0.08, c.rand);
    },
  },
  'Ϟ': {
    name: 'ploughed', surface: 'dirt',
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#a9825a');
      for (let y = 1; y < 16; y += 3) p.hline(0, 15, y, '#91704c');
      p.speckle(0, 0, 16, 16, ['#bb946a', '#7f6243'], 0.08, c.rand);
    },
  },
  'ϖ': {
    name: 'reeds', surface: 'grass',
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#8db38a');
      for (let i = 0; i < 9; i++) {
        const x = Math.floor(c.rand() * 15), y = Math.floor(c.rand() * 13);
        p.vline(x, y, y + 3, i % 2 ? '#6f9a6a' : '#b7c98a');
      }
      if (c.rand() < 0.25) p.rect(Math.floor(c.rand() * 10), Math.floor(c.rand() * 10), 6, 3, '#9ccbe0');
    },
  },
  'ϻ': {
    name: 'guideway-top', solid: true,
    draw(p, c) {
      // the concrete beam from above, with its shadow on the ground below
      p.rect(0, 0, 16, 16, '#7fae55');
      p.rect(0, 11, 16, 5, 'rgba(28,18,34,0.28)');
      p.rect(0, 2, 16, 9, '#c9ccd2');
      p.rect(0, 2, 16, 1, '#e4e6ea');
      p.rect(0, 4, 16, 1, '#8a929a');
      p.rect(0, 8, 16, 1, '#8a929a');
      p.rect(0, 10, 16, 1, '#9aa0aa');
      if (c.tx % 4 === 0) p.rect(6, 11, 4, 3, '#6b737c');
    },
  },
  'Ϻ': {
    name: 'runway', surface: 'stone',
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#4a4f5a');
      p.speckle(0, 0, 16, 16, ['#535865', '#424752'], 0.12, c.rand);
      if (c.n(0, -1) !== 'Ϻ' && c.n(0, -1) !== 'ϼ') p.hline(0, 15, 0, '#fbf5ef');
      if (c.n(0, 1) !== 'Ϻ' && c.n(0, 1) !== 'ϼ') p.hline(0, 15, 15, '#fbf5ef');
    },
  },
  'ϼ': {
    name: 'runway-centre', surface: 'stone',
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#4a4f5a');
      if (c.tx % 2 === 0) p.rect(2, 7, 10, 2, '#fbf5ef');
    },
  },
  'ϵ': {
    name: 'terminal-roof', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#eef1f4');
      p.rect(0, (c.tx * 3) % 8, 16, 2, '#d9dee4');
      p.rect(0, 8 + ((c.tx * 3) % 8) / 2, 16, 1, '#cfd5dc');
      if (c.n(0, -1) !== 'ϵ') p.rect(0, 0, 16, 2, BLUE);
      if (c.n(0, 1) !== 'ϵ') p.rect(0, 13, 16, 3, 'rgba(28,18,34,0.25)');
    },
  },
  'Ϫ': {
    name: 'village-roof', solid: true,
    draw(p, c) {
      // a farmhouse from above: two roof slopes, a white wall edge
      const red = (c.tx + c.ty) % 3 === 0;
      p.rect(0, 0, 16, 16, '#efe9dd');
      p.rect(1, 1, 14, 6, red ? '#b3543e' : '#6b7480');
      p.rect(1, 8, 14, 6, red ? '#93432f' : '#555d68');
      p.hline(1, 14, 7, shade(red ? '#b3543e' : '#6b7480', 0.25));
      p.rect(0, 14, 16, 2, 'rgba(28,18,34,0.2)');
    },
  },
});

Object.assign(PROP_DEFS, {
  // A scale model of the Maglev nose in a glass case.
  maglevModel: {
    w: 48, h: 34, ox: 0, foot: [[0, 0], [1, 0], [2, 0]], outline: true,
    draw(p) {
      p.rect(2, 22, 44, 10, '#3a3f4a');
      p.rect(2, 22, 44, 2, '#5a6470');
      p.rect(4, 4, 40, 18, '#dff0f5');
      p.hline(4, 43, 4, '#ffffff');
      // the train: a long white body with a rounded nose
      p.rect(8, 12, 30, 7, '#f4f6f9');
      p.ellipse(38, 15, 5, 3, '#f4f6f9');
      p.rect(8, 16, 34, 2, BLUE);
      p.rect(12, 13, 24, 2, '#3a4a66');
      p.rect(36, 13, 4, 2, '#3a4a66');
      p.rect(6, 19, 34, 2, '#9aa0aa');
      p.rect(18, 24, 12, 4, '#e2b53c');
    },
    shadow: (p) => p.rect(2, 32, 44, 2, SHADOW),
  },
  // The record board: 431 km/h.
  speedPlaque: {
    w: 32, h: 40, ox: 0, foot: [[0, 0], [1, 0]], outline: true,
    draw(p) {
      p.rect(14, 26, 4, 12, P.steelDk);
      p.rect(1, 2, 30, 26, '#0c1420');
      p.rect(2, 3, 28, 24, '#132238');
      // a speedometer arc with the needle near the top
      for (let a = 0; a <= 12; a++) {
        const t = Math.PI * (1 + a / 12);
        p.px(16 + Math.round(Math.cos(t) * 9), 18 + Math.round(Math.sin(t) * 9), a > 9 ? '#ff5a4a' : '#7ad0ff');
      }
      p.line(16, 18, 23, 12, '#ffd76a');
      p.rect(8, 21, 16, 4, '#1f78c8');
    },
    shadow: (p) => p.rect(8, 38, 16, 2, SHADOW),
    labels: [{ text: '431', x: 8, y: 20, w: 16, h: 6, color: '#ffffff' }],
  },
});

// The Maglev from above: a long white roof with a blue stripe and pointed
// noses at both ends, `tiles` long and 12 px wide (+ shadow handled by the map).
let topCache = null;
export function maglevTopSprite(tiles = 9) {
  if (topCache) return topCache;
  const w = tiles * 16, h = 14;
  const p = new Painter(w, h);
  p.rect(6, 1, w - 12, 12, '#f4f6f9');
  for (const [x0, dir] of [[0, 1], [w - 7, -1]]) {
    for (let i = 0; i < 7; i++) {
      const k = dir > 0 ? 6 - i : i;
      const half = Math.round(6 * Math.sqrt(1 - (k / 7) ** 2));
      p.rect(x0 + i, 7 - half, 1, half * 2, '#f4f6f9');
    }
  }
  p.rect(4, 6, w - 8, 2, BLUE);
  p.rect(8, 1, w - 16, 1, '#dfe3e8');
  p.rect(8, 12, w - 16, 1, '#c9ccd2');
  for (let x = 20; x < w - 20; x += 22) {
    p.rect(x, 3, 8, 2, '#c9ccd2');
    p.rect(x, 9, 8, 2, '#c9ccd2');
    p.vline(x + 14, 1, 12, '#dfe3e8');
  }
  p.rect(1, 6, 2, 2, '#2b1d2a');
  p.rect(w - 3, 6, 2, 2, '#2b1d2a');
  p.outline(BLUE_DK);
  topCache = p.canvas;
  return topCache;
}
