// Parametric character generator → 16×32 frames, 4 directions × 3 frames
// (stand, step A, step B). Characters are assembled from layered body parts
// (hair style, hat, outfit, accessories) and get an automatic outline pass.

import { Painter, makeCanvas, flipH } from './painter.js';
import { P, shade } from './palette.js';
import { drawGear, CREATURES } from './romanGear.js';

export const DIRS = ['down', 'up', 'left', 'right'];
const FW = 16;
const FH = 32;
const OY = 8; // design y=0 sits 8px below the frame top (room for tall hats)

const cache = new Map();

export function buildCharacter(spec) {
  const key = JSON.stringify(spec);
  if (cache.has(key)) return cache.get(key);
  if (CREATURES[spec.kind]) {
    const d = CREATURES[spec.kind](spec);
    cache.set(key, d);
    return d;
  }
  if (spec.kind === 'donkey') {
    const d = buildDonkey(spec);
    cache.set(key, d);
    return d;
  }

  const sheet = makeCanvas(FW * 3, FH * 4);
  const sctx = sheet.getContext('2d');
  for (let d = 0; d < 3; d++) {
    for (let f = 0; f < 3; f++) {
      const p = new Painter(FW, FH);
      p.origin(0, OY);
      drawFigure(p, spec, DIRS[d], f);
      p.origin(0, 0);
      p.outline(P.outline);
      sctx.drawImage(p.canvas, f * FW, d * FH);
      if (DIRS[d] === 'left') sctx.drawImage(flipH(p.canvas), f * FW, 3 * FH);
    }
  }
  const result = {
    sheet,
    w: FW,
    h: FH,
    frame(dir, idx) {
      return { sx: idx * FW, sy: DIRS.indexOf(dir) * FH };
    },
  };
  cache.set(key, result);
  return result;
}

function colors(s) {
  return {
    skin: s.skin,
    skinS: shade(s.skin, -0.16),
    hair: s.hair,
    hairHi: shade(s.hair, 0.28),
    hairDk: shade(s.hair, -0.2),
    top: s.top,
    topDk: shade(s.top, -0.2),
    topHi: shade(s.top, 0.18),
    bottom: s.bottom,
    bottomDk: shade(s.bottom, -0.22),
    shoes: s.shoes ?? P.ink,
    hat: s.hatColor ?? P.red,
    hatDk: shade(s.hatColor ?? P.red, -0.25),
    accent: s.accent ?? P.white,
  };
}

function drawFigure(p, s, dir, step) {
  const c = colors(s);
  if (dir === 'left') drawSide(p, s, c, step);
  else drawFront(p, s, c, step, dir === 'up');
}

// ------------------------------------------------------------ front/back ---

function drawFront(p, s, c, step, back) {
  // legs & shoes (a knee-length tunic shows bare legs, like shorts)
  const shorts = s.bottomStyle === 'shorts' || s.bottomStyle === 'tunic';
  const legColor = shorts ? c.skin : c.bottom;
  p.rect(4, 17, 8, 1, c.bottom);
  const legs = [
    { x: 5, lift: step === 2 ? 1 : 0, drop: step === 1 ? 1 : 0 },
    { x: 9, lift: step === 1 ? 1 : 0, drop: step === 2 ? 1 : 0 },
  ];
  for (const L of legs) {
    const top = 18;
    const shoeY = 20 - L.lift + L.drop;
    p.rect(L.x, top, 2, shoeY - top, legColor);
    if (shorts) p.rect(L.x, top, 2, 1, c.bottom);
    p.rect(L.x, shoeY, 2, 2, c.shoes);
    p.px(L.x + (L.x < 8 ? 0 : 1), shoeY, shade(c.shoes, 0.3));
  }

  if (s.bottomStyle === 'tunic') {
    p.rect(4, 17, 8, 2, c.bottom);
    p.hline(4, 11, 18, c.bottomDk);
  } else if (s.bottomStyle === 'robe') {
    const sway = step === 1 ? -1 : step === 2 ? 1 : 0;
    p.rect(4, 17, 8, 4, c.bottom);
    p.hline(4 + Math.max(0, sway), 11 + Math.min(0, sway), 20, c.bottomDk);
    p.vline(8, 18, 20, c.bottomDk);
  }

  // torso
  p.rect(4, 11, 8, 6, c.top);
  p.vline(11, 11, 16, c.topDk);
  p.hline(4, 11, 16, c.topDk);
  outfitFront(p, s, c, back);
  if (s.collar) {
    // an Egyptian broad collar
    p.hline(4, 11, 11, s.collar);
    if (!back) {
      p.hline(5, 10, 12, P.gold);
      p.hline(6, 9, 13, s.collar);
    }
  }

  // arms (swing opposite to legs)
  const tank = s.topStyle === 'tank' || s.topStyle === 'bare';
  for (const [x, swing] of [[3, step === 1 ? 1 : step === 2 ? -1 : 0], [12, step === 2 ? 1 : step === 1 ? -1 : 0]]) {
    const sleeve = s.sleeves ?? (tank ? c.skin : c.top);
    p.rect(x, 11, 1, 3 + Math.max(0, swing), sleeve);
    p.rect(x, 14 + swing, 1, 2, c.skin);
  }
  if (s.backpack && back) {
    p.rect(5, 12, 6, 5, s.backpack);
    p.hline(5, 10, 12, shade(s.backpack, 0.25));
    p.rect(6, 14, 4, 2, shade(s.backpack, -0.18));
  } else if (s.backpack) {
    p.vline(5, 11, 14, shade(s.backpack, -0.1));
    p.vline(10, 11, 14, shade(s.backpack, -0.1));
  }

  // head
  if (back) {
    p.rect(7, 10, 2, 1, c.skinS);
    p.px(3, 7, c.skin);
    p.px(12, 7, c.skin);
    hairBack(p, s, c);
  } else {
    p.rect(4, 4, 8, 6, c.skin);
    p.rect(5, 10, 6, 1, c.skin);
    p.px(3, 7, c.skin);
    p.px(12, 7, c.skin);
    p.rect(6, 7, 1, 2, P.ink);
    p.rect(9, 7, 1, 2, P.ink);
    if (s.blush !== false) {
      p.px(5, 9, P.blush);
      p.px(10, 9, P.blush);
    }
    if (s.glasses) {
      p.hline(5, 10, 7, P.ink);
      p.px(7, 8, c.skin);
      p.px(8, 8, c.skin);
    }
    if (s.kohl) {
      p.px(5, 7, P.ink);
      p.px(10, 7, P.ink);
    }
    if (s.beard) {
      p.vline(4, 6, 9, c.hair);
      p.vline(11, 6, 9, c.hair);
      p.rect(4, 9, 8, 1, c.hair);
      p.rect(5, 10, 6, 1, c.hair);
      p.hline(7, 8, 9, c.hairDk);
    }
    hairFront(p, s, c);
  }
  hatFrontBack(p, s, c, back);
  drawGear(p, s, c, back ? 'back' : 'front', step);
}

function outfitFront(p, s, c, back) {
  switch (s.topStyle) {
    case 'tunic':
      if (s.clavus) {
        p.vline(6, 11, 16, s.clavus);
        p.vline(9, 11, 16, s.clavus);
      }
      p.hline(4, 11, 15, c.accent);
      if (!back) p.hline(6, 9, 11, c.topDk);
      break;
    case 'toga':
      // a white wool toga: the fold runs from the left shoulder across the chest
      p.rect(4, 11, 8, 6, c.accent);
      p.line(4, 11, 10, 16, shade(c.accent, -0.18));
      p.line(5, 11, 11, 16, shade(c.accent, -0.08));
      if (s.clavus) p.line(4, 12, 9, 17, s.clavus);
      if (!back) p.hline(6, 9, 11, c.top);
      break;
    case 'priest':
      // white linen, bare right shoulder
      p.rect(4, 11, 8, 6, c.top);
      p.px(11, 11, c.skin);
      p.px(10, 11, c.skin);
      p.hline(4, 11, 16, c.topDk);
      break;
    case 'bare':
      // bare chest above a linen kilt (the kilt is the bottom colour)
      p.rect(4, 11, 8, 5, c.skin);
      p.vline(11, 11, 15, c.skinS);
      p.hline(4, 11, 16, c.bottom);
      break;
    case 'chiton':
      // a Greek chiton with the himation (accent) over the left shoulder
      for (let y = 11; y <= 16; y++) p.hline(4, 6 + (y - 11), y, c.accent);
      p.line(6, 11, 11, 16, shade(c.accent, -0.2));
      if (!back) p.hline(7, 9, 11, c.topDk);
      break;
    case 'peplos':
      // a peplos: the overfold ends in a band, pinned at both shoulders
      p.hline(4, 11, 14, c.accent);
      if (!back) {
        p.hline(6, 9, 11, c.skin);
        p.px(4, 11, P.gold);
        p.px(11, 11, P.gold);
      }
      break;
    case 'uniform':
      if (!back) {
        p.px(7, 11, P.red);
        p.px(8, 11, P.red);
        p.px(7, 12, P.redDk);
        p.px(6, 13, P.gold);
        p.px(9, 14, P.gold);
      }
      break;
    case 'apron':
      if (!back) {
        p.rect(5, 12, 6, 6, c.accent);
        p.vline(10, 12, 17, shade(c.accent, -0.15));
        p.px(5, 11, c.accent);
        p.px(10, 11, c.accent);
      } else {
        p.hline(4, 11, 13, c.accent);
      }
      break;
    case 'tank':
      p.px(4, 11, c.skin);
      p.px(11, 11, c.skin);
      if (!back) {
        p.rect(6, 13, 4, 2, c.accent);
        p.px(7, 13, c.top);
      } else {
        p.rect(6, 12, 4, 3, c.accent);
        p.px(8, 13, c.top);
      }
      break;
    case 'hoodie':
      if (!back) {
        p.hline(5, 10, 11, c.topDk);
        p.px(6, 12, P.white);
        p.px(9, 12, P.white);
        p.rect(5, 14, 6, 2, c.topDk);
      } else {
        p.rect(5, 11, 6, 2, c.topDk);
      }
      break;
    case 'tang':
      p.hline(6, 9, 11, c.topDk);
      if (!back) {
        p.vline(8, 12, 16, c.topDk);
        for (const y of [12, 14]) {
          p.hline(7, 9, y, P.gold);
        }
      }
      break;
    case 'suit':
      if (!back) {
        p.rect(7, 11, 2, 4, P.white);
        p.px(7, 12, c.accent);
        p.px(8, 12, c.accent);
        p.px(7, 13, c.accent);
      }
      break;
    default:
      if (!back) {
        p.px(7, 11, c.skinS);
        p.px(8, 11, c.skinS);
      }
  }
}

function hairFront(p, s, c) {
  const st = s.hairStyle ?? 'short';
  if (st === 'bald') return;
  if (st === 'curls') {
    // a Flavian lady's tower of curls
    p.rect(3, -2, 10, 7, c.hair);
    for (let y = -2; y <= 3; y += 2) for (let x = 3 + (y & 2 ? 1 : 0); x <= 12; x += 2) p.px(x, y, c.hairHi);
    p.vline(3, 2, 7, c.hair);
    p.vline(12, 2, 7, c.hair);
    return;
  }
  if (st === 'wig') {
    // an Egyptian wig: straight fringe, falling to the shoulders
    p.rect(3, 1, 10, 4, c.hair);
    p.rect(4, 4, 8, 2, c.hair);
    p.rect(2, 2, 2, 10, c.hair);
    p.rect(12, 2, 2, 10, c.hair);
    p.hline(5, 10, 2, c.hairHi);
    p.hline(2, 3, 11, c.hairDk);
    p.hline(12, 13, 11, c.hairDk);
    return;
  }
  if (st === 'curly') {
    // short Greek curls
    p.rect(4, 1, 8, 4, c.hair);
    p.rect(3, 2, 10, 3, c.hair);
    p.vline(3, 2, 6, c.hair);
    p.vline(12, 2, 6, c.hair);
    p.hline(5, 10, 0, c.hair);
    for (let x = 4; x <= 11; x += 2) p.px(x, 5, c.hair);
    for (let x = 5; x <= 11; x += 2) p.px(x, 2, c.hairHi);
    for (let x = 4; x <= 11; x += 2) p.px(x, 3, c.hairDk);
    return;
  }
  if (st === 'perm') {
    p.rect(3, 1, 10, 4, c.hair);
    p.rect(2, 2, 12, 5, c.hair);
    for (let x = 2; x <= 13; x += 2) p.px(x, 1, c.hairHi);
    p.px(2, 7, c.hair);
    p.px(13, 7, c.hair);
    p.rect(4, 4, 8, 1, c.hair);
    p.px(5, 5, c.hair);
    p.px(10, 5, c.hair);
    p.hline(4, 9, 2, c.hairHi);
    return;
  }
  p.rect(4, 1, 8, 4, c.hair);
  p.rect(3, 2, 10, 3, c.hair);
  const sideLen = st === 'bob' ? 10 : st === 'ponytail' ? 8 : 6;
  p.vline(3, 2, sideLen, c.hair);
  p.vline(12, 2, sideLen, c.hair);
  if (st === 'bob') {
    p.vline(4, 5, 9, c.hair);
    p.vline(11, 5, 9, c.hair);
  }
  p.rect(4, 4, 8, 1, c.hair);
  p.px(4, 5, c.hair);
  p.px(11, 5, c.hair);
  if (st !== 'bun') p.px(7, 5, c.hair);
  p.hline(5, 8, 2, c.hairHi);
  if (st === 'spiky') {
    p.px(5, 0, c.hair);
    p.px(8, 0, c.hair);
    p.px(10, 0, c.hair);
  }
  if (st === 'bun') p.circle(8, -1, 2, c.hair);
  if (st === 'ponytail') {
    p.px(12, 9, c.hair);
  }
}

function hairBack(p, s, c) {
  const st = s.hairStyle ?? 'short';
  if (st === 'bald') {
    p.rect(4, 4, 8, 6, c.skin);
    p.rect(5, 3, 6, 1, c.skin);
    p.hline(5, 7, 4, shade(c.skin, 0.12));
    p.vline(11, 4, 9, c.skinS);
    return;
  }
  if (st === 'curls') {
    p.rect(3, -2, 10, 10, c.hair);
    p.circle(8, 8, 2, c.hairDk);
    return;
  }
  if (st === 'wig') {
    p.rect(3, 1, 10, 11, c.hair);
    p.rect(2, 2, 12, 10, c.hair);
    p.hline(5, 10, 2, c.hairHi);
    for (let x = 3; x <= 12; x += 3) p.vline(x, 5, 11, c.hairDk);
    return;
  }
  if (st === 'curly') {
    p.rect(4, 1, 8, 9, c.hair);
    p.rect(3, 2, 10, 7, c.hair);
    for (let y = 2; y <= 8; y += 2) for (let x = 4 + (y & 2 ? 1 : 0); x <= 11; x += 2) p.px(x, y, c.hairHi);
    return;
  }
  if (st === 'perm') {
    p.rect(2, 1, 12, 8, c.hair);
    for (let x = 2; x <= 13; x += 2) p.px(x, 1, c.hairHi);
    for (let x = 3; x <= 12; x += 2) p.px(x, 8, c.hairDk);
    p.rect(4, 9, 8, 1, c.hair);
    return;
  }
  p.rect(4, 1, 8, 9, c.hair);
  p.rect(3, 2, 10, 7, c.hair);
  p.hline(5, 9, 2, c.hairHi);
  p.hline(4, 11, 9, c.hairDk);
  if (st === 'bob') p.rect(3, 9, 10, 1, c.hair);
  if (st === 'spiky') {
    p.px(5, 0, c.hair);
    p.px(8, 0, c.hair);
    p.px(10, 0, c.hair);
  }
  if (st === 'bun') p.circle(8, 1, 2, c.hairDk);
  if (st === 'ponytail') p.rect(7, 9, 2, 5, c.hair);
}

function hatFrontBack(p, s, c, back) {
  switch (s.hat) {
    case 'cap':
      p.rect(4, 0, 8, 4, c.hat);
      p.hline(5, 9, 0, shade(c.hat, 0.3));
      if (!back) {
        p.rect(3, 4, 10, 1, c.hatDk);
        p.px(8, 2, P.white);
      } else {
        p.rect(7, 3, 2, 1, c.hatDk);
      }
      break;
    case 'chef':
      p.rect(4, -4, 8, 5, P.white);
      p.rect(3, -3, 10, 3, P.white);
      p.hline(4, 11, 1, P.offWhite);
      p.hline(4, 11, 2, P.offWhite);
      p.px(6, -3, P.offWhite);
      p.px(9, -2, P.offWhite);
      break;
    case 'attendant':
      p.rect(3, 0, 10, 3, c.hat);
      p.hline(4, 11, 0, shade(c.hat, 0.25));
      p.hline(3, 12, 3, P.red);
      if (!back) {
        p.px(7, 1, P.gold);
        p.px(8, 1, P.gold);
        p.rect(4, 4, 8, 1, P.ink);
        p.px(5, 4, P.steel);
      }
      break;
    case 'headband':
      p.hline(3, 12, 3, c.hat);
      break;
    case 'straw':
      p.rect(1, 3, 14, 2, '#d9b56a');
      p.hline(1, 14, 4, '#b89148');
      p.rect(4, 0, 8, 3, '#e3c27a');
      p.hline(4, 11, 2, P.red);
      break;
    case 'flatcap':
      p.rect(3, 1, 10, 3, c.hat);
      p.hline(4, 9, 1, shade(c.hat, 0.25));
      if (!back) p.rect(4, 4, 8, 1, c.hatDk);
      break;
    case 'petasus':
      p.rect(1, 3, 14, 2, c.hat);
      p.hline(1, 14, 4, c.hatDk);
      p.rect(5, 0, 6, 3, shade(c.hat, 0.12));
      break;
    case 'beret':
      p.rect(3, 1, 10, 3, c.hat);
      p.rect(10, 0, 4, 2, c.hat);
      p.px(8, 0, c.hatDk);
      p.hline(4, 8, 1, shade(c.hat, 0.25));
      break;
    default:
  }
}

// ------------------------------------------------------------------ side ---

function drawSide(p, s, c, step) {
  const shorts = s.bottomStyle === 'shorts' || s.bottomStyle === 'tunic';
  const legColor = shorts ? c.skin : c.bottom;
  // legs: back leg first (darker), then front leg
  const back = { x: step === 1 ? 9 : step === 2 ? 5 : 8 };
  const front = { x: step === 1 ? 5 : step === 2 ? 9 : 6 };
  p.rect(5, 17, 6, 1, c.bottom);
  for (const [L, col, sh] of [[back, shade(legColor, -0.15), shade(c.shoes, -0.1)], [front, legColor, c.shoes]]) {
    p.rect(L.x, 18, 2, 2, col);
    if (shorts) p.rect(L.x, 18, 2, 1, c.bottom);
    p.rect(L.x - 1, 20, 3, 2, sh);
  }

  if (s.bottomStyle === 'tunic') {
    p.rect(5, 17, 6, 2, c.bottom);
    p.hline(5, 10, 18, c.bottomDk);
  } else if (s.bottomStyle === 'robe') {
    p.rect(5, 17, 6, 4, c.bottom);
    p.hline(5, 10, 20, c.bottomDk);
  }

  // torso
  p.rect(5, 11, 6, 6, c.top);
  p.vline(10, 11, 16, c.topDk);
  p.hline(5, 10, 16, c.topDk);
  if (s.topStyle === 'tunic') { p.hline(5, 10, 15, c.accent); if (s.clavus) p.vline(7, 11, 16, s.clavus); }
  if (s.topStyle === 'toga') { p.rect(5, 11, 6, 6, c.accent); p.line(5, 11, 10, 16, shade(c.accent, -0.18)); }
  if (s.topStyle === 'apron') p.rect(5, 12, 2, 6, c.accent);
  if (s.topStyle === 'uniform') { p.px(5, 11, P.red); p.px(5, 12, P.redDk); }
  if (s.topStyle === 'suit') { p.px(5, 11, P.white); p.px(5, 12, c.accent); }
  if (s.topStyle === 'tang') { p.px(5, 12, P.gold); p.px(5, 14, P.gold); }
  if (s.topStyle === 'tank') p.px(5, 13, c.accent);
  if (s.topStyle === 'bare') { p.rect(5, 11, 6, 5, c.skin); p.vline(10, 11, 15, c.skinS); p.hline(5, 10, 16, c.bottom); }
  if (s.topStyle === 'chiton') { for (let y = 11; y <= 16; y++) p.hline(5, 5 + (y - 11), y, c.accent); }
  if (s.topStyle === 'peplos') { p.hline(5, 10, 14, c.accent); p.px(7, 11, P.gold); }
  if (s.collar) { p.hline(5, 10, 11, s.collar); p.hline(5, 7, 12, P.gold); }
  if (s.backpack) {
    p.rect(10, 12, 2, 5, s.backpack);
    p.vline(11, 12, 16, shade(s.backpack, -0.18));
  }

  // arm
  const tank = s.topStyle === 'tank' || s.topStyle === 'bare';
  const sleeve = s.sleeves ?? (tank ? c.skin : c.top);
  const ax = step === 1 ? 6 : step === 2 ? 8 : 7;
  p.rect(ax, 11, 2, 3, sleeve);
  p.rect(ax + (step === 1 ? -1 : step === 2 ? 1 : 0), 14, 2, 2, c.skin);

  // head
  p.rect(4, 4, 7, 6, c.skin);
  p.rect(5, 10, 5, 1, c.skin);
  p.px(3, 8, c.skin); // nose
  p.rect(5, 7, 1, 2, P.ink);
  if (s.blush !== false) p.px(6, 9, P.blush);
  if (s.glasses) {
    p.hline(3, 7, 7, P.ink);
  }
  if (s.kohl) p.px(4, 7, P.ink);
  if (s.beard) {
    p.rect(4, 9, 6, 1, c.hair);
    p.rect(5, 10, 5, 1, c.hair);
    p.vline(8, 6, 9, c.hair);
  }
  hairSide(p, s, c);
  hatSide(p, s, c);
  drawGear(p, s, c, 'side', step);
}

function hairSide(p, s, c) {
  const st = s.hairStyle ?? 'short';
  if (st === 'bald') return;
  if (st === 'curls') {
    p.rect(3, -2, 9, 6, c.hair);
    p.rect(9, 3, 3, 6, c.hair);
    for (let x = 3; x <= 11; x += 2) p.px(x, -2, c.hairHi);
    return;
  }
  if (st === 'wig') {
    p.rect(4, 1, 8, 3, c.hair);
    p.rect(3, 2, 3, 3, c.hair);
    p.rect(8, 3, 5, 9, c.hair);
    p.hline(5, 9, 1, c.hairHi);
    p.vline(10, 5, 11, c.hairDk);
    return;
  }
  if (st === 'curly') {
    p.rect(4, 1, 8, 3, c.hair);
    p.rect(3, 2, 2, 2, c.hair);
    p.rect(9, 3, 3, 5, c.hair);
    p.hline(5, 10, 0, c.hair);
    for (let x = 5; x <= 11; x += 2) p.px(x, 2, c.hairHi);
    return;
  }
  if (st === 'perm') {
    p.rect(4, 1, 9, 5, c.hair);
    p.rect(8, 5, 5, 4, c.hair);
    for (let x = 4; x <= 12; x += 2) p.px(x, 1, c.hairHi);
    p.px(4, 5, c.hair);
    return;
  }
  p.rect(4, 1, 8, 3, c.hair);
  p.rect(3, 2, 2, 2, c.hair);
  p.rect(9, 3, 3, 6, c.hair);
  p.rect(4, 4, 2, 1, c.hair);
  p.px(9, 7, c.skinS);
  p.hline(5, 9, 1, c.hairHi);
  if (st === 'bob') p.rect(8, 4, 4, 7, c.hair);
  if (st === 'spiky') {
    p.px(5, 0, c.hair);
    p.px(8, 0, c.hair);
    p.px(11, 1, c.hair);
  }
  if (st === 'bun') p.circle(10, 0, 2, c.hair);
  if (st === 'ponytail') p.rect(12, 4, 2, 6, c.hair);
}

function hatSide(p, s, c) {
  switch (s.hat) {
    case 'cap':
      p.rect(4, 0, 8, 4, c.hat);
      p.hline(5, 9, 0, shade(c.hat, 0.3));
      p.rect(1, 3, 4, 1, c.hatDk);
      break;
    case 'chef':
      p.rect(4, -4, 8, 5, P.white);
      p.rect(3, -3, 10, 3, P.white);
      p.hline(4, 11, 1, P.offWhite);
      p.hline(4, 11, 2, P.offWhite);
      break;
    case 'attendant':
      p.rect(4, 0, 8, 3, c.hat);
      p.hline(4, 11, 3, P.red);
      p.rect(2, 3, 3, 1, P.ink);
      break;
    case 'headband':
      p.hline(4, 11, 3, c.hat);
      break;
    case 'straw':
      p.rect(1, 3, 14, 2, '#d9b56a');
      p.hline(1, 14, 4, '#b89148');
      p.rect(4, 0, 8, 3, '#e3c27a');
      p.hline(4, 11, 2, P.red);
      break;
    case 'flatcap':
      p.rect(4, 1, 8, 3, c.hat);
      p.rect(2, 3, 3, 1, c.hatDk);
      break;
    case 'petasus':
      p.rect(1, 3, 14, 2, c.hat);
      p.hline(1, 14, 4, c.hatDk);
      p.rect(5, 0, 6, 3, shade(c.hat, 0.12));
      break;
    case 'beret':
      p.rect(4, 1, 9, 3, c.hat);
      p.px(12, 0, c.hat);
      p.px(8, 0, c.hatDk);
      break;
    default:
  }
}

// ------------------------------------------------------- character specs ---

export const CHARACTERS = {
  player: {
    skin: P.skin1, hair: P.hairBlack, hairStyle: 'short', hat: 'cap', hatColor: '#d9453b',
    top: '#3d7fc4', topStyle: 'hoodie', bottom: '#3b4260', shoes: '#f1ede6', backpack: '#e8b04a',
  },
  attendant: {
    skin: P.skin2, hair: P.hairBlack, hairStyle: 'bun', hat: 'attendant', hatColor: '#26375c',
    top: '#2e4068', topStyle: 'uniform', bottom: '#26375c', shoes: P.ink,
  },
  chef: {
    skin: P.skin2, hair: P.hairBlack, hairStyle: 'short', hat: 'chef',
    top: '#f3f1ea', topStyle: 'apron', accent: '#e9e5da', bottom: '#3b3b46', shoes: P.ink,
  },
  vendor: {
    skin: P.skin3, hair: P.hairGrey, hairStyle: 'short', hat: 'straw',
    top: '#6d8f5b', topStyle: 'apron', accent: '#3d6fb0', sleeves: '#2f5f9f', bottom: '#4a4a55', shoes: '#2f2a28',
  },
  baller1: {
    skin: P.skin2, hair: P.hairBlack, hairStyle: 'spiky', hat: 'headband', hatColor: P.white,
    top: '#d63c3a', topStyle: 'tank', accent: P.white, bottom: '#d63c3a', bottomStyle: 'shorts', shoes: P.white,
  },
  baller2: {
    skin: P.skin1, hair: P.hairBrown, hairStyle: 'short',
    top: '#2f6fc0', topStyle: 'tank', accent: P.gold, bottom: '#2f6fc0', bottomStyle: 'shorts', shoes: '#f0b429',
  },
  granny: {
    skin: P.skin1, hair: P.hairGrey, hairStyle: 'perm',
    top: '#b0507a', bottom: '#4a4a5a', shoes: P.ink,
  },
  clerk: {
    skin: P.skin1, hair: P.hairBlack, hairStyle: 'ponytail', hat: 'cap', hatColor: P.teal,
    top: P.teal, topStyle: 'uniform', bottom: '#3b3b46', shoes: P.ink,
  },
  commuter: {
    skin: P.skin2, hair: P.hairBlack, hairStyle: 'short', glasses: true, blush: false,
    top: '#3a4152', topStyle: 'suit', accent: P.red, bottom: '#2f3442', shoes: P.ink,
  },
  commuter2: {
    skin: P.skin1, hair: P.hairAuburn, hairStyle: 'bob',
    top: '#e8e0cf', bottom: '#5a6b86', shoes: '#8a5a3c',
  },
  guard: {
    skin: P.skin3, hair: P.hairBlack, hairStyle: 'short', hat: 'attendant', hatColor: '#1f2735', blush: false,
    top: '#2d3a4f', topStyle: 'uniform', bottom: '#1f2735', shoes: P.ink,
  },
  // 小李, your Shanghainese friend: a lanky guy in his yellow hoodie.
  friend: {
    skin: P.skin1, hair: P.hairBrown, hairStyle: 'spiky', blush: false,
    top: '#f0b429', topStyle: 'hoodie', bottom: '#4a5a7a', shoes: P.white,
  },
  passenger: {
    skin: P.skin3, hair: P.hairBlack, hairStyle: 'perm',
    top: '#4f9a6a', bottom: '#3b3b46', shoes: P.ink,
  },
  // ---- Stage 2 · French Concession
  grandpa: {
    skin: P.skin2, hair: P.hairGrey, hairStyle: 'short', hat: 'flatcap', hatColor: '#6b5a4a', glasses: true, blush: false,
    top: '#2f3f66', topStyle: 'tang', bottom: '#3b3b46', shoes: P.ink,
  },
  waiter: {
    skin: P.skin1, hair: P.hairBlack, hairStyle: 'bun',
    top: '#b8352f', topStyle: 'tang', bottom: '#2d2229', shoes: P.ink,
  },
  cook: {
    skin: P.skin2, hair: P.hairBlack, hairStyle: 'short', hat: 'chef',
    top: '#f3f1ea', topStyle: 'apron', accent: '#e9e5da', bottom: '#3b3b46', shoes: P.ink,
  },
  barista: {
    skin: P.skin1, hair: P.hairBrown, hairStyle: 'bob', hat: 'beret', hatColor: '#2f2a3a',
    top: '#f1ece2', topStyle: 'apron', accent: '#6b4228', bottom: '#3b3b46', shoes: '#5b3620',
  },
  captain: {
    skin: P.skin3, hair: P.hairBlack, hairStyle: 'spiky', hat: 'headband', hatColor: P.gold,
    top: '#3aa35a', topStyle: 'tank', accent: P.white, bottom: '#3aa35a', bottomStyle: 'shorts', shoes: P.white,
  },
  auntie: {
    skin: P.skin2, hair: '#5b2a3a', hairStyle: 'perm',
    top: '#e05a8a', bottom: '#3b3b46', shoes: P.ink,
  },
  auntie2: {
    skin: P.skin1, hair: P.hairBlack, hairStyle: 'perm',
    top: '#f2c14e', bottom: '#4a4a5a', shoes: '#7a4b29',
  },
  // ---- Stage 3 · Jing'an, Yu Garden & the Bund
  staffer: {
    skin: P.skin2, hair: P.hairBlack, hairStyle: 'short', hat: 'attendant', hatColor: '#26375c',
    top: '#3f5f8a', topStyle: 'uniform', bottom: '#26375c', shoes: P.ink,
  },
  chefHuang: {
    skin: P.skin3, hair: P.hairGrey, hairStyle: 'short', hat: 'chef', blush: false,
    top: '#f3f1ea', topStyle: 'apron', accent: '#d9d2c2', bottom: '#2f3442', shoes: P.ink,
  },
  infoLady: {
    skin: P.skin1, hair: P.hairBrown, hairStyle: 'bun',
    top: '#2f5d9a', topStyle: 'suit', accent: P.gold, bottom: '#26375c', shoes: P.ink,
  },
  tourist2: {
    skin: P.skin2, hair: P.hairBlack, hairStyle: 'ponytail', hat: 'cap', hatColor: '#ec8b32',
    top: '#8cc63e', topStyle: 'hoodie', bottom: '#4a5a7a', shoes: P.white, backpack: '#d63c3a',
  },
  tourist3: {
    skin: P.skin3, hair: P.hairBlack, hairStyle: 'spiky', glasses: true,
    top: '#f2c14e', bottom: '#3b3b46', bottomStyle: 'shorts', shoes: '#6a5a4a',
  },
  tourist: {
    skin: P.skin1, hair: '#d9b56a', hairStyle: 'short', hat: 'cap', hatColor: '#2b9a8d', glasses: true,
    top: P.white, bottom: '#8a7a5a', bottomStyle: 'shorts', shoes: '#6a5a4a', backpack: '#4a7fd0',
  },
  // ---- new stations & Stage 4 · Pudong & the airport
  sunAyi: {
    skin: P.skin3, hair: P.hairGrey, hairStyle: 'perm',
    top: '#b3261e', topStyle: 'apron', accent: '#f2c14e', bottom: '#3b3b46', shoes: P.ink,
  },
  grandpaWang: {
    skin: P.skin2, hair: P.hairGrey, hairStyle: 'short', hat: 'flatcap', hatColor: '#3a4a3a', glasses: true, blush: false,
    top: '#8a6a4a', topStyle: 'tang', bottom: '#3b3b46', shoes: P.ink,
  },
  teaGirl: {
    skin: P.skin1, hair: P.hairBlack, hairStyle: 'bob', hat: 'cap', hatColor: '#e06b98',
    top: '#fbf5ef', topStyle: 'apron', accent: '#e06b98', bottom: '#3b3b46', shoes: P.white,
  },
  dancer: {
    skin: P.skin2, hair: P.hairBlack, hairStyle: 'perm',
    top: '#d63c3a', bottom: '#2f3442', shoes: P.white,
  },
  dancer2: {
    skin: P.skin1, hair: '#5b2a3a', hairStyle: 'bun',
    top: '#2b9a8d', bottom: '#2f3442', shoes: P.white,
  },
  guide: {
    skin: P.skin1, hair: P.hairBlack, hairStyle: 'ponytail',
    top: '#2f6f8a', topStyle: 'suit', accent: P.gold, bottom: '#26375c', shoes: P.ink,
  },
  towerClerk: {
    skin: P.skin2, hair: P.hairBlack, hairStyle: 'short', glasses: true,
    top: '#2f6f8a', topStyle: 'uniform', bottom: '#26375c', shoes: P.ink,
  },
  maglevStaff: {
    skin: P.skin2, hair: P.hairBlack, hairStyle: 'bun', hat: 'attendant', hatColor: '#155591',
    top: '#1f78c8', topStyle: 'uniform', bottom: '#155591', shoes: P.ink,
  },
  agent: {
    skin: P.skin1, hair: P.hairBlack, hairStyle: 'bun',
    top: '#2e4068', topStyle: 'uniform', bottom: '#2e4068', shoes: P.ink,
  },
  pilot: {
    skin: P.skin3, hair: P.hairBlack, hairStyle: 'short', hat: 'attendant', hatColor: '#1c1f2a', blush: false,
    top: '#f4f6f9', topStyle: 'uniform', bottom: '#1c1f2a', shoes: P.ink,
  },
  traveller: {
    skin: P.skin2, hair: P.hairBrown, hairStyle: 'short', hat: 'cap', hatColor: '#3a4152',
    top: '#6d8f5b', topStyle: 'hoodie', bottom: '#3b4260', shoes: P.white, backpack: '#8a5a3a',
  },
  businesswoman: {
    skin: P.skin1, hair: P.hairBlack, hairStyle: 'bob', glasses: true,
    top: '#3a3a48', topStyle: 'suit', accent: P.white, bottom: '#2f3442', shoes: P.ink,
  },
  kid: {
    skin: P.skin1, hair: P.hairBlack, hairStyle: 'spiky',
    top: '#f0b429', bottom: '#2f6fc0', bottomStyle: 'shorts', shoes: P.white, backpack: '#d63c3a',
  },
  // 张导游, the travel guide who picks you up at the airport.
  tourGuide: {
    skin: P.skin2, hair: P.hairBlack, hairStyle: 'short', glasses: true,
    top: '#2e4068', topStyle: 'suit', accent: '#d63c3a', bottom: '#26375c', shoes: P.ink,
  },
  // The owner of the cat pop-up store on the 交通大学 campus.
  catLady: {
    skin: P.skin1, hair: '#5b3b2c', hairStyle: 'bob', hat: 'headband', hatColor: '#f07aa8',
    top: '#f4c4d0', topStyle: 'apron', accent: '#fbf5ef', sleeves: '#e8a2b4', bottom: '#3b4260', shoes: P.white,
  },
  // ---- the story's family & friends
  // 丽丽 (Lily), your friend from France who studies at 交通大学.
  lili: {
    skin: P.skin1, hair: '#e0b25a', hairStyle: 'ponytail',
    top: '#3f9ac0', topStyle: 'hoodie', bottom: '#3b4260', shoes: P.white, backpack: '#f2c14e',
  },
  // 爷爷, your grandpa: white hair, glasses, his good maroon jacket.
  yeye: {
    skin: P.skin2, hair: '#ebe7df', hairStyle: 'short', glasses: true, blush: false,
    top: '#7a2f2a', topStyle: 'tang', bottom: '#3b3b46', shoes: P.ink,
  },
  // 李妈妈, 小李's mum, straight from the kitchen.
  liMama: {
    skin: P.skin1, hair: P.hairBlack, hairStyle: 'perm',
    top: '#e98a4a', topStyle: 'apron', accent: '#fbf1dc', bottom: '#4a4a5a', shoes: '#7a4b29',
  },
  pharmacist: {
    skin: P.skin1, hair: P.hairBlack, hairStyle: 'bun', glasses: true,
    top: '#f4f6f9', topStyle: 'apron', accent: '#3f9a4f', bottom: '#3b3b46', shoes: P.white,
  },
  estateAgent: {
    skin: P.skin2, hair: P.hairBlack, hairStyle: 'short', blush: false,
    top: '#2b4a8a', topStyle: 'suit', accent: '#d63c3a', bottom: '#2f3442', shoes: P.ink,
  },
  // Neighbourhood regulars for the generated streets.
  uncle: {
    skin: P.skin3, hair: P.hairBlack, hairStyle: 'short', blush: false,
    top: '#6a7a8a', bottom: '#3b3b46', shoes: P.ink,
  },
  courier: {
    skin: P.skin2, hair: P.hairBlack, hairStyle: 'short', hat: 'cap', hatColor: '#f2c14e',
    top: '#f2c14e', topStyle: 'hoodie', bottom: '#2f3442', shoes: P.ink, backpack: '#f2c14e',
  },
  student: {
    skin: P.skin1, hair: P.hairBlack, hairStyle: 'bob', glasses: true,
    top: '#8a5ac0', topStyle: 'hoodie', bottom: '#3b4260', shoes: P.white, backpack: '#3f9a4f',
  },
  // HSK 2 side quests: the boutique, the bakery, the taxi, the wet market.
  shopGirl: {
    skin: P.skin1, hair: '#3a2a2a', hairStyle: 'bob',
    top: '#e06b98', topStyle: 'suit', accent: P.white, bottom: '#2f3442', shoes: P.ink,
  },
  baker: {
    skin: P.skin2, hair: P.hairBlack, hairStyle: 'ponytail', hat: 'chef',
    top: '#fbf1dc', topStyle: 'apron', accent: '#e06b98', bottom: '#6b4228', shoes: P.white,
  },
  taxiDriver: {
    skin: P.skin3, hair: P.hairBlack, hairStyle: 'short', hat: 'flatcap', hatColor: '#2f3442', blush: false,
    top: '#4a90c8', topStyle: 'uniform', bottom: '#2f3442', shoes: P.ink,
  },
  bikeWorker: {
    skin: P.skin3, hair: P.hairBlack, hairStyle: 'short', hat: 'cap', hatColor: '#2b9a8d', blush: false,
    top: '#e98a4a', topStyle: 'uniform', bottom: '#3b4260', shoes: P.ink,
  },
  caiAyi: {
    skin: P.skin3, hair: P.hairBlack, hairStyle: 'perm',
    top: '#d63c3a', topStyle: 'apron', accent: '#3d6fb0', sleeves: '#2f5f9f', bottom: '#4a4a55', shoes: '#2f2a28',
  },
};

// ------------------------------------------------------------ Pompeii cast ---
// Tunics belted at the waist (topStyle/bottomStyle 'tunic'), long robes for
// women ('robe'), togas for citizens on official business, sandals.
const SANDAL = '#6b4a2b';
const T = (top, extra = {}) => ({ top, topStyle: 'tunic', accent: '#5a3a24', bottom: top, bottomStyle: 'tunic', shoes: SANDAL, ...extra });
const R = (top, extra = {}) => ({ top, topStyle: 'tunic', accent: '#e2b84f', bottom: top, bottomStyle: 'robe', shoes: SANDAL, ...extra });

Object.assign(CHARACTERS, {
  lucius: { skin: P.skin1, hair: '#3a2a1e', hairStyle: 'spiky', ...T('#3f7fb8', { clavus: '#e2b84f' }) },
  avus: { skin: P.skin2, hair: P.hairGrey, hairStyle: 'short', blush: false, ...T('#8a3b2e', { accent: '#c9a46a' }) },
  fulvia: { skin: P.skin2, hair: P.hairBrown, hairStyle: 'bun', ...R('#5f8f6b') },
  aquaria: { skin: P.skin3, hair: P.hairBlack, hairStyle: 'ponytail', ...R('#c08a4a') },
  milo: { skin: P.skin1, hair: P.hairGrey, hairStyle: 'short', blush: false, ...T('#6e6a58', { accent: '#3a3428' }) },
  photis: { skin: P.skin2, hair: '#2c2433', hairStyle: 'ponytail', ...R('#c94f4f', { accent: '#f3e6c8' }) },
  pamphile: { skin: '#e9d4c4', hair: '#2a1f2e', hairStyle: 'curls', ...R('#4a2f5f', { accent: '#c9a46a' }) },
  baker: { skin: P.skin2, hair: P.hairBlack, hairStyle: 'short', ...T('#e9e1d0', { accent: '#b78b4f' }), topStyle: 'apron' },
  vigil: { skin: P.skin3, hair: P.hairBlack, hairStyle: 'short', blush: false, ...T('#8a6a3a', { accent: '#3a2a1a' }) },
  aedilis: { skin: P.skin1, hair: P.hairBrown, hairStyle: 'short', blush: false, top: '#f3efe4', topStyle: 'toga', accent: '#f3efe4', clavus: '#a8232d', bottom: '#f3efe4', bottomStyle: 'robe', shoes: '#8a2b2b' },
  priest: { skin: P.skin2, hair: P.hairBlack, hairStyle: 'bald', blush: false, top: '#f4f1ea', topStyle: 'priest', bottom: '#f4f1ea', bottomStyle: 'robe', shoes: SANDAL },
  civis1: { skin: P.skin1, hair: P.hairBrown, hairStyle: 'short', ...T('#7a5a3a') },
  civis2: { skin: P.skin3, hair: P.hairBlack, hairStyle: 'short', ...T('#4f6f4a') },
  civis3: { skin: P.skin2, hair: P.hairAuburn, hairStyle: 'bun', ...R('#9a6aa0') },
  civis4: { skin: P.skin1, hair: P.hairGrey, hairStyle: 'perm', ...R('#6a7fa0') },
  puer: { skin: P.skin2, hair: P.hairBlack, hairStyle: 'spiky', ...T('#c9773a') },
  nauta: { skin: P.skin3, hair: P.hairBlack, hairStyle: 'short', ...T('#5a7a9a'), hat: 'petasus', hatColor: '#8a6a3a' },
  lucernarius: { skin: P.skin2, hair: P.hairGrey, hairStyle: 'short', blush: false, ...T('#8a5a2b', { accent: '#c9a46a' }), topStyle: 'apron', beard: true },
  latro: { skin: P.skin3, hair: '#2a2020', hairStyle: 'spiky', blush: false, ...T('#4a4038', { accent: '#2a201a' }) },
  // 24 March, night: the three dark shapes at Milo's door (the wineskins,
  // though nobody can tell in the dark). Black from head to foot.
  umbra: { skin: '#2b2427', hair: '#1d181a', hairStyle: 'bald', blush: false, ...T('#241e21', { accent: '#1d181a' }), shoes: '#1d181a' },
  donkey: { kind: 'donkey' },
});

// A grey donkey: 24×32 frames (3 walk frames × down/up/left/right), standing
// in the lower 20 px so he lines up with people. Same sheet layout as people.
function buildDonkey() {
  const FWd = 24, FHd = 32;
  const sheet = makeCanvas(FWd * 3, FHd * 4);
  const sctx = sheet.getContext('2d');
  const body = '#8d8579', bodyDk = '#6f6759', belly = '#c9c0b1', mane = '#3a332c', hoof = '#2b241f';
  const draw = (p, dir, f) => {
    const lift = (leg) => (f === 0 ? 0 : (leg + f) % 2 ? 1 : 0);
    if (dir === 'left') {
      // side view, facing left
      for (const [lx, i] of [[5, 0], [8, 1], [15, 2], [18, 3]]) {
        p.rect(lx, 24 - lift(i), 2, 6, i % 2 ? bodyDk : body);
        p.rect(lx, 29 - lift(i), 2, 1, hoof);
      }
      p.rect(4, 17, 17, 8, body);
      p.hline(5, 20, 24, belly);
      p.rect(20, 17, 2, 6, bodyDk); // tail
      p.rect(21, 22, 1, 3, mane);
      p.rect(1, 12, 6, 7, body); // neck + head
      p.rect(0, 16, 4, 4, body);
      p.rect(0, 18, 3, 2, belly); // muzzle
      p.px(2, 15, P.ink); // eye
      p.rect(4, 7, 2, 6, body); // ears
      p.rect(2, 8, 2, 5, bodyDk);
      p.vline(5, 12, 17, mane);
      p.vline(6, 13, 18, mane);
    } else {
      const backView = dir === 'up';
      for (const [lx, i] of [[7, 0], [15, 1]]) {
        p.rect(lx, 24 - lift(i), 2, 6, body);
        p.rect(lx, 29 - lift(i), 2, 1, hoof);
      }
      p.rect(6, 15, 12, 10, body);
      p.hline(7, 16, 24, belly);
      if (backView) {
        p.rect(11, 14, 2, 8, mane);
        p.rect(11, 23, 2, 4, bodyDk); // tail
      } else {
        p.rect(8, 9, 8, 9, body); // head
        p.rect(9, 15, 6, 4, belly); // muzzle
        p.px(10, 12, P.ink);
        p.px(13, 12, P.ink);
        p.px(11, 17, bodyDk);
        p.px(13, 17, bodyDk);
      }
      p.rect(7, 3, 2, 7, body); // ears
      p.rect(15, 3, 2, 7, body);
      p.vline(8, 4, 8, bodyDk);
      p.vline(15, 4, 8, bodyDk);
    }
  };
  for (let d = 0; d < 3; d++) {
    for (let f = 0; f < 3; f++) {
      const p = new Painter(FWd, FHd);
      draw(p, DIRS[d], f);
      p.outline(P.outline);
      sctx.drawImage(p.canvas, f * FWd, d * FHd);
      if (DIRS[d] === 'left') sctx.drawImage(flipH(p.canvas), f * FWd, 3 * FHd);
    }
  }
  return {
    sheet, w: FWd, h: FHd,
    frame(dir, idx) {
      return { sx: idx * FWd, sy: DIRS.indexOf(dir) * FHd };
    },
  };
}
