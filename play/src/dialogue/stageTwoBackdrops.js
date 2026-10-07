// Stage II encounter backdrops: the slopes of Vesuvius (vineyards, a big
// green cone) and the robbers' cave (rock, firelight).

import { ROMAN_PLATFORM, EXTRA_BACKDROPS } from './romanBackdrops.js';

function rect(ctx, x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function floor(ctx, W, H, floorY, base, line) {
  rect(ctx, 0, floorY, W, H - floorY, base);
  ctx.fillStyle = line;
  for (let i = 1, y = floorY; y < H; i++) {
    y = floorY + Math.round(i * i * 1.7);
    ctx.fillRect(0, y, W, 1);
  }
}

Object.assign(ROMAN_PLATFORM, {
  mountain: ['#6c8c45', '#93b062'],
  cave: ['#2a2320', '#4e4740'],
});

Object.assign(EXTRA_BACKDROPS, {
  mountain(ctx, W, H, floorY) {
    const g = ctx.createLinearGradient(0, 0, 0, floorY);
    g.addColorStop(0, '#8cc6e6');
    g.addColorStop(1, '#f2e6cc');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, floorY);
    // the summit, close up: one broad green cone (no crater yet)
    const cx = Math.round(W * 0.62), h = Math.round(floorY * 0.85);
    for (let y = 0; y < h; y++) {
      const half = Math.round(y * 1.9) + 10;
      rect(ctx, cx - half, floorY - h + y, half * 2, 1, y < h * 0.2 ? '#8a7a6a' : '#6f8a5a');
    }
    // rows of vines on the slope
    for (let r = 0; r < 4; r++) {
      const y = floorY - 8 - r * 9;
      for (let x = (r % 2) * 6; x < W; x += 12) {
        rect(ctx, x, y - 4, 8, 4, '#3f7c37');
        rect(ctx, x + 3, y, 1, 4, '#7a5332');
      }
    }
    floor(ctx, W, H, floorY, '#93b062', '#6c8c45');
  },
  cave(ctx, W, H, floorY) {
    rect(ctx, 0, 0, W, H, '#2a2320');
    // jagged rock walls
    for (let x = 0; x < W; x += 9) {
      const d = 10 + ((x * 37) % 23);
      rect(ctx, x, 0, 9, d, '#4e4740');
      rect(ctx, x, floorY - 30 - ((x * 13) % 17), 9, 30, '#352c28');
    }
    floor(ctx, W, H, floorY, '#352c28', '#2a2320');
    // firelight
    const fx = W * 0.3, fy = floorY + 6;
    const glow = ctx.createRadialGradient(fx, fy, 2, fx, fy, 110);
    glow.addColorStop(0, 'rgba(255,170,80,0.55)');
    glow.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    rect(ctx, fx - 8, fy - 2, 16, 3, '#5a3b22');
    rect(ctx, fx - 4, fy - 10, 8, 8, '#e07a30');
    rect(ctx, fx - 2, fy - 7, 4, 5, '#f2c14e');
  },
});
