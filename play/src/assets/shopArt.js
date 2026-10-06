// Art for the HSK 2 side quests: the boutique on 南京东路 (小李's birthday
// present), the bakery on 陕西南路 (the cake), a Shanghai taxi, the wet-market
// stall in 老西门 and a few party things. Registers extra tiles and props into
// the shared tables (imported once by tilemap.js).
//
// Tile chars used here: Ϙ ϙ Ϛ ϛ

import { TILE_DEFS } from './tileArt.js';
import { PROP_DEFS } from './propArt.js';
import { P, shade } from './palette.js';

const SHADOW = 'rgba(28,18,34,0.22)';

Object.assign(TILE_DEFS, {
  // ---- boutique: blush walls with shelves of folded shirts
  'Ϙ': {
    name: 'boutique-wall', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#f3dfe2');
      const top = c.n(0, -1) !== 'Ϙ';
      const bottom = c.n(0, 1) !== 'Ϙ';
      if (top) {
        p.rect(0, 0, 16, 3, '#d9b9bf');
        p.hline(0, 15, 3, '#c9a3aa');
      }
      if (bottom) {
        p.rect(0, 13, 16, 3, '#e6c9ce');
        p.hline(0, 15, 12, '#c9a3aa');
        // a shelf of folded shirts
        p.rect(1, 6, 14, 1, '#ffffff');
        const cols = ['#3d7fc4', '#f4f6f9', '#2f3442', '#d63c3a', '#f2c14e', '#6d8f5b'];
        for (let x = 1; x < 15; x += 5) {
          const col = cols[(c.tx * 2 + x) % cols.length];
          p.rect(x, 3, 4, 3, col);
          p.hline(x, x + 3, 4, shade(col, -0.2));
          p.rect(x, 8, 4, 3, cols[(c.tx * 3 + x + 1) % cols.length]);
        }
        p.rect(1, 11, 14, 1, '#ffffff');
      }
    },
  },
  'ϙ': {
    name: 'boutique-floor',
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#efe8df');
      p.hline(0, 15, 15, '#dcd2c6');
      p.vline(15, 0, 15, '#dcd2c6');
      if ((c.tx + c.ty) % 2 === 0) p.rect(1, 1, 14, 14, '#f5efe7');
    },
  },
  // ---- bakery: cream tiles and a strip of pastel
  'Ϛ': {
    name: 'bakery-wall', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#fbf1dc');
      for (let y = 0; y < 16; y += 4) p.hline(0, 15, y, '#efe1c2');
      for (let x = (c.ty % 2) * 4; x < 16; x += 8) p.vline(x, 0, 15, '#efe1c2');
      const top = c.n(0, -1) !== 'Ϛ';
      const bottom = c.n(0, 1) !== 'Ϛ';
      if (top) {
        p.rect(0, 0, 16, 3, '#e8a0b4');
        for (let x = 0; x < 16; x += 4) p.rect(x, 0, 2, 3, '#fbf5ef');
      }
      if (bottom) {
        p.rect(0, 11, 16, 5, '#c98a5a');
        p.hline(0, 15, 11, '#e0a874');
        // baguettes and loaves in baskets
        p.rect(2, 7, 5, 4, '#a8743f');
        p.rect(3, 6, 3, 2, '#e6b46a');
        p.rect(9, 7, 6, 4, '#a8743f');
        p.ellipse(12, 7, 3, 1, '#d99d58');
      }
    },
  },
  'ϛ': {
    name: 'bakery-floor',
    draw(p, c) {
      const on = (c.tx + c.ty) % 2 === 0;
      p.rect(0, 0, 16, 16, on ? '#f6f1e8' : '#d9cbb4');
      p.hline(0, 15, 15, on ? '#e3dccf' : '#c7b89f');
    },
  },
});

Object.assign(PROP_DEFS, {
  // A rail of hanging clothes.
  clothesRack: {
    w: 32, h: 30, ox: 0, foot: [[0, 0], [1, 0]], outline: true, variants: 3,
    draw(p, rand) {
      p.rect(1, 2, 30, 2, '#8a929a');
      p.vline(2, 2, 27, '#6b737c');
      p.vline(29, 2, 27, '#6b737c');
      p.hline(0, 4, 28, '#6b737c');
      p.hline(27, 31, 28, '#6b737c');
      const cols = ['#3d7fc4', '#d63c3a', '#f4f6f9', '#2f3442', '#f2c14e', '#e06b98', '#6d8f5b', '#8a5ac0'];
      for (let x = 4; x < 27; x += 4) {
        const col = cols[Math.floor(rand() * cols.length)];
        p.px(x + 1, 4, '#5a5f6a');
        p.rect(x, 5, 4, 3, col);
        p.rect(x, 8, 3 + Math.floor(rand() * 2), 9 + Math.floor(rand() * 6), col);
        p.vline(x, 5, 16, shade(col, -0.18));
      }
    },
    shadow: (p) => p.rect(1, 28, 30, 2, SHADOW),
  },
  // A tall mirror on a stand.
  mirror: {
    w: 16, h: 34, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      p.rect(2, 1, 12, 28, '#c9a36a');
      p.rect(3, 2, 10, 26, '#cfe3ee');
      p.rect(4, 3, 3, 10, '#eef7fb');
      p.line(9, 4, 12, 9, '#eef7fb');
      p.rect(3, 29, 2, 4, '#8a6a3a');
      p.rect(11, 29, 2, 4, '#8a6a3a');
    },
    shadow: (p) => p.rect(2, 32, 12, 2, SHADOW),
  },
  // The fitting room: a curtain on a rail.
  fittingRoom: {
    w: 32, h: 40, ox: 0, foot: [[0, 0], [1, 0]], outline: true,
    draw(p) {
      p.rect(0, 0, 32, 3, '#8a929a');
      p.rect(1, 3, 30, 35, '#b3423a');
      for (let x = 3; x < 31; x += 4) p.vline(x, 3, 37, '#8a2f2a');
      p.rect(0, 0, 32, 2, '#c9ccd2');
      p.rect(9, 5, 14, 5, '#fbf5ef');
      p.hline(11, 20, 7, '#b3423a');
    },
    shadow: (p) => p.rect(0, 38, 32, 2, SHADOW),
  },
  // Shop counter with a till.
  shopCounter: {
    w: 48, h: 28, ox: 0, foot: [[0, 0], [1, 0], [2, 0]], outline: true, variants: 2,
    draw(p, rand) {
      const col = rand() < 0.5 ? '#e06b98' : '#c98a5a';
      p.rect(0, 9, 48, 17, '#f4efe6');
      p.rect(0, 7, 48, 4, '#ffffff');
      p.hline(0, 47, 10, '#d8d1c3');
      p.rect(0, 16, 48, 3, col);
      p.rect(31, 1, 12, 7, '#3a3f4a');
      p.rect(32, 2, 10, 3, '#7affc0');
      p.rect(6, 4, 8, 4, '#f2c14e');
      p.rect(7, 2, 6, 2, '#f6e7b0');
    },
    shadow: (p) => p.rect(0, 26, 48, 2, SHADOW),
  },
  // Glass cake display with birthday cakes on two shelves.
  cakeCase: {
    w: 48, h: 34, ox: 0, foot: [[0, 0], [1, 0], [2, 0]], outline: true,
    draw(p) {
      p.rect(0, 20, 48, 13, '#c98a5a');
      p.hline(0, 47, 20, '#e0a874');
      p.rect(1, 2, 46, 19, '#dff0f5');
      p.hline(1, 46, 2, '#ffffff');
      p.hline(1, 46, 11, '#b8d4dc');
      const cakes = [['#fbf5ef', '#e06b98'], ['#6b4228', '#f2c14e'], ['#f6c6d6', '#d63c3a'], ['#fbf5ef', '#3f9a4f']];
      cakes.forEach(([base, top], i) => {
        const x = 4 + i * 11;
        p.rect(x, 5, 8, 5, base);
        p.hline(x, x + 7, 5, top);
        p.px(x + 2, 4, top);
        p.px(x + 5, 4, top);
        p.rect(x + 1, 14, 6, 5, cakes[(i + 1) % 4][0]);
        p.hline(x + 1, x + 6, 14, cakes[(i + 2) % 4][1]);
      });
      p.rect(3, 24, 14, 5, '#fbf5ef');
      p.rect(4, 25, 12, 1, '#e06b98');
    },
    shadow: (p) => p.rect(0, 32, 48, 2, SHADOW),
  },
  // Party balloons tied to a chair.
  balloons: {
    w: 16, h: 40, ox: 0, foot: [[0, 0]], outline: false,
    draw(p) {
      p.line(8, 38, 4, 14, '#c9ccd2');
      p.line(8, 38, 11, 10, '#c9ccd2');
      p.line(8, 38, 8, 20, '#c9ccd2');
      p.ellipse(4, 9, 4, 5, '#d63c3a');
      p.px(3, 7, '#ff9a8a');
      p.ellipse(11, 6, 4, 5, '#3d7fc4');
      p.px(10, 4, '#9ac8f0');
      p.ellipse(8, 15, 4, 5, '#f2c14e');
      p.px(7, 13, '#fff0a0');
      p.rect(6, 37, 4, 2, '#8a6a3a');
    },
  },
  // A Shanghai taxi (大众, the teal ones), facing left.
  taxi: {
    w: 48, h: 26, ox: 0, foot: [[0, 0], [1, 0], [2, 0]], outline: true, variants: 2,
    draw(p, rand) {
      const body = rand() < 0.5 ? '#2fa3a0' : '#3d7fc4';
      p.rect(2, 10, 44, 10, body);
      p.hline(2, 45, 10, shade(body, 0.25));
      p.rect(11, 3, 24, 8, body);
      p.rect(13, 4, 9, 6, '#cfe3ee');
      p.rect(24, 4, 9, 6, '#cfe3ee');
      p.px(14, 5, '#ffffff');
      p.px(25, 5, '#ffffff');
      // roof sign 空车 lit green
      p.rect(19, 0, 9, 3, '#fbf5ef');
      p.rect(20, 1, 7, 1, '#3fbf5a');
      p.rect(2, 15, 44, 2, '#fbf5ef');
      p.rect(0, 12, 3, 3, '#f6e7b0');
      p.rect(45, 12, 3, 3, '#d63c3a');
      p.circle(11, 20, 4, P.ink);
      p.circle(37, 20, 4, P.ink);
      p.circle(11, 20, 2, '#8a929a');
      p.circle(37, 20, 2, '#8a929a');
    },
    shadow: (p) => p.rect(2, 24, 44, 2, SHADOW),
  },
  // Wet-market vegetable stall: tomatoes, greens, eggs, a scale.
  vegStall: {
    w: 48, h: 34, ox: 0, foot: [[0, 0], [1, 0], [2, 0]], outline: true,
    draw(p) {
      // awning
      p.rect(0, 0, 48, 6, '#3d7fc4');
      for (let x = 0; x < 48; x += 6) p.rect(x, 0, 3, 6, '#fbf5ef');
      p.vline(2, 6, 18, '#6b737c');
      p.vline(45, 6, 18, '#6b737c');
      // table
      p.rect(0, 18, 48, 14, '#8a6a3a');
      p.hline(0, 47, 18, '#a8854f');
      p.rect(1, 13, 46, 6, '#6b4f2a');
      // tomatoes
      for (let i = 0; i < 7; i++) p.circle(5 + (i % 4) * 3, 14 - Math.floor(i / 4) * 2, 2, i % 3 ? '#d63c3a' : '#e8503f');
      // greens
      p.rect(18, 11, 10, 4, '#3f9a4f');
      p.rect(19, 10, 3, 2, '#6dc06b');
      p.rect(24, 10, 3, 2, '#6dc06b');
      // eggs in a tray
      p.rect(30, 12, 9, 5, '#d9c89a');
      for (let x = 31; x < 38; x += 2) { p.px(x, 13, '#fbf1dc'); p.px(x, 15, '#f4e3c0'); }
      // scale
      p.rect(41, 11, 5, 3, '#c9ccd2');
      p.rect(42, 9, 3, 2, '#8a929a');
      // price cards
      p.rect(4, 19, 6, 4, '#fbf5ef');
      p.rect(20, 19, 6, 4, '#fbf5ef');
      p.rect(31, 19, 6, 4, '#fbf5ef');
    },
    shadow: (p) => p.rect(0, 32, 48, 2, SHADOW),
  },
});
