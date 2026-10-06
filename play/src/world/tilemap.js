// Runtime map: tile grid, props, prerendered ground layer (with animation
// frames for water), wall decals and crisp sign labels.
//
// Outside the grid, outdoor maps continue their edge tiles ("clamp": roads
// keep going, rooftops keep going, slightly dimmed) so the zoomed-out view
// never shows a hard black border; interiors float in the dark ('void').

import { TILE } from '../config.js';
import { tileDef } from '../assets/tileArt.js';
import { PROP_DEFS, propSprite, drawDecal } from '../assets/propArt.js';
import { Painter, makeCanvas } from '../assets/painter.js';
import { mulberry32, hash2 } from '../core/rng.js';
import '../assets/cityArt.js'; // registers the newer tiles & props
import '../assets/homeArt.js'; // neighbourhoods & homes
import '../assets/shopArt.js'; // boutique, bakery, taxi, wet market
import '../assets/catArt.js'; // cat basket & the cat pop-up store
import '../assets/bikeArt.js'; // shared bikes
import '../assets/maglevArt.js'; // Maglev terminal & the bird's-eye route

const FRAMES = 4;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export class TileMap {
  constructor(def) {
    this.def = def;
    this.id = def.id;
    const rows = typeof def.grid === 'function' ? def.grid() : def.grid;
    this.h = rows.length;
    this.w = Math.max(...rows.map((r) => r.length));
    this.rows = rows.map((r) => r.padEnd(this.w, ' '));
    this.theme = def.theme ?? null;

    this.props = (def.props ?? []).map((p, i) => {
      const pd = PROP_DEFS[p.type];
      if (!pd) throw new Error(`Map ${def.id}: unknown prop ${p.type}`);
      return { ...p, pd, sprite: propSprite(p.type, p.seed ?? Math.floor(hash2(p.x, p.y, i) * 1000), p.theme ?? this.theme) };
    });
    this.propAt = new Map();
    for (const p of this.props) {
      for (const [dx, dy] of p.pd.foot) this.propAt.set(`${p.x + dx},${p.y + dy}`, p);
    }

    this.dynamicTiles = [];
    let animated = false;
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const d = tileDef(this.rows[y][x]);
        if (d.dynamic) this.dynamicTiles.push({ x, y, d, ch: this.rows[y][x] });
        if (d.animated) animated = true;
      }
    }
    this.frames = [];
    for (let f = 0; f < (animated ? FRAMES : 1); f++) this.frames.push(this.prerender(f));
    this.edgeMode = def.edge ?? (def.ambient === 'indoor' || def.ambient === 'train' ? 'void' : 'clamp');
    this.edges = [];
    if (this.edgeMode === 'void') this.measureRoom();

    this.labels = [...(def.labels ?? [])];
    for (const p of this.props) {
      for (const l of [...(p.pd.labels ?? []), ...(p.labels ?? [])]) {
        const sx = p.x * TILE + (p.pd.ox ?? 0);
        const sy = (p.y + 1) * TILE - p.pd.h;
        this.labels.push({ ...l, px: sx + l.x, py: sy + l.y, pw: l.w, ph: l.h, onProp: true, sortY: (p.y + 1) * TILE });
      }
    }
    // Light sources for night maps (world px): prop lamps, hanging lanterns,
    // lit windows and any extra lights the map declares (tile units).
    this.lights = [];
    for (const p of this.props) {
      for (const l of p.pd.light ?? []) {
        this.lights.push({ x: p.x * TILE + (p.pd.ox ?? 0) + l.x, y: (p.y + 1) * TILE - p.pd.h + l.y, r: l.r, color: l.color });
      }
    }
    for (const d of def.decals ?? []) {
      if (d.type === 'lantern') this.lights.push({ x: d.x * TILE + 3, y: d.y * TILE + 4, r: 34, color: 'rgba(255,120,80,0.7)' });
    }
    if (def.ambient === 'night') { // (function-valued ambients never go dark)
      for (let y = 0; y < this.h; y++) {
        for (let x = 0; x < this.w; x++) {
          if ('7yLV'.includes(this.rows[y][x])) this.lights.push({ x: x * TILE + 8, y: y * TILE + 8, r: 22, color: 'rgba(255,214,150,0.42)' });
        }
      }
    }
    for (const l of def.lights ?? []) this.lights.push({ x: l.x * TILE, y: l.y * TILE, r: l.r ?? 40, color: l.color ?? 'rgba(255,220,150,0.5)' });

    for (const l of this.labels) {
      if (l.px === undefined) {
        l.px = l.x * TILE;
        l.py = l.y * TILE;
        l.pw = l.w * TILE;
        l.ph = l.h * TILE;
      }
    }
  }

  tile(x, y) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return ' ';
    return this.rows[y][x];
  }

  clampTile(x, y) {
    return this.rows[clamp(y, 0, this.h - 1)][clamp(x, 0, this.w - 1)];
  }

  // Paint the tile that belongs at (x, y) — virtual positions outside the
  // grid repeat the nearest edge tile and see clamped neighbours, so walls
  // and roofs continue without drawing their borders.
  paintTile(p, x, y, frame, virtual = false) {
    const ch = virtual ? this.clampTile(x, y) : this.rows[y][x];
    tileDef(ch).draw(p, {
      n: virtual ? (dx, dy) => this.clampTile(x + dx, y + dy) : (dx, dy) => this.tile(x + dx, y + dy),
      rand: mulberry32(Math.floor(hash2(x, y, 7) * 2 ** 31)),
      tx: x,
      ty: y,
      frame,
      theme: this.theme,
    });
  }

  // Rooms floating in the dark: `box` is everything that isn't void (the
  // camera stays inside it), `room` only the rows/columns that are mostly
  // floor or wall — a lone doormat sticking out doesn't count — and is what
  // the renderer zooms in on so the room fills the screen.
  measureRoom() {
    const solid = (x, y) => this.rows[y][x] !== ' ';
    const span = (n, m, fill) => {
      let a = n, b = -1, ra = n, rb = -1;
      for (let i = 0; i < n; i++) {
        let k = 0;
        for (let j = 0; j < m; j++) if (fill(i, j)) k++;
        if (k) { a = Math.min(a, i); b = i; }
        if (k * 2 >= m) { ra = Math.min(ra, i); rb = i; }
      }
      return b < 0 ? [0, n - 1, 0, n - 1] : rb < 0 ? [a, b, a, b] : [a, b, ra, rb];
    };
    const [x0, x1, rx0, rx1] = span(this.w, this.h, (x, y) => solid(x, y));
    const [y0, y1, ry0, ry1] = span(this.h, this.w, (y, x) => solid(x, y));
    this.box = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
    this.room = { x: rx0, y: ry0, w: rx1 - rx0 + 1, h: ry1 - ry0 + 1 };
    // Non-void cells outside the room (doormats), drawn on top of the
    // continued floor.
    this.outside = [];
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const inRoom = x >= rx0 && x <= rx1 && y >= ry0 && y <= ry1;
        if (!inRoom && solid(x, y)) this.outside.push([x, y]);
      }
    }
  }

  prerender(frame) {
    const c = makeCanvas(this.w * TILE, this.h * TILE);
    const p = Painter.wrap(c);
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        p.origin(x * TILE, y * TILE);
        this.paintTile(p, x, y, frame);
      }
    }
    p.origin(0, 0);
    for (const d of this.def.decals ?? []) drawDecal(p, d);
    return c;
  }

  // One-tile-thick strips just outside each side plus the four corners.
  buildEdges(frame, room = null) {
    if (room) return this.buildRoomEdges(frame, room);
    const W = this.w, H = this.h;
    const strip = (cw, ch, cells) => {
      const c = makeCanvas(cw * TILE, ch * TILE);
      const p = Painter.wrap(c);
      for (const [x, y, ox, oy] of cells) {
        p.origin(ox * TILE, oy * TILE);
        this.paintTile(p, x, y, frame, true);
      }
      return c;
    };
    const col = (x) => Array.from({ length: H }, (_, y) => [x, y, 0, y]);
    const row = (y) => Array.from({ length: W }, (_, x) => [x, y, x, 0]);
    return {
      left: strip(1, H, col(-1)),
      right: strip(1, H, col(W)),
      top: strip(W, 1, row(-1)),
      bottom: strip(W, 1, row(H)),
      tl: strip(1, 1, [[-1, -1, 0, 0]]),
      tr: strip(1, 1, [[W, -1, 0, 0]]),
      bl: strip(1, 1, [[-1, H, 0, 0]]),
      br: strip(1, 1, [[W, H, 0, 0]]),
      pats: null,
    };
  }
  // Strips for a room floating in the dark: its own outer rows and columns
  // repeated outwards (the floor runs on, the wall rises), so a room smaller
  // than the screen doesn't sit in a black void.
  buildRoomEdges(frame, r) {
    const strip = (cw, ch, cells) => {
      const c = makeCanvas(cw * TILE, ch * TILE);
      const p = Painter.wrap(c);
      for (const [x, y, ox, oy] of cells) {
        p.origin(ox * TILE, oy * TILE);
        this.paintTile(p, x, y, frame, true);
      }
      return c;
    };
    const X0 = r.x, X1 = r.x + r.w - 1, Y0 = r.y, Y1 = r.y + r.h - 1;
    // above the room: the lower wall row (the top row is usually a cornice)
    const YT = r.h > 2 ? Y0 + 1 : Y0;
    const col = (x) => Array.from({ length: r.h }, (_, k) => [x, Y0 + k, 0, k]);
    const row = (y) => Array.from({ length: r.w }, (_, k) => [X0 + k, y, k, 0]);
    return {
      left: strip(1, r.h, col(X0)),
      right: strip(1, r.h, col(X1)),
      top: strip(r.w, 1, row(YT)),
      bottom: strip(r.w, 1, row(Y1)),
      tl: strip(1, 1, [[X0, YT, 0, 0]]),
      tr: strip(1, 1, [[X1, YT, 0, 0]]),
      bl: strip(1, 1, [[X0, Y1, 0, 0]]),
      br: strip(1, 1, [[X1, Y1, 0, 0]]),
      pats: null,
    };
  }


  drawEdges(ctx, fi, camX, camY, vw, vh, room = null) {
    const cache = room ? (this.roomEdges ??= []) : this.edges;
    const e = (cache[fi] ??= this.buildEdges(fi, room));
    if (!e.pats || e.patCtx !== ctx) {
      e.patCtx = ctx;
      e.pats = {
        left: ctx.createPattern(e.left, 'repeat-x'),
        right: ctx.createPattern(e.right, 'repeat-x'),
        top: ctx.createPattern(e.top, 'repeat-y'),
        bottom: ctx.createPattern(e.bottom, 'repeat-y'),
        tl: ctx.createPattern(e.tl, 'repeat'),
        tr: ctx.createPattern(e.tr, 'repeat'),
        bl: ctx.createPattern(e.bl, 'repeat'),
        br: ctx.createPattern(e.br, 'repeat'),
      };
    }
    // The rectangle the strips extend from: the whole map, or (rooms in the
    // dark) just the room.
    const RX = room ? room.x * TILE : 0, RY = room ? room.y * TILE : 0;
    const MW = (room ? room.w : this.w) * TILE, MH = (room ? room.h : this.h) * TILE;
    const x0 = camX - RX, y0 = camY - RY, x1 = x0 + vw, y1 = y0 + vh;
    ctx.save();
    ctx.translate(-x0, -y0);
    const fill = (pat, rx0, ry0, rx1, ry1, ox = 0, oy = 0) => {
      const ax = Math.max(rx0, x0), ay = Math.max(ry0, y0), bx = Math.min(rx1, x1), by = Math.min(ry1, y1);
      if (bx <= ax || by <= ay) return;
      // Patterns tile from the context origin: shift so strips line up with
      // the map's edge (right/bottom strips start at MW / MH).
      ctx.save();
      ctx.translate(ox, oy);
      ctx.fillStyle = pat;
      ctx.fillRect(ax - ox, ay - oy, bx - ax, by - ay);
      ctx.restore();
    };
    const P = e.pats;
    fill(P.left, -1e5, 0, 0, MH);
    fill(P.right, MW, 0, 1e5, MH, MW, 0);
    fill(P.top, 0, -1e5, MW, 0);
    fill(P.bottom, 0, MH, MW, 1e5, 0, MH);
    fill(P.tl, -1e5, -1e5, 0, 0);
    fill(P.tr, MW, -1e5, 1e5, 0, MW, 0);
    fill(P.bl, -1e5, MH, 0, 1e5, 0, MH);
    fill(P.br, MW, MH, 1e5, 1e5, MW, MH);
    // Dim everything beyond the playable area a little (rooms a bit more).
    ctx.fillStyle = room ? 'rgba(16,10,26,0.42)' : 'rgba(16,10,26,0.26)';
    if (x0 < 0) ctx.fillRect(x0, y0, -x0, vh);
    if (x1 > MW) ctx.fillRect(MW, y0, x1 - MW, vh);
    const ix0 = Math.max(0, x0), ix1 = Math.min(MW, x1);
    if (ix1 > ix0) {
      if (y0 < 0) ctx.fillRect(ix0, y0, ix1 - ix0, -y0);
      if (y1 > MH) ctx.fillRect(ix0, MH, ix1 - ix0, y1 - MH);
    }
    ctx.restore();
  }

  drawGround(ctx, camX, camY, vw, vh, time) {
    const fi = Math.floor(time * 3) % this.frames.length;
    const frame = this.frames[fi];
    if (this.edgeMode === 'clamp' && (camX < 0 || camY < 0 || camX + vw > this.w * TILE || camY + vh > this.h * TILE)) {
      this.drawEdges(ctx, fi, camX, camY, vw, vh);
    } else if (this.room && !this.def.drawBackdrop) {
      const r = this.room;
      if (camX < r.x * TILE || camY < r.y * TILE || camX + vw > (r.x + r.w) * TILE || camY + vh > (r.y + r.h) * TILE) {
        this.drawEdges(ctx, fi, camX, camY, vw, vh, r);
        // The room itself, then whatever sticks out of it — but not the
        // void padding around it in the grid.
        const rx = r.x * TILE, ry = r.y * TILE;
        const sx = Math.max(rx, camX), sy = Math.max(ry, camY);
        const w = Math.min(camX + vw, rx + r.w * TILE) - sx, h = Math.min(camY + vh, ry + r.h * TILE) - sy;
        if (w > 0 && h > 0) ctx.drawImage(frame, sx, sy, w, h, sx - camX, sy - camY, w, h);
        for (const [x, y] of this.outside) ctx.drawImage(frame, x * TILE, y * TILE, TILE, TILE, x * TILE - camX, y * TILE - camY, TILE, TILE);
        return;
      }
    }
    const sx = Math.max(0, camX), sy = Math.max(0, camY);
    const w = Math.min(vw, this.w * TILE - sx), h = Math.min(vh, this.h * TILE - sy);
    if (w > 0 && h > 0) ctx.drawImage(frame, sx, sy, w, h, sx - camX, sy - camY, w, h);
  }

  drawDynamic(ctx, camX, camY, vw, vh, world) {
    const p = Painter.wrap(ctx.canvas);
    for (const t of this.dynamicTiles) {
      const x = t.x * TILE - camX, y = t.y * TILE - camY;
      if (x < -TILE || y < -TILE || x > vw || y > vh) continue;
      p.origin(x, y);
      t.d.dynamic(p, { tx: t.x, ty: t.y, n: (dx, dy) => this.tile(t.x + dx, t.y + dy), theme: this.theme }, world.dyn);
    }
  }
}
