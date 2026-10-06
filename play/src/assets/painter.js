// Minimal pixel-art drawing toolkit over an offscreen canvas.
// All coordinates are integers in the canvas' own pixel space.

import { hexToRgb } from './palette.js';

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return c;
}

export class Painter {
  constructor(w, h) {
    this.canvas = makeCanvas(w, h);
    this.ctx = this.canvas.getContext('2d');
    this.w = w;
    this.h = h;
    this.ox = 0; // drawing origin, so helpers can paint "local" art
    this.oy = 0;
  }

  static wrap(canvas) {
    const p = Object.create(Painter.prototype);
    p.canvas = canvas;
    p.ctx = canvas.getContext('2d');
    p.ctx.imageSmoothingEnabled = false;
    p.w = canvas.width;
    p.h = canvas.height;
    p.ox = 0;
    p.oy = 0;
    return p;
  }

  origin(x, y) {
    this.ox = x;
    this.oy = y;
    return this;
  }

  px(x, y, c) {
    this.ctx.fillStyle = c;
    this.ctx.fillRect(this.ox + Math.round(x), this.oy + Math.round(y), 1, 1);
  }

  rect(x, y, w, h, c) {
    if (w <= 0 || h <= 0) return;
    this.ctx.fillStyle = c;
    this.ctx.fillRect(this.ox + Math.round(x), this.oy + Math.round(y), Math.round(w), Math.round(h));
  }

  hline(x0, x1, y, c) {
    this.rect(Math.min(x0, x1), y, Math.abs(x1 - x0) + 1, 1, c);
  }

  vline(x, y0, y1, c) {
    this.rect(x, Math.min(y0, y1), 1, Math.abs(y1 - y0) + 1, c);
  }

  // Filled ellipse, pixel-exact, centred on (cx, cy).
  ellipse(cx, cy, rx, ry, c) {
    for (let y = -ry; y <= ry; y++) {
      const t = 1 - (y * y) / ((ry + 0.35) * (ry + 0.35));
      if (t < 0) continue;
      const half = Math.round(Math.sqrt(t) * (rx + 0.35) - 0.25);
      this.hline(cx - half, cx + half, cy + y, c);
    }
  }

  circle(cx, cy, r, c) {
    this.ellipse(cx, cy, r, r, c);
  }

  // Bresenham line.
  line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  // Scatter pixels from `colors` over a rect.
  speckle(x, y, w, h, colors, density, rand) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        if (rand() < density) this.px(x + i, y + j, colors[Math.floor(rand() * colors.length)]);
      }
    }
  }

  // Draw a 1px dark outline around every opaque region of the canvas
  // (or of a sub-rect). Classic sprite look for almost free.
  outline(color, rx = 0, ry = 0, rw = this.w, rh = this.h) {
    const img = this.ctx.getImageData(rx, ry, rw, rh);
    const d = img.data;
    const [r, g, b] = hexToRgb(color);
    const solid = (x, y) => x >= 0 && y >= 0 && x < rw && y < rh && d[(y * rw + x) * 4 + 3] > 40;
    const marks = [];
    for (let y = 0; y < rh; y++) {
      for (let x = 0; x < rw; x++) {
        if (solid(x, y)) continue;
        if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) marks.push((y * rw + x) * 4);
      }
    }
    for (const i of marks) {
      d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
    }
    this.ctx.putImageData(img, rx, ry);
  }

  // Draw text-free "pseudo glyph" scribble – used for tiny unreadable signage.
  glyphs(x, y, w, c, rand) {
    let cx = x;
    while (cx + 3 <= x + w) {
      const pattern = Math.floor(rand() * 4);
      if (pattern === 0) { this.hline(cx, cx + 2, y, c); this.vline(cx + 1, y, y + 2, c); }
      else if (pattern === 1) { this.rect(cx, y, 3, 1, c); this.rect(cx, y + 2, 3, 1, c); this.px(cx, y + 1, c); }
      else if (pattern === 2) { this.vline(cx, y, y + 2, c); this.hline(cx, cx + 2, y + 1, c); this.px(cx + 2, y + 2, c); }
      else { this.rect(cx, y, 1, 3, c); this.rect(cx + 2, y, 1, 3, c); this.px(cx + 1, y + 1, c); }
      cx += 4;
    }
  }
}

export function flipH(canvas) {
  const c = makeCanvas(canvas.width, canvas.height);
  const ctx = c.getContext('2d');
  ctx.translate(canvas.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(canvas, 0, 0);
  return c;
}
