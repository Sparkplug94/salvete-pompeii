// Owns the on-screen canvas plus low-res "world pixel" buffers that are
// scaled up by an integer factor (crisp pixels at any window size).
//   low  – ground / backdrop layer
//   top  – y-sorted entities layer (drawn after crisp sign labels)
//
// Two scale modes share the display canvas:
//   world – the overworld, zoomed out to a Pokémon-like size (a tile is
//           ~worldZoom×16 CSS px, adjustable with − / + or in Settings)
//   ui    – encounters and the title screen, which fit ~TARGET_VIEW_H world
//           px on screen so the 64×64 portraits stay large
// Scenes call use(mode) at the start of render(); view(mode) reads a mode's
// size without switching (for camera maths in update()). setWorldFit() zooms
// the world in when a scene (an interior, the metro) is smaller than the screen.

import { makeCanvas } from '../assets/painter.js';
import { TARGET_VIEW_H, TARGET_VIEW_W_MIN, DEFAULT_WORLD_ZOOM, TILE, MAX_VIEW_TILES, ROOM_FILL } from '../config.js';

function makeMode() {
  const low = makeCanvas(1, 1);
  const top = makeCanvas(1, 1);
  return { low, top, lctx: low.getContext('2d'), tctx: top.getContext('2d'), scale: 1, viewW: 1, viewH: 1 };
}

export class Renderer {
  constructor(canvas) {
    this.display = canvas;
    this.dctx = canvas.getContext('2d');
    this.worldZoom = DEFAULT_WORLD_ZOOM;
    this.modes = { ui: makeMode(), world: makeMode() };
    this.mode = 'ui';
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  setWorldZoom(z) {
    if (!z || z === this.worldZoom) return;
    this.worldZoom = z;
    this.resize();
  }

  // Scenes smaller than the screen (interiors, the metro) ask to fill it:
  // fit = { w, h } in world px, or null. The world scale is raised to the
  // next whole step that covers the screen, so pixels stay crisp.
  setWorldFit(fit) {
    const same = (a, b) => (a && b ? a.w === b.w && a.h === b.h : a === b);
    if (same(fit, this.worldFit)) return;
    this.worldFit = fit;
    this.resize();
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    const W = Math.max(1, Math.round(window.innerWidth * dpr));
    const H = Math.max(1, Math.round(window.innerHeight * dpr));
    this.display.width = W;
    this.display.height = H;
    this.dpr = dpr;
    this.W = W;
    this.H = H;
    // UI: fit ~TARGET_VIEW_H world px vertically, but keep at least
    // ~TARGET_VIEW_W_MIN world px across on narrow (portrait) screens.
    const ui = Math.max(1, Math.round(Math.min(H / TARGET_VIEW_H, W / TARGET_VIEW_W_MIN)));
    // World: a fixed on-screen pixel size — never more zoomed-in than the UI
    // scale (phones) and never so far out that huge monitors show a whole city.
    const cap = Math.ceil(Math.max(W, H) / (MAX_VIEW_TILES * TILE));
    let world = Math.max(1, cap, Math.min(ui, Math.round(this.worldZoom * dpr)));
    // Small rooms zoom in part of the way toward filling the screen (about
    // half of the full-fill zoom); the room's floor and walls are continued,
    // dimmed, around it (TileMap.buildRoomEdges).
    if (this.worldFit) {
      const need = Math.max(W / this.worldFit.w, H / this.worldFit.h) * ROOM_FILL;
      if (world < need) world = Math.ceil(need - 1e-6);
    }
    this.layout(this.modes.ui, ui);
    this.layout(this.modes.world, world);
    this.dctx.imageSmoothingEnabled = false;
    this.use(this.mode);
  }

  layout(m, scale) {
    m.scale = scale;
    m.viewW = Math.ceil(this.W / scale);
    m.viewH = Math.ceil(this.H / scale);
    for (const c of [m.low, m.top]) {
      c.width = m.viewW;
      c.height = m.viewH;
      c.getContext('2d').imageSmoothingEnabled = false;
    }
  }

  use(mode) {
    const m = this.modes[mode] ?? this.modes.ui;
    this.mode = mode;
    this.scale = m.scale;
    this.viewW = m.viewW;
    this.viewH = m.viewH;
    this.low = m.low;
    this.lctx = m.lctx;
    this.top = m.top;
    this.tctx = m.tctx;
    return m;
  }

  view(mode) {
    return this.modes[mode] ?? this.modes.ui;
  }

  // CSS px → world px (current mode)
  get cssToWorld() {
    return this.dpr / this.scale;
  }

  clearLayers() {
    this.lctx.clearRect(0, 0, this.viewW, this.viewH);
    this.tctx.clearRect(0, 0, this.viewW, this.viewH);
  }

  present(layer = this.low) {
    this.dctx.imageSmoothingEnabled = false;
    this.dctx.drawImage(layer, 0, 0, this.viewW * this.scale, this.viewH * this.scale);
  }
}
