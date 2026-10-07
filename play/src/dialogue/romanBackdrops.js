// Encounter backdrops for Pompeii, drawn straight onto the low-res canvas
// (same approach as Nǐ Hǎo's backdrops in encounterScene.js): a sky with
// Vesuvius, painted walls, columns, the harbour, a bakery, a dark room.

export const ROMAN_PLATFORM = {
  harbour: ['#7a5332', '#9a6c43'],
  street: ['#8c8170', '#b9ad97'],
  forum: ['#b8ae9a', '#ddd5c4'],
  home: ['#7c3a2a', '#a35e48'],
  atrium: ['#2e2a2c', '#5a5452'],
  night: ['#2e2a2c', '#4a4448'],
  bakery: ['#7c3a2a', '#a35e48'],
};

function sky(ctx, W, floorY, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, floorY);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, floorY);
}

function rect(ctx, x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Vesuvius in 79: one green cone, vines on its slopes.
function vesuvius(ctx, cx, baseY, h, color = '#6f8a5a', top = '#8a7a6a') {
  for (let y = 0; y < h; y++) {
    const half = Math.round((y / h) * h * 1.6) + 6;
    rect(ctx, cx - half, baseY - h + y, half * 2, 1, y < h * 0.25 ? top : color);
  }
}

function floor(ctx, W, H, floorY, base, line) {
  rect(ctx, 0, floorY, W, H - floorY, base);
  ctx.fillStyle = line;
  for (let i = 1, y = floorY; y < H; i++) {
    y = floorY + Math.round(i * i * 1.7);
    ctx.fillRect(0, y, W, 1);
  }
}

// A painted wall: red or black panels on a dark dado, yellow frame lines.
function paintedWall(ctx, W, top, bottom, field, dado) {
  rect(ctx, 0, top, W, bottom - top, field);
  rect(ctx, 0, top, W, 6, '#2a2224');
  rect(ctx, 0, top + 6, W, 1, '#d8a542');
  for (let x = 20; x < W; x += 64) {
    rect(ctx, x, top + 14, 1, bottom - top - 30, '#d8a542');
    rect(ctx, x + 40, top + 14, 1, bottom - top - 30, '#d8a542');
    rect(ctx, x + 18, top + 30, 6, 6, '#d8a542'); // a little painted vignette
  }
  rect(ctx, 0, bottom - 14, W, 14, dado);
  rect(ctx, 0, bottom - 14, W, 1, '#d8a542');
}

function column(ctx, x, top, bottom) {
  rect(ctx, x - 6, top, 12, bottom - top, '#efece4');
  rect(ctx, x - 3, top, 1, bottom - top, '#cfcabf');
  rect(ctx, x + 2, top, 1, bottom - top, '#cfcabf');
  rect(ctx, x - 8, top - 3, 16, 4, '#ddd5c4');
  rect(ctx, x - 8, bottom - 2, 16, 3, '#ddd5c4');
}

// Backdrops added by other files (stageTwoBackdrops.js): kind → draw(ctx, W, H, floorY).
export const EXTRA_BACKDROPS = {};

export function drawRomanBackdrop(ctx, W, H, panelTop, kind) {
  const floorY = Math.round(panelTop * 0.58);
  if (EXTRA_BACKDROPS[kind]) return EXTRA_BACKDROPS[kind](ctx, W, H, floorY);
  switch (kind) {
    case 'harbour': {
      sky(ctx, W, floorY, '#8cc6e6', '#f2e6cc');
      vesuvius(ctx, Math.round(W * 0.3), floorY - 18, 46);
      rect(ctx, 0, floorY - 22, W, 22, '#4f9fc4'); // the river mouth
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let x = 4; x < W; x += 19) ctx.fillRect(x, floorY - 14 + (x % 7), 7, 1);
      // a boat with a furled sail
      const bx = Math.round(W * 0.62);
      rect(ctx, bx, floorY - 18, 56, 7, '#7a5332');
      rect(ctx, bx + 26, floorY - 44, 2, 26, '#5a3b22');
      rect(ctx, bx + 14, floorY - 42, 26, 8, '#ece2cf');
      floor(ctx, W, H, floorY, '#9a6c43', '#7a5332');
      break;
    }
    case 'forum': {
      sky(ctx, W, floorY, '#8cc6e6', '#f2e6cc');
      vesuvius(ctx, Math.round(W * 0.5), floorY - 26, 44);
      rect(ctx, 0, floorY - 40, W, 40, '#ddd5c4');
      for (let x = 12; x < W; x += 30) column(ctx, x, floorY - 70, floorY - 6);
      rect(ctx, 0, floorY - 74, W, 6, '#cfcabf'); // the architrave
      floor(ctx, W, H, floorY, '#ddd5c4', '#b8ae9a');
      break;
    }
    case 'home':
    case 'bakery': {
      paintedWall(ctx, W, 0, floorY, kind === 'home' ? '#a8332b' : '#ece2cf', '#2a2224');
      if (kind === 'bakery') {
        // the oven's dome and a millstone
        const ox = Math.round(W * 0.15);
        for (let y = 0; y < 30; y++) {
          const half = Math.round(Math.sqrt(Math.max(0, 900 - (30 - y) * (30 - y))));
          rect(ctx, ox - half, floorY - 30 + y, half * 2, 1, '#b9a57b');
        }
        rect(ctx, ox - 8, floorY - 14, 16, 12, '#2a1a14');
        rect(ctx, ox - 6, floorY - 8, 12, 4, '#e07a30');
      } else {
        // the household shrine
        const sx = Math.round(W * 0.12);
        rect(ctx, sx, floorY - 52, 30, 30, '#ece2cf');
        rect(ctx, sx - 3, floorY - 56, 36, 6, '#ece2cf');
        rect(ctx, sx + 6, floorY - 40, 18, 2, '#3f7c37');
      }
      floor(ctx, W, H, floorY, '#a35e48', '#8a4c3a');
      break;
    }
    case 'atrium':
    case 'night': {
      const dark = kind === 'night';
      paintedWall(ctx, W, 0, floorY, '#2a2224', '#7c2420');
      // the opening in the roof, with sky (or stars)
      const ax = Math.round(W * 0.5);
      rect(ctx, ax - 40, 0, 80, 18, dark ? '#1b2340' : '#8cc6e6');
      if (dark) {
        ctx.fillStyle = '#f3e6c8';
        for (const [x, y] of [[-30, 5], [-12, 11], [8, 4], [26, 9], [33, 2]]) ctx.fillRect(ax + x, y, 1, 1);
      }
      floor(ctx, W, H, floorY, dark ? '#3a3436' : '#efe9dd', dark ? '#2a2426' : '#d0c8b8');
      if (dark) {
        ctx.fillStyle = 'rgba(15,10,30,0.45)';
        ctx.fillRect(0, 0, W, H);
        // one oil lamp
        const g = ctx.createRadialGradient(W * 0.2, floorY - 20, 2, W * 0.2, floorY - 20, 70);
        g.addColorStop(0, 'rgba(255,200,120,0.55)');
        g.addColorStop(1, 'rgba(255,200,120,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
      break;
    }
    default: { // street
      sky(ctx, W, floorY, '#8cc6e6', '#f2e6cc');
      vesuvius(ctx, Math.round(W * 0.78), floorY - 30, 40);
      // a row of shops and houses with shutters and painted notices
      for (let x = -4, i = 0; x < W; i++) {
        const w = 44 + ((i * 17) % 18);
        const h = 34 + ((i * 29) % 16);
        rect(ctx, x, floorY - h, w, h, i % 2 ? '#a8332b' : '#ece2cf');
        rect(ctx, x, floorY - h - 5, w, 5, '#9a4a36'); // roof tiles
        rect(ctx, x + 8, floorY - 22, w - 16, 22, '#7a5332'); // shutters
        for (let k = x + 10; k < x + w - 8; k += 5) rect(ctx, k, floorY - 22, 1, 22, '#5a3b22');
        if (i % 3 === 1) rect(ctx, x + 6, floorY - h + 6, w - 12, 6, '#efe6d2');
        x += w + 2;
      }
      rect(ctx, 0, floorY, W, 8, '#b9ad97'); // kerb
      floor(ctx, W, H, floorY + 8, '#4a4a52', '#38383f');
    }
  }
}
