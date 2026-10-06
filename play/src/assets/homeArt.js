// Art for neighbourhoods and homes — the generated station streets, 小李's
// flat, 爷爷's lane house, the pharmacy and the estate agent. Registers extra
// tiles and props into the shared tables (imported once by tilemap.js).
//
// Tile chars used here: Γ γ λ Ω ω Θ θ Ψ Φ

import { TILE_DEFS } from './tileArt.js';
import { PROP_DEFS } from './propArt.js';
import { P, shade } from './palette.js';

const SHADOW = 'rgba(28,18,34,0.22)';
const HOME_WALLS = 'Ωθ';

Object.assign(TILE_DEFS, {
  // ---- 1990s residential block: white tiles, blue windows, AC units, laundry
  'Γ': {
    name: 'apartment-wall', solid: true,
    draw(p, c) {
      const base = '#e6e0d3';
      p.rect(0, 0, 16, 16, base);
      for (let y = 0; y < 16; y += 4) p.hline(0, 15, y, '#d6cfc0');
      for (let x = (c.ty % 2) * 2; x < 16; x += 4) p.vline(x, 0, 15, 'rgba(180,170,155,0.35)');
      const top = c.n(0, -1) !== 'Γ';
      const bottom = c.n(0, 1) !== 'Γ' && c.n(0, 1) !== 'γ';
      if (top) {
        p.rect(0, 0, 16, 3, '#b9b1a2');
        p.hline(0, 15, 0, '#d9d2c4');
      }
      if (c.tx % 2 === 0 && !bottom) {
        // window with a white frame and blue glass
        p.rect(2, 3, 12, 9, '#f4f1ea');
        p.rect(3, 4, 10, 7, '#6d9fbd');
        p.rect(3, 4, 10, 2, '#8cbbd6');
        p.vline(8, 4, 10, '#f4f1ea');
        p.px(4, 5, '#cfe7f3');
        // security bars / a laundry pole on some floors
        if ((c.tx + c.ty) % 3 === 0) {
          for (let x = 3; x < 13; x += 2) p.vline(x, 4, 10, 'rgba(60,70,80,0.55)');
        }
        if ((c.tx * 3 + c.ty) % 5 === 1) {
          p.hline(0, 15, 12, '#8a8f98');
          const cols = ['#d63c3a', '#3d7fc4', '#f2c14e', '#fbf5ef', '#3f9a4f'];
          for (let i = 0; i < 3; i++) {
            const col = cols[(c.tx + c.ty + i) % cols.length];
            p.rect(2 + i * 5, 13, 3, 3, col);
            p.px(2 + i * 5, 13, shade(col, 0.3));
          }
        }
      } else if (!bottom && (c.tx + c.ty) % 4 === 1) {
        // an air-conditioner unit
        p.rect(3, 7, 10, 6, '#eef0f2');
        p.rect(3, 7, 10, 1, '#ffffff');
        p.circle(8, 10, 2, '#a9b0b8');
        p.px(8, 10, '#6b737c');
        p.hline(3, 12, 12, '#a9b0b8');
        p.vline(13, 9, 15, '#6b737c');
      }
      if (bottom) {
        p.rect(0, 11, 16, 5, '#9a958c');
        p.hline(0, 15, 11, '#b8b2a7');
        p.speckle(0, 12, 16, 4, ['#8a857c', '#aaa59b'], 0.2, c.rand);
      }
    },
  },
  // Ground-floor stair entrance of a block (walkable — a warp sits here).
  'γ': {
    name: 'apartment-door', surface: 'stone',
    draw(p) {
      p.rect(0, 0, 16, 16, '#9a958c');
      p.rect(1, 0, 14, 16, '#c9c2b4');
      p.rect(3, 2, 10, 14, '#2f5a4a');
      p.rect(4, 3, 8, 12, '#3b6d5a');
      for (let y = 4; y < 14; y += 3) p.hline(4, 11, y, '#2f5a4a');
      p.rect(10, 8, 1, 2, P.brass);
      p.rect(6, 0, 4, 2, '#ffe9a8');
      p.rect(0, 15, 16, 1, '#6e6a62');
    },
  },
  // Cement lane paving (弄堂), with drain lines and patched cracks.
  'λ': {
    name: 'lane-cement', surface: 'stone',
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#b7b0a3');
      p.speckle(0, 0, 16, 16, ['#a8a194', '#c4bdb0', '#9d968a'], 0.12, c.rand);
      if (c.ty % 3 === 0) p.hline(0, 15, 0, '#958e82');
      if (c.rand() < 0.25) {
        const x = 2 + Math.floor(c.rand() * 10);
        p.line(x, 3, x + 3, 9, '#8e877b');
        p.line(x + 3, 9, x + 2, 13, '#8e877b');
      }
      if (c.rand() < 0.12) p.rect(5, 6, 5, 3, '#a9b4a0');
    },
  },

  // ---- homes
  // Plaster wall with a wood wainscot (小李's flat).
  'Ω': {
    name: 'home-wall', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#f3e7cf');
      for (let x = (c.ty % 2) * 4; x < 16; x += 8) {
        p.px(x + 2, 4, '#e8d8b8');
        p.px(x + 3, 5, '#e8d8b8');
        p.px(x + 2, 10, '#e8d8b8');
      }
      if (!HOME_WALLS.includes(c.n(0, -1))) {
        p.rect(0, 0, 16, 3, '#c9b48e');
        p.hline(0, 15, 3, '#b39d76');
      }
      if (!HOME_WALLS.includes(c.n(0, 1))) {
        p.rect(0, 10, 16, 6, P.wood);
        p.hline(0, 15, 10, P.woodHi);
        for (let x = 3; x < 16; x += 5) p.vline(x, 11, 15, P.woodDk);
        p.hline(0, 15, 15, P.woodDeep);
      }
    },
  },
  // Old whitewash with dark timber (爷爷's lane house).
  'θ': {
    name: 'old-home-wall', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#efe8d8');
      p.speckle(0, 0, 16, 16, ['#e2d9c4', '#f6f0e3'], 0.12, c.rand);
      if (c.rand() < 0.2) p.ellipse(4 + Math.floor(c.rand() * 8), 6, 3, 2, 'rgba(160,140,100,0.15)');
      if (c.tx % 4 === 0) p.rect(0, 0, 2, 16, '#5b3620');
      if (!HOME_WALLS.includes(c.n(0, -1))) {
        p.rect(0, 0, 16, 3, '#4a2c1a');
        p.hline(0, 15, 3, '#6b4228');
      }
      if (!HOME_WALLS.includes(c.n(0, 1))) {
        p.rect(0, 11, 16, 5, '#6b4228');
        p.hline(0, 15, 11, '#8a5a3a');
        p.hline(0, 15, 15, '#3a2418');
      }
    },
  },
  // Parquet (herringbone) floor.
  'ω': {
    name: 'parquet', surface: 'wood',
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#b9824e');
      for (let y = 0; y < 16; y += 4) {
        for (let x = 0; x < 16; x += 8) {
          const flip = ((x + y) / 4 + c.tx + c.ty) % 2;
          p.rect(x + (flip ? 4 : 0), y, 4, 4, flip ? '#a87445' : '#c38f5a');
          p.hline(x, x + 7, y + 3, '#946238');
        }
      }
      p.vline(0, 0, 15, '#946238');
    },
  },
  // Red-brown painted floorboards (old Shanghai homes).
  'Θ': {
    name: 'painted-boards', surface: 'wood',
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#8a3a2a');
      for (let y = 3; y < 16; y += 4) p.hline(0, 15, y, '#6b2a1f');
      p.vline((c.ty * 5) % 16, 0, 15, '#6b2a1f');
      p.speckle(0, 0, 16, 16, ['#9a4a38', '#7a3224'], 0.08, c.rand);
      if (c.rand() < 0.2) p.hline(2, 6, 1 + Math.floor(c.rand() * 2) * 4, '#a85a46');
    },
  },
  // Small white & blue kitchen tiles.
  'Φ': {
    name: 'kitchen-tiles', surface: 'tile',
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#eef2f4');
      for (let i = 0; i < 16; i += 4) {
        p.hline(0, 15, i, '#c8d2d8');
        p.vline(i, 0, 15, '#c8d2d8');
      }
      if ((c.tx + c.ty) % 3 === 0) p.rect(5, 5, 3, 3, '#7aa6c8');
    },
  },
  // Office tower glass at street level.
  'Ψ': {
    name: 'office-glass', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#3c6f86');
      p.rect(0, 0, 16, 16, c.ty % 2 ? '#4a8098' : '#437a92');
      p.vline(0, 0, 15, '#2b4f61');
      p.vline(8, 0, 15, '#36637a');
      p.hline(0, 15, 7, '#2b4f61');
      p.line(2 + (c.tx % 3), 14, 6 + (c.tx % 3), 2, 'rgba(220,240,250,0.35)');
      if (c.n(0, 1) !== 'Ψ') {
        p.rect(0, 12, 16, 4, '#5a6470');
        p.hline(0, 15, 12, '#8a96a2');
      }
    },
  },
});

// ------------------------------------------------------------------ props

Object.assign(PROP_DEFS, {
  sofa: {
    w: 48, h: 26, ox: 0, foot: [[0, 0], [1, 0], [2, 0]], outline: true,
    draw(p) {
      const c = '#5a7a9a', dk = '#466482', hi = '#7a9aba';
      p.rect(2, 4, 44, 10, c);
      p.hline(2, 45, 4, hi);
      p.rect(0, 8, 6, 14, dk);
      p.rect(42, 8, 6, 14, dk);
      p.rect(4, 13, 40, 9, c);
      p.hline(4, 43, 13, hi);
      p.vline(24, 14, 21, dk);
      p.rect(8, 6, 8, 6, '#f2c14e');
      p.rect(32, 6, 8, 6, '#e98a4a');
      p.rect(3, 22, 3, 3, P.woodDeep);
      p.rect(42, 22, 3, 3, P.woodDeep);
    },
    shadow: (p) => p.rect(1, 24, 46, 2, SHADOW),
  },
  tvStand: {
    w: 32, h: 34, ox: 0, foot: [[0, 0], [1, 0]], outline: true,
    draw(p, rand, th, world) {
      p.rect(2, 22, 28, 10, P.woodDk);
      p.rect(2, 22, 28, 2, P.woodHi);
      p.rect(5, 26, 9, 4, P.woodDeep);
      p.rect(18, 26, 9, 4, P.woodDeep);
      p.rect(3, 2, 26, 17, '#1c1622');
      p.rect(5, 4, 22, 13, '#2f5a7a');
      p.rect(5, 4, 22, 5, '#4a7fa8');
      p.rect(8, 11, 6, 4, '#e98a4a');
      p.rect(16, 9, 8, 6, '#3f9a4f');
      p.rect(14, 19, 4, 3, '#1c1622');
    },
    shadow: (p) => p.rect(2, 32, 28, 2, SHADOW),
  },
  bed: {
    w: 32, h: 44, ox: 0, foot: [[0, 0], [1, 0], [0, -1], [1, -1]], outline: true,
    draw(p) {
      p.rect(1, 2, 30, 8, P.woodDk);
      p.rect(1, 2, 30, 2, P.woodHi);
      p.rect(2, 9, 28, 32, '#f4efe6');
      p.rect(4, 11, 11, 6, '#ffffff');
      p.rect(17, 11, 11, 6, '#ffffff');
      p.rect(2, 20, 28, 21, '#d6577a');
      p.hline(2, 29, 20, '#e8809c');
      for (let y = 24; y < 40; y += 5) for (let x = 5; x < 29; x += 6) p.rect(x, y, 2, 2, '#f2c14e');
      p.rect(1, 40, 3, 3, P.woodDeep);
      p.rect(28, 40, 3, 3, P.woodDeep);
    },
    shadow: (p) => p.rect(1, 42, 30, 2, SHADOW),
  },
  wardrobe: {
    w: 32, h: 44, ox: 0, foot: [[0, 0], [1, 0]], outline: true,
    draw(p) {
      p.rect(1, 2, 30, 40, P.wood);
      p.rect(1, 2, 30, 3, P.woodHi);
      p.vline(16, 5, 41, P.woodDeep);
      p.rect(3, 7, 11, 32, '#b47a46');
      p.rect(18, 7, 11, 32, '#b47a46');
      p.rect(13, 20, 2, 5, P.brass);
      p.rect(18, 20, 2, 5, P.brass);
    },
    shadow: (p) => p.rect(1, 42, 30, 2, SHADOW),
  },
  homeFridge: {
    w: 16, h: 36, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      p.rect(1, 2, 14, 32, '#e8ecef');
      p.rect(1, 2, 14, 2, '#ffffff');
      p.hline(1, 14, 14, '#b8c0c8');
      p.rect(12, 7, 1, 5, '#8a929a');
      p.rect(12, 18, 1, 8, '#8a929a');
      p.rect(3, 6, 4, 3, '#f2c14e');
      p.rect(4, 20, 3, 4, '#d63c3a');
    },
    shadow: (p) => p.rect(1, 34, 14, 2, SHADOW),
  },
  stove: {
    w: 32, h: 30, ox: 0, foot: [[0, 0], [1, 0]], outline: true,
    draw(p) {
      p.rect(0, 10, 32, 18, '#e8e2d6');
      p.rect(0, 10, 32, 3, '#c9c2b4');
      p.rect(4, 6, 12, 6, '#2f2a28');
      p.ellipse(10, 6, 7, 3, '#4a4440');
      p.ellipse(10, 5, 5, 2, '#6b625c');
      p.rect(20, 4, 9, 8, '#c9ccd2');
      p.rect(21, 3, 7, 2, '#e8eaee');
      p.rect(24, 0, 1, 3, 'rgba(255,255,255,0.6)');
      p.rect(2, 16, 12, 10, '#d6cfc0');
      p.rect(18, 16, 12, 10, '#d6cfc0');
      p.rect(7, 20, 2, 2, '#8a929a');
      p.rect(23, 20, 2, 2, '#8a929a');
    },
    shadow: (p) => p.rect(0, 28, 32, 2, SHADOW),
  },
  homeTable: {
    w: 32, h: 30, ox: 0, foot: [[0, 0], [1, 0]], outline: true, variants: 2,
    draw(p, rand) {
      p.ellipse(16, 12, 15, 8, '#7a4b29');
      p.ellipse(16, 11, 14, 7, '#a86a3a');
      p.rect(14, 16, 4, 10, '#5b3620');
      p.rect(10, 25, 12, 2, '#5b3620');
      const dishes = rand() < 0.5;
      p.ellipse(9, 10, 3, 2, '#fbf5ef');
      p.ellipse(9, 9, 2, 1, dishes ? '#e0a05a' : '#7fb85a');
      p.ellipse(22, 10, 3, 2, '#fbf5ef');
      p.ellipse(22, 9, 2, 1, '#f6f0e0');
      p.ellipse(16, 13, 4, 2, '#fbf5ef');
      for (const [x, y] of [[13, 12], [15, 11], [18, 12], [17, 13]]) p.px(x, y, '#f2e8d0');
      p.line(19, 7, 24, 6, '#c9a24a');
    },
    shadow: (p) => p.ellipse(16, 27, 12, 2, SHADOW),
  },
  stool: {
    w: 16, h: 16, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      p.ellipse(8, 6, 6, 3, '#d63c3a');
      p.ellipse(8, 5, 5, 2, '#f06a5b');
      p.rect(4, 7, 2, 7, '#9f2b2f');
      p.rect(10, 7, 2, 7, '#9f2b2f');
    },
    shadow: (p) => p.ellipse(8, 14, 5, 1, SHADOW),
  },
  teaTable: {
    w: 32, h: 24, ox: 0, foot: [[0, 0], [1, 0]], outline: true,
    draw(p) {
      p.rect(1, 8, 30, 6, '#5b3620');
      p.rect(1, 8, 30, 2, '#7a4b29');
      p.rect(3, 14, 3, 8, '#3a2418');
      p.rect(26, 14, 3, 8, '#3a2418');
      p.ellipse(11, 6, 5, 3, '#8a4f2a');
      p.rect(7, 3, 8, 4, '#8a4f2a');
      p.rect(14, 4, 3, 1, '#8a4f2a');
      p.rect(10, 1, 2, 2, '#6b3a20');
      for (const x of [19, 23, 27]) {
        p.rect(x, 4, 3, 3, '#fbf5ef');
        p.px(x + 1, 4, '#c9a24a');
      }
    },
    shadow: (p) => p.rect(1, 22, 30, 2, SHADOW),
  },
  armchair: {
    w: 16, h: 24, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      p.rect(1, 2, 14, 12, '#6b3a2a');
      p.rect(2, 3, 12, 9, '#8a4f2a');
      p.rect(0, 10, 16, 10, '#6b3a2a');
      p.rect(2, 12, 12, 6, '#a85a3a');
      p.rect(1, 20, 2, 3, '#3a2418');
      p.rect(13, 20, 2, 3, '#3a2418');
    },
    shadow: (p) => p.rect(1, 22, 14, 2, SHADOW),
  },
  oldClock: {
    w: 16, h: 44, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      p.rect(2, 2, 12, 40, '#5b3620');
      p.rect(3, 3, 10, 2, '#7a4b29');
      p.circle(8, 10, 4, '#f4efe6');
      p.vline(8, 7, 10, P.ink);
      p.hline(8, 10, 10, P.ink);
      p.rect(5, 18, 6, 16, '#3a2418');
      p.vline(8, 18, 28, P.brass);
      p.circle(8, 29, 2, P.brass);
    },
    shadow: (p) => p.rect(2, 42, 12, 2, SHADOW),
  },
  radio: {
    w: 16, h: 28, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      p.rect(1, 12, 14, 14, '#5b3620');
      p.rect(1, 12, 14, 2, '#7a4b29');
      p.rect(2, 2, 12, 10, '#a86a3a');
      p.rect(3, 3, 6, 6, '#e8d8b0');
      for (let y = 4; y < 9; y += 2) p.hline(3, 8, y, '#c9b48e');
      p.circle(11, 5, 1, '#3a2418');
      p.circle(11, 8, 1, '#3a2418');
    },
    shadow: (p) => p.rect(1, 26, 14, 2, SHADOW),
  },
  bookshelf: {
    w: 32, h: 40, ox: 0, foot: [[0, 0], [1, 0]], outline: true, variants: 2,
    draw(p, rand) {
      p.rect(1, 2, 30, 36, P.woodDk);
      p.rect(1, 2, 30, 2, P.woodHi);
      const cols = ['#d63c3a', '#3d7fc4', '#f2c14e', '#3f9a4f', '#8a5ac0', '#e98a4a', '#fbf5ef'];
      for (const y of [6, 16, 26]) {
        let x = 3;
        while (x < 29) {
          const w = 2 + Math.floor(rand() * 2);
          const h = 6 + Math.floor(rand() * 3);
          p.rect(x, y + 9 - h, w, h, cols[Math.floor(rand() * cols.length)]);
          x += w;
        }
        p.hline(2, 29, y + 9, P.woodDeep);
      }
    },
    shadow: (p) => p.rect(1, 38, 30, 2, SHADOW),
  },
  mahjongTable: {
    w: 32, h: 28, ox: 0, foot: [[0, 0], [1, 0]], outline: true,
    draw(p) {
      p.rect(3, 6, 26, 14, '#2f7a4a');
      p.rect(2, 5, 28, 2, '#5b3620');
      p.rect(2, 19, 28, 2, '#5b3620');
      p.rect(2, 5, 2, 16, '#5b3620');
      p.rect(28, 5, 2, 16, '#5b3620');
      for (let x = 7; x < 25; x += 3) p.rect(x, 8, 2, 3, '#fbf5ef');
      for (let x = 7; x < 25; x += 3) p.rect(x, 15, 2, 3, '#fbf5ef');
      p.rect(15, 11, 2, 2, '#d63c3a');
      p.rect(5, 21, 2, 6, '#3a2418');
      p.rect(25, 21, 2, 6, '#3a2418');
    },
    shadow: (p) => p.rect(2, 26, 28, 2, SHADOW),
  },
  // Bamboo poles of laundry across the lane — very 弄堂.
  laundry: {
    w: 48, h: 40, ox: 0, foot: [[0, 0], [2, 0]], outline: true, variants: 3,
    draw(p, rand) {
      p.rect(2, 8, 2, 30, '#8d7d60');
      p.rect(44, 8, 2, 30, '#8d7d60');
      p.line(2, 9, 45, 7, '#c9b07a');
      const cols = ['#d63c3a', '#3d7fc4', '#f2c14e', '#fbf5ef', '#3f9a4f', '#e98a4a', '#8a5ac0'];
      for (let x = 7; x < 40; x += 8) {
        const col = cols[Math.floor(rand() * cols.length)];
        const shirt = rand() < 0.6;
        if (shirt) {
          p.rect(x, 9, 7, 9, col);
          p.rect(x - 2, 9, 2, 4, col);
          p.rect(x + 7, 9, 2, 4, col);
          p.hline(x, x + 6, 9, shade(col, 0.3));
        } else {
          p.rect(x + 1, 9, 5, 12, col);
          p.vline(x + 3, 13, 20, shade(col, -0.25));
        }
      }
    },
    shadow: (p) => p.rect(1, 37, 46, 2, SHADOW),
  },
  // Electric scooter — the delivery riders' and everyone's ride.
  scooter: {
    w: 16, h: 18, ox: 0, foot: [[0, 0]], outline: true, variants: 3,
    draw(p, rand) {
      const col = ['#f2c14e', '#3d7fc4', '#d63c3a'][Math.floor(rand() * 3)];
      p.circle(3, 14, 2, P.ink);
      p.circle(12, 14, 2, P.ink);
      p.rect(3, 9, 10, 4, col);
      p.rect(4, 6, 5, 3, P.ink);
      p.line(12, 9, 13, 3, '#8a929a');
      p.rect(11, 2, 4, 1, P.ink);
      p.rect(1, 9, 3, 2, '#2f3442');
    },
    shadow: (p) => p.rect(1, 16, 14, 2, SHADOW),
  },
  // A lane's stone gate (弄堂口) — walk through between the pillars.
  laneGate: {
    w: 48, h: 56, ox: 0, foot: [[0, 0], [2, 0]], outline: true,
    draw(p) {
      const s = P.stone, sd = P.stoneDk;
      p.rect(0, 14, 14, 40, s);
      p.rect(34, 14, 14, 40, s);
      p.vline(13, 14, 53, sd);
      p.vline(34, 14, 53, sd);
      p.rect(0, 0, 48, 16, s);
      p.rect(0, 0, 48, 2, P.stoneHi);
      p.rect(2, 2, 44, 2, sd);
      p.rect(10, 4, 28, 10, '#2d2229');
      p.rect(11, 5, 26, 8, '#3a2d33');
      p.ellipse(24, 16, 10, 3, s);
      for (let y = 20; y < 52; y += 6) {
        p.hline(1, 12, y, sd);
        p.hline(35, 46, y, sd);
      }
    },
    shadow: (p) => p.rect(0, 54, 48, 2, SHADOW),
  },
  // Residential compound gate with the guard booth (小区门口).
  compoundGate: {
    w: 64, h: 44, ox: 0, foot: [[0, 0], [3, 0]], outline: true,
    draw(p) {
      p.rect(0, 10, 14, 32, '#c9c2b4');
      p.rect(1, 12, 12, 10, '#8fc3d9');
      p.rect(1, 12, 12, 3, '#b8dceb');
      p.rect(0, 8, 14, 3, '#9a958c');
      p.rect(50, 10, 14, 32, '#c9c2b4');
      p.rect(50, 8, 14, 3, '#9a958c');
      p.rect(0, 0, 64, 9, '#8a3a2a');
      p.rect(0, 0, 64, 2, '#a85a46');
      // the barrier's motor housing (the arm itself is animated — see the
      // 江苏路 hooks in storyStreets.js)
      p.rect(12, 28, 6, 14, '#e8e2d6');
      p.rect(12, 28, 6, 2, '#c9c2b4');
      p.rect(13, 32, 4, 3, '#2f3442');
      p.px(14, 33, '#7affc0');
    },
    shadow: (p) => p.rect(0, 42, 64, 2, SHADOW),
  },
  // Shop counter for pharmacy / agency interiors.
  deskCounter: {
    w: 32, h: 26, ox: 0, foot: [[0, 0], [1, 0]], outline: true, variants: 2,
    draw(p, rand) {
      p.rect(0, 8, 32, 16, '#e8e2d6');
      p.rect(0, 6, 32, 4, '#fbf5ef');
      p.hline(0, 31, 9, '#c9c2b4');
      p.rect(0, 14, 32, 2, rand() < 0.5 ? '#3f9a4f' : '#2b4a8a');
      p.rect(20, 0, 9, 7, '#2f3442');
      p.rect(21, 1, 7, 4, '#6d9fbd');
      p.rect(4, 3, 6, 4, '#fbf5ef');
      p.hline(5, 8, 4, '#8a929a');
    },
    shadow: (p) => p.rect(0, 24, 32, 2, SHADOW),
  },
  // Property listings in the agency window (房屋出租).
  listingBoard: {
    w: 32, h: 36, ox: 0, foot: [[0, 0], [1, 0]], outline: true,
    draw(p) {
      p.rect(1, 2, 30, 26, '#2b4a8a');
      p.rect(2, 3, 28, 24, '#fbf5ef');
      for (let y = 6; y < 26; y += 7) {
        for (let x = 4; x < 28; x += 9) {
          p.rect(x, y, 7, 4, '#b8dceb');
          p.rect(x, y + 4, 7, 1, '#d63c3a');
        }
      }
      p.rect(6, 28, 2, 7, '#3a3f4a');
      p.rect(24, 28, 2, 7, '#3a3f4a');
    },
    shadow: (p) => p.rect(2, 34, 28, 2, SHADOW),
  },
  // Green pharmacy cross (药店).
  pharmacySign: {
    w: 16, h: 30, ox: 0, foot: [[0, 0]], outline: true,
    light: [{ x: 8, y: 7, r: 30, color: 'rgba(120,230,140,0.55)' }],
    draw(p) {
      p.rect(7, 12, 2, 16, '#5a5f6a');
      p.rect(1, 1, 14, 12, '#ffffff');
      p.rect(6, 2, 4, 10, '#3fbf5a');
      p.rect(2, 5, 12, 4, '#3fbf5a');
      p.rect(4, 27, 8, 2, '#3a3f4a');
    },
    shadow: (p) => p.rect(3, 28, 10, 2, SHADOW),
  },
  // Outdoor shared bikes rack, ping-pong table, exercise bars (小区 life).
  pingpong: {
    w: 32, h: 22, ox: 0, foot: [[0, 0], [1, 0]], outline: true,
    draw(p) {
      p.rect(1, 6, 30, 10, '#2f7a6a');
      p.hline(1, 30, 6, '#4a9a8a');
      p.vline(16, 4, 16, '#fbf5ef');
      p.rect(15, 3, 2, 3, '#fbf5ef');
      p.hline(1, 30, 11, 'rgba(255,255,255,0.7)');
      p.rect(3, 16, 2, 5, '#3a3f4a');
      p.rect(27, 16, 2, 5, '#3a3f4a');
    },
    shadow: (p) => p.rect(1, 20, 30, 2, SHADOW),
  },
  exerciseBars: {
    w: 32, h: 30, ox: 0, foot: [[0, 0], [1, 0]], outline: true,
    draw(p) {
      const y = '#f2c14e', b = '#3d7fc4';
      p.rect(3, 6, 2, 22, b);
      p.rect(27, 6, 2, 22, b);
      p.rect(15, 10, 2, 18, b);
      p.hline(3, 28, 6, y);
      p.hline(3, 28, 7, y);
      p.circle(10, 16, 4, y);
      p.circle(22, 16, 4, y);
      p.circle(10, 16, 2, '#fbf5ef');
      p.circle(22, 16, 2, '#fbf5ef');
    },
    shadow: (p) => p.rect(2, 28, 28, 2, SHADOW),
  },
  // Hand-painted street-food cart (煎饼 / 包子).
  snackCart: {
    w: 32, h: 34, ox: 0, foot: [[0, 0], [1, 0]], outline: true, variants: 2,
    draw(p, rand) {
      const col = rand() < 0.5 ? '#d63c3a' : '#3d7fc4';
      p.rect(2, 0, 28, 6, col);
      for (let x = 2; x < 30; x += 4) p.rect(x, 0, 2, 6, '#fbf5ef');
      p.vline(3, 6, 14, '#6b737c');
      p.vline(28, 6, 14, '#6b737c');
      p.rect(1, 14, 30, 14, '#e8e2d6');
      p.rect(1, 14, 30, 3, '#c9c2b4');
      p.ellipse(10, 13, 6, 2, '#3a3f4a');
      p.ellipse(10, 12, 5, 1, '#e8c070');
      p.rect(18, 9, 9, 5, '#c9ccd2');
      p.rect(19, 8, 7, 2, '#e8eaee');
      p.circle(6, 30, 3, P.ink);
      p.circle(26, 30, 3, P.ink);
    },
    shadow: (p) => p.rect(1, 32, 30, 2, SHADOW),
  },
});
