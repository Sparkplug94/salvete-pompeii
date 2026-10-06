// Set dressing for Pompeii: market stalls, the Forum's measuring table and
// equestrian statues, scaffolding on the Temple of Jupiter, a snack bar,
// fishing nets, furniture for the houses. Also two Forum tiles: the temple
// front (Ϛ) and its steps (ϟ). Registers into the shared tables like
// romanArt.js does.

import { TILE_DEFS } from './tileArt.js';
import { PROP_DEFS } from './propArt.js';
import { shade } from './palette.js';
import { R } from './romanArt.js';

const SHADOW = 'rgba(28,18,34,0.22)';
const BRONZE = '#9a7a3a', BRONZE_HI = '#c9a457', VERDIGRIS = '#5f8f7a';
const two = [[0, 0], [1, 0]];

// ------------------------------------------------------------------ tiles ---

Object.assign(TILE_DEFS, {
  'Ϛ': {
    name: 'temple-front', solid: true,
    draw(p, c) {
      // the cella wall behind the columns: marble facing, a dark doorway in
      // the middle, the gable's shadow along the top
      p.rect(0, 0, 16, 16, R.marble);
      p.speckle(0, 0, 16, 16, [R.marbleDk], 0.05, c.rand);
      const top = c.n(0, -1) !== 'Ϛ';
      if (top) { p.rect(0, 0, 16, 4, R.travertineLine); p.hline(0, 15, 4, R.marbleDk); p.hline(0, 15, 1, R.marble); }
      else { p.hline(0, 15, 15, R.marbleDk); }
      if (c.tx % 2 === 0) p.vline(0, top ? 5 : 0, 15, R.marbleDk);
      const door = c.tx === 14 || c.tx === 15;
      if (door && !top) { p.rect(c.tx === 14 ? 6 : 0, 2, 10, 14, '#2a1e18'); p.rect(c.tx === 14 ? 6 : 0, 2, 10, 2, R.tufaDk); }
      if (door && top) { p.rect(c.tx === 14 ? 6 : 0, 10, 10, 6, '#2a1e18'); }
    },
  },
  'ϟ': {
    name: 'temple-steps', surface: 'stone',
    draw(p, c) {
      p.rect(0, 0, 16, 16, R.travertine);
      for (const y of [0, 5, 10]) { p.hline(0, 15, y, R.marble); p.hline(0, 15, y + 4, R.travertineLine); }
      if (c.rand() < 0.3) p.px(3 + Math.floor(c.rand() * 10), 7, R.travertineLine);
    },
  },
});

// ------------------------------------------------------------------ props ---

function awning(p, col, w) {
  const dk = shade(col, -0.2);
  p.vline(2, 4, 25, R.woodDk);
  p.vline(w - 3, 4, 25, R.woodDk);
  p.rect(0, 2, w, 5, col);
  for (let x = 0; x < w; x += 6) p.rect(x, 2, 3, 5, '#efe6d2');
  for (let x = 1; x < w; x += 3) p.px(x, 7, dk); // scalloped edge
}

const STALL_GOODS = [
  (p) => { // fruit and vegetables
    const cols = ['#d65a3a', '#e8b23c', '#6f9a3a', '#8a3f6e', '#e07a30'];
    for (let i = 0; i < 9; i++) p.circle(5 + i * 3, 15 - (i % 2), 2, cols[i % cols.length]);
    p.rect(22, 11, 6, 4, '#b8894a');
    p.circle(25, 10, 2, '#6f9a3a');
  },
  (p) => { // fish on a bed of leaves
    p.rect(3, 13, 26, 3, '#4a7a3a');
    for (let i = 0; i < 5; i++) {
      const x = 4 + i * 5;
      p.ellipse(x + 2, 14 - (i % 2), 3, 1, '#b9c3cc');
      p.px(x - 1, 14 - (i % 2), '#8a96a0');
      p.px(x + 4, 14 - (i % 2), '#1c1622');
    }
  },
  (p) => { // cooking pots and oil lamps
    for (const [x, r, col] of [[7, 4, '#b5653f'], [16, 3, '#c97a4a'], [24, 4, '#9c5233']]) {
      p.ellipse(x, 13, r, r - 1, col);
      p.hline(x - r + 1, x + r - 1, 10, shade(col, 0.2));
    }
    for (const x of [11, 20]) { p.ellipse(x, 15, 2, 1, '#d9b56a'); p.px(x + 2, 15, '#d9b56a'); }
  },
];

Object.assign(PROP_DEFS, {
  mensa: { // the mensa ponderaria: official measures cut into a stone table
    w: 32, h: 20, ox: 0, foot: two, outline: true,
    draw(p) {
      p.rect(4, 12, 4, 8, R.tufaDk);
      p.rect(24, 12, 4, 8, R.tufaDk);
      p.rect(1, 4, 30, 9, R.travertine);
      p.hline(1, 30, 4, R.marble);
      p.hline(1, 30, 12, R.travertineLine);
      for (const [x, r] of [[6, 3], [13, 2], [19, 3], [26, 2]]) {
        p.ellipse(x, 8, r, 2, R.travertineLine);
        p.ellipse(x, 8, r - 1, 1, '#5a4a3a');
      }
    },
    shadow: (p) => p.rect(2, 18, 28, 2, SHADOW),
  },
  equestrian: { // a bronze rider on a tall base
    w: 32, h: 52, ox: 0, foot: two, outline: true, variants: 2,
    draw(p, rand) {
      const marble = rand() < 0.5;
      const body = marble ? R.marbleDk : VERDIGRIS, hi = marble ? R.marble : shade(VERDIGRIS, 0.2), dk = marble ? R.travertineLine : shade(VERDIGRIS, -0.25);
      p.rect(2, 30, 28, 22, R.travertine);
      p.hline(2, 29, 30, R.marble);
      p.rect(1, 28, 30, 3, R.marbleDk);
      for (const y of [38, 41, 44]) p.hline(7, 24, y, R.travertineLine); // the inscription
      // the horse, walking left, one foreleg raised
      p.rect(8, 16, 16, 7, body);
      p.hline(9, 22, 16, hi);
      p.rect(9, 22, 2, 6, dk);
      p.rect(20, 22, 2, 6, dk);
      p.rect(23, 22, 2, 6, body);
      p.line(10, 22, 7, 24, body); // raised foreleg
      p.rect(4, 10, 5, 8, body); // neck and head
      p.rect(2, 12, 3, 4, body);
      p.px(5, 12, '#1c1622');
      p.rect(23, 16, 2, 7, dk); // tail
      // the rider, arm raised
      p.rect(13, 8, 5, 9, hi);
      p.circle(15, 5, 2, hi);
      p.line(13, 9, 10, 4, hi);
      p.rect(14, 15, 4, 4, body); // cloak over the horse's back
    },
    shadow: (p) => p.rect(2, 50, 28, 2, SHADOW),
  },
  scaffold: { // poles, planks and a ladder against the Temple of Jupiter
    w: 24, h: 52, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      for (const x of [1, 21]) { p.vline(x, 4, 51, R.woodDk); p.vline(x + 1, 4, 51, R.wood); }
      for (const y of [10, 28]) { p.rect(0, y, 24, 3, R.woodHi); p.hline(0, 23, y + 3, R.woodDk); }
      p.line(2, 10, 21, 28, R.wood); // cross-brace
      for (let y = 34; y < 52; y += 4) p.hline(13, 17, y, R.woodHi); // the ladder
      p.vline(13, 31, 51, R.woodDk);
      p.vline(17, 31, 51, R.woodDk);
      p.rect(15, 5, 5, 5, '#8a7a6a'); // a bucket of mortar
      p.hline(15, 19, 5, '#c9c0b1');
      p.rect(4, 23, 8, 5, R.marble); // a new block, waiting
      p.hline(4, 11, 23, '#fbf5ef');
    },
    shadow: (p) => p.rect(0, 50, 24, 2, SHADOW),
  },
  album: { // a whitewashed notice board on a stand
    w: 32, h: 34, ox: 0, foot: two, outline: true,
    draw(p, rand) {
      p.vline(3, 20, 33, R.woodDk);
      p.vline(28, 20, 33, R.woodDk);
      p.rect(0, 2, 32, 21, R.wood);
      p.rect(2, 4, 28, 17, R.plaster);
      p.hline(4, 27, 6, R.red);
      p.hline(7, 24, 7, R.red);
      for (let y = 10; y < 20; y += 2) {
        const w = 8 + Math.floor(rand() * 16);
        p.hline(4, 4 + w, y, y % 4 ? '#2a2224' : R.red);
      }
    },
    shadow: (p) => p.rect(2, 32, 28, 2, SHADOW),
  },
  mensaArgentaria: { // the money changer's table: coin stacks and a balance
    w: 32, h: 22, ox: 0, foot: two, outline: true,
    draw(p) {
      p.rect(3, 12, 2, 10, R.woodDk);
      p.rect(27, 12, 2, 10, R.woodDk);
      p.rect(0, 8, 32, 5, R.wood);
      p.hline(0, 31, 8, R.woodHi);
      for (const [x, n, col] of [[5, 4, '#c9a457'], [9, 3, '#c9c0b1'], [13, 5, '#b5653f']]) {
        for (let i = 0; i < n; i++) p.hline(x, x + 2, 7 - i, i % 2 ? shade(col, -0.15) : col);
      }
      p.vline(23, 0, 7, BRONZE); // the balance
      p.hline(18, 28, 1, BRONZE);
      p.hline(17, 19, 4, BRONZE_HI);
      p.hline(27, 29, 5, BRONZE_HI);
      p.px(18, 3, BRONZE); p.px(28, 3, BRONZE);
    },
    shadow: (p) => p.rect(1, 20, 30, 2, SHADOW),
  },
  thermopolium: { // a snack-bar counter with jars sunk into the marble
    w: 32, h: 22, ox: 0, foot: two, outline: true,
    draw(p) {
      p.rect(0, 6, 32, 16, R.plaster);
      p.rect(0, 2, 32, 5, R.marble);
      p.hline(0, 31, 6, R.marbleDk);
      for (const x of [6, 16, 26]) { p.ellipse(x, 4, 3, 1, '#5a3a24'); p.hline(x - 2, x + 2, 3, '#b5653f'); }
      // the painted front: chips of coloured marble, and a red panel
      for (let i = 0; i < 18; i++) p.px(2 + ((i * 7) % 28), 9 + ((i * 5) % 11), ['#a8332b', '#d8a542', '#5f8f7a'][i % 3]);
      p.rect(11, 10, 10, 8, R.red);
      p.rect(13, 12, 6, 4, R.ochre);
    },
  },
  ladder: {
    w: 16, h: 40, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      p.vline(3, 0, 39, R.woodDk);
      p.vline(12, 0, 39, R.woodDk);
      for (let y = 3; y < 40; y += 5) p.hline(4, 11, y, R.woodHi);
    },
  },
  nets: { // fishing nets drying on poles
    w: 32, h: 30, ox: 0, foot: two, outline: true,
    draw(p) {
      p.vline(2, 2, 29, R.woodDk);
      p.vline(29, 2, 29, R.woodDk);
      p.hline(2, 29, 3, R.wood);
      const net = '#7a6a4a';
      for (let x = 3; x < 29; x += 3) p.line(x, 4, x + 1, 22 + ((x * 3) % 5), net);
      for (let y = 7; y < 24; y += 4) p.hline(3, 28, y + ((y >> 2) % 2), net);
      for (const x of [6, 14, 22]) p.circle(x, 24 + (x % 3), 1, '#e2b84f'); // cork floats
    },
    shadow: (p) => p.rect(2, 28, 28, 2, SHADOW),
  },
  fishCrate: {
    w: 16, h: 14, ox: 0, foot: [[0, 0]], outline: true, variants: 2,
    draw(p, rand) {
      p.rect(1, 4, 14, 10, R.wood);
      p.hline(1, 14, 4, R.woodHi);
      p.hline(1, 14, 9, R.woodDk);
      const silver = rand() < 0.5;
      for (const x of [3, 7, 11]) {
        p.ellipse(x + 1, 3, 2, 1, silver ? '#b9c3cc' : '#c96a4a');
        p.px(x + 3, 3, '#1c1622');
      }
    },
    shadow: (p) => p.rect(1, 13, 14, 1, SHADOW),
  },
  anchor: {
    w: 16, h: 18, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      p.vline(8, 1, 15, '#5a5a62');
      p.vline(7, 1, 15, '#7a7a84');
      p.rect(3, 2, 10, 2, '#8a8a8a'); // the lead stock
      p.line(2, 12, 7, 16, '#5a5a62');
      p.line(14, 12, 9, 16, '#5a5a62');
      p.circle(8, 0, 1, '#5a5a62');
      p.rect(9, 6, 5, 3, '#b8964a'); // coiled rope
    },
    shadow: (p) => p.ellipse(8, 17, 6, 1, SHADOW),
  },
  rope: {
    w: 16, h: 10, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      p.ellipse(8, 6, 6, 3, R.straw);
      p.ellipse(8, 6, 4, 2, R.strawDk);
      p.ellipse(8, 6, 2, 1, R.straw);
      p.line(13, 6, 15, 9, R.strawDk);
    },
  },
  arma: { // an old soldier's kit on a wooden stand
    w: 16, h: 30, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      p.vline(8, 4, 29, R.woodDk);
      p.hline(4, 12, 28, R.woodDk);
      p.rect(4, 1, 9, 5, BRONZE); // helmet, dented
      p.hline(5, 11, 1, BRONZE_HI);
      p.px(9, 3, shade(BRONZE, -0.3));
      p.rect(2, 9, 12, 14, '#7c2420'); // shield, faded
      p.rect(3, 10, 10, 12, '#9a3a30');
      p.circle(8, 16, 2, BRONZE);
      p.line(13, 8, 13, 22, '#9aa3ad'); // the gladius, in its scabbard
      p.px(13, 7, BRONZE_HI);
    },
    shadow: (p) => p.rect(3, 29, 10, 1, SHADOW),
  },
  arca: { // a strongbox, iron-bound, bolted to the floor
    w: 16, h: 18, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      p.rect(1, 5, 14, 12, R.woodDk);
      p.rect(1, 3, 14, 4, R.wood);
      for (const x of [3, 12]) p.vline(x, 3, 16, '#5a5a62');
      p.hline(1, 14, 10, '#5a5a62');
      p.rect(6, 8, 4, 4, '#c9a457'); // the lock
      p.px(7, 10, '#1c1622');
      for (const x of [2, 13]) p.px(x, 16, '#8a8a8a'); // the bolts
    },
    shadow: (p) => p.rect(1, 17, 14, 1, SHADOW),
  },
  brazier: { // a bronze tripod brazier, cold
    w: 16, h: 20, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      p.line(3, 19, 6, 10, BRONZE);
      p.line(13, 19, 10, 10, BRONZE);
      p.vline(8, 10, 19, BRONZE);
      p.ellipse(8, 8, 6, 3, BRONZE);
      p.ellipse(8, 7, 5, 2, '#8a8a8a'); // ash, no embers
      p.hline(4, 12, 9, BRONZE_HI);
    },
  },
  couch: { // a dining couch with cushions
    w: 32, h: 20, ox: 0, foot: two, outline: true,
    draw(p) {
      for (const x of [2, 28]) p.rect(x, 12, 2, 8, BRONZE);
      p.rect(0, 8, 32, 5, R.wood);
      p.rect(1, 5, 30, 4, '#7d5aa6');
      p.rect(0, 1, 4, 8, R.woodHi); // the headrest
      p.rect(4, 3, 6, 3, '#e2b84f');
      p.hline(1, 30, 5, shade('#7d5aa6', 0.2));
    },
    shadow: (p) => p.rect(1, 19, 30, 1, SHADOW),
  },
  sacks: {
    w: 16, h: 16, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      for (const [x, y] of [[1, 6], [8, 7], [4, 2]]) {
        p.ellipse(x + 3, y + 4, 4, 4, '#d9cdb5');
        p.hline(x + 1, x + 5, y + 1, '#b8ae9a');
        p.px(x + 3, y, '#8a7a5a');
      }
      p.px(12, 14, '#fbf5ef'); p.px(13, 15, '#fbf5ef'); // spilled flour
    },
  },
  hearth: { // a masonry cooking bench with a pot on a grill
    w: 16, h: 24, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      p.rect(0, 10, 16, 14, R.tufa);
      p.hline(0, 15, 10, R.plaster);
      p.rect(4, 15, 8, 7, '#2a1a14'); // the wood store underneath
      p.rect(5, 18, 6, 2, R.wood);
      p.ellipse(8, 6, 5, 4, '#3a3230');
      p.hline(4, 12, 3, '#5a5250');
      p.px(7, 0, '#c9c0b1'); p.px(9, 1, '#c9c0b1'); // steam
    },
  },
  bench: { // a stone bench
    w: 32, h: 14, ox: 0, foot: two, outline: true,
    draw(p) {
      p.rect(3, 8, 4, 6, R.tufaDk);
      p.rect(25, 8, 4, 6, R.tufaDk);
      p.rect(0, 4, 32, 5, R.tufa);
      p.hline(0, 31, 4, shade(R.tufa, 0.15));
    },
  },
});

// Market stalls under striped awnings: stallFruit, stallFish, stallPots.
const STALLS = { stallFruit: [0, '#a8332b'], stallFish: [1, '#3f6f8a'], stallPots: [2, '#5f8f6b'] };
for (const [type, [goods, col]] of Object.entries(STALLS)) {
  PROP_DEFS[type] = {
    w: 32, h: 30, ox: 0, foot: two, outline: true,
    draw(p) {
      awning(p, col, 32);
      p.rect(1, 17, 30, 3, R.wood);
      p.hline(1, 30, 17, R.woodHi);
      p.rect(3, 20, 2, 8, R.woodDk);
      p.rect(27, 20, 2, 8, R.woodDk);
      STALL_GOODS[goods](p);
    },
    shadow: (p) => p.rect(2, 28, 28, 2, SHADOW),
  };
}

// Statues on plinths for the Forum, each telling its own story (the plain
// 'shrine' prop in romanArt.js is the generic one).
function plinth(p) {
  p.rect(2, 26, 12, 14, R.travertine);
  p.hline(2, 13, 26, R.marble);
  p.rect(1, 24, 14, 3, R.marbleDk);
  for (const y of [30, 32, 34]) p.hline(4, 11, y, R.travertineLine);
}
function togate(p, body, hi, dk) {
  p.rect(5, 8, 6, 16, body); // toga to the ankles
  p.line(5, 9, 10, 18, dk); // the sweep of the fold
  p.line(5, 12, 9, 22, hi);
  p.circle(8, 5, 2, body);
  p.px(7, 4, hi);
  p.rect(4, 10, 2, 7, body); // arm in the fold
  p.rect(10, 9, 3, 2, body); // right arm forward
  p.px(13, 9, hi);
}
Object.assign(PROP_DEFS, {
  statueGarland: {
    w: 16, h: 40, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      plinth(p);
      togate(p, R.marbleDk, R.marble, R.travertineLine);
      for (let i = 0; i < 7; i++) p.px(5 + i, 9 + (i % 3 === 1 ? 2 : i % 3), i % 2 ? '#c8352c' : '#4a7a3a'); // the Hilaria garland
    },
  },
  statueDonor: {
    w: 16, h: 40, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      plinth(p);
      for (const y of [28, 36]) p.hline(3, 12, y, R.red); // painted letters, very large
      togate(p, R.marbleDk, R.marble, R.travertineLine);
      p.rect(11, 8, 2, 2, '#e2b84f'); // holding out a purse
    },
  },
  statueBronze: {
    w: 16, h: 40, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      plinth(p);
      togate(p, VERDIGRIS, shade(VERDIGRIS, 0.22), shade(VERDIGRIS, -0.25));
      p.px(8, 4, BRONZE_HI);
    },
  },
  statueEmperor: { // armoured, arm raised, a laurel wreath and (today) a moustache
    w: 16, h: 40, ox: 0, foot: [[0, 0]], outline: true,
    draw(p) {
      plinth(p);
      const m = R.marbleDk, hi = R.marble;
      p.rect(5, 9, 6, 7, m); // cuirass
      p.hline(5, 10, 11, hi);
      p.hline(5, 10, 13, R.travertineLine);
      for (const x of [5, 7, 9]) p.vline(x, 16, 19, m); // leather straps
      p.rect(6, 19, 2, 5, m);
      p.rect(9, 19, 2, 5, m);
      p.rect(3, 9, 2, 7, '#a8332b'); // a painted cloak
      p.line(11, 9, 13, 2, m); // the raised arm
      p.px(13, 1, hi);
      p.circle(8, 5, 2, m);
      p.hline(6, 10, 3, '#4a7a3a'); // laurel
      p.hline(7, 9, 7, '#2a2224'); // the charcoal moustache
    },
  },
});
