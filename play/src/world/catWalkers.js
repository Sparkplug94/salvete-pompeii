// Cats in the world (story/cats.js has their state):
//   CatWalker — your kittens trotting behind you in a chain (player →
//               friend → kitten → kitten), each stepping into the tile the
//               one ahead just left, like the human followers.
//   CatIdler  — a cat at home (咪咪 at 小李's, your kittens at 爷爷's):
//               naps, sits and pads around a small area.
// Cats never block anyone; walking into one and pressing A pets it.

import { TILE } from '../config.js';
import { catSprite } from '../assets/catArt.js';
import { characterShadow } from '../assets/propArt.js';
import { isGrown } from '../story/cats.js';
import { tileBlocked } from './collision.js';

const DELTA = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

class CatBase {
  constructor(cat, x, y) {
    this.cat = cat; // { coat, name, hat, age } — live state object
    this.place(x, y);
    this.left = false;
    this.bubble = null;
    this.bubbleUntil = 0;
  }

  place(x, y) {
    this.x = x;
    this.y = y;
    this.px = x * TILE;
    this.py = y * TILE;
    this.moving = false;
    this.t = 0;
  }

  occupies() {
    return false;
  }

  at(x, y) {
    return (this.x === x && this.y === y) || (this.moving && this.toX === x && this.toY === y);
  }

  startMove(dx, dy, speed) {
    this.fromX = this.x;
    this.fromY = this.y;
    this.toX = this.x + dx;
    this.toY = this.y + dy;
    if (dx) this.left = dx < 0;
    this.moving = true;
    this.t = 0;
    this.speed = speed;
    this.moveId = (this.moveId ?? 0) + 1;
  }

  stepMotion(dt) {
    if (!this.moving) return;
    this.t += dt * this.speed;
    if (this.t >= 1) {
      this.place(this.toX, this.toY);
      return;
    }
    this.px = (this.fromX + (this.toX - this.fromX) * this.t) * TILE;
    this.py = (this.fromY + (this.toY - this.fromY) * this.t) * TILE;
  }

  // (a hair below the tile's props, so a cat in its basket lies on top)
  get sortY() {
    return this.py + TILE + 1;
  }

  say(kind, time, dur = 1.4) {
    this.bubble = kind;
    this.bubbleUntil = time + dur;
  }

  frame(time) {
    if (this.moving) return this.t < 0.5 ? 1 : 2;
    return this.sitting ? 3 : 0;
  }

  draw(ctx, camX, camY, time, bubbleSprite) {
    const big = isGrown(this.cat);
    const s = catSprite(this.cat.coat, big, this.frame(time), this.left, this.cat.hat);
    const x = Math.round(this.px - camX + (TILE - s.w) / 2);
    const y = Math.round(this.py - camY + TILE - s.h + 1);
    ctx.drawImage(characterShadow(), Math.round(this.px - camX) + 1, Math.round(this.py - camY) + 12, 14, 4);
    ctx.drawImage(s.canvas, x, y);
    if (this.bubble && time < this.bubbleUntil) {
      ctx.drawImage(bubbleSprite(this.bubble), x + Math.round(s.w / 2) - 6, y - 13 + Math.round(Math.sin(time * 8)));
    }
  }
}

export class CatWalker extends CatBase {
  // The one ahead just left (tx, ty): step into it (or catch up after a warp).
  follow(tx, ty, speed) {
    if (this.x === tx && this.y === ty) return;
    const dx = tx - this.x, dy = ty - this.y;
    if (!this.moving && Math.abs(dx) + Math.abs(dy) === 1) {
      this.startMove(dx, dy, speed);
      return;
    }
    this.place(tx, ty);
  }

  update(dt) {
    this.sitting = false;
    this.stepMotion(dt);
  }
}

export class CatIdler extends CatBase {
  constructor(cat, x, y, radius = 2) {
    super(cat, x, y);
    this.home = { x, y };
    this.radius = radius;
    this.wait = 1 + Math.random() * 3;
    this.sitting = Math.random() < 0.5;
  }

  update(dt, world) {
    if (this.moving) {
      this.stepMotion(dt);
      return;
    }
    this.wait -= dt;
    if (this.wait > 0) return;
    this.wait = 1.5 + Math.random() * 4;
    if (Math.random() < 0.35) {
      this.sitting = !this.sitting;
      return;
    }
    const dirs = Object.values(DELTA).sort(() => Math.random() - 0.5);
    for (const [dx, dy] of dirs) {
      const nx = this.x + dx, ny = this.y + dy;
      if (Math.abs(nx - this.home.x) + Math.abs(ny - this.home.y) > this.radius) continue;
      const basket = world.map.propAt.get(`${nx},${ny}`)?.type === 'catBasket';
      if ((tileBlocked(world, nx, ny) && !basket) || world.player.occupies(nx, ny)) continue;
      this.sitting = false;
      this.startMove(dx, dy, 3);
      return;
    }
  }
}
