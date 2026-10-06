// Grid-walking actors (player + NPCs) with smooth tile-to-tile motion and
// 4-direction walk cycles, plus ambient pigeons.

import { TILE, TURN_DELAY, WALK_SPEED, RUN_SPEED, BIKE_SPEED } from '../config.js';
import { StateMachine } from '../core/stateMachine.js';
import { buildCharacter, CHARACTERS } from '../assets/spriteGen.js';
import { bubbleSprite, characterShadow, pigeonSprites } from '../assets/propArt.js';
import { bikeSprite } from '../assets/bikeArt.js';
import { isBlocked } from './collision.js';

export const DELTA = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
export const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

export class Actor {
  constructor({ x, y, dir = 'down', char }) {
    this.sprite = buildCharacter(CHARACTERS[char]);
    this.place(x, y, dir);
    this.parity = false;
    this.bubble = null;
    this.bubbleUntil = 0;
  }

  place(x, y, dir = this.dir) {
    this.x = x;
    this.y = y;
    this.px = x * TILE;
    this.py = y * TILE;
    this.dir = dir;
    this.moving = false;
    this.t = 0;
  }

  occupies(x, y) {
    return (this.x === x && this.y === y) || (this.moving && this.toX === x && this.toY === y);
  }

  startMove(dir, speed) {
    const [dx, dy] = DELTA[dir];
    this.dir = dir;
    this.fromX = this.x;
    this.fromY = this.y;
    this.toX = this.x + dx;
    this.toY = this.y + dy;
    this.moving = true;
    this.t = 0;
    this.speed = speed;
    this.parity = !this.parity;
    this.moveId = (this.moveId ?? 0) + 1;
  }

  // Returns true on the frame a step completes.
  stepMotion(dt) {
    if (!this.moving) return false;
    this.t += dt * this.speed;
    if (this.t >= 1) {
      this.x = this.toX;
      this.y = this.toY;
      this.px = this.x * TILE;
      this.py = this.y * TILE;
      this.moving = false;
      this.t = 0;
      return true;
    }
    this.px = (this.fromX + (this.toX - this.fromX) * this.t) * TILE;
    this.py = (this.fromY + (this.toY - this.fromY) * this.t) * TILE;
    return false;
  }

  get frameIndex() {
    return this.moving && this.t < 0.55 ? (this.parity ? 1 : 2) : 0;
  }

  get sortY() {
    return this.py + TILE;
  }

  say(kind, time, dur = 1.2) {
    this.bubble = kind;
    this.bubbleUntil = time + dur;
  }

  draw(ctx, camX, camY, time) {
    const x = Math.round(this.px - camX);
    const y = Math.round(this.py - camY);
    ctx.drawImage(characterShadow(), x + 1, y + 12);
    const f = this.sprite.frame(this.dir, this.frameIndex);
    if (this.riding) {
      // sitting on a shared bike: the rider a little higher, legs hidden by the bike
      const k = Math.floor((this.px + this.py) / 5) % 2;
      const fr = this.sprite.frame(this.dir, 0);
      ctx.drawImage(this.sprite.sheet, fr.sx, fr.sy, 16, 25, x, y - 19 + (this.moving ? k : 0), 16, 25);
      const b = bikeSprite(this.dir, this.moving ? k : 0);
      ctx.drawImage(b.canvas, x + b.dx, y + b.dy);
    } else {
      const { w, h } = this.sprite; // people are 16×32; the donkey is 24×32
      ctx.drawImage(this.sprite.sheet, f.sx, f.sy, w, h, x - (w - 16) / 2, y + 16 - h, w, h);
    }
    if (this.bubble && time < this.bubbleUntil) {
      const bob = Math.round(Math.sin(time * 8));
      ctx.drawImage(bubbleSprite(this.bubble), x + 2, y - 30 + bob);
    }
  }
}

export class Player extends Actor {
  constructor(opts) {
    super({ ...opts, char: 'player' });
    this.turnTimer = 0;
    this.bumpCooldown = 0;
  }

  update(dt, world, input) {
    this.bumpCooldown -= dt;
    if (this.moving) {
      if (this.stepMotion(dt) && world.onStep(this)) return; // stepped on a warp
      if (this.moving) return;
    }
    let dir = input.direction;
    if (!dir) {
      const tap = input.tapDirection;
      this.turnTimer = 0;
      this.wasMoving = false;
      if (!tap) return;
      // A tap turns toward a new direction, or takes one step if already facing it.
      if (tap !== this.dir) {
        this.dir = tap;
        return;
      }
      dir = tap;
      this.wasMoving = true;
    }
    if (dir !== this.dir && this.turnTimer === 0 && !this.wasMoving) {
      this.dir = dir;
      this.turnTimer = TURN_DELAY;
      return;
    }
    if (this.turnTimer > 0) {
      this.turnTimer -= dt;
      if (this.turnTimer > 0) return;
      this.turnTimer = 0;
    }
    this.dir = dir;
    const [dx, dy] = DELTA[dir];
    if (isBlocked(world, this.x + dx, this.y + dy, this)) {
      this.wasMoving = false;
      if (this.bumpCooldown <= 0) {
        world.onBump(this.x + dx, this.y + dy);
        this.bumpCooldown = 0.35;
      }
      return;
    }
    this.startMove(dir, this.riding ? BIKE_SPEED : input.isDown('run') ? RUN_SPEED : WALK_SPEED);
    this.wasMoving = true;
  }

}

export class NPC extends Actor {
  constructor(def) {
    super(def);
    this.def = def;
    this.id = def.id;
    this.home = { x: def.x, y: def.y };
    this.homeDir = def.dir ?? 'down';
    this.wander = def.wander ?? 0;
    this.timer = 1 + Math.random() * 3;
    this.brain = new StateMachine(this, {
      idle: {},
      talking: {},
    }, 'idle');
  }

  update(dt, world) {
    if (this.moving) {
      this.stepMotion(dt);
      return;
    }
    if (!this.brain.is('idle') || world.busy) return;
    if (this.def.emote && world.time > (this.nextEmote ?? 0)) {
      this.nextEmote = world.time + 3 + Math.random() * 3;
      this.say(this.def.emote, world.time, 1.4);
    }
    if (this.def.dance) {
      // square-dance: sway left/right to the beat, face front on the downbeat
      const beat = Math.floor((world.time + (this.def.phase ?? 0)) / 0.45) % 4;
      this.dir = ['left', 'down', 'right', 'down'][beat];
      return;
    }
    if (this.def.spin && (this.timer -= dt) <= 0) {
      this.timer = 2 + Math.random() * 3;
      this.dir = ['down', 'left', 'right', 'up'][Math.floor(Math.random() * 4)];
      return;
    }
    if (!this.wander) return;
    this.timer -= dt;
    if (this.timer > 0) return;
    this.timer = 1.5 + Math.random() * 3.5;
    const dirs = Object.keys(DELTA);
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    const [dx, dy] = DELTA[dir];
    const nx = this.x + dx, ny = this.y + dy;
    this.dir = dir;
    if (Math.abs(nx - this.home.x) > this.wander || Math.abs(ny - this.home.y) > this.wander) return;
    if (isBlocked(world, nx, ny, this)) return;
    // Wanderers keep off stairs, gates, doors and warp tiles.
    if ('GsSOZ'.includes(world.map.tile(nx, ny)) || world.map.def.warps?.some((w) => w.x === nx && w.y === ny)) return;
    this.startMove(dir, 2.4);
  }

  faceToward(actor) {
    const dx = actor.x - this.x, dy = actor.y - this.y;
    if (Math.abs(dx) > Math.abs(dy)) this.dir = dx > 0 ? 'right' : 'left';
    else this.dir = dy > 0 ? 'down' : 'up';
  }
}

export class Pigeon {
  constructor(x, y) {
    this.homeX = x * TILE + 4;
    this.homeY = y * TILE + 6;
    this.reset();
    this.t = Math.random() * 3;
  }

  reset() {
    this.x = this.homeX;
    this.y = this.homeY;
    this.state = 'idle';
    this.hidden = false;
    this.flip = Math.random() < 0.5;
  }

  get sortY() {
    return this.y + 8;
  }

  update(dt, world) {
    this.t += dt;
    if (this.state === 'idle') {
      const p = world.player;
      const dx = p.px + 8 - this.x, dy = p.py + 8 - this.y;
      if (dx * dx + dy * dy < 30 * 30) {
        this.state = 'fly';
        this.vx = (dx > 0 ? -1 : 1) * (40 + Math.random() * 30);
        this.vy = -60 - Math.random() * 30;
        this.flip = this.vx > 0;
        this.flyT = 0;
        world.game.sfx.flutter();
      }
    } else if (this.state === 'fly') {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.vy -= 10 * dt;
      this.flyT += dt;
      if (this.flyT > 4 || this.y < world.camera.y - 20) {
        this.state = 'gone';
        this.hidden = true;
        this.t = 0;
      }
    } else if (this.t > 14) {
      this.reset();
      this.t = 0;
    }
  }

  draw(ctx, camX, camY, time) {
    if (this.hidden) return;
    const frames = pigeonSprites();
    const f = this.state === 'fly' ? frames[2 + (Math.floor(time * 12) % 2)] : frames[Math.floor(this.t * 1.5 + this.homeX) % 3 === 0 ? 1 : 0];
    const x = Math.round(this.x - camX), y = Math.round(this.y - camY);
    ctx.save();
    if (this.flip) {
      ctx.translate(x + 10, y);
      ctx.scale(-1, 1);
      ctx.drawImage(f, 0, 0);
    } else {
      ctx.drawImage(f, x, y);
    }
    ctx.restore();
  }
}
