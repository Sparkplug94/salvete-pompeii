// On-screen controls for phones and tablets: a floating joystick (left half),
// A / B buttons (right), tap the "talk" prompt, pinch the map to zoom.
// Touch mode follows settings.touch — 'auto' (touch screens), 'on', 'off' —
// and ?touch=1 / ?touch=0 in the URL overrides it. The pad is only shown while
// walking around; dialogue, encounters and menus are plain tappable DOM.
// Touch mode is landscape-only: portrait shows a full-screen "rotate" card.

import { applyUiScale } from './uiScale.js';

const DIRS = ['up', 'down', 'left', 'right'];
const RADIUS = 44; // knob travel, CSS px
const DEAD = 9; // no movement inside this
const STICKY = 1.25; // the other axis must win by this much to change direction

// Keep receiving a finger's events after it slides off the element.
function capture(el, e) {
  try {
    el.setPointerCapture(e.pointerId);
  } catch {
    /* pointer already gone */
  }
}

export class TouchControls {
  constructor(game, parent) {
    this.game = game;
    this.input = game.input;
    this.forced = new URLSearchParams(location.search).get('touch');
    this.sawTouch = window.matchMedia?.('(pointer: coarse)').matches || false;
    this.on = false;
    this.shown = false;
    this.dir = null;
    this.stick = null; // { id, x0, y0 }
    this.runBy = new Set(); // B button holds run
    this.helped = false;

    const t = (this.el = document.createElement('div'));
    t.className = 'touch hidden';
    t.innerHTML = `
      <div class="joy-zone"><div class="joy"><div class="joy-knob"></div></div></div>
      <div class="abtns">
        <button class="b" data-k="run" aria-label="B: run / fast-forward">B<small><i class="lbl-run">Run</i><i class="lbl-ff">⏩</i></small></button>
        <button class="a" data-k="confirm" aria-label="A: talk / look">A<small>Talk</small></button>
      </div>`;
    parent.appendChild(t);
    this.joy = t.querySelector('.joy');
    this.knob = t.querySelector('.joy-knob');
    this.bindStick(t.querySelector('.joy-zone'));
    t.querySelectorAll('[data-k]').forEach((b) => this.bindButton(b));
    this.bindPinch(game.canvas);
    // Tapping the "Talk to …" prompt is the same as pressing A.
    game.hud.$('.hud-prompt').addEventListener('click', () => this.tap('confirm'));
    // A touch on a laptop with a touchscreen switches 'auto' on as well.
    window.addEventListener('touchstart', () => { this.sawTouch = true; }, { passive: true, once: true });
    // Phones play sideways only: portrait shows a "rotate" card (CSS), and
    // where the browser allows it (Android, installed app) the screen is locked.
    const rotate = document.createElement('div');
    rotate.className = 'rotate-hint';
    rotate.innerHTML = '<div class="rh-phone">📱</div><b class="zh">Converte!</b><span>Turn your phone sideways to play</span>';
    document.body.appendChild(rotate);
    window.addEventListener('pointerdown', () => {
      if (this.on) screen.orientation?.lock?.('landscape').catch(() => {});
    });
  }

  get enabled() {
    if (this.forced === '1') return true;
    if (this.forced === '0') return false;
    const mode = this.game.state.settings.touch ?? 'auto';
    return mode === 'on' || (mode === 'auto' && this.sawTouch);
  }

  // Called every frame from the game loop.
  update() {
    const on = this.enabled;
    if (on !== this.on) {
      this.on = on;
      document.body.classList.toggle('touch-mode', on);
      applyUiScale(this.game.state.settings.uiSize);
    }
    const g = this.game;
    const w = g.world;
    const show = on && Boolean(w) && g.router.top === w && g.hud.visible && !w.dialog.active && !g.transitions.active;
    if (show === this.shown) return;
    this.shown = show;
    this.el.classList.toggle('hidden', !show);
    if (!show) this.release();
    else if (!this.helped) {
      this.helped = true;
      g.bus.emit('toast', { icon: '🕹️', text: 'Joystick: walk · A: talk / look · B: run · 📱: phone · pinch: zoom' });
    }
  }

  // ------------------------------------------------------------ joystick

  bindStick(zone) {
    zone.addEventListener('pointerdown', (e) => {
      if (this.stick) return;
      e.preventDefault();
      capture(zone, e);
      const r = zone.getBoundingClientRect();
      this.stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY };
      this.joy.classList.add('active');
      this.joy.style.left = `${e.clientX - r.left}px`;
      this.joy.style.top = `${e.clientY - r.top}px`;
      this.moveStick(e);
    });
    zone.addEventListener('pointermove', (e) => {
      if (this.stick?.id === e.pointerId) this.moveStick(e);
    });
    const end = (e) => {
      if (this.stick?.id === e.pointerId) this.releaseStick();
    };
    zone.addEventListener('pointerup', end);
    zone.addEventListener('pointercancel', end);
    zone.addEventListener('lostpointercapture', end);
  }

  moveStick(e) {
    let dx = e.clientX - this.stick.x0;
    let dy = e.clientY - this.stick.y0;
    const dist = Math.hypot(dx, dy);
    if (dist > RADIUS) {
      dx *= RADIUS / dist;
      dy *= RADIUS / dist;
    }
    this.knob.style.transform = `translate(${dx}px, ${dy}px)`;
    let dir = null;
    if (dist >= DEAD) {
      const horiz = this.dir === 'left' || this.dir === 'right';
      const ax = Math.abs(dx) * (horiz ? STICKY : 1);
      const ay = Math.abs(dy) * (horiz ? 1 : this.dir ? STICKY : 1);
      dir = ax >= ay ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
    }
    this.setDir(dir);
  }

  setDir(dir) {
    if (dir === this.dir) return;
    if (this.dir) this.input.set(this.dir, false);
    this.dir = dir;
    if (dir) this.input.set(dir, true);
  }

  releaseStick() {
    this.stick = null;
    this.setDir(null);
    this.joy.classList.remove('active');
    this.joy.style.left = this.joy.style.top = '';
    this.knob.style.transform = '';
  }

  // ------------------------------------------------------------- buttons

  bindButton(b) {
    const k = b.dataset.k;
    const on = (e) => {
      e.preventDefault();
      capture(b, e);
      b.classList.add('on');
      if (k === 'run') this.setRun(e.pointerId, true);
      else this.input.set(k, true);
    };
    const off = (e) => {
      if (!b.classList.contains('on')) return;
      b.classList.remove('on');
      if (k === 'run') this.setRun(e.pointerId, false);
      else this.input.set(k, false);
    };
    b.addEventListener('pointerdown', on);
    b.addEventListener('pointerup', off);
    b.addEventListener('pointercancel', off);
    b.addEventListener('lostpointercapture', off);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  setRun(id, down) {
    if (down) this.runBy.add(id);
    else this.runBy.delete(id);
    this.input.set('run', this.runBy.size > 0);
  }

  // A quick press (prompt taps): down now, up a moment later so the next
  // frame sees it as pressed.
  tap(k) {
    if (!this.shown) return;
    this.input.set(k, true);
    setTimeout(() => this.input.set(k, false), 90);
  }

  release() {
    if (this.stick) this.releaseStick();
    if (this.runBy.size) {
      this.runBy.clear();
      this.input.set('run', false);
    }
    this.input.set('confirm', false);
    this.el.querySelectorAll('.on').forEach((b) => b.classList.remove('on'));
  }

  // --------------------------------------------------------------- pinch

  bindPinch(canvas) {
    const pts = new Map();
    let base = 0;
    const spread = () => {
      const [a, b] = [...pts.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) base = spread();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size !== 2 || !base || !this.shown) return;
      const ratio = spread() / base;
      if (ratio > 1.3 || ratio < 0.77) {
        this.game.stepZoom(ratio > 1 ? 1 : -1);
        base = spread();
      }
    });
    const up = (e) => {
      pts.delete(e.pointerId);
      if (pts.size < 2) base = 0;
    };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
  }
}
