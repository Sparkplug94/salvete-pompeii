// 64×64 expressive encounter portraits, generated from the same character
// specs as the overworld sprites. Expressions: neutral, happy, confused,
// annoyed — each with a closed and an open ("talking") mouth.

import { Painter } from './painter.js';
import { P, shade } from './palette.js';

const cache = new Map();

export function portrait(spec, expression = 'neutral', talking = false) {
  const key = `${JSON.stringify(spec)}|${expression}|${talking}`;
  if (cache.has(key)) return cache.get(key);
  const p = new Painter(64, 64);
  if (expression === 'back') drawBack(p, spec);
  else drawFace(p, spec, expression, talking);
  p.outline(P.outline);
  cache.set(key, p.canvas);
  return p.canvas;
}

function pal(s) {
  return {
    skin: s.skin,
    skinS: shade(s.skin, -0.14),
    hair: s.hair,
    hairHi: shade(s.hair, 0.3),
    hairDk: shade(s.hair, -0.25),
    top: s.top,
    topDk: shade(s.top, -0.2),
    topHi: shade(s.top, 0.2),
    hat: s.hatColor ?? P.red,
    hatDk: shade(s.hatColor ?? P.red, -0.25),
    accent: s.accent ?? P.white,
  };
}

function torso(p, s, c) {
  p.ellipse(32, 60, 27, 11, c.topDk);
  p.ellipse(31, 59, 26, 10, c.top);
  p.rect(5, 59, 54, 5, c.top);
  p.rect(27, 42, 10, 9, c.skinS);
  switch (s.topStyle) {
    case 'tunic':
      // a round neck and, for men of rank, the stripe (clavus)
      p.ellipse(32, 50, 7, 3, c.topDk);
      p.rect(27, 49, 10, 2, c.skinS);
      if (s.clavus) { p.rect(22, 52, 3, 12, s.clavus); p.rect(39, 52, 3, 12, s.clavus); }
      break;
    case 'toga':
      // white wool over a tunic: the fold sweeps from the left shoulder
      p.ellipse(32, 60, 27, 11, shade(c.accent, -0.12));
      p.ellipse(31, 59, 26, 10, c.accent);
      p.rect(5, 59, 54, 5, c.accent);
      for (let i = 0; i < 4; i++) p.line(8 + i * 3, 52 + i, 44 + i * 3, 64, shade(c.accent, -0.15));
      if (s.clavus) p.line(10, 50, 40, 64, s.clavus);
      p.rect(27, 48, 10, 3, c.skinS);
      break;
    case 'priest':
      // white linen, the right shoulder bare
      p.ellipse(44, 56, 12, 8, c.skin);
      p.line(20, 50, 46, 64, shade(c.top, -0.12));
      p.rect(27, 49, 10, 3, c.skinS);
      break;
    case 'uniform':
      p.line(26, 50, 32, 56, P.red);
      p.line(38, 50, 32, 56, P.red);
      p.rect(30, 52, 4, 4, P.red);
      p.rect(31, 56, 3, 6, P.redDk);
      p.rect(16, 55, 4, 3, P.gold);
      p.px(17, 56, P.metroRed);
      break;
    case 'apron':
      p.rect(22, 52, 20, 12, c.accent);
      p.hline(22, 41, 52, shade(c.accent, 0.3));
      p.line(22, 52, 27, 47, c.accent);
      p.line(41, 52, 36, 47, c.accent);
      break;
    case 'tank':
      p.ellipse(31, 59, 26, 10, c.skin);
      p.rect(19, 51, 26, 13, c.top);
      p.rect(19, 48, 5, 4, c.top);
      p.rect(40, 48, 5, 4, c.top);
      p.rect(28, 55, 8, 6, c.accent);
      p.rect(30, 56, 4, 4, c.top);
      break;
    case 'hoodie':
      p.ellipse(32, 51, 12, 4, c.topDk);
      p.rect(26, 52, 1, 7, P.white);
      p.rect(37, 52, 1, 7, P.white);
      break;
    case 'tang':
      p.rect(26, 46, 12, 5, c.topDk);
      p.rect(28, 47, 8, 3, c.top);
      p.vline(32, 51, 63, c.topDk);
      for (const y of [53, 57, 61]) {
        p.hline(29, 35, y, P.gold);
        p.px(32, y, P.goldDk);
      }
      break;
    case 'suit':
      p.line(26, 50, 32, 62, P.white);
      p.line(38, 50, 32, 62, P.white);
      p.rect(29, 51, 7, 12, P.white);
      p.rect(31, 52, 3, 10, c.accent);
      break;
    default:
      p.rect(27, 49, 10, 3, c.skinS);
  }
}

function drawFace(p, s, expr, talking) {
  const c = pal(s);
  const st = s.hairStyle ?? 'short';

  // behind the head
  if (st === 'ponytail') p.ellipse(50, 36, 5, 12, c.hairDk);
  if (st === 'bob') {
    p.rect(13, 20, 8, 26, c.hair);
    p.rect(43, 20, 8, 26, c.hair);
  }
  if (st === 'bun' && s.hat !== 'attendant') p.circle(32, 7, 7, c.hair);

  torso(p, s, c);

  // head
  p.ellipse(16, 31, 3, 4, c.skin);
  p.ellipse(48, 31, 3, 4, c.skinS);
  p.ellipse(33, 29, 16, 17, c.skinS);
  p.ellipse(31, 27, 15, 16, c.skin);

  hair(p, s, c, st);
  face(p, s, c, expr, talking);
  hat(p, s, c);

  if (expr === 'confused') {
    p.rect(50, 14, 3, 3, '#9ad6f0');
    p.px(51, 13, '#9ad6f0');
    p.px(50, 14, P.white);
  }
  if (expr === 'annoyed') {
    const R = P.red;
    p.hline(46, 48, 12, R); p.vline(48, 12, 14, R);
    p.hline(51, 53, 12, R); p.vline(51, 12, 14, R);
    p.vline(48, 17, 19, R); p.hline(46, 48, 19, R);
    p.vline(51, 17, 19, R); p.hline(51, 53, 19, R);
  }
  if (expr === 'happy') {
    p.px(12, 14, P.gold); p.px(11, 15, P.gold); p.px(13, 15, P.gold); p.px(12, 16, P.gold);
    p.px(52, 22, P.gold); p.px(51, 23, P.gold); p.px(53, 23, P.gold); p.px(52, 24, P.gold);
  }
}

function hair(p, s, c, st) {
  if (st === 'bald') {
    p.hline(22, 32, 13, shade(c.skin, 0.25)); // a shine on the shaved head
    return;
  }
  if (st === 'curls') {
    // a Flavian lady's tower of curls above the forehead
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 6 - row; i++) p.circle(19 + row * 3 + i * 5, 17 - row * 6, 4, c.hair);
    }
    for (let row = 0; row < 3; row++) for (let i = 0; i < 6 - row; i++) p.px(18 + row * 3 + i * 5, 15 - row * 6, c.hairHi);
    p.rect(15, 18, 5, 16, c.hair);
    p.rect(44, 18, 5, 16, c.hair);
    return;
  }
  if (st === 'perm') {
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI + (i / 12) * Math.PI;
      p.circle(32 + Math.cos(a) * 16, 24 + Math.sin(a) * 13, 6, c.hair);
    }
    p.circle(15, 30, 5, c.hair);
    p.circle(49, 30, 5, c.hair);
    for (let i = 0; i < 9; i++) p.px(18 + i * 3, 12 + (i % 2) * 2, c.hairHi);
    for (let x = 19; x < 46; x += 5) p.circle(x, 21, 3, c.hair);
    return;
  }
  p.ellipse(32, 16, 17, 8, c.hair);
  p.rect(15, 16, 5, st === 'short' || st === 'spiky' ? 13 : 18, c.hair);
  p.rect(44, 16, 5, st === 'short' || st === 'spiky' ? 13 : 18, c.hair);
  for (let x = 18; x <= 42; x += 4) {
    const drop = (x / 4) % 2 ? 4 : 2;
    p.rect(x, 20, 4, drop, c.hair);
  }
  p.rect(17, 18, 30, 3, c.hair);
  p.hline(22, 32, 10, c.hairHi);
  p.hline(20, 27, 11, c.hairHi);
  p.hline(19, 23, 12, c.hairHi);
  if (st === 'spiky') {
    for (const x of [20, 28, 36, 43]) {
      p.line(x, 10, x + 2, 2, c.hair);
      p.line(x + 1, 10, x + 3, 3, c.hair);
      p.line(x + 2, 10, x + 3, 4, c.hair);
    }
  }
}

function face(p, s, c, expr, talking) {
  const ink = P.ink;
  const mouthDk = '#7a2a30';
  const brow = c.hairDk;
  // eyes & brows
  if (expr === 'happy') {
    for (const x of [24, 38]) {
      p.hline(x, x + 3, 29, ink);
      p.px(x - 1, 30, ink);
      p.px(x + 4, 30, ink);
    }
    p.rect(22, 23, 7, 2, brow);
    p.rect(36, 23, 7, 2, brow);
  } else {
    for (const x of [24, 38]) {
      p.rect(x, 28, 3, 5, ink);
      p.px(x, 29, P.white);
    }
    if (expr === 'confused') {
      p.line(21, 25, 28, 22, brow); p.line(21, 26, 28, 23, brow);
      p.rect(36, 26, 7, 2, brow);
    } else if (expr === 'annoyed') {
      p.line(21, 24, 28, 27, brow); p.line(21, 25, 28, 28, brow);
      p.line(36, 27, 43, 24, brow); p.line(36, 28, 43, 25, brow);
      p.hline(23, 27, 28, c.skinS);
      p.hline(37, 41, 28, c.skinS);
    } else {
      p.rect(22, 25, 7, 2, brow);
      p.rect(36, 25, 7, 2, brow);
    }
  }
  if (s.glasses) {
    for (const x of [21, 35]) {
      p.hline(x, x + 8, 26, ink); p.hline(x, x + 8, 34, ink);
      p.vline(x, 26, 34, ink); p.vline(x + 8, 26, 34, ink);
    }
    p.hline(30, 34, 28, ink);
  }
  // nose + blush
  p.px(32, 34, c.skinS);
  p.px(33, 35, c.skinS);
  if (s.blush !== false) {
    p.ellipse(21, 36, 3, 1, P.blush);
    p.ellipse(43, 36, 3, 1, P.blush);
  }
  // mouth
  if (expr === 'happy') {
    const h = talking ? 5 : 4;
    p.rect(28, 38, 9, h, mouthDk);
    p.hline(28, 36, 38, P.white);
    p.rect(30, 38 + h - 2, 5, 2, '#e0707a');
    p.px(28, 38 + h - 1, c.skin);
    p.px(36, 38 + h - 1, c.skin);
  } else if (talking) {
    p.rect(30, 38, 5, 4, mouthDk);
    p.rect(31, 40, 3, 2, '#e0707a');
  } else if (expr === 'confused') {
    for (let i = 0; i < 7; i++) p.px(29 + i, 39 + (i % 2), mouthDk);
  } else if (expr === 'annoyed') {
    p.hline(29, 35, 39, mouthDk);
    p.px(28, 40, mouthDk);
    p.px(36, 40, mouthDk);
  } else {
    p.hline(29, 35, 39, mouthDk);
    p.px(28, 38, mouthDk);
    p.px(36, 38, mouthDk);
  }
}

function hat(p, s, c) {
  switch (s.hat) {
    case 'cap':
      p.ellipse(32, 14, 18, 9, c.hat);
      p.rect(14, 14, 36, 6, c.hat);
      p.hline(20, 30, 7, shade(c.hat, 0.3));
      p.rect(12, 19, 40, 4, c.hatDk);
      p.circle(32, 13, 3, P.white);
      p.px(32, 13, c.hat);
      break;
    case 'chef':
      for (const [x, y, r] of [[22, 5, 7], [32, 3, 8], [42, 5, 7]]) p.circle(x, y, r, P.white);
      p.rect(17, 5, 30, 9, P.white);
      p.rect(16, 12, 32, 6, P.offWhite);
      p.hline(16, 47, 12, P.white);
      p.px(26, 6, P.offWhite); p.px(37, 4, P.offWhite); p.px(30, 9, P.offWhite);
      break;
    case 'attendant':
      p.ellipse(32, 9, 17, 6, c.hat);
      p.rect(15, 9, 34, 7, c.hat);
      p.hline(18, 30, 4, shade(c.hat, 0.3));
      p.rect(15, 14, 34, 3, P.red);
      p.circle(32, 10, 3, P.gold);
      p.px(32, 10, P.metroRed);
      p.rect(17, 17, 30, 3, P.ink);
      p.hline(19, 30, 17, P.steelDk);
      break;
    case 'headband':
      p.rect(15, 19, 34, 3, c.hat);
      p.hline(15, 48, 19, shade(c.hat, 0.3));
      break;
    case 'flatcap':
      p.ellipse(32, 13, 18, 7, c.hat);
      p.rect(14, 12, 36, 6, c.hat);
      p.hline(20, 34, 8, shade(c.hat, 0.25));
      p.rect(15, 17, 34, 3, c.hatDk);
      p.hline(16, 47, 17, shade(c.hat, -0.1));
      break;
    case 'beret':
      p.ellipse(30, 12, 20, 7, c.hat);
      p.ellipse(45, 9, 7, 5, c.hat);
      p.rect(30, 3, 2, 3, c.hatDk);
      p.hline(16, 30, 9, shade(c.hat, 0.25));
      p.hline(12, 46, 17, c.hatDk);
      break;
    case 'petasus':
      // a traveller's wide-brimmed hat
      p.ellipse(32, 15, 30, 5, c.hatDk);
      p.ellipse(32, 14, 29, 4, c.hat);
      p.ellipse(32, 8, 12, 7, shade(c.hat, 0.1));
      p.hline(22, 30, 5, shade(c.hat, 0.3));
      break;
    case 'straw':
      p.ellipse(32, 16, 30, 5, '#d9b56a');
      p.ellipse(32, 15, 29, 4, '#e3c27a');
      p.rect(20, 3, 24, 12, '#e3c27a');
      p.ellipse(32, 4, 12, 3, '#e3c27a');
      p.rect(20, 11, 24, 3, P.red);
      for (let x = 22; x < 44; x += 3) p.px(x, 6, '#c9a55a');
      break;
    default:
  }
}

function drawBack(p, s) {
  const c = pal(s);
  p.ellipse(32, 60, 28, 12, c.topDk);
  p.ellipse(31, 59, 27, 11, c.top);
  p.rect(4, 59, 56, 5, c.top);
  if (s.topStyle === 'hoodie') p.ellipse(32, 50, 13, 5, c.topDk);
  if (s.backpack) {
    p.rect(20, 48, 24, 16, s.backpack);
    p.hline(20, 43, 48, shade(s.backpack, 0.3));
    p.rect(24, 54, 16, 7, shade(s.backpack, -0.15));
    p.hline(24, 39, 54, shade(s.backpack, 0.15));
    p.rect(14, 46, 4, 12, shade(s.backpack, -0.25));
    p.rect(46, 46, 4, 12, shade(s.backpack, -0.25));
  }
  p.ellipse(16, 30, 3, 4, c.skin);
  p.ellipse(48, 30, 3, 4, c.skinS);
  p.rect(27, 40, 10, 8, c.skinS);
  p.ellipse(32, 27, 16, 17, c.hair);
  p.ellipse(30, 22, 10, 8, shade(c.hair, 0.08));
  p.hline(22, 32, 12, c.hairHi);
  p.hline(20, 28, 13, c.hairHi);
  for (let x = 20; x < 44; x += 3) p.px(x, 42, c.hairDk);
  if (s.hat === 'cap') {
    p.ellipse(32, 14, 18, 9, c.hat);
    p.rect(14, 14, 36, 7, c.hat);
    p.hline(20, 30, 7, shade(c.hat, 0.3));
    p.rect(26, 19, 12, 4, c.hatDk);
    p.rect(28, 19, 8, 2, s.hair);
  }
}
