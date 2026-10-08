// Extra kit for the Pompeii cast, drawn over a finished figure by spriteGen
// (drawGear), plus small animals (CREATURES) for the streets.
//
// Spec keys: helmet, crest, lorica, scutum, pilum, scroll, basket, satchel,
// tablet, bulla, veil, load ('amphora' on the shoulder), brush, virga (a
// schoolmaster's rod).
// Views: 'front', 'back', 'side' (side faces left; spriteGen flips it).

import { Painter, makeCanvas, flipH } from './painter.js';
import { P, shade } from './palette.js';

const BRONZE = '#b08d3c';
const STEEL = '#9aa3ad';
const STEEL_DK = '#6c7480';
const LEATHER = '#6b4a2b';
const PAPYRUS = '#efe2bd';
const WICKER = '#b8894a';
const WAX = '#3a2f2a';
const WOOD = '#7a5332';

export function drawGear(p, s, c, view, step) {
  if (s.lorica) lorica(p, view);
  if (s.satchel) satchel(p, s.satchel, view);
  if (s.bulla && view === 'front') { p.px(7, 12, P.gold); p.px(8, 12, P.gold); p.px(7, 13, P.goldDk ?? '#a8822c'); }
  if (s.veil) veil(p, s.veil, view);
  if (s.helmet) helmet(p, s.helmet, s.crest, view);
  if (s.basket) basket(p, view);
  if (s.load === 'amphora') amphora(p, view);
  if (s.scutum) scutum(p, s.scutum, view);
  if (s.pilum) pilum(p, view);
  if (s.scroll) scroll(p, view, step);
  if (s.tablet) tablet(p, view);
  if (s.brush) brush(p, view);
  if (s.virga) virga(p, view);
}

function helmet(p, col, crest, view) {
  const dk = shade(col, -0.25), hi = shade(col, 0.25);
  if (view === 'side') {
    p.rect(3, 0, 9, 5, col);
    p.hline(4, 9, 0, hi);
    p.rect(9, 4, 4, 2, dk); // neck guard
    p.rect(7, 5, 2, 4, col); // cheek guard
    p.hline(2, 5, 4, dk); // brow ridge
    if (crest) { p.rect(4, -3, 7, 3, crest); p.hline(4, 10, -3, shade(crest, 0.2)); }
    return;
  }
  if (view === 'back') {
    p.rect(3, 0, 10, 8, col);
    p.hline(2, 13, 8, dk);
    p.hline(5, 10, 1, hi);
  } else {
    p.rect(3, 0, 10, 5, col);
    p.hline(3, 12, 4, dk);
    p.hline(5, 9, 1, hi);
    p.rect(3, 5, 2, 4, col);
    p.rect(11, 5, 2, 4, col);
    p.px(4, 8, dk);
    p.px(11, 8, dk);
  }
  if (crest) { p.rect(7, -4, 2, 4, crest); p.px(7, -4, shade(crest, 0.2)); }
}

function lorica(p, view) {
  if (view === 'side') {
    p.rect(5, 11, 6, 5, STEEL);
    for (const y of [12, 14]) p.hline(5, 10, y, STEEL_DK);
    p.rect(6, 11, 3, 2, shade(STEEL, 0.15));
    p.hline(5, 10, 16, LEATHER);
    return;
  }
  p.rect(4, 11, 8, 5, STEEL);
  for (const y of [12, 14]) p.hline(4, 11, y, STEEL_DK);
  if (view === 'front') { p.vline(7, 11, 15, STEEL_DK); p.px(8, 11, shade(STEEL, 0.2)); }
  p.rect(3, 11, 2, 2, shade(STEEL, 0.12)); // shoulder plates
  p.rect(11, 11, 2, 2, shade(STEEL, 0.12));
  p.hline(4, 11, 16, LEATHER); // the belt, and its studded apron
  if (view === 'front') for (const x of [6, 8]) { p.vline(x, 17, 18, LEATHER); p.px(x, 18, BRONZE); }
}

function scutum(p, col, view) {
  const dk = shade(col, -0.25);
  if (view === 'front') {
    p.rect(0, 9, 4, 11, col);
    p.vline(3, 9, 19, dk);
    p.hline(0, 3, 9, BRONZE);
    p.hline(0, 3, 19, BRONZE);
    p.px(1, 14, BRONZE);
    p.px(2, 14, shade(BRONZE, 0.3));
  } else if (view === 'back') {
    p.rect(12, 9, 4, 11, col);
    p.vline(12, 9, 19, dk);
    p.hline(12, 15, 9, BRONZE);
    p.hline(12, 15, 19, BRONZE);
  } else {
    // carried on the left arm: seen edge-on, on the near side
    p.rect(9, 9, 3, 11, col);
    p.vline(11, 9, 19, dk);
    p.vline(9, 9, 19, BRONZE);
  }
}

function pilum(p, view) {
  const x = view === 'side' ? 2 : view === 'back' ? 2 : 13;
  p.vline(x, -2, 21, WOOD);
  p.vline(x, -7, -3, STEEL);
  p.px(x, -8, shade(STEEL, 0.3));
}

// A thin cane, held upright at the side (Diodorus never goes anywhere without it).
function virga(p, view) {
  const x = view === 'side' ? 1 : view === 'back' ? 2 : 13;
  p.vline(x, 4, 21, '#8a6a3a');
  p.px(x, 3, '#a8824a');
}

function scroll(p, view, step) {
  // held up and open: the crier reads from it
  if (view === 'back') return;
  const lift = step === 0 ? 0 : 1;
  if (view === 'side') {
    p.rect(0, 10 - lift, 4, 4, PAPYRUS);
    p.vline(0, 9 - lift, 14 - lift, WOOD);
    p.hline(1, 3, 11 - lift, shade(PAPYRUS, -0.25));
    return;
  }
  p.rect(10, 10 - lift, 5, 4, PAPYRUS);
  p.vline(10, 9 - lift, 14 - lift, WOOD);
  p.vline(14, 9 - lift, 14 - lift, WOOD);
  p.hline(11, 13, 11 - lift, shade(PAPYRUS, -0.25));
  p.hline(11, 12, 12 - lift, shade(PAPYRUS, -0.25));
}

function basket(p, view) {
  // a round basket of fruit carried on the head, on a cloth ring
  const x0 = view === 'side' ? 3 : 3;
  p.rect(x0, -4, 10, 4, WICKER);
  p.hline(x0, x0 + 9, -2, shade(WICKER, -0.2));
  if (view !== 'back') {
    const fruit = ['#d65a3a', '#e8b23c', '#6f9a3a', '#d65a3a', '#8a3f6e'];
    fruit.forEach((f, i) => p.circle(x0 + 1 + i * 2, -5, 1, f));
  }
  p.hline(x0 + 1, x0 + 8, 0, '#e9dcc0');
}

function satchel(p, col, view) {
  const dk = shade(col, -0.2);
  if (view === 'side') { p.rect(8, 14, 3, 3, col); p.px(8, 14, dk); return; }
  p.line(4, 11, 10, 15, dk);
  if (view === 'front') { p.rect(9, 14, 3, 3, col); p.hline(9, 11, 14, dk); }
  else { p.rect(4, 14, 3, 3, col); }
}

function tablet(p, view) {
  if (view === 'back') return;
  if (view === 'side') { p.rect(2, 12, 2, 3, WOOD); return; }
  p.rect(5, 13, 5, 3, WOOD);
  p.rect(6, 14, 3, 1, WAX);
}

function brush(p, view) {
  if (view === 'back') return;
  if (view === 'side') { p.line(1, 9, 3, 13, WOOD); p.px(1, 8, '#a8332b'); return; }
  p.line(13, 9, 13, 13, WOOD);
  p.px(13, 8, '#a8332b');
  p.rect(1, 15, 2, 3, '#c9c0b1'); // the paint pot
  p.hline(1, 2, 15, '#a8332b');
}

function veil(p, col, view) {
  const dk = shade(col, -0.18);
  if (view === 'back') { p.rect(3, 0, 10, 13, col); p.vline(8, 2, 12, dk); return; }
  if (view === 'side') { p.rect(3, 0, 9, 3, col); p.rect(9, 2, 4, 11, col); p.vline(10, 3, 12, dk); return; }
  p.rect(3, 0, 10, 3, col);
  p.vline(2, 2, 12, col);
  p.vline(3, 3, 12, dk);
  p.vline(13, 2, 12, col);
  p.vline(12, 3, 12, dk);
}

function amphora(p, view) {
  // a full amphora carried on the right shoulder, neck forward
  const body = '#b5653f', dk = '#9c5233', hi = '#cf8458';
  if (view === 'side') {
    p.ellipse(10, 6, 4, 3, body);
    p.hline(8, 12, 5, hi);
    p.rect(3, 5, 3, 2, dk);
    p.px(14, 6, dk);
    return;
  }
  const x = view === 'back' ? 3 : 12;
  p.ellipse(x, 4, 3, 5, body);
  p.vline(x - 1, 1, 7, hi);
  p.rect(x - 1, -2, 2, 2, dk);
  p.px(x, 10, dk);
}

// ----------------------------------------------------------------- animals ---
// Same sheet layout as people (16×32 frames: stand/step A/step B × down, up,
// left, right), drawn in the lower part of the frame so they stand on the
// tile like people do.

function sheetFrom(drawOne) {
  const FW = 16, FH = 32;
  const sheet = makeCanvas(FW * 3, FH * 4);
  const sctx = sheet.getContext('2d');
  const dirs = ['down', 'up', 'left'];
  dirs.forEach((dir, d) => {
    for (let f = 0; f < 3; f++) {
      const p = new Painter(FW, FH);
      drawOne(p, dir, f);
      p.outline(P.outline);
      sctx.drawImage(p.canvas, f * FW, d * FH);
      if (dir === 'left') sctx.drawImage(flipH(p.canvas), f * FW, 3 * FH);
    }
  });
  const DIRS = ['down', 'up', 'left', 'right'];
  return { sheet, w: FW, h: FH, frame: (dir, idx) => ({ sx: idx * FW, sy: DIRS.indexOf(dir) * FH }) };
}

function dog(spec) {
  const body = spec.coat ?? '#8a6040', dk = shade(body, -0.22), belly = shade(body, 0.25);
  return sheetFrom((p, dir, f) => {
    const lift = (i) => (f && (i + f) % 2 ? 1 : 0);
    if (dir === 'left') {
      for (const [x, i] of [[3, 0], [5, 1], [10, 2], [12, 3]]) p.rect(x, 26 - lift(i), 1, 4, i % 2 ? dk : body);
      p.rect(3, 22, 11, 5, body);
      p.hline(4, 12, 26, belly);
      p.rect(13, 20, 1, 3, dk); // tail up
      p.rect(0, 19, 5, 5, body); // head
      p.rect(0, 22, 2, 2, belly);
      p.px(0, 22, P.ink); // nose
      p.px(2, 20, P.ink); // eye
      p.rect(3, 18, 2, 3, dk); // ear
      if (spec.collar) p.vline(5, 21, 23, spec.collar);
      return;
    }
    const back = dir === 'up';
    for (const [x, i] of [[5, 0], [10, 1]]) p.rect(x, 26 - lift(i), 2, 4, body);
    p.rect(4, 21, 8, 7, body);
    if (back) {
      p.rect(7, 18, 2, 4, dk); // tail
      p.rect(5, 17, 6, 5, body);
      p.rect(4, 16, 2, 3, dk);
      p.rect(10, 16, 2, 3, dk);
    } else {
      p.hline(5, 10, 27, belly);
      p.rect(5, 16, 6, 6, body);
      p.rect(4, 15, 2, 4, dk);
      p.rect(10, 15, 2, 4, dk);
      p.px(6, 18, P.ink);
      p.px(9, 18, P.ink);
      p.rect(7, 19, 2, 2, belly);
      p.px(7, 20, P.ink);
      p.px(8, 20, P.ink);
      if (spec.collar) p.hline(5, 10, 22, spec.collar);
    }
  });
}

function hen(spec) {
  const body = spec.coat ?? '#f2ead8', dk = shade(body, -0.2), comb = '#c8352c', beak = '#e8a83c';
  return sheetFrom((p, dir, f) => {
    const peck = f === 1 ? 1 : 0;
    const legs = '#d99a3c';
    if (dir === 'left') {
      p.px(6, 29, legs); p.px(9, 29, legs);
      p.ellipse(8, 25, 4, 3, body);
      p.rect(10, 21, 3, 4, dk); // tail feathers
      p.rect(4, 21 + peck, 3, 3, body);
      p.px(3, 22 + peck, beak);
      p.px(5, 20 + peck, comb);
      p.px(4, 22 + peck, P.ink);
      p.px(5, 24 + peck, comb); // wattle
      p.hline(6, 9, 25, dk);
      return;
    }
    p.px(6, 29, legs); p.px(9, 29, legs);
    p.ellipse(8, 25, 4, 3, body);
    p.rect(6, 20 + peck, 4, 4, body);
    p.px(7, 19 + peck, comb);
    p.px(8, 19 + peck, comb);
    if (dir === 'down') {
      p.px(7, 23 + peck, beak);
      p.px(6, 21 + peck, P.ink);
      p.px(9, 21 + peck, P.ink);
    } else {
      p.rect(6, 22, 4, 3, dk);
    }
  });
}

function cat(spec) {
  const body = spec.coat ?? '#c98a4a', dk = shade(body, -0.28);
  return sheetFrom((p, dir, f) => {
    if (dir === 'left') {
      const lift = (i) => (f && (i + f) % 2 ? 1 : 0);
      for (const [x, i] of [[4, 0], [11, 1]]) p.rect(x, 27 - lift(i), 1, 3, body);
      p.rect(4, 24, 9, 4, body);
      for (const x of [6, 9]) p.vline(x, 24, 26, dk); // tabby stripes
      p.line(12, 24, 14, 20, body); // tail
      p.rect(1, 21, 5, 4, body);
      p.px(1, 20, body); p.px(4, 20, body); // ears
      p.px(2, 22, '#7ab04b'); // green eye
      return;
    }
    // sitting, tail curled round the paws
    p.ellipse(8, 26, 4, 3, body);
    p.rect(5, 19, 6, 5, body);
    p.px(5, 18, body); p.px(10, 18, body);
    p.hline(5, 11, 29, dk);
    if (dir === 'down') {
      p.px(6, 21, '#7ab04b'); p.px(9, 21, '#7ab04b');
      p.px(7, 22, P.ink); p.px(8, 22, P.ink);
      p.vline(8, 24, 27, shade(body, 0.2));
    } else {
      for (const x of [6, 8, 10]) p.vline(x, 24, 27, dk);
    }
  });
}

// A billy goat (caper): shaggy, with a beard and horns swept back. Stage II's
// "miracle" leaves one on Lucius's rope.
function goat(spec) {
  const body = spec.coat ?? '#e6dfd0', dk = shade(body, -0.24), horn = '#8a7a5a', hoof = '#3a302a';
  return sheetFrom((p, dir, f) => {
    const lift = (i) => (f && (i + f) % 2 ? 1 : 0);
    if (dir === 'left') {
      for (const [x, i] of [[4, 0], [6, 1], [11, 2], [13, 3]]) {
        p.rect(x, 26 - lift(i), 1, 4, i % 2 ? dk : body);
        p.px(x, 29 - lift(i), hoof);
      }
      p.rect(4, 21, 11, 6, body);
      p.hline(5, 13, 26, dk); // shaggy fringe
      p.rect(14, 19, 1, 3, dk); // tail up
      p.rect(1, 18, 5, 4, body); // head
      p.rect(0, 20, 2, 2, body);
      p.px(0, 20, P.ink); // nose
      p.px(3, 19, P.ink); // eye
      p.rect(1, 22, 2, 3, dk); // beard
      p.px(5, 17, horn); p.px(6, 16, horn); p.px(7, 16, horn); p.px(8, 17, horn); // horns swept back
      p.px(5, 19, dk); // ear
      return;
    }
    const back = dir === 'up';
    for (const [x, i] of [[5, 0], [10, 1]]) {
      p.rect(x, 26 - lift(i), 2, 4, body);
      p.hline(x, x + 1, 29 - lift(i), hoof);
    }
    p.rect(4, 21, 8, 6, body);
    p.hline(4, 11, 26, dk);
    p.px(5, 15, horn); p.px(4, 14, horn); p.px(10, 15, horn); p.px(11, 14, horn);
    if (back) {
      p.rect(5, 16, 6, 5, body);
      p.rect(7, 19, 2, 2, dk); // tail
    } else {
      p.rect(5, 16, 6, 6, body);
      p.px(4, 17, dk); p.px(11, 17, dk); // ears
      p.px(6, 18, P.ink);
      p.px(9, 18, P.ink);
      p.rect(7, 20, 2, 1, dk);
      p.rect(7, 22, 2, 2, dk); // beard
    }
  });
}

export const CREATURES = { dog, hen, cat, goat };
