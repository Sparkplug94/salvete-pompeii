// Gradus II side lines (story/sideLines.js): their people, and Lesbia's
// sparrow, and Sabinus's kneading trough. Registers into the shared tables
// like sideQuestArt.js does.

import { CHARACTERS } from './spriteGen.js';
import { CREATURES } from './romanGear.js';
import { PROP_DEFS } from './propArt.js';
import { Painter, makeCanvas, flipH } from './painter.js';
import { P } from './palette.js';
import { R as C } from './romanArt.js';

const SANDAL = '#6b4a2b';
const T = (top, extra = {}) => ({ top, topStyle: 'tunic', accent: '#5a3a24', bottom: top, bottomStyle: 'tunic', shoes: SANDAL, ...extra });
const R = (top, extra = {}) => ({ top, topStyle: 'tunic', accent: '#e2b84f', bottom: top, bottomStyle: 'robe', shoes: SANDAL, ...extra });

Object.assign(CHARACTERS, {
  // Aemilius Celer, sign painter (CIL IV 3884): whitewash on his apron
  celer: { skin: P.skin2, hair: P.hairBrown, hairStyle: 'short', blush: false, ...T('#d9cdb5', { accent: '#a8332b' }), topStyle: 'apron', satchel: '#a8332b' },
  // Celadus the Thracian (CIL IV 4397): bare arms, short kilt
  celadus: { skin: P.skin2, hair: P.hairBlack, hairStyle: 'curls', beard: true, blush: true, top: '#8a3a2b', topStyle: 'tank', accent: '#e2b84f', bottom: '#c9a46a', bottomStyle: 'shorts', shoes: SANDAL },
  // Publius, the young poet, in a carefully crumpled toga, with his Catullus
  publius: { skin: P.skin1, hair: P.hairAuburn, hairStyle: 'curls', blush: true, top: '#efe8d8', topStyle: 'toga', accent: '#b8aa8a', bottom: '#efe8d8', bottomStyle: 'robe', shoes: SANDAL, scroll: true },
  // a stallholder in the Macellum
  macellarius: { skin: P.skin3, hair: P.hairGrey, hairStyle: 'bald', blush: false, ...T('#6f8a5a', { accent: '#e9e1d0' }), topStyle: 'apron' },
  // the auction-day boy, in one of his own hats
  puerPilleus: { skin: P.skin2, hair: P.hairBlack, hairStyle: 'spiky', ...T('#c9773a'), hat: 'petasus', hatColor: '#d8b45a' },
  // Sabinus's wife, floury and nervous
  uxorSabini: { skin: P.skin1, hair: P.hairBrown, hairStyle: 'bun', ...R('#b8865a', { accent: '#efe2bd' }), topStyle: 'apron' },
  // Lesbia's sparrow: an "npc", so it can be caught (it vanishes)
  passer: { kind: 'passer' },
});

// A sprite sheet from one drawing (as sideQuestArt.js does).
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

const BROWN = '#8a6a48', BROWN_DK = '#5a4230', BREAST = '#c9b08a', THREAD = '#c0392b';

// A small brown sparrow with a red thread on one leg; it hops (frame 1).
CREATURES.passer = () => sheetFrom((p, dir, f) => {
  const y = f === 1 ? -1 : 0;
  p.ellipse(8, 25 + y, 4, 3, BROWN);
  p.ellipse(8, 26 + y, 3, 2, BREAST);
  p.ellipse(dir === 'left' ? 5 : 10, 22 + y, 2, 2, BROWN_DK);
  p.px(dir === 'left' ? 4 : 11, 21 + y, '#1e1a1a'); // eye
  p.px(dir === 'left' ? 3 : 12, 22 + y, '#d8a040'); // beak
  p.hline(dir === 'left' ? 10 : 3, dir === 'left' ? 13 : 6, 24 + y, BROWN_DK); // tail
  p.vline(7, 28 + y, 29, BROWN_DK);
  p.vline(9, 28 + y, 29, BROWN_DK);
  p.px(9, 29, THREAD);
});

// Sabinus's kneading trough (alveus): a long wooden box on legs, with room
// underneath for someone who shouldn't be there.
Object.assign(PROP_DEFS, {
  alveus: {
    w: 32, h: 18, ox: 0, foot: [[0, 0], [1, 0]], outline: true,
    draw(p) {
      p.rect(1, 2, 30, 8, C.wood);
      p.hline(1, 30, 2, C.woodHi);
      p.rect(3, 3, 26, 3, '#efe2bd'); // dough
      for (const x of [3, 28]) p.vline(x, 10, 17, C.woodDk);
      p.rect(5, 11, 22, 6, '#2a2224'); // the dark gap underneath
      p.hline(12, 14, 15, P.skin1); // fingers
    },
    shadow: (p) => p.rect(1, 16, 30, 2, 'rgba(28,18,34,0.22)'),
  },
});
