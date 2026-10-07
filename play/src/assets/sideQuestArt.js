// Gradus II town side quests (story/sideQuests.js): their people, a bronze
// pot you can pick up, the sundial in the Stabian Baths, and the counter of
// Scaurus's garum shop. Registers into the shared tables like romanCast.js
// and romanProps.js do.

import { CHARACTERS } from './spriteGen.js';
import { CREATURES } from './romanGear.js';
import { PROP_DEFS } from './propArt.js';
import { Painter, makeCanvas, flipH } from './painter.js';
import { P, shade } from './palette.js';
import { R as C } from './romanArt.js';

const SANDAL = '#6b4a2b';
const T = (top, extra = {}) => ({ top, topStyle: 'tunic', accent: '#5a3a24', bottom: top, bottomStyle: 'tunic', shoes: SANDAL, ...extra });
const R = (top, extra = {}) => ({ top, topStyle: 'tunic', accent: '#e2b84f', bottom: top, bottomStyle: 'robe', shoes: SANDAL, ...extra });

Object.assign(CHARACTERS, {
  // Felix, whose bronze pot has gone (invented; the notice is real)
  tabernarius: { skin: P.skin1, hair: P.hairGrey, hairStyle: 'bald', blush: false, ...T('#b5653f', { accent: '#5a3a24' }), topStyle: 'apron' },
  // Primus, the slave who lets the Arriana Polliana block (CIL IV 138)
  primus: { skin: P.skin3, hair: P.hairBlack, hairStyle: 'short', blush: false, ...T('#c9bfa8', { accent: '#7a5a3a' }), tablet: true },
  // Successus the weaver and Iris the innkeeper's maid (CIL IV 8258–8259)
  successus: { skin: P.skin2, hair: P.hairBrown, hairStyle: 'curls', ...T('#5a7aa8', { accent: '#e2b84f' }) },
  iris: { skin: P.skin1, hair: P.hairAuburn, hairStyle: 'ponytail', ...R('#c97a8a', { accent: '#efe2bd' }), topStyle: 'apron' },
  // the Stabian Baths: the attendant who minds the clothes, a big bather in
  // a stolen tunic, and the slave who reads the sundial
  capsarius: { skin: P.skin2, hair: P.hairBlack, hairStyle: 'bald', blush: false, ...T('#e9e1d0', { accent: '#8a7a5a' }) },
  furBalnearius: { skin: P.skin1, hair: P.hairBrown, hairStyle: 'short', beard: true, blush: true, ...T('#a8332b', { accent: '#7c2420' }) },
  horarius: { skin: P.skin3, hair: P.hairGrey, hairStyle: 'short', blush: false, ...T('#8a9a6a', { accent: '#5a4a3a' }), scroll: true },
  athleta1: { skin: P.skin3, hair: P.hairBlack, hairStyle: 'short', blush: false, ...T('#d9cdb5', { accent: '#8a7a5a' }) },
  athleta2: { skin: P.skin1, hair: P.hairAuburn, hairStyle: 'spiky', blush: true, ...T('#9ab0c4', { accent: '#5a7a9a' }) },
  // Scaurus's shop manager (invented)
  institor: { skin: P.skin2, hair: P.hairBlack, hairStyle: 'spiky', blush: false, ...T('#3f6f8a', { accent: '#c9a46a' }), topStyle: 'apron', satchel: '#6b4a2b' },
  // the pot itself: an "npc" so it can be picked up (it vanishes from the map)
  urna: { kind: 'urna' },
});

// A sprite sheet from one drawing (as romanGear.js does for the animals).
function sheetFrom(drawOne) {
  const FW = 16, FH = 32;
  const sheet = makeCanvas(FW * 3, FH * 4);
  const sctx = sheet.getContext('2d');
  ['down', 'up', 'left'].forEach((dir, d) => {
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

const BRONZE = '#9a7a3a', BRONZE_HI = '#c9a457', VERDIGRIS = '#5f8f7a';

// A bronze pot on the quay, with fish heads in it. It doesn't move.
CREATURES.urna = () => sheetFrom((p) => {
  p.ellipse(8, 25, 6, 5, BRONZE);
  p.ellipse(7, 23, 3, 2, BRONZE_HI);
  p.hline(3, 13, 20, shade(BRONZE, -0.2));
  p.ellipse(8, 20, 5, 1, '#3a2a1a');
  p.px(2, 21, BRONZE); p.px(1, 22, BRONZE); p.px(14, 21, BRONZE); p.px(15, 22, BRONZE); // handles
  p.px(6, 19, '#b9c3cc'); p.px(10, 19, '#b9c3cc'); // fish heads
  p.px(11, 27, VERDIGRIS); p.px(5, 28, VERDIGRIS);
});

Object.assign(PROP_DEFS, {
  // The sundial of the Stabian Baths: a stone bowl on a pedestal, the hour
  // lines scored inside it, and the shadow of the pointer.
  solarium: {
    w: 16, h: 28, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      p.rect(4, 14, 8, 13, C.travertine);
      p.vline(4, 14, 26, C.travertineLine);
      p.rect(2, 24, 12, 3, C.travertineB);
      p.rect(1, 6, 14, 8, C.marble);
      p.ellipse(8, 9, 6, 3, C.marbleDk);
      for (const x of [4, 6, 8, 10, 12]) p.vline(x, 8, 11, C.travertineLine);
      p.line(8, 7, 11, 10, '#2a2224'); // the gnomon's shadow
      p.px(8, 6, BRONZE_HI);
    },
    shadow: (p) => p.rect(2, 26, 12, 2, 'rgba(28,18,34,0.22)'),
  },
  // Scaurus's counter: the labelled jars (urcei) of garum.
  garumJars: {
    w: 32, h: 26, ox: 0, foot: [[0, 0], [1, 0]], outline: true,
    draw(p) {
      p.rect(0, 14, 32, 12, C.wood);
      p.hline(0, 31, 14, C.woodHi);
      for (const [x, h] of [[5, 11], [12, 12], [19, 11], [26, 12]]) {
        p.rect(x - 2, 14 - h + 2, 5, h - 2, '#c98a4a');
        p.rect(x - 1, 14 - h, 3, 2, '#b5653f');
        p.px(x + 3, 14 - h + 3, '#b5653f'); // the handle
        p.rect(x - 1, 14 - h + 5, 3, 3, C.marble); // the painted label
        p.px(x, 14 - h + 6, C.red);
      }
      for (let x = 2; x < 30; x += 4) p.px(x, 20, C.woodDk);
    },
    shadow: (p) => p.rect(1, 24, 30, 2, 'rgba(28,18,34,0.22)'),
  },
});
