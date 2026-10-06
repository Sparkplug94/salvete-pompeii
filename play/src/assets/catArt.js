// Cats: 李妈妈's cat 咪咪 and the kittens you can raise (story/cats.js) —
// small side-view walking sprites (kitten and grown-up), five hats from the
// cat pop-up store, big tablet portraits, plus the props: a cat basket (猫窝)
// and the pop-up stall on the 交通大学 campus. Registers the props into the
// shared table (imported once by tilemap.js).

import { PROP_DEFS } from './propArt.js';
import { Painter, flipH } from './painter.js';
import { P, shade } from './palette.js';

const SHADOW = 'rgba(28,18,34,0.22)';

// Coats: base, darker (stripes / patches), light (belly, paws, muzzle).
export const COATS = {
  orange: { zh: '橘猫', py: 'júmāo', en: 'ginger tabby', base: '#f0a04b', dark: '#c9702a', light: '#fbe3c2', stripes: true },
  tux: { zh: '奶牛猫', py: 'nǎiniú māo', en: 'black & white', base: '#2f2a33', dark: '#1c1622', light: '#f4f0ea', bib: true },
  grey: { zh: '灰猫', py: 'huī māo', en: 'grey', base: '#9aa0aa', dark: '#6c7280', light: '#e6e8ec', stripes: true },
  calico: { zh: '三花猫', py: 'sānhuā māo', en: 'calico', base: '#f4f0ea', dark: '#2f2a33', light: '#f4f0ea', patches: '#e08a3c' },
};

// Hats sold at the pop-up store (story/cats.js has the shop lines & prices).
export const HAT_COLORS = {
  beanie: ['#d63c3a', '#fbf5ef'],
  straw: ['#e8c86a', '#c9a24a'],
  party: ['#3d7fc4', '#f2c14e'],
  crown: ['#f2c14e', '#c2912e'],
  bow: ['#f07aa8', '#c94f80'],
};

// A hat on a head whose top-centre is (hx, hy), in sprite pixels.
function hat(p, kind, hx, hy, big) {
  if (!kind) return;
  const [a, b] = HAT_COLORS[kind];
  const s = big ? 3 : 1;
  const R = (x, y, w, h, c) => p.rect(hx + x * s, hy + y * s, w * s, h * s, c);
  switch (kind) {
    case 'beanie':
      R(-2, -2, 5, 2, a); R(-2, 0, 5, 1, shade(a, -0.2)); R(0, -3, 1, 1, b);
      break;
    case 'straw':
      R(-3, 0, 7, 1, b); R(-1, -2, 3, 2, a); R(-1, -1, 3, 1, '#d63c3a');
      break;
    case 'party':
      R(0, -4, 1, 1, b); R(-1, -3, 3, 1, a); R(-1, -2, 3, 1, b); R(-2, -1, 5, 1, a); R(-2, 0, 5, 1, shade(a, -0.2));
      break;
    case 'crown':
      R(-2, -1, 5, 2, a); R(-2, -2, 1, 1, a); R(0, -2, 1, 1, a); R(2, -2, 1, 1, a); R(0, 0, 1, 1, '#d63c3a');
      break;
    case 'bow':
      R(-2, -1, 2, 2, a); R(1, -1, 2, 2, a); R(0, 0, 1, 1, b);
      break;
    default:
  }
}

// Side view facing right. frame 0 = stand, 1/2 = walk, 3 = sit.
function drawCat(p, c, big, frame, hatKind) {
  const k = big ? 1 : 0;
  const by = 7 + k; // belly line
  // tail (up and curled)
  const tailUp = frame !== 3;
  p.vline(1, tailUp ? 2 : by - 1, by, c.base);
  p.px(2, tailUp ? 1 : by, c.base);
  if (c.stripes) p.px(1, by - 2, c.dark);
  // body
  const bw = 6 + k * 2;
  p.rect(2, by - 3 - k, bw, 3 + k, c.base);
  p.hline(3, 1 + bw, by - 1, c.light);
  if (c.stripes) for (let x = 4; x < 2 + bw; x += 2) p.px(x, by - 3 - k, c.dark);
  if (c.patches) { p.rect(3, by - 3 - k, 2, 2, c.patches); p.rect(5 + k, by - 3 - k, 2, 1, c.dark); }
  if (c.bib) p.rect(1 + bw, by - 2, 1, 2, c.light);
  // legs
  const legs = frame === 3 ? [] : frame === 1 ? [[3, 1], [6 + k, 0]] : frame === 2 ? [[3, 0], [6 + k, 1]] : [[3, 0], [6 + k, 0]];
  for (const [x, lift] of legs) {
    p.rect(x, by, 1, 2 - lift, c.base);
    p.rect(x + 1, by, 1, 2 - (lift ? 0 : 1) - lift, c.base);
    p.px(x, by + 1 - lift, c.bib ? c.light : shade(c.base, -0.1));
  }
  if (frame === 3) p.rect(6 + k, by, 2, 1, c.bib ? c.light : c.base);
  // head
  const hx = 7 + k * 2, hy = 1 + (frame === 3 ? 1 : 0);
  p.rect(hx, hy + 1, 4 + k, 3 + k, c.base);
  p.px(hx, hy, c.base);
  p.px(hx + 3 + k, hy, c.base);
  if (c.patches) p.px(hx, hy + 1, c.patches);
  p.px(hx + 4 + k, hy + 3 + k, c.light);
  if (c.bib) p.rect(hx + 1, hy + 3 + k, 2, 1, c.light);
  p.px(hx + 2 + k, hy + 2, P.ink);
  p.px(hx + 4 + k, hy + 2 + k, '#e07a8a');
  hat(p, hatKind, hx + 2, hy, false);
}

const cache = new Map();
// { canvas, w, h } for a cat facing left/right (up/down reuse the last side).
export function catSprite(coat, big, frame, facingLeft, hatKind) {
  const key = `${coat}:${big}:${frame}:${facingLeft}:${hatKind ?? ''}`;
  if (cache.has(key)) return cache.get(key);
  const w = big ? 15 : 13, h = big ? 13 : 12;
  const p = new Painter(w, h);
  p.origin(0, 2);
  drawCat(p, COATS[coat] ?? COATS.orange, big, frame, hatKind);
  p.origin(0, 0);
  p.outline(P.outline);
  const canvas = facingLeft ? flipH(p.canvas) : p.canvas;
  const out = { canvas, w, h };
  cache.set(key, out);
  return out;
}

// Front-facing portrait for the tablet's 猫 tab (48×44, shown pixelated).
export function catPortrait(coat, big, hatKind) {
  const key = `portrait:${coat}:${big}:${hatKind ?? ''}`;
  if (cache.has(key)) return cache.get(key);
  const c = COATS[coat] ?? COATS.orange;
  const p = new Painter(48, 44);
  const cx = 24;
  // body
  p.ellipse(cx, 36, big ? 13 : 11, 8, c.base);
  p.ellipse(cx, 37, big ? 7 : 6, 6, c.light);
  if (c.patches) p.ellipse(cx - 7, 34, 4, 3, c.patches);
  // tail
  p.rect(cx + 11, 26, 3, 12, c.base);
  p.rect(cx + 12, 23, 3, 4, c.base);
  // head
  p.ellipse(cx, 20, big ? 12 : 13, big ? 9 : 10, c.base);
  // ears
  for (const s of [-1, 1]) {
    const ex = cx + s * 8;
    p.rect(ex - 3, 10, 6, 3, c.base);
    p.rect(ex - 2, 8, 4, 2, c.base);
    p.rect(ex - 1, 6, 2, 2, c.base);
    p.rect(ex - 1, 10, 2, 2, '#f0a3b0');
  }
  if (c.stripes) for (const x of [-4, 0, 4]) p.rect(cx + x - 1, 11, 2, 4, c.dark);
  if (c.patches) { p.ellipse(cx + 7, 15, 5, 4, c.patches); p.ellipse(cx - 7, 14, 4, 3, c.dark); }
  // muzzle & face
  p.ellipse(cx, 25, 6, 4, c.light);
  for (const s of [-1, 1]) {
    p.rect(cx + s * 5 - 1, 18, 3, 4, c.bib ? '#f2c14e' : '#3a8a4a');
    p.px(cx + s * 5, 19, P.ink);
    p.px(cx + s * 5 - 1, 18, '#ffffff');
  }
  p.rect(cx - 1, 23, 3, 2, '#e07a8a');
  p.px(cx - 2, 26, P.ink); p.px(cx + 2, 26, P.ink); p.px(cx - 1, 27, P.ink); p.px(cx + 1, 27, P.ink);
  for (const s of [-1, 1]) { p.hline(cx + s * 7 - (s < 0 ? 4 : 0), cx + s * 7 + (s > 0 ? 4 : 0), 24, '#ffffff'); }
  // paws
  p.rect(cx - 7, 41, 5, 3, c.bib ? c.light : shade(c.base, 0.12));
  p.rect(cx + 2, 41, 5, 3, c.bib ? c.light : shade(c.base, 0.12));
  hat(p, hatKind, cx, 9, true);
  p.outline(P.outline);
  cache.set(key, p.canvas);
  return p.canvas;
}

Object.assign(PROP_DEFS, {
  // 猫窝: a wicker basket with a cushion (cats sleep in it).
  catBasket: {
    w: 20, h: 12, ox: -2, foot: [[0, 0]], outline: true,
    draw(p) {
      p.rect(0, 4, 20, 8, '#b98a4e');
      for (let x = 1; x < 20; x += 3) p.vline(x, 5, 11, '#8f6634');
      p.hline(0, 19, 4, '#d6a96a');
      p.rect(2, 2, 16, 3, '#e8a2b4');
      p.hline(3, 16, 2, '#f4c4d0');
    },
    shadow: (p) => p.rect(1, 11, 18, 1, SHADOW),
  },
  // 猫咪快闪店: pink pop-up stall with hats, a food sack and a cat sign.
  catPopup: {
    w: 48, h: 40, ox: 0, foot: [[0, 0], [1, 0], [2, 0]], outline: true,
    draw(p) {
      // sign board with a cat face
      p.rect(14, 0, 20, 7, '#fbf5ef');
      p.rect(21, 2, 6, 4, '#f0a04b');
      p.px(21, 1, '#f0a04b'); p.px(26, 1, '#f0a04b');
      p.px(22, 3, P.ink); p.px(25, 3, P.ink);
      // awning
      p.rect(0, 7, 48, 6, '#f07aa8');
      for (let x = 0; x < 48; x += 6) p.rect(x, 7, 3, 6, '#fbf5ef');
      for (let x = 0; x < 48; x += 3) p.px(x + 1, 13, x % 6 ? '#fbf5ef' : '#f07aa8');
      p.vline(2, 13, 26, '#c9ccd2');
      p.vline(45, 13, 26, '#c9ccd2');
      // table
      p.rect(0, 24, 48, 14, '#fbe3ec');
      p.hline(0, 47, 24, '#ffffff');
      p.rect(1, 19, 46, 6, '#e8c3d2');
      // hats on display
      const hats = [['#d63c3a', 4], ['#e8c86a', 13], ['#3d7fc4', 22], ['#f2c14e', 31]];
      for (const [col, x] of hats) {
        p.rect(x, 16, 6, 3, col);
        p.rect(x + 1, 14, 4, 2, shade(col, 0.15));
      }
      p.px(24, 13, '#f2c14e');
      // cat food sack
      p.rect(39, 13, 7, 7, '#7a5a3a');
      p.rect(40, 15, 5, 3, '#fbf5ef');
      p.px(42, 16, '#f0a04b');
      // paw prints on the cloth
      for (const x of [6, 18, 30, 40]) { p.rect(x, 30, 3, 2, '#f07aa8'); p.px(x, 28, '#f07aa8'); p.px(x + 2, 28, '#f07aa8'); }
    },
    shadow: (p) => p.rect(0, 38, 48, 2, SHADOW),
  },
});
