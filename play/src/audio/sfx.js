// Every sound effect in the game, synthesised on the fly.

import { midi } from './audioEngine.js';

const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

export class Sfx {
  constructor(engine) {
    this.a = engine;
    this.stepFlip = false;
    this.loops = new Map();
  }

  get t() {
    return this.a.now;
  }

  step(surface = 'stone') {
    const a = this.a;
    if (!a.ctx) return;
    this.stepFlip = !this.stepFlip;
    const k = this.stepFlip ? 1 : 0.86;
    const presets = {
      stone: { freq: 1700, q: 1.2, vol: 0.09, dur: 0.035 },
      grass: { freq: 900, q: 0.6, vol: 0.07, dur: 0.06, type: 'lowpass' },
      tile: { freq: 2800, q: 2.5, vol: 0.08, dur: 0.03 },
      wood: { freq: 1100, q: 1.5, vol: 0.09, dur: 0.04 },
      court: { freq: 2300, q: 3, vol: 0.07, dur: 0.03 },
      metal: { freq: 3300, q: 4, vol: 0.05, dur: 0.03 },
    };
    const p = presets[surface] ?? presets.stone;
    a.noise({ dur: p.dur, vol: p.vol, filter: { type: p.type ?? 'bandpass', freq: p.freq * k, q: p.q } });
    if (surface === 'wood') a.tone({ freq: 140 * k, to: 90, type: 'sine', dur: 0.05, vol: 0.08, decay: true });
    if (surface === 'court') a.tone({ freq: 2400 * k, type: 'sine', dur: 0.02, vol: 0.02, decay: true });
  }

  bump() {
    this.a.tone({ freq: 110, to: 60, type: 'sine', dur: 0.08, vol: 0.18, decay: true });
  }

  door() {
    const t = this.t;
    this.a.noise({ dur: 0.28, vol: 0.12, filter: { type: 'lowpass', freq: 300, to: 2400, q: 0.7 }, decay: true });
    this.a.tone({ freq: 220, to: 110, type: 'triangle', dur: 0.2, vol: 0.12, when: t + 0.02, decay: true });
  }

  // A shared bike's bell (unlocking) and its lock clicking shut (parking).
  bikeBell() {
    const t = this.t;
    for (const [i, f] of [[0, 2093], [1, 2093]]) {
      this.a.tone({ freq: f, type: 'sine', when: t + i * 0.14, dur: 0.35, vol: 0.09, decay: true });
      this.a.tone({ freq: f * 1.5, type: 'sine', when: t + i * 0.14, dur: 0.2, vol: 0.03, decay: true });
    }
  }

  bikeLock() {
    const t = this.t;
    this.a.tone({ freq: 1400, type: 'square', dur: 0.03, vol: 0.06, when: t, filter: { freq: 3000 } });
    this.a.noise({ when: t + 0.04, dur: 0.06, vol: 0.1, filter: { type: 'highpass', freq: 1800 } });
    this.a.tone({ freq: 880, type: 'sine', dur: 0.12, vol: 0.07, when: t + 0.12, decay: true });
  }

  // A boom barrier's motor whirring the arm up (or down).
  barrier() {
    const t = this.t;
    this.a.tone({ freq: 1320, type: 'sine', dur: 0.06, vol: 0.08, when: t });
    this.a.tone({ freq: 70, to: 110, type: 'sawtooth', dur: 0.9, vol: 0.05, when: t + 0.05, filter: { freq: 420 } });
    this.a.noise({ when: t + 0.05, dur: 0.9, vol: 0.03, filter: { type: 'bandpass', freq: 900, q: 2 } });
  }

  storeChime() {
    const t = this.t;
    [76, 72, 67, 72, 74, 79].forEach((n, i) => {
      this.a.tone({ freq: midi(n), type: 'sine', when: t + i * 0.13, dur: 0.28, vol: 0.12, decay: true });
      this.a.tone({ freq: midi(n + 12), type: 'sine', when: t + i * 0.13, dur: 0.14, vol: 0.03, decay: true });
    });
  }

  stairs() {
    const t = this.t;
    for (let i = 0; i < 5; i++) {
      this.a.noise({ when: t + i * 0.07, dur: 0.03, vol: 0.08, filter: { type: 'bandpass', freq: 2000 - i * 200, q: 2 } });
    }
    this.a.noise({ when: t, dur: 0.45, vol: 0.06, filter: { type: 'lowpass', freq: 2000, to: 200, q: 0.5 } });
  }

  whoosh() {
    const t = this.t;
    this.a.noise({ dur: 0.55, vol: 0.22, filter: { type: 'bandpass', freq: 300, to: 5000, q: 1.2 }, decay: true });
    [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => {
      this.a.tone({ freq: midi(n), type: 'square', when: t + 0.05 + i * 0.045, dur: 0.06, vol: 0.06, decay: true });
    });
    this.a.tone({ freq: midi(48), type: 'sawtooth', when: t + 0.4, dur: 0.5, vol: 0.09, filter: { freq: 600, to: 3000 }, decay: true });
  }

  flash() {
    this.a.tone({ freq: 1900, to: 700, type: 'square', dur: 0.07, vol: 0.05, decay: true });
  }

  select(index = 0) {
    const n = 72 + PENTA[index % PENTA.length];
    this.a.tone({ freq: midi(n), type: 'square', dur: 0.035, vol: 0.07, filter: { freq: 3500 }, decay: true });
    this.a.tone({ freq: midi(n + 12), type: 'sine', dur: 0.05, vol: 0.04, decay: true });
  }

  deselect() {
    this.a.tone({ freq: midi(67), to: midi(60), type: 'square', dur: 0.05, vol: 0.05, filter: { freq: 2500 }, decay: true });
  }

  blip(pitch = 0) {
    this.a.tone({ freq: 1150 + pitch * 90, type: 'square', dur: 0.012, vol: 0.022, filter: { freq: 3000 }, decay: true });
  }

  menu() {
    this.a.tone({ freq: midi(81), type: 'square', dur: 0.03, vol: 0.05, filter: { freq: 3000 }, decay: true });
  }

  success() {
    const t = this.t;
    [72, 76, 79, 84].forEach((n, i) => {
      this.a.tone({ freq: midi(n), type: 'triangle', when: t + i * 0.075, dur: 0.35, vol: 0.13, decay: true });
      this.a.tone({ freq: midi(n + 12), type: 'sine', when: t + i * 0.075, dur: 0.25, vol: 0.05, decay: true });
    });
  }

  error() {
    const t = this.t;
    this.a.tone({ freq: 196, type: 'square', dur: 0.1, vol: 0.09, filter: { freq: 1200 }, when: t });
    this.a.tone({ freq: 147, type: 'square', dur: 0.2, vol: 0.09, filter: { freq: 1000 }, when: t + 0.12 });
  }

  patienceDrop() {
    this.a.tone({ freq: midi(64), to: midi(55), type: 'triangle', dur: 0.35, vol: 0.08, decay: true, glide: 0.3 });
  }

  coin() {
    const t = this.t;
    this.a.tone({ freq: 988, type: 'square', dur: 0.06, vol: 0.07, when: t, filter: { freq: 4000 } });
    this.a.tone({ freq: 1319, type: 'square', dur: 0.28, vol: 0.07, when: t + 0.06, decay: true, filter: { freq: 4000 } });
  }

  gate() {
    const t = this.t;
    this.a.tone({ freq: 1560, type: 'sine', dur: 0.07, vol: 0.12, when: t });
    this.a.noise({ when: t + 0.08, dur: 0.18, vol: 0.08, filter: { type: 'highpass', freq: 2500 } });
  }

  gateDenied() {
    const t = this.t;
    this.a.tone({ freq: 880, type: 'square', dur: 0.08, vol: 0.06, when: t, filter: { freq: 2000 } });
    this.a.tone({ freq: 880, type: 'square', dur: 0.08, vol: 0.06, when: t + 0.14, filter: { freq: 2000 } });
  }

  doorWarning() {
    const t = this.t;
    for (let i = 0; i < 6; i++) this.a.tone({ freq: 1180, type: 'square', dur: 0.06, vol: 0.05, when: t + i * 0.16, filter: { freq: 2400 } });
  }

  arrivalChime() {
    const t = this.t;
    this.a.tone({ freq: midi(79), type: 'sine', dur: 0.5, vol: 0.14, when: t, decay: true });
    this.a.tone({ freq: midi(76), type: 'sine', dur: 0.8, vol: 0.14, when: t + 0.35, decay: true });
  }

  phoneOpen() {
    const t = this.t;
    this.a.tone({ freq: midi(79), type: 'sine', dur: 0.06, vol: 0.09, when: t, decay: true });
    this.a.tone({ freq: midi(86), type: 'sine', dur: 0.09, vol: 0.09, when: t + 0.06, decay: true });
  }

  phoneClose() {
    const t = this.t;
    this.a.tone({ freq: midi(86), type: 'sine', dur: 0.05, vol: 0.07, when: t, decay: true });
    this.a.tone({ freq: midi(79), type: 'sine', dur: 0.08, vol: 0.07, when: t + 0.05, decay: true });
  }

  vibrate() {
    const t = this.t;
    for (let i = 0; i < 3; i++) this.a.tone({ freq: 160, type: 'square', dur: 0.12, vol: 0.05, when: t + i * 0.2, filter: { freq: 400 } });
    this.a.tone({ freq: midi(84), type: 'sine', dur: 0.12, vol: 0.06, when: t + 0.65, decay: true });
    this.a.tone({ freq: midi(88), type: 'sine', dur: 0.2, vol: 0.06, when: t + 0.75, decay: true });
  }

  discover() {
    const t = this.t;
    [88, 95, 100].forEach((n, i) => this.a.tone({ freq: midi(n), type: 'triangle', dur: 0.12, vol: 0.05, when: t + i * 0.05, decay: true }));
  }

  mastered() {
    const t = this.t;
    [[72, 76], [76, 79], [79, 84]].forEach(([a, b], i) => {
      this.a.tone({ freq: midi(a), type: 'square', dur: 0.12, vol: 0.06, when: t + i * 0.1, filter: { freq: 3000 } });
      this.a.tone({ freq: midi(b), type: 'square', dur: 0.12, vol: 0.05, when: t + i * 0.1, filter: { freq: 3000 } });
    });
    this.a.tone({ freq: midi(84), type: 'triangle', dur: 0.6, vol: 0.12, when: t + 0.3, decay: true });
    this.a.tone({ freq: midi(88), type: 'triangle', dur: 0.6, vol: 0.08, when: t + 0.3, decay: true });
  }

  fanfare() {
    const t = this.t;
    const seq = [[67, 0], [72, 0.12], [76, 0.24], [79, 0.36], [76, 0.52], [79, 0.64], [84, 0.8]];
    for (const [n, dt] of seq) {
      this.a.tone({ freq: midi(n), type: 'square', dur: 0.1, vol: 0.07, when: t + dt, filter: { freq: 3500 } });
      this.a.tone({ freq: midi(n - 12), type: 'triangle', dur: 0.12, vol: 0.08, when: t + dt });
    }
    this.a.tone({ freq: midi(84), type: 'triangle', dur: 1, vol: 0.12, when: t + 0.8, decay: true });
  }

  flutter() {
    const t = this.t;
    for (let i = 0; i < 6; i++) this.a.noise({ when: t + i * 0.05, dur: 0.03, vol: 0.05, filter: { type: 'bandpass', freq: 900 + Math.random() * 500, q: 1 } });
  }

  // Camera shutter click.
  shutter() {
    const t = this.t;
    this.a.noise({ dur: 0.03, vol: 0.14, filter: { type: 'highpass', freq: 3000, q: 0.8 } });
    this.a.noise({ when: t + 0.06, dur: 0.04, vol: 0.1, filter: { type: 'bandpass', freq: 1800, q: 1.2 } });
  }

  // Ball through the net.
  swish() {
    const t = this.t;
    this.a.noise({ dur: 0.22, vol: 0.14, filter: { type: 'highpass', freq: 2500, to: 6000, q: 0.7 }, decay: true });
    this.a.tone({ freq: 700, to: 1400, type: 'sine', dur: 0.15, vol: 0.03, when: t, decay: true });
  }

  // Ball off the rim / bouncing.
  bounce() {
    this.a.tone({ freq: 160, to: 70, type: 'sine', dur: 0.1, vol: 0.25, decay: true, glide: 0.08 });
    this.a.noise({ dur: 0.04, vol: 0.08, filter: { type: 'lowpass', freq: 400, q: 0.7 } });
  }

  cheer() {
    const t = this.t;
    for (let i = 0; i < 9; i++) {
      this.a.noise({ when: t + i * 0.07 + Math.random() * 0.05, dur: 0.18, vol: 0.05, filter: { type: 'bandpass', freq: 900 + Math.random() * 1600, q: 1.5 } });
    }
    [72, 76, 79].forEach((n, i) => this.a.tone({ freq: midi(n), type: 'triangle', when: t + 0.05 + i * 0.06, dur: 0.4, vol: 0.07, decay: true }));
  }

  // Low rumbling loop for the moving train. Returns a stop function.
  startRumble() {
    const a = this.a;
    if (!a.ctx || this.loops.has('rumble')) return;
    const n = a.noise({ vol: 0.0001, loop: true, filter: { type: 'lowpass', freq: 160, q: 0.7 } });
    n.gain.gain.setTargetAtTime(0.22, a.now, 0.6);
    this.loops.set('rumble', n);
  }

  setRumble(level) {
    const n = this.loops.get('rumble');
    if (n) n.gain.gain.setTargetAtTime(0.02 + level * 0.22, this.a.now, 0.3);
  }

  stopRumble() {
    const n = this.loops.get('rumble');
    if (!n) return;
    n.gain.gain.setTargetAtTime(0.0001, this.a.now, 0.4);
    n.src.stop(this.a.now + 2);
    this.loops.delete('rumble');
  }

  clack() {
    const t = this.t;
    this.a.noise({ when: t, dur: 0.03, vol: 0.07, filter: { type: 'bandpass', freq: 700, q: 3 } });
    this.a.noise({ when: t + 0.12, dur: 0.03, vol: 0.06, filter: { type: 'bandpass', freq: 650, q: 3 } });
  }
}
