// Art for the newer areas — East Nanjing Road, Zhongshan Park, Xujiahui,
// the Shanghai Tower, the Maglev and Pudong Airport. Registers extra tiles
// and props into the shared tables (imported once by tilemap.js), plus a
// few sprite builders (sightseeing tram, airliner).
//
// Tile chars used here: π ä ö Ø ü ß ¤ µ ¦ ¶ © ® ø § °

import { TILE_DEFS } from './tileArt.js';
import { PROP_DEFS } from './propArt.js';
import { Painter } from './painter.js';
import { P, shade } from './palette.js';

const SHADOW = 'rgba(28,18,34,0.22)';
const AIR_WALLS = 'µöØß¶©¤';
const wallish = (ch) => AIR_WALLS.includes(ch);

Object.assign(TILE_DEFS, {
  // ---- East Nanjing Road pedestrian street: big granite slabs + red bands
  'π': {
    name: 'walkstreet', surface: 'stone',
    draw(p, c) {
      const band = c.ty % 5 === 0;
      const base = band ? '#b98a78' : '#d3cdc3';
      const line = band ? '#9a6a5a' : '#b8b1a6';
      p.rect(0, 0, 16, 16, base);
      if (band) {
        p.rect(0, 5, 16, 6, '#a5705f');
        p.hline(0, 15, 5, '#c79a88');
      } else {
        if (c.rand() < 0.5) p.rect(1, 1, 7, 7, '#cbc4b9');
        if (c.rand() < 0.5) p.rect(9, 9, 7, 7, '#cbc4b9');
      }
      p.hline(0, 15, 0, line);
      p.vline(c.tx % 2 ? 8 : 0, 0, 15, line);
      p.speckle(0, 0, 16, 16, ['#e2ddd4', line], 0.03, c.rand);
    },
  },

  // ---- airport
  'ä': {
    name: 'terrazzo', surface: 'tile',
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#ebe5d8');
      p.speckle(0, 0, 16, 16, ['#d9cfbd', '#f6f2e9', '#c9bfae', '#b9c6cf'], 0.08, c.rand);
      p.hline(0, 15, 0, '#d6ccba');
      p.vline(0, 0, 15, '#d6ccba');
      if ((c.tx + c.ty) % 6 === 0) p.rect(6, 6, 4, 4, '#ddd3c1');
    },
  },
  'ö': {
    name: 'curtain-wall', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 11, '#a9d6ee');
      p.rect(0, 0, 16, 4, '#8cc6e6');
      p.rect(0, 11, 16, 2, '#8a8f98');
      if (c.tx % 7 === 3) {
        p.rect(8, 5, 4, 6, '#fbf5ef');
        p.rect(9, 3, 3, 2, '#fbf5ef');
        p.rect(9, 6, 3, 2, P.red);
      }
      if (c.tx % 9 === 6) p.rect(2, 9, 9, 2, '#fbf5ef');
      p.vline(0, 0, 12, '#56606e');
      p.vline(8, 0, 12, '#6c7684');
      p.hline(0, 15, 5, 'rgba(90,100,115,0.6)');
      p.line(2, 10, 6, 1, 'rgba(255,255,255,0.35)');
      p.rect(0, 13, 16, 3, '#56606e');
      p.hline(0, 15, 13, '#9aa4b2');
    },
  },
  // Glass you can see through (the apron behind is the map backdrop).
  'Ø': {
    name: 'window-wall', solid: true,
    draw(p) {
      p.rect(0, 0, 16, 13, 'rgba(170,215,240,0.18)');
      p.vline(0, 0, 12, '#56606e');
      p.vline(8, 0, 12, 'rgba(108,118,132,0.8)');
      p.line(3, 11, 7, 2, 'rgba(255,255,255,0.3)');
      p.rect(0, 13, 16, 3, '#56606e');
      p.hline(0, 15, 13, '#9aa4b2');
    },
  },
  'ü': {
    name: 'gate-carpet', surface: 'grass',
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#56708a');
      p.speckle(0, 0, 16, 16, ['#4d6680', '#62809c'], 0.22, c.rand);
      if ((c.tx + c.ty) % 2 === 0) p.rect(7, 7, 2, 2, '#6d8aa6');
    },
  },
  'ß': {
    name: 'check-in-counter', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 7, '#e9ecef');
      p.hline(0, 15, 0, '#ffffff');
      p.hline(0, 15, 6, '#b9c0c8');
      if (c.tx % 2) {
        p.rect(4, 1, 7, 4, '#2b2f3a');
        p.rect(5, 2, 5, 2, '#6fb4e6');
      }
      p.rect(0, 7, 16, 9, '#2e4068');
      p.rect(0, 9, 16, 2, '#d63c3a');
      p.rect(0, 14, 16, 2, '#1f2c4a');
      if (c.n(-1, 0) !== 'ß') p.vline(0, 0, 15, '#1f2c4a');
      if (c.n(1, 0) !== 'ß') p.vline(15, 0, 15, '#1f2c4a');
    },
  },
  '¤': {
    name: 'baggage-belt', solid: true,
    draw(p) {
      p.rect(0, 0, 16, 16, '#9aa3ae');
      p.rect(0, 2, 16, 11, '#2b2d33');
      for (let x = 1; x < 16; x += 4) p.vline(x, 2, 12, '#3d4047');
      p.hline(0, 15, 1, '#c9d0d8');
      p.hline(0, 15, 13, '#6c7480');
    },
  },
  'µ': {
    name: 'terminal-wall', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#f1f1ee');
      p.vline(c.tx % 2 ? 0 : 8, 0, 15, '#dcdcd6');
      if (!wallish(c.n(0, -1))) { p.rect(0, 0, 16, 3, '#c7ccd3'); p.hline(0, 15, 3, '#b3b9c2'); }
      if (!wallish(c.n(0, 1))) {
        p.rect(0, 8, 16, 2, '#2f6fb5');
        p.rect(0, 13, 16, 3, '#9aa3ae');
        p.hline(0, 15, 13, '#c9d0d8');
      }
    },
  },

  // ---- Shanghai Tower
  '¦': {
    name: 'dark-marble', surface: 'tile',
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#3b3642');
      p.hline(0, 15, 0, '#2f2b36');
      p.vline(0, 0, 15, '#2f2b36');
      const y0 = Math.floor(c.rand() * 16);
      p.line(0, y0, 15, (y0 + 6) % 16, '#4d4755');
      p.speckle(1, 1, 15, 15, ['#6b6573', '#2f2b36'], 0.04, c.rand);
    },
  },
  '¶': {
    name: 'elevator', solid: true,
    draw(p) {
      p.rect(0, 0, 16, 16, '#2a2730');
      p.rect(0, 0, 16, 3, '#1c1a21');
      p.rect(5, 0, 6, 2, '#120f16');
      p.px(7, 1, '#ffb347');
      p.px(8, 1, '#ffb347');
      p.rect(1, 3, 14, 13, '#8b8fa0');
    },
    dynamic(p, c, w) {
      const open = w.liftOpen ?? 0;
      p.rect(1, 3, 14, 13, '#141218');
      p.rect(2, 4, 12, 11, '#3a3345');
      p.rect(3, 5, 10, 2, '#f6e7b0');
      const pw = Math.round(7 * (1 - open));
      if (pw > 0) {
        p.rect(1, 3, pw, 13, '#a9adbb');
        p.rect(15 - pw, 3, pw, 13, '#a9adbb');
        p.vline(pw, 3, 15, '#6c7080');
        p.vline(14 - pw, 3, 15, '#6c7080');
        p.line(2, 14, Math.max(2, pw - 1), 6, 'rgba(255,255,255,0.35)');
      }
    },
  },
  '©': {
    name: 'sky-glass', solid: true,
    draw(p) {
      p.rect(0, 0, 16, 16, 'rgba(180,220,245,0.14)');
      p.vline(0, 0, 15, '#6c7684');
      p.hline(0, 15, 11, 'rgba(210,225,235,0.8)');
      p.hline(0, 15, 12, '#8f9aa8');
      p.line(4, 9, 9, 2, 'rgba(255,255,255,0.28)');
    },
  },
  '®': {
    name: 'deck-floor', surface: 'wood',
    draw(p, c) {
      p.rect(0, 0, 16, 16, '#d9d4cb');
      for (let y = 3; y < 16; y += 4) p.hline(0, 15, y, '#c8c2b7');
      p.vline((c.tx * 5 + c.ty * 3) % 16, 0, 15, '#cfc9be');
      p.speckle(0, 0, 16, 16, ['#e6e2da'], 0.03, c.rand);
    },
  },
  'ø': { name: 'open-air', solid: true, draw() {} },

  // ---- Maglev
  '§': {
    name: 'guideway', solid: true,
    draw(p) {
      p.rect(0, 0, 16, 16, '#2a2930');
      p.rect(0, 2, 16, 11, '#b8b4ad');
      p.hline(0, 15, 2, '#d8d4cc');
      p.rect(0, 4, 16, 2, '#7d8591');
      p.rect(0, 9, 16, 2, '#7d8591');
      p.hline(0, 15, 12, '#8e8a83');
      p.vline(0, 2, 12, '#a39f98');
    },
  },
  '°': {
    name: 'white-floor', surface: 'tile',
    draw(p, c) {
      p.rect(0, 0, 16, 16, (c.tx + c.ty) % 2 ? '#f1f3f5' : '#e8ebef');
      p.hline(0, 15, 0, '#d6dbe1');
      p.vline(0, 0, 15, '#d6dbe1');
    },
  },
});

// ------------------------------------------------------------------ props

Object.assign(PROP_DEFS, {
  chestnutStall: {
    w: 48, h: 46, ox: 0, foot: [[0, 0], [1, 0], [2, 0]], outline: true,
    labels: [{ text: '糖炒栗子', x: 6, y: 33, w: 36, h: 7, color: '#fbe3a0' }],
    light: [{ x: 24, y: 18, r: 40, color: 'rgba(255,190,120,0.45)' }],
    draw(p, rand) {
      p.vline(3, 2, 26, '#5b3620');
      p.vline(44, 2, 26, '#5b3620');
      p.rect(1, 0, 46, 5, '#b3261e');
      p.hline(1, 46, 4, '#7e1b16');
      for (let x = 3; x < 46; x += 6) p.rect(x, 1, 3, 2, '#f2c14e');
      // big wok of chestnuts in black sand
      p.rect(6, 20, 26, 6, '#6b6f78');
      p.ellipse(19, 19, 12, 4, '#1c1a21');
      for (let i = 0; i < 26; i++) p.rect(9 + rand() * 20, 16 + rand() * 5, 2, 2, rand() < 0.5 ? '#8a4a24' : '#a86030');
      p.line(24, 12, 32, 18, '#b8bec8');
      p.rect(33, 16, 10, 10, '#e7c38a');
      p.rect(34, 17, 8, 3, '#fbf1dc');
      for (const [x, y] of [[14, 9], [20, 6], [26, 10]]) p.circle(x, y, 2, 'rgba(255,255,255,0.6)');
      p.rect(2, 26, 44, 5, P.woodHi);
      p.rect(2, 31, 44, 11, '#8f2f2a');
      p.rect(4, 32, 40, 9, '#b3261e');
      for (const cx of [8, 40]) {
        p.circle(cx, 42, 3, P.ink);
        p.px(cx, 42, P.steel);
      }
    },
    shadow: (p) => p.ellipse(24, 44, 22, 2, SHADOW),
  },
  teaStall: {
    w: 48, h: 48, ox: 0, foot: [[0, 0], [1, 0], [2, 0]], outline: true,
    labels: [{ text: '奶茶 Bubble Tea', x: 5, y: 34, w: 38, h: 7, color: '#ffffff' }],
    light: [{ x: 24, y: 22, r: 44, color: 'rgba(255,200,230,0.45)' }],
    draw(p) {
      for (let x = 1; x < 47; x++) {
        const col = Math.floor(x / 4) % 2 ? '#f28cb1' : '#fbf5ef';
        p.vline(x, 1, 8, col);
        if (x % 4 !== 3) p.px(x, 9, col);
      }
      p.hline(1, 46, 0, '#c2557f');
      p.rect(3, 10, 42, 13, '#fff4f8');
      // menu board
      p.rect(5, 11, 16, 10, '#2b1d2a');
      for (let y = 13; y < 20; y += 2) p.hline(7, 18, y, '#f6d3e1');
      // cups with pearls
      for (const x of [24, 30, 36]) {
        p.rect(x, 14, 5, 8, '#e6c9a8');
        p.rect(x, 14, 5, 2, '#fbf5ef');
        p.vline(x + 3, 10, 14, '#f28cb1');
        p.rect(x + 1, 20, 3, 2, '#3b2418');
      }
      p.rect(2, 23, 44, 8, '#f5d7e3');
      p.hline(2, 45, 23, '#fdeef4');
      p.rect(2, 31, 44, 12, '#c2557f');
      p.rect(4, 32, 40, 10, '#e06b98');
      p.rect(0, 43, 48, 3, '#8c3a5c');
    },
    shadow: (p) => p.rect(1, 45, 46, 2, SHADOW),
  },
  carousel: {
    w: 72, h: 66, ox: -4, foot: [[0, 0], [1, 0], [2, 0], [3, 0], [0, -1], [1, -1], [2, -1], [3, -1]], outline: true,
    draw(p, rand) {
      const cx = 36;
      // striped cone canopy
      for (let y = 4; y < 22; y++) {
        const half = Math.round(4 + (y - 4) * 1.75);
        for (let x = cx - half; x <= cx + half; x++) p.px(x, y, Math.floor((x - cx + 64) / 6) % 2 ? '#d63c3a' : '#fbf5ef');
      }
      p.rect(cx - 2, 0, 4, 5, P.gold);
      p.circle(cx, 1, 2, P.gold);
      p.hline(cx - 34, cx + 34, 22, P.gold);
      for (let x = cx - 33; x <= cx + 33; x += 6) p.rect(x, 23, 3, 2, '#f2c14e');
      // poles & horses
      const horse = (x, y, col) => {
        p.vline(x + 3, 24, 50, P.gold);
        p.rect(x, y, 8, 4, col);
        p.rect(x + 6, y - 3, 3, 4, col);
        p.px(x + 8, y - 2, P.ink);
        p.vline(x + 1, y + 4, y + 7, col);
        p.vline(x + 6, y + 4, y + 7, col);
        p.rect(x + 2, y - 1, 3, 1, P.red);
      };
      horse(8, 36, '#fbf5ef');
      horse(22, 40, '#c98a5d');
      horse(38, 37, '#fbf5ef');
      horse(54, 41, '#8a93a0');
      void rand;
      // round base
      p.ellipse(cx, 55, 34, 8, '#6b3a2a');
      p.ellipse(cx, 53, 33, 7, '#c9a24a');
      p.ellipse(cx, 52, 31, 5, '#e3c16a');
      p.vline(cx, 22, 52, '#c9a24a');
    },
    shadow: (p) => p.ellipse(36, 61, 32, 3, SHADOW),
  },
  chessTable: {
    w: 32, h: 24, ox: 0, foot: [[0, 0], [1, 0]], outline: true,
    draw(p) {
      p.ellipse(16, 10, 13, 6, P.stone);
      p.ellipse(16, 9, 12, 5, '#e8e2d4');
      for (let x = 8; x <= 24; x += 4) p.vline(x, 6, 12, '#b88a5a');
      for (let y = 6; y <= 12; y += 3) p.hline(8, 24, y, '#b88a5a');
      for (const [x, y, c] of [[10, 6, P.red], [14, 9, P.ink], [18, 6, P.red], [22, 12, P.ink], [12, 12, P.ink]]) p.circle(x, y, 1, c);
      p.rect(13, 14, 6, 7, P.stoneDk);
      p.ellipse(3, 18, 3, 2, P.stoneDk);
      p.ellipse(29, 18, 3, 2, P.stoneDk);
    },
    shadow: (p) => p.ellipse(16, 21, 12, 2, SHADOW),
  },
  cathedral: {
    w: 112, h: 190, ox: 0, foot: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [0, -1], [1, -1], [2, -1], [3, -1], [4, -1], [5, -1], [6, -1]], outline: true,
    light: [{ x: 56, y: 110, r: 60, color: 'rgba(255,200,150,0.35)' }],
    draw(p) {
      const brick = '#a4493b', brickDk = '#843a31', brickHi = '#bf5d4c', stone = '#e9e1d6', slate = '#4a5160', slateHi = '#6b7384';
      // twin spires
      for (const sx of [8, 76]) {
        p.rect(sx, 64, 28, 126, brick);
        p.vline(sx + 27, 64, 189, brickDk);
        p.vline(sx, 64, 189, brickHi);
        for (let y = 70; y < 186; y += 6) p.hline(sx + 1, sx + 26, y, brickDk);
        for (let y = 0; y < 62; y++) {
          const half = Math.max(1, Math.round((y / 62) * 14));
          p.hline(sx + 14 - half, sx + 13 + half, y + 2, y % 5 === 0 ? slateHi : slate);
        }
        p.vline(sx + 14, 0, 4, P.gold);
        p.hline(sx + 12, sx + 16, 2, P.gold);
        p.rect(sx + 9, 80, 10, 22, stone);
        p.rect(sx + 10, 81, 8, 20, '#3a2d4a');
        p.vline(sx + 14, 81, 100, stone);
        p.rect(sx + 9, 120, 10, 18, stone);
        p.rect(sx + 10, 121, 8, 16, '#3a2d4a');
      }
      // nave facade
      p.rect(36, 96, 40, 94, brick);
      for (let y = 100; y < 186; y += 6) p.hline(37, 74, y, brickDk);
      for (let y = 0; y < 14; y++) p.hline(56 - y * 2 - 4, 56 + y * 2 + 4, 84 + y, y % 3 === 0 ? brickHi : brick);
      // rose window
      p.circle(56, 118, 11, stone);
      p.circle(56, 118, 9, '#3a2d4a');
      for (const [dx, dy, c] of [[0, -6, '#d63c3a'], [5, -3, '#4f8fd6'], [5, 3, '#f2c14e'], [0, 6, '#4f8fd6'], [-5, 3, '#d63c3a'], [-5, -3, '#f2c14e']]) p.rect(56 + dx - 1, 118 + dy - 1, 3, 3, c);
      p.circle(56, 118, 2, '#f6e7b0');
      // doors
      p.rect(46, 150, 20, 40, stone);
      p.rect(49, 156, 14, 34, '#5b3620');
      p.vline(56, 156, 189, '#3a2410');
      for (let y = 0; y < 8; y++) p.hline(49 + y, 62 - y, 156 - y, stone);
      p.rect(0, 186, 112, 4, '#8a8078');
    },
    shadow: (p) => p.rect(2, 186, 108, 4, SHADOW),
  },
  telescope: {
    w: 16, h: 30, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      p.rect(7, 12, 2, 16, P.steelDk);
      p.rect(4, 26, 8, 3, P.steelDk);
      p.rect(2, 4, 12, 7, '#2e7a5a');
      p.rect(2, 4, 12, 2, '#3fa077');
      p.rect(0, 6, 3, 3, P.ink);
      p.rect(13, 6, 3, 3, P.ink);
      p.rect(6, 11, 4, 2, '#2e7a5a');
    },
    shadow: (p) => p.ellipse(8, 28, 5, 1, SHADOW),
  },
  pottedPlant: {
    w: 16, h: 30, ox: 0, foot: [[0, 0]], outline: true, variants: 2,
    draw(p, rand) {
      p.rect(4, 20, 8, 8, '#f1f1ee');
      p.rect(4, 20, 8, 2, '#dcdcd6');
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + (i - 3) * 0.45;
        p.line(8, 20, 8 + Math.cos(a) * 7, 20 + Math.sin(a) * 16, i % 2 ? '#3f7c37' : '#5c9c43');
      }
      if (rand() < 0.5) p.circle(8, 6, 2, '#6fb24f');
    },
    shadow: (p) => p.ellipse(8, 28, 5, 1, SHADOW),
  },
  rowSeats: {
    w: 48, h: 22, ox: 0, foot: [[0, 0], [1, 0], [2, 0]], outline: true,
    draw(p) {
      p.rect(1, 17, 46, 2, P.steelDk);
      for (let x = 2; x < 46; x += 9) {
        p.rect(x, 4, 8, 8, '#2f6fb5');
        p.rect(x, 4, 8, 2, '#4f8fd6');
        p.rect(x, 12, 8, 4, '#255a95');
        p.vline(x + 3, 16, 20, P.steelDk);
      }
    },
    shadow: (p) => p.rect(1, 20, 46, 2, SHADOW),
  },
  trolley: {
    w: 16, h: 22, ox: 0, foot: [[0, 0]], outline: true, variants: 2,
    draw(p, rand) {
      const bag = rand() < 0.5 ? '#d63c3a' : '#2f6fb5';
      p.rect(2, 6, 11, 9, bag);
      p.rect(2, 6, 11, 2, shade(bag, 0.3));
      p.rect(6, 4, 3, 2, P.ink);
      p.rect(1, 15, 14, 2, P.steel);
      p.vline(14, 2, 16, P.steel);
      p.hline(12, 15, 2, P.steel);
      p.circle(3, 19, 2, P.ink);
      p.circle(12, 19, 2, P.ink);
    },
    shadow: (p) => p.rect(1, 20, 14, 2, SHADOW),
  },
  suitcase: {
    w: 16, h: 18, ox: 0, foot: [[0, 0]], outline: true, variants: 3,
    draw(p, rand) {
      const col = ['#f2c14e', '#2b9a8d', '#8a5a3a'][Math.floor(rand() * 3)];
      p.rect(3, 4, 10, 11, col);
      p.rect(3, 4, 10, 2, shade(col, 0.3));
      p.vline(8, 4, 14, shade(col, -0.25));
      p.rect(6, 1, 4, 3, P.ink);
      p.px(4, 16, P.ink);
      p.px(11, 16, P.ink);
    },
    shadow: (p) => p.rect(2, 16, 12, 2, SHADOW),
  },
  securityArch: {
    w: 32, h: 44, ox: -8, foot: [], outline: true,
    draw(p) {
      p.rect(4, 4, 4, 38, '#c9ccd2');
      p.rect(24, 4, 4, 38, '#c9ccd2');
      p.rect(4, 2, 24, 5, '#aeb3bb');
      p.rect(12, 3, 8, 2, '#3fbf6a');
      p.vline(5, 8, 40, '#e8eaee');
      p.vline(25, 8, 40, '#e8eaee');
    },
  },
  flightBoard: {
    w: 80, h: 52, ox: -32, foot: [[-2, 0], [2, 0]], outline: true,
    draw(p) {
      p.rect(8, 30, 3, 22, P.steelDk);
      p.rect(69, 30, 3, 22, P.steelDk);
      p.rect(0, 0, 80, 34, '#2b2f3a');
      p.rect(2, 2, 76, 30, '#0c0f16');
      p.rect(2, 2, 76, 6, '#1f78c8');
      for (let y = 11; y < 31; y += 5) p.hline(3, 76, y + 3, '#1a1f2b');
    },
    shadow: (p) => p.rect(6, 50, 68, 2, SHADOW),
  },
  gateDesk: {
    w: 48, h: 34, ox: 0, foot: [[0, 0], [1, 0], [2, 0]], outline: true,
    draw(p) {
      p.rect(28, 0, 18, 14, '#2b2f3a');
      p.rect(29, 1, 16, 12, '#0c0f16');
      p.rect(29, 1, 16, 3, '#1f78c8');
      p.vline(37, 14, 18, P.steelDk);
      p.rect(2, 16, 44, 6, '#e9ecef');
      p.hline(2, 45, 16, '#ffffff');
      p.rect(2, 22, 44, 10, '#2e4068');
      p.rect(2, 24, 44, 2, '#d63c3a');
    },
    shadow: (p) => p.rect(1, 32, 46, 2, SHADOW),
  },
  ticketWindow: {
    w: 48, h: 40, ox: 0, foot: [[0, 0], [1, 0], [2, 0]], outline: true, themed: true,
    draw(p, rand, th) {
      p.rect(0, 0, 48, 8, th.line);
      p.hline(0, 47, 7, th.lineDk);
      p.rect(2, 8, 44, 18, '#cfe6f2');
      p.vline(16, 8, 25, P.steelDk);
      p.vline(32, 8, 25, P.steelDk);
      p.line(5, 22, 12, 10, 'rgba(255,255,255,0.6)');
      p.rect(0, 26, 48, 12, '#e9ecef');
      p.hline(0, 47, 26, '#ffffff');
      p.rect(0, 32, 48, 2, th.line);
      p.rect(0, 38, 48, 2, P.steelDk);
    },
    shadow: (p) => p.rect(1, 38, 46, 2, SHADOW),
  },
});

// ---------------------------------------------------------------- sprites

// East Nanjing Road's little open sightseeing train (当当车), 2 cars.
let tram = null;
export function tramSprite() {
  if (tram) return tram;
  const p = new Painter(92, 30);
  const car = (x, w, head) => {
    p.rect(x, 6, w, 3, '#b3261e');
    p.hline(x, x + w - 1, 6, '#d95d4e');
    for (let i = x + 2; i < x + w - 2; i += 7) p.vline(i, 9, 16, '#f2c14e');
    p.rect(x, 16, w, 8, '#d63c3a');
    p.rect(x, 18, w, 2, '#f2c14e');
    for (let i = x + 3; i < x + w - 4; i += 7) p.rect(i, 12, 4, 4, '#8a5a3a');
    p.circle(x + 5, 25, 3, P.ink);
    p.circle(x + w - 6, 25, 3, P.ink);
    if (head) {
      p.rect(x + w - 10, 4, 10, 20, '#d63c3a');
      p.rect(x + w - 8, 7, 6, 6, '#bfe3f2');
      p.rect(x + w - 3, 20, 3, 2, '#f6e7b0');
    }
  };
  car(0, 42, false);
  p.rect(41, 19, 6, 2, P.ink);
  car(46, 46, true);
  p.outline(P.outline);
  tram = p.canvas;
  return tram;
}

// A widebody airliner seen side-on at the gate (for the apron backdrop).
let plane = null;
export function airlinerSprite() {
  if (plane) return plane;
  const w = 220, h = 64;
  const p = new Painter(w, h);
  p.ellipse(110, 34, 104, 13, '#f4f6f9');
  p.rect(20, 22, 170, 24, '#f4f6f9');
  p.rect(20, 38, 170, 6, '#dfe5ec');
  p.rect(20, 29, 170, 3, '#1f78c8');
  for (let x = 30; x < 186; x += 7) p.rect(x, 25, 3, 3, '#233044');
  p.rect(196, 26, 12, 6, '#233044');
  // tail
  for (let y = 0; y < 22; y++) p.hline(12 + Math.round(y * 0.4), 34 + Math.round(y * 0.8), 2 + y, y < 16 ? '#d63c3a' : '#f4f6f9');
  p.circle(24, 10, 3, P.gold);
  // wing + engine
  p.rect(80, 42, 60, 5, '#c9d0d8');
  p.ellipse(104, 50, 12, 6, '#aeb6c1');
  p.ellipse(100, 50, 3, 4, '#3a414d');
  // gear
  p.rect(60, 46, 3, 10, P.ink);
  p.rect(150, 46, 3, 10, P.ink);
  for (const x of [58, 64, 148, 154]) p.circle(x, 58, 3, P.ink);
  p.rect(190, 46, 3, 8, P.ink);
  p.circle(191, 58, 3, P.ink);
  p.outline(P.outline);
  plane = p.canvas;
  return plane;
}
