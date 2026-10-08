// Encounter backdrop for the Mārcus side line: a tavern inside (Salvius's,
// and Hedone's bar seen from the counter): a painted wall, a shelf of
// amphorae, a lamp, and a counter with jars sunk into it.

import { ROMAN_PLATFORM, EXTRA_BACKDROPS } from './romanBackdrops.js';

function rect(ctx, x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

ROMAN_PLATFORM.taberna = ['#5a3324', '#7c4a34'];

EXTRA_BACKDROPS.taberna = (ctx, W, H, floorY) => {
  // the wall: red panels over a black dado
  rect(ctx, 0, 0, W, floorY, '#8a2a24');
  for (let x = 6; x < W; x += 64) {
    rect(ctx, x, 10, 52, floorY - 34, '#a8332b');
    rect(ctx, x + 2, 12, 48, 1, '#d8a542');
  }
  rect(ctx, 0, floorY - 18, W, 18, '#2a2224');
  rect(ctx, 0, floorY - 18, W, 1, '#d8a542');
  // a shelf of amphorae
  const sy = Math.round(floorY * 0.42);
  rect(ctx, Math.round(W * 0.55), sy, Math.round(W * 0.4), 3, '#5a3b22');
  for (let i = 0; i < 6; i++) {
    const ax = Math.round(W * 0.57) + i * 11;
    rect(ctx, ax, sy - 16, 6, 14, '#b5653f');
    rect(ctx, ax + 2, sy - 20, 2, 4, '#9a4f30');
  }
  // the counter, with three jars sunk into its marble top
  const cx = Math.round(W * 0.06), cw = Math.round(W * 0.34);
  rect(ctx, cx, floorY - 26, cw, 26, '#ece2cf');
  rect(ctx, cx, floorY - 30, cw, 5, '#f4f0e8');
  for (let k = 0; k < 3; k++) rect(ctx, cx + 8 + k * Math.round(cw / 3.2), floorY - 29, 10, 3, '#5a3a24');
  rect(ctx, cx + 10, floorY - 18, cw - 20, 10, '#a8332b');
  // lamplight
  const g = ctx.createRadialGradient(W * 0.45, floorY * 0.3, 2, W * 0.45, floorY * 0.3, 120);
  g.addColorStop(0, 'rgba(255,200,120,0.35)');
  g.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, floorY);
  // floor
  rect(ctx, 0, floorY, W, H - floorY, '#7c4a34');
  ctx.fillStyle = '#5a3324';
  for (let i = 1, y = floorY; y < H; i++) {
    y = floorY + Math.round(i * i * 1.7);
    ctx.fillRect(0, y, W, 1);
  }
};
