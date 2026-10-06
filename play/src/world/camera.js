// Follows a target, clamped to the map (or centred when the map is smaller
// than the view), with optional screen shake.

import { TILE } from '../config.js';

export class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.shake = 0;
  }

  follow(cx, cy, map, vw, vh) {
    // Rooms floating in the dark clamp to the room itself (a doormat sticking
    // out below only comes into view while you stand on it).
    const b = map.room ?? { x: 0, y: 0, w: map.w, h: map.h };
    let bx = b.x * TILE, by = b.y * TILE, mw = b.w * TILE, mh = b.h * TILE;
    if (map.room) {
      const tx = Math.floor(cx / TILE) * TILE, ty = Math.floor(cy / TILE) * TILE;
      if (tx < bx) { mw += bx - tx; bx = tx; } else if (tx + TILE > bx + mw) mw = tx + TILE - bx;
      if (ty < by) { mh += by - ty; by = ty; } else if (ty + TILE > by + mh) mh = ty + TILE - by;
    }
    let x = cx - vw / 2, y = cy - vh / 2;
    x = mw <= vw ? bx + (mw - vw) / 2 : Math.max(bx, Math.min(bx + mw - vw, x));
    y = mh <= vh ? by + (mh - vh) / 2 : Math.max(by, Math.min(by + mh - vh, y));
    if (this.shake > 0) {
      x += (Math.random() - 0.5) * 2 * this.shake;
      y += (Math.random() - 0.5) * 2 * this.shake;
    }
    this.x = Math.round(x);
    this.y = Math.round(y);
  }
}
