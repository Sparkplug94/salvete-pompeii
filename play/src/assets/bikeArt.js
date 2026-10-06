// Shared bikes (共享单车): the bike drawn under a rider in each direction
// (two pedalling frames), and the 'bikeRack' prop — a row of parked bikes
// by a 停车点 (parking spot) sign. Registers the prop into PROP_DEFS.

import { Painter } from './painter.js';
import { PROP_DEFS } from './propArt.js';
import { P } from './palette.js';

const FRAME = '#2b9a8d';
const FRAME_DK = '#1f6f66';
const TIRE = '#2b1d2a';
const DISC = '#8a929a';
const DISC_HI = '#b9bfc6';
const BASKET = '#5a6470';
const SEAT = '#3a2f45';
const SHADOW = 'rgba(28,18,34,0.22)';

// Side view, facing right, 24 × 15 px; mirrored for left.
function side(p, k, flip) {
  const X = (x) => (flip ? 23 - x : x);
  const line = (x0, y0, x1, y1, c) => p.line(X(x0), y0, X(x1), y1, c);
  const rect = (x, y, w, h, c) => p.rect(flip ? 24 - x - w : x, y, w, h, c);
  // solid three-spoke wheels, as on most shared bikes
  for (const cx of [5, 18]) {
    p.circle(X(cx), 10, 4, TIRE);
    p.circle(X(cx), 10, 3, DISC);
    const a = (k ? 0.5 : 0) + (cx === 18 ? 0.3 : 0);
    for (let s = 0; s < 3; s++) {
      const ang = a + (s * Math.PI * 2) / 3;
      p.px(X(cx + Math.round(Math.cos(ang) * 2)), 10 + Math.round(Math.sin(ang) * 2), DISC_HI);
    }
    p.px(X(cx), 10, TIRE);
  }
  // mudguard, frame, seat, bars, basket
  line(2, 5, 7, 5, FRAME_DK);
  line(5, 10, 9, 4, FRAME);
  line(9, 4, 12, 10, FRAME);
  line(5, 10, 12, 10, FRAME_DK);
  line(12, 10, 16, 3, FRAME);
  line(16, 3, 18, 10, FRAME);
  rect(7, 2, 5, 2, SEAT);
  line(16, 3, 15, 0, P.steelDk);
  rect(13, 0, 4, 1, TIRE);
  rect(18, 2, 5, 4, BASKET);
  rect(19, 3, 3, 2, '#8a929a');
  // crank and pedal
  rect(11, 9, 3, 3, TIRE);
  rect(k ? 9 : 12, k ? 12 : 7, 3, 1, TIRE);
  // rear reflector
  rect(1, 6, 1, 2, '#d63c3a');
}

// Head-on (facing down): front wheel, handlebars and basket in front of the rider.
function front(p, k) {
  p.rect(7, 9, 2, 6, TIRE);
  p.rect(7, 8, 2, 1, FRAME);
  p.rect(4, 5, 8, 4, BASKET);
  p.rect(5, 6, 6, 2, '#8a929a');
  p.rect(7, 9, 2, 1, '#ffe6a0');
  p.rect(1, 4, 14, 1, TIRE);
  p.rect(0, 4, 2, 2, SEAT);
  p.rect(14, 4, 2, 2, SEAT);
  p.rect(k ? 3 : 11, 12, 2, 1, TIRE);
}

// From behind (facing up): rear wheel, mudguard and reflector.
function back(p, k) {
  p.rect(7, 9, 2, 6, TIRE);
  p.rect(6, 7, 4, 2, FRAME);
  p.rect(7, 9, 2, 1, '#d63c3a');
  p.rect(1, 3, 2, 1, TIRE);
  p.rect(13, 3, 2, 1, TIRE);
  p.rect(k ? 4 : 10, 12, 2, 1, TIRE);
}

const cache = new Map();
// The bike for a rider at (x, y) (the actor's tile position in screen px).
export function bikeSprite(dir, k) {
  const key = `${dir}${k}`;
  if (cache.has(key)) return cache.get(key);
  let spr;
  if (dir === 'left' || dir === 'right') {
    const p = new Painter(24, 15);
    side(p, k, dir === 'left');
    spr = { canvas: p.canvas, dx: -4, dy: 1 };
  } else {
    const p = new Painter(16, 16);
    if (dir === 'down') front(p, k);
    else back(p, k);
    spr = { canvas: p.canvas, dx: 0, dy: 0 };
  }
  cache.set(key, spr);
  return spr;
}

// A row of parked shared bikes with a 停车点 sign — interacting with it
// unlocks one (see WorldScene.toggleBike).
Object.assign(PROP_DEFS, {
  bikeRack: {
    w: 48, h: 26, ox: 0, foot: [[0, 0], [1, 0], [2, 0]], outline: true,
    draw(p) {
      // painted parking box
      p.rect(0, 22, 48, 3, '#fbf5ef');
      p.rect(0, 16, 1, 9, '#fbf5ef');
      p.rect(47, 16, 1, 9, '#fbf5ef');
      // three bikes side by side, seen from the side, slightly staggered
      for (const [ox, oy] of [[1, 9], [13, 10], [25, 9]]) {
        const q = new Painter(24, 15);
        side(q, 0, false);
        p.ctx.drawImage(q.canvas, ox, oy);
      }
      // sign post
      p.rect(41, 2, 2, 20, P.steelDk);
      p.rect(37, 0, 10, 8, '#2b9a8d');
      p.rect(38, 1, 8, 6, '#fbf5ef');
      p.rect(39, 2, 6, 1, '#2b9a8d');
      p.rect(39, 4, 6, 1, '#2b9a8d');
    },
    shadow: (p) => p.rect(0, 24, 48, 2, SHADOW),
    labels: [{ text: 'P', x: 38, y: 1, w: 8, h: 6, color: '#2b9a8d' }],
  },
});
