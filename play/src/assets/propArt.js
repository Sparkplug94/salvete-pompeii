// Multi-tile props (y-sorted with characters), wall decals, critters and
// the Line 2 train. All drawn procedurally and cached.

import { Painter, makeCanvas } from './painter.js';
import { P, shade } from './palette.js';
import { mulberry32 } from '../core/rng.js';
import { LINES, STATIONS } from '../metro/network.js';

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
  lamp: {
    w: 16, h: 46, ox: 0, foot: [[0, 0]], outline: true,
    light: [{ x: 8, y: 6, r: 50, color: 'rgba(255,220,140,0.75)' }],
    draw(p) {
      const iron = '#2f4a3f', ironHi = '#4d6e5f';
      p.rect(7, 12, 2, 30, iron);
      p.vline(7, 12, 41, ironHi);
      p.rect(5, 39, 6, 4, iron);
      p.rect(6, 37, 4, 2, iron);
      p.hline(4, 11, 11, iron);
      p.hline(5, 10, 1, iron);
      p.hline(4, 11, 2, iron);
      p.rect(7, 0, 2, 1, iron);
      p.rect(5, 3, 6, 7, '#ffe39a');
      p.rect(6, 4, 4, 5, '#fff7da');
      p.vline(8, 3, 9, '#e9c870');
      p.hline(5, 10, 10, iron);
    },
    shadow: (p) => p.ellipse(8, 43, 5, 1, SHADOW),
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
  bike: {
    w: 16, h: 16, ox: 0, foot: [[0, 0]], outline: true, variants: 2,
    draw(p, rand) {
      const frame = rand() < 0.5 ? '#f0b429' : '#3aa0d8';
      for (const cx of [4, 12]) {
        p.circle(cx, 11, 3, P.ink);
        p.circle(cx, 11, 1, '#9aa0aa');
      }
      p.line(4, 11, 8, 8, frame);
      p.line(8, 8, 12, 11, frame);
      p.line(6, 7, 11, 7, frame);
      p.line(11, 7, 12, 11, frame);
      p.rect(5, 5, 3, 1, P.ink);
      p.vline(6, 6, 7, frame);
      p.rect(10, 4, 3, 1, P.ink);
      p.rect(12, 5, 3, 3, '#c9ccd2');
    },
    shadow: (p) => p.rect(1, 14, 14, 2, SHADOW),
  },
  bins: {
    w: 32, h: 18, ox: 0, foot: [[0, 0], [1, 0]], outline: true,
    draw(p) {
      const cols = ['#5b5f66', '#7a4a2a', '#3a6fc4', '#d63c3a'];
      cols.forEach((c, i) => {
        const x = 1 + i * 8;
        p.rect(x, 4, 7, 12, c);
        p.rect(x, 2, 7, 3, shade(c, 0.2));
        p.vline(x + 6, 4, 15, shade(c, -0.25));
        p.rect(x + 2, 8, 3, 3, 'rgba(255,255,255,0.7)');
      });
    },
    shadow: (p) => p.rect(1, 16, 30, 2, SHADOW),
  },
  fruitStall: {
    w: 48, h: 44, ox: 0, foot: [[0, 0], [1, 0], [2, 0]], outline: true,
    labels: [{ text: '水果', x: 15, y: 32, w: 18, h: 7, color: '#b3261e' }],
    draw(p, rand) {
      p.vline(24, 6, 22, P.steelDk);
      for (let i = 0; i < 8; i++) {
        const col = i % 2 ? P.white : P.red;
        const x0 = 3 + i * 5;
        p.rect(x0, 6, 5, 6, col);
      }
      p.ellipse(24, 5, 22, 4, P.red);
      p.ellipse(24, 4, 20, 3, P.redHi);
      p.px(24, 0, P.steelDk);
      for (let x = 3; x < 45; x += 5) p.rect(x, 12, 3, 2, x % 10 < 5 ? P.red : P.white);
      p.rect(2, 22, 44, 10, P.woodHi);
      p.hline(2, 45, 22, shade(P.woodHi, 0.2));
      const fruits = [[P.red, P.redHi], [P.orange, '#ffb45c'], ['#8cc63e', '#b4e070'], [P.gold, '#ffe07a']];
      fruits.forEach(([c, hi], i) => {
        const x0 = 4 + i * 10;
        p.rect(x0, 23, 9, 8, P.woodDk);
        for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) {
          p.rect(x0 + 1 + x * 3, 24 + y * 2 + (x % 2), 2, 2, c);
          p.px(x0 + 1 + x * 3, 24 + y * 2 + (x % 2), hi);
        }
        p.rect(x0 + 2, 20, 5, 3, P.white);
        p.px(x0 + 3, 21, P.ink);
        p.px(x0 + 5, 21, P.ink);
      });
      p.rect(2, 32, 44, 7, P.wood);
      p.hline(2, 45, 35, P.woodDk);
      p.rect(14, 32, 20, 7, '#fbf1dc');
      for (const cx of [8, 40]) {
        p.circle(cx, 40, 3, P.ink);
        p.px(cx, 40, P.steel);
      }
    },
    shadow: (p) => p.ellipse(24, 42, 22, 2, SHADOW),
  },
  hoopN: {
    w: 16, h: 46, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      p.rect(7, 14, 2, 30, P.steelDk);
      p.rect(4, 42, 8, 4, P.steelDk);
      p.rect(1, 3, 14, 11, P.white);
      p.rect(5, 7, 6, 5, P.white);
      p.hline(5, 10, 7, P.red); p.hline(5, 10, 11, P.red);
      p.vline(5, 7, 11, P.red); p.vline(10, 7, 11, P.red);
      p.hline(4, 11, 15, P.orange);
      for (let y = 16; y < 21; y++) {
        const inset = (y - 16) >> 1;
        p.px(4 + inset + (y % 2), y, P.white);
        p.px(11 - inset - (y % 2), y, P.white);
      }
    },
    shadow: (p) => p.ellipse(8, 45, 6, 1, SHADOW),
  },
  hoopS: {
    w: 16, h: 40, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      p.rect(1, 2, 14, 10, '#cdd2d9');
      p.hline(1, 14, 2, P.steelHi);
      p.rect(7, 6, 2, 32, P.steelDk);
      p.rect(4, 36, 8, 4, P.steelDk);
      p.hline(4, 11, 12, P.orange);
    },
    shadow: (p) => p.ellipse(8, 39, 6, 1, SHADOW),
  },
  metroTotem: {
    w: 16, h: 54, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      p.rect(6, 16, 4, 34, P.steelDk);
      p.rect(3, 14, 10, 30, '#f4f4f2');
      p.vline(12, 14, 43, '#cfcfcb');
      p.circle(8, 7, 7, P.metroRed);
      const W = P.white;
      p.vline(4, 4, 10, W); p.vline(12, 4, 10, W);
      p.line(4, 4, 8, 8, W); p.line(12, 4, 8, 8, W);
      p.rect(5, 17, 6, 7, P.line2);
      p.hline(6, 9, 18, W); p.px(9, 19, W); p.hline(6, 9, 20, W); p.px(6, 21, W); p.hline(6, 9, 22, W);
      for (let y = 27; y < 42; y += 4) p.hline(5, 10, y, '#5b5f66');
      p.rect(4, 48, 8, 5, P.granite);
    },
    shadow: (p) => p.ellipse(8, 53, 6, 1, SHADOW),
  },
  ticketMachine: {
    w: 16, h: 30, ox: 0, foot: [[0, 0]], outline: true, themed: true,
    draw(p, rand, th) {
      p.rect(1, 4, 14, 26, '#3e6fa6');
      p.rect(1, 2, 14, 3, P.steelHi);
      p.vline(14, 4, 29, '#2d5585');
      p.rect(3, 6, 10, 8, '#a8e4f2');
      p.hline(4, 11, 8, th.line);
      p.px(5, 8, P.white); p.px(9, 8, P.white);
      p.rect(4, 11, 3, 1, '#4b8fb0');
      p.rect(3, 16, 5, 4, P.steelHi);
      for (let y = 17; y < 20; y += 2) for (let x = 4; x < 8; x += 2) p.px(x, y, P.steelDk);
      p.rect(10, 16, 3, 1, P.ink);
      p.rect(4, 23, 8, 3, P.ink);
      p.rect(3, 1, 10, 1, th.line);
    },
    shadow: (p) => p.rect(1, 28, 14, 2, SHADOW),
  },
  pillar: {
    w: 16, h: 46, ox: 0, foot: [[0, 0]], outline: true, variants: 3, themed: true,
    draw(p, rand, th) {
      p.rect(2, 4, 12, 40, '#ecebe7');
      p.rect(11, 4, 3, 40, '#cfcdc6');
      p.rect(1, 2, 14, 3, '#bdbab2');
      p.rect(2, 16, 12, 3, th.line);
      const col = ['#d95d4e', '#4f8fd6', '#f2c14e'][Math.floor(rand() * 3)];
      p.rect(4, 23, 7, 12, P.white);
      p.rect(5, 24, 5, 7, col);
      p.hline(5, 9, 33, '#9a9aa2');
      p.rect(1, 41, 14, 4, P.graniteDk);
    },
  },
  pole: {
    w: 16, h: 34, ox: 0, foot: [[0, 0]], outline: false,
    draw(p) {
      p.rect(7, 0, 2, 32, P.steel);
      p.vline(7, 0, 31, P.steelHi);
      p.rect(6, 30, 4, 2, P.steelDk);
    },
    shadow: (p) => p.ellipse(8, 32, 3, 1, SHADOW),
  },
  xray: {
    w: 32, h: 28, ox: 0, foot: [[0, 0], [1, 0]], outline: true,
    draw(p) {
      p.rect(2, 8, 28, 14, '#c9ccd2');
      p.hline(2, 29, 8, P.steelHi);
      p.rect(8, 11, 16, 10, '#2b2a30');
      for (let x = 9; x < 24; x += 2) p.vline(x, 11, 19, '#45434d');
      p.rect(0, 21, 32, 3, P.ink);
      for (let x = 1; x < 32; x += 3) p.px(x, 22, P.steelDk);
      p.rect(22, 1, 8, 6, P.ink);
      p.rect(23, 2, 6, 4, '#4f8fd6');
      p.rect(25, 7, 2, 1, P.steelDk);
    },
    shadow: (p) => p.rect(1, 24, 30, 3, SHADOW),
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
  pearlTower: {
    w: 80, h: 212, ox: -32, foot: [[-1, 0], [0, 0], [1, 0], [-1, -1], [0, -1], [1, -1]], outline: true,
    light: [
      { x: 40, y: 25, r: 26, color: 'rgba(245,110,175,0.6)' },
      { x: 40, y: 61, r: 46, color: 'rgba(240,90,160,0.55)' },
      { x: 40, y: 137, r: 60, color: 'rgba(240,90,160,0.5)' },
    ],
    draw(p) {
      const pink = '#df4f8d', pinkHi = '#f593bd', pinkDk = '#a6336a', band = '#6d2350';
      const col = '#dcd9e2', colDk = '#a9a6b2';
      p.rect(6, 198, 68, 14, P.stoneDk);
      p.rect(8, 194, 64, 5, P.stone);
      p.hline(8, 71, 194, P.stoneHi);
      for (let dx = 0; dx < 5; dx++) {
        p.line(14 + dx, 196, 30 + dx, 150, dx < 2 ? col : colDk);
        p.line(62 + dx, 196, 46 + dx, 150, dx > 2 ? colDk : col);
      }
      p.rect(38, 150, 5, 46, col);
      p.vline(42, 150, 195, colDk);
      for (const x of [31, 38, 45]) {
        p.rect(x, 70, 5, 56, col);
        p.vline(x + 4, 70, 125, colDk);
      }
      p.circle(40, 104, 5, pinkDk);
      p.circle(39, 103, 4, pink);
      p.circle(41, 139, 20, pinkDk);
      p.circle(40, 137, 18, pink);
      p.ellipse(33, 130, 7, 6, pinkHi);
      p.rect(31, 127, 3, 2, P.white);
      p.hline(22, 58, 142, band);
      p.hline(23, 57, 144, band);
      for (let x = 24; x < 58; x += 3) p.px(x, 143, '#ffd9e8');
      p.rect(37, 30, 6, 22, col);
      p.vline(42, 30, 51, colDk);
      p.circle(41, 63, 14, pinkDk);
      p.circle(40, 61, 12, pink);
      p.ellipse(35, 56, 5, 4, pinkHi);
      p.px(34, 54, P.white);
      p.hline(28, 52, 64, band);
      for (let x = 29; x < 52; x += 3) p.px(x, 65, '#ffd9e8');
      p.circle(41, 26, 7, pinkDk);
      p.circle(40, 25, 6, pink);
      p.px(38, 22, pinkHi); p.px(37, 23, pinkHi);
      p.rect(39, 4, 3, 16, col);
      p.rect(39, 0, 3, 4, P.red);
    },
    shadow: (p) => p.ellipse(40, 208, 34, 4, SHADOW),
  },
  jinmao: {
    w: 48, h: 220, ox: -16, foot: [[-1, 0], [0, 0], [1, 0], [-1, -1], [0, -1], [1, -1]], outline: true,
    light: [{ x: 24, y: 40, r: 34, color: 'rgba(255,220,150,0.45)' }, { x: 24, y: 140, r: 50, color: 'rgba(255,220,150,0.35)' }],
    draw(p) {
      const body = '#6d7b8f', hi = '#8d9bb0', dk = '#56627a';
      for (let i = 0; i < 11; i++) {
        const w = 40 - i * 3, y = 206 - i * 16;
        const x = 24 - Math.round(w / 2);
        p.rect(x, y - 16, w, 16, body);
        p.hline(x, x + w - 1, y - 16, hi);
        p.rect(x + w - 3, y - 16, 3, 16, dk);
        for (let wx = x + 2; wx < x + w - 3; wx += 3) p.vline(wx, y - 13, y - 2, '#9fb0c4');
      }
      p.rect(22, 10, 4, 22, hi);
      p.rect(23, 0, 2, 12, P.steelHi);
      p.rect(4, 206, 40, 14, dk);
    },
  },
  swfc: {
    w: 48, h: 236, ox: -16, foot: [[-1, 0], [0, 0], [1, 0], [-1, -1], [0, -1], [1, -1]], outline: true,
    light: [{ x: 24, y: 30, r: 30, color: 'rgba(160,210,255,0.5)' }, { x: 24, y: 150, r: 54, color: 'rgba(160,210,255,0.35)' }],
    draw(p) {
      for (let y = 8; y < 236; y++) {
        const half = Math.round(9 + (y - 8) * 0.062);
        p.hline(24 - half, 24 + half - 1, y, y % 6 === 0 ? '#9fb4c9' : '#8aa2ba');
        p.px(24 + half - 1, y, '#6f87a2');
        p.px(24 + half - 2, y, '#6f87a2');
      }
      for (let x = 12; x < 38; x += 4) p.vline(x, 40, 230, 'rgba(210,228,240,0.35)');
      p.ctx.clearRect(18, 16, 12, 12);
      p.hline(17, 30, 15, '#6f87a2');
    },
  },
  shTower: {
    w: 56, h: 252, ox: -20, foot: [[-1, 0], [0, 0], [1, 0], [-1, -1], [0, -1], [1, -1]], outline: true,
    light: [{ x: 28, y: 26, r: 30, color: 'rgba(160,230,255,0.55)' }, { x: 28, y: 150, r: 60, color: 'rgba(160,210,255,0.35)' }],
    draw(p) {
      for (let y = 10; y < 252; y++) {
        const t = (y - 10) / 242;
        const half = Math.round(9 + t * 18 + Math.sin(t * 6) * 1.5);
        const cx = 28 + Math.round(Math.sin(t * 5) * 1.5);
        p.hline(cx - half, cx + half - 1, y, '#a7c2d8');
        p.px(cx + half - 1, y, '#7f9cb6');
        p.px(cx + half - 2, y, '#7f9cb6');
        p.px(cx - half, y, '#c9dcea');
        const sx = cx + Math.round(Math.sin(t * 14) * (half - 2));
        p.px(sx, y, '#8aa6c0');
      }
      p.rect(24, 2, 8, 9, '#a7c2d8');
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
  parasolTable: {
    w: 32, h: 44, ox: 0, foot: [[0, 0], [1, 0]], outline: true, variants: 2,
    draw(p, rand) {
      const green = rand() < 0.5 ? '#2f5d4a' : '#b8352f';
      p.vline(16, 8, 34, P.steelDk);
      for (const x of [4, 28]) {
        p.rect(x - 2, 27, 5, 5, shade(green, 0.15));
        p.rect(x - 2, 32, 5, 3, green);
        p.rect(x - 2, 35, 1, 6, shade(green, -0.2));
        p.rect(x + 2, 35, 1, 6, shade(green, -0.2));
      }
      p.ellipse(16, 33, 9, 3, '#e9e1d6');
      p.rect(15, 35, 3, 6, P.steelDk);
      p.rect(11, 31, 2, 2, P.white);
      p.rect(19, 32, 2, 2, '#8a5a3a');
      for (let y = 2; y <= 14; y++) {
        for (let x = 1; x <= 31; x++) {
          const dx = (x - 16) / 15, dy = (y - 9) / 6;
          if (dx * dx + dy * dy > 1) continue;
          p.px(x, y, Math.floor(x / 4) % 2 ? green : '#f1ece2');
        }
      }
      p.px(16, 1, P.gold);
    },
    shadow: (p) => p.ellipse(16, 41, 14, 2, SHADOW),
  },
  coffeeCart: {
    w: 48, h: 46, ox: 0, foot: [[0, 0], [1, 0], [2, 0]], outline: true,
    labels: [{ text: '咖啡', x: 15, y: 33, w: 18, h: 6, color: '#3b2418' }],
    draw(p) {
      p.vline(4, 4, 24, P.steelDk);
      p.vline(43, 4, 24, P.steelDk);
      for (let x = 2; x < 46; x++) {
        const col = Math.floor(x / 4) % 2 ? '#2f5d4a' : '#f1ece2';
        p.vline(x, 2, 9, col);
        if (x % 4 !== 3) p.px(x, 10, col);
      }
      p.hline(2, 45, 1, '#244a3a');
      p.rect(2, 22, 44, 10, '#c9a27a');
      p.hline(2, 45, 22, '#e3c7a0');
      p.rect(26, 14, 14, 8, P.steel);
      p.rect(26, 14, 14, 2, P.steelHi);
      p.rect(29, 18, 2, 3, P.ink);
      p.rect(35, 18, 2, 3, P.ink);
      for (const x of [6, 11, 16]) {
        p.rect(x, 18, 3, 4, P.white);
        p.px(x + 3, 19, P.white);
      }
      p.rect(2, 32, 44, 8, '#8a5a3a');
      p.hline(2, 45, 35, '#6b4228');
      p.rect(14, 32, 20, 7, '#fbf1dc');
      for (const cx of [8, 40]) {
        p.circle(cx, 41, 3, P.ink);
        p.px(cx, 41, P.steel);
      }
    },
    shadow: (p) => p.ellipse(24, 44, 22, 2, SHADOW),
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
  pavilion: {
    w: 64, h: 78, ox: 0, foot: [[0, 0], [1, 0], [2, 0], [3, 0], [0, -1], [1, -1], [2, -1], [3, -1]], outline: true,
    draw(p) {
      const red = '#b8352f', redDk = '#8a2622', roofC = '#2f4a3f', roofHi = '#46695a';
      p.rect(2, 66, 60, 10, P.stone);
      p.hline(2, 61, 66, P.stoneHi);
      p.rect(2, 74, 60, 3, P.stoneDk);
      p.rect(24, 72, 16, 5, P.stoneDk);
      for (const x of [20, 40]) p.rect(x, 32, 4, 34, redDk);
      for (const x of [8, 51]) {
        p.rect(x, 30, 5, 37, red);
        p.vline(x + 4, 30, 66, redDk);
      }
      p.rect(6, 28, 52, 5, '#2f5d8a');
      p.hline(6, 57, 28, P.gold);
      for (let x = 9; x < 56; x += 6) p.rect(x, 30, 3, 2, P.gold);
      for (let y = 6; y < 28; y++) {
        const t = (y - 6) / 22;
        const half = Math.round(8 + t * t * 26);
        p.hline(32 - half, 31 + half, y, y % 3 === 0 ? roofHi : roofC);
      }
      p.line(3, 26, 0, 19, roofC);
      p.line(4, 26, 1, 19, roofC);
      p.line(60, 26, 63, 19, roofC);
      p.line(59, 26, 62, 19, roofC);
      p.hline(4, 59, 27, roofHi);
      p.rect(30, 1, 4, 6, P.gold);
      p.circle(32, 2, 2, P.gold);
    },
    shadow: (p) => p.rect(2, 76, 60, 2, SHADOW),
  },
  gatePillar: {
    w: 16, h: 42, ox: 0, foot: [[0, 0]], outline: true,
    light: [{ x: 8, y: 5, r: 30, color: 'rgba(255,220,140,0.55)' }],
    draw(p) {
      p.rect(3, 12, 10, 28, P.stone);
      p.vline(12, 12, 39, P.stoneDk);
      p.rect(2, 10, 12, 3, P.stoneHi);
      p.rect(2, 38, 12, 3, P.stoneDk);
      p.rect(4, 1, 8, 1, P.ink);
      p.rect(5, 2, 6, 7, '#ffe39a');
      p.rect(6, 3, 4, 5, '#fff7da');
      p.rect(4, 9, 8, 1, P.ink);
    },
    shadow: (p) => p.ellipse(8, 41, 6, 1, SHADOW),
  },
  streetSign: {
    w: 36, h: 40, ox: -10, foot: [[0, 0]], outline: true,
    draw(p) {
      p.rect(17, 10, 2, 29, P.steelDk);
      p.rect(1, 1, 34, 10, '#2f5d9a');
      p.rect(2, 2, 32, 8, '#3a6fb8');
      p.hline(2, 33, 2, '#6f98d0');
    },
    shadow: (p) => p.ellipse(18, 39, 4, 1, SHADOW),
  },
  // ---- Stage 3 · Jing'an, Yu Garden & the Bund
  templeHall: {
    w: 112, h: 100, ox: 0, foot: [0, 1, 2, 3, 4, 5, 6].flatMap((x) => [[x, 0], [x, -1]]), outline: true,
    draw(p) {
      const gold = '#e8b83a', goldHi = '#f6d670', goldDk = '#b8862a', red = '#b8352f', redDk = '#8a2622';
      p.rect(2, 84, 108, 14, P.stone);
      p.hline(2, 109, 84, P.stoneHi);
      p.rect(2, 96, 108, 3, P.stoneDk);
      p.rect(44, 88, 24, 11, P.stoneDk);
      for (let y = 89; y < 98; y += 2) p.hline(44, 67, y, P.stone);
      p.rect(10, 50, 92, 36, '#6b2a24');
      for (let x = 12; x < 100; x += 14) {
        p.rect(x, 50, 5, 36, red);
        p.vline(x + 4, 50, 85, redDk);
      }
      for (let x = 18; x < 96; x += 14) {
        p.rect(x, 56, 7, 26, '#e0b24a');
        for (let y = 58; y < 82; y += 3) p.hline(x, x + 6, y, goldDk);
      }
      p.rect(28, 20, 56, 16, '#6b2a24');
      for (let x = 30; x < 82; x += 10) p.rect(x, 22, 3, 14, red);
      for (let y = 32; y < 52; y++) {
        const t = (y - 32) / 20;
        const half = Math.round(38 + t * t * 18);
        p.hline(56 - half, 55 + half, y, y % 3 === 0 ? goldHi : gold);
      }
      p.hline(0, 111, 51, goldDk);
      p.line(1, 51, 0, 45, gold);
      p.line(110, 51, 111, 45, gold);
      for (let y = 5; y < 26; y++) {
        const t = (y - 5) / 21;
        const half = Math.round(12 + t * t * 26);
        p.hline(56 - half, 55 + half, y, y % 3 === 0 ? goldHi : gold);
      }
      p.hline(18, 93, 25, goldDk);
      p.line(18, 25, 14, 19, gold);
      p.line(93, 25, 97, 19, gold);
      p.rect(53, 0, 6, 6, goldHi);
      p.circle(56, 1, 2, goldHi);
      p.rect(46, 38, 20, 8, '#2f3f66');
      p.hline(46, 65, 38, gold);
    },
    shadow: (p) => p.rect(2, 98, 108, 2, SHADOW),
  },
  incenseBurner: {
    w: 32, h: 36, ox: 0, foot: [[0, 0], [1, 0]], outline: true,
    draw(p) {
      const bronze = '#7a6a3a', hi = '#a8925a', dk = '#54482a';
      for (const x of [8, 22]) p.rect(x, 26, 3, 8, dk);
      p.ellipse(16, 24, 12, 6, bronze);
      p.ellipse(16, 21, 12, 4, hi);
      p.ellipse(16, 21, 9, 2, dk);
      p.rect(10, 14, 12, 6, bronze);
      p.hline(10, 21, 14, hi);
      p.rect(14, 10, 4, 4, bronze);
      p.circle(16, 9, 2, hi);
      for (const [x, y] of [[13, 5], [17, 2], [15, 0]]) p.circle(x, y, 2, 'rgba(230,230,230,0.7)');
    },
    shadow: (p) => p.ellipse(16, 34, 12, 2, SHADOW),
  },
  lion: {
    w: 16, h: 26, ox: 0, foot: [[0, 0]], outline: true, variants: 2,
    draw(p, rand) {
      p.rect(1, 17, 14, 8, P.stoneDk);
      p.hline(1, 14, 17, P.stone);
      p.ellipse(8, 13, 6, 5, P.stone);
      p.circle(8, 7, 5, P.stone);
      for (const [x, y] of [[4, 4], [8, 2], [12, 4], [4, 9], [12, 9]]) p.circle(x, y, 1, P.stoneDk);
      p.px(6, 7, P.ink);
      p.px(10, 7, P.ink);
      p.hline(6, 10, 9, P.stoneDk);
      if (rand() < 0.5) p.circle(4, 15, 2, P.stoneHi);
      else p.circle(12, 15, 2, P.stoneHi);
    },
    shadow: (p) => p.rect(1, 24, 14, 2, SHADOW),
  },
  infoKiosk: {
    w: 48, h: 44, ox: 0, foot: [[0, 0], [1, 0], [2, 0]], outline: true,
    light: [{ x: 24, y: 22, r: 44, color: 'rgba(255,236,190,0.55)' }],
    draw(p) {
      p.rect(0, 0, 48, 6, '#1d7068');
      p.hline(0, 47, 0, '#2b9a8d');
      p.rect(2, 6, 44, 34, '#dfe6ea');
      p.rect(2, 6, 44, 8, P.white);
      p.circle(7, 10, 3, '#2f5d9a');
      p.px(7, 8, P.white);
      p.vline(7, 10, 12, P.white);
      p.rect(6, 16, 36, 13, P.glass);
      p.line(8, 27, 16, 17, P.glassHi);
      p.rect(4, 29, 40, 3, '#8a96a3');
      p.hline(4, 43, 29, '#b8c1ca');
      p.rect(2, 32, 44, 8, '#5f97b3');
      p.rect(2, 40, 44, 2, '#3d6b86');
    },
    shadow: (p) => p.rect(1, 42, 46, 2, SHADOW),
  },
  steamerStall: {
    w: 48, h: 48, ox: 0, foot: [[0, 0], [1, 0], [2, 0]], outline: true,
    labels: [{ text: '小笼包', x: 12, y: 36, w: 24, h: 7, color: '#b3261e' }],
    light: [{ x: 24, y: 20, r: 46, color: 'rgba(255,214,150,0.5)' }],
    draw(p) {
      const bamboo = '#d9b56a', bambooDk = '#b08a44';
      p.rect(2, 26, 44, 10, P.woodHi);
      p.hline(2, 45, 26, shade(P.woodHi, 0.2));
      for (const [x, n] of [[6, 3], [18, 4], [30, 2]]) {
        for (let i = 0; i < n; i++) {
          const y = 22 - i * 5;
          p.rect(x, y, 12, 5, bamboo);
          p.hline(x, x + 11, y, P.white);
          p.hline(x, x + 11, y + 4, bambooDk);
        }
        p.ellipse(x + 6, 22 - n * 5 + 3, 6, 1, bambooDk);
      }
      for (const [x, y] of [[12, 4], [24, 1], [36, 8], [20, 7]]) p.circle(x, y, 3, 'rgba(255,255,255,0.65)');
      p.rect(2, 36, 44, 8, '#8a4f2a');
      p.rect(10, 36, 28, 7, '#fbf1dc');
      p.rect(0, 44, 48, 2, P.woodDeep);
    },
    shadow: (p) => p.rect(1, 46, 46, 2, SHADOW),
  },
  clockTower: {
    w: 48, h: 116, ox: 0, foot: [[0, 0], [1, 0], [2, 0]], outline: true,
    light: [{ x: 24, y: 38, r: 30, color: 'rgba(255,240,200,0.5)' }],
    draw(p) {
      const st = '#d8d1c1', hi = '#efe9dc', dk = '#b9b09c';
      p.rect(10, 24, 28, 92, st);
      p.vline(37, 24, 115, dk);
      p.vline(10, 24, 115, hi);
      for (let y = 60; y < 112; y += 12) {
        p.rect(16, y, 5, 8, '#f6d897');
        p.rect(27, y, 5, 8, '#f6d897');
      }
      p.circle(24, 38, 9, '#5b4a3a');
      p.circle(24, 38, 8, P.white);
      p.vline(24, 32, 38, P.ink);
      p.hline(24, 29, 38, P.ink);
      p.rect(8, 22, 32, 3, dk);
      p.rect(12, 10, 24, 12, st);
      p.rect(16, 4, 16, 6, st);
      p.rect(20, 0, 8, 4, dk);
      p.vline(24, 0, 3, P.red);
    },
  },
  greenPyramid: {
    w: 48, h: 44, ox: 0, foot: [[0, 0], [1, 0], [2, 0]], outline: true,
    draw(p) {
      for (let y = 4; y < 38; y++) {
        const half = Math.round(3 + (y - 4) * 0.62);
        p.hline(24 - half, 23 + half, y, y % 4 === 0 ? '#6fb8a2' : '#4f9a86');
        p.px(23 + half, y, '#3a7a68');
      }
      p.rect(22, 0, 4, 5, P.steelDk);
      p.rect(2, 38, 44, 6, '#d8d1c1');
      p.hline(2, 45, 38, '#efe9dc');
    },
  },
  dome: {
    w: 64, h: 50, ox: 0, foot: [[0, 0], [1, 0], [2, 0], [3, 0]], outline: true,
    draw(p) {
      p.rect(8, 30, 48, 20, '#d8d1c1');
      for (let x = 11; x < 56; x += 7) p.rect(x, 32, 3, 16, '#efe9dc');
      p.rect(6, 28, 52, 3, '#b9b09c');
      p.ellipse(32, 28, 22, 18, '#8a9aa6');
      p.ellipse(28, 22, 12, 10, '#a9b8c3');
      p.rect(8, 28, 48, 2, '#b9b09c');
      p.rect(30, 4, 4, 8, '#8a9aa6');
      p.circle(32, 4, 2, P.gold);
    },
  },
  glassTower: {
    w: 48, h: 150, ox: 0, foot: [[0, 0], [1, 0], [2, 0], [0, -1], [1, -1], [2, -1]], outline: true, variants: 3,
    light: [{ x: 24, y: 80, r: 50, color: 'rgba(160,210,255,0.25)' }],
    draw(p, rand) {
      const cols = [['#7fa6c4', '#a9c8df', '#5f86a4'], ['#6fb8b0', '#9ad6cf', '#4f9890'], ['#a9b0bd', '#cfd5de', '#858c98']];
      const [base, hi, dk] = cols[Math.floor(rand() * cols.length)];
      const top = 8 + Math.floor(rand() * 20);
      p.rect(4, top, 40, 150 - top, base);
      p.rect(36, top, 8, 150 - top, dk);
      for (let y = top + 4; y < 146; y += 5) {
        for (let x = 7; x < 34; x += 4) p.rect(x, y, 2, 3, rand() < 0.35 ? '#f6e7b0' : hi);
      }
      p.rect(2, top - 3, 44, 4, dk);
      p.vline(24, top - 10, top - 3, P.steelDk);
    },
  },
};

// ---------------------------------------------------------- metro extras ---
Object.assign(PROP_DEFS, {
  // Pole-mounted LCD showing the next trains (text is a crisp map label).
  arrivalBoard: {
    w: 40, h: 48, ox: -12, foot: [[0, 0]], outline: true, themed: true,
    draw(p, rand, th) {
      p.rect(19, 18, 2, 28, P.steelDk);
      p.vline(19, 18, 45, P.steelHi);
      p.rect(16, 44, 8, 3, P.graniteDk);
      p.rect(0, 0, 40, 20, '#2b2f3a');
      p.rect(1, 1, 38, 18, '#10131b');
      p.rect(1, 1, 38, 3, th.line);
      p.hline(1, 38, 4, th.lineDk);
    },
    shadow: (p) => p.ellipse(20, 46, 6, 1, SHADOW),
  },
  // A wall-standing network map (crisp title label; examine opens the map).
  mapBoard: {
    w: 32, h: 40, ox: -8, foot: [[0, 0]], outline: true,
    draw(p) {
      p.rect(2, 2, 28, 26, P.steelDk);
      p.rect(3, 3, 26, 24, P.white);
      drawMiniNetwork(p, 4, 7, 24, 19);
      p.rect(3, 3, 26, 4, '#2e4068');
      p.rect(14, 28, 4, 10, P.steel);
      p.rect(11, 37, 10, 2, P.steelDk);
    },
    shadow: (p) => p.ellipse(16, 38, 8, 1, SHADOW),
  },
  // Ceiling-hung signs over platforms and stairwells: the panel floats ~3
  // tiles above the anchor tile (no collision). Text = crisp labels.
  hangSignLine: {
    w: 80, h: 60, ox: -32, foot: [], outline: false, themed: true,
    draw(p, rand, th) {
      p.vline(12, 0, 2, P.steelDk);
      p.vline(67, 0, 2, P.steelDk);
      p.rect(0, 2, 80, 14, P.ink);
      p.rect(1, 3, 78, 12, th.line);
      p.hline(1, 78, 3, th.lineHi);
      p.hline(1, 78, 14, th.lineDk);
    },
  },
  hangSignName: {
    w: 80, h: 60, ox: -32, foot: [], outline: false,
    draw(p) {
      p.vline(12, 0, 2, P.steelDk);
      p.vline(67, 0, 2, P.steelDk);
      p.rect(0, 2, 80, 16, P.ink);
      p.rect(1, 3, 78, 14, P.white);
      p.rect(1, 3, 3, 14, '#2e4068');
      p.rect(76, 3, 3, 14, '#2e4068');
    },
  },
  hangSignExit: {
    w: 64, h: 60, ox: -24, foot: [], outline: false,
    draw(p) {
      p.vline(10, 0, 2, P.steelDk);
      p.vline(53, 0, 2, P.steelDk);
      p.rect(0, 2, 64, 13, P.ink);
      p.rect(1, 3, 62, 11, '#f2c230');
      p.hline(1, 62, 3, '#ffe27a');
    },
  },
  queuePost: {
    w: 16, h: 18, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      p.rect(7, 4, 2, 12, P.steel);
      p.rect(5, 15, 6, 2, P.steelDk);
      p.rect(6, 2, 4, 3, P.steelHi);
      p.rect(9, 5, 7, 2, '#2e4068');
    },
  },
});

// Tiny schematic of the lines, painted into a box (for wall maps/decals).
function drawMiniNetwork(p, x, y, w, h) {
  const tf = (st) => [x + Math.round(((st.x - 40) / 1110) * (w - 1)), y + Math.round(((st.y - 170) / 500) * (h - 1))];
  for (const line of Object.values(LINES)) {
    let prev = null;
    for (const id of line.stations) {
      const [px, py] = tf(STATIONS[id]);
      if (prev) p.line(prev[0], prev[1], px, py, line.color);
      prev = [px, py];
    }
  }
}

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
    // Wall-mounted network map.
    case 'netmap': {
      const w = Math.round(d.w * 16), h = Math.round(d.h * 16);
      p.rect(x, y, w, h, P.steelDk);
      p.rect(x + 1, y + 1, w - 2, h - 2, P.white);
      drawMiniNetwork(p, x + 3, y + 3, w - 6, h - 6);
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
