// Screen transitions drawn over everything on the display canvas:
//   fade   – door warps            stairs – slatted wipe (metro stairs)
//   iris   – circle close/open     battle – Pokémon-style flash + bars
// run() resolves when the transition has fully finished; onMid fires while
// the screen is covered (swap maps/scenes there).

import { rec } from '../core/transcript.js';

const DUR = {
  fade: [0.3, 0.32],
  stairs: [0.42, 0.38],
  iris: [0.5, 0.42],
  battle: [1.0, 0.45],
};

export class Transitions {
  constructor() {
    this.cur = null;
  }

  get active() {
    return Boolean(this.cur);
  }

  run(type, onMid, opts = {}) {
    rec({ type: 'transition', kind: type === 'battle' ? 'battle' : 'fade', style: type });
    return new Promise((resolve) => {
      if (this.cur) this.cur.resolve();
      this.cur = { type, t: 0, phase: 'out', onMid, resolve, opts, dur: DUR[type] ?? DUR.fade };
    });
  }

  update(dt) {
    const c = this.cur;
    if (!c) return;
    c.t += dt;
    if (c.phase === 'out' && c.t >= c.dur[0]) {
      c.phase = 'in';
      c.t = 0;
      try {
        c.onMid?.();
      } catch (err) {
        console.error('[transition] mid callback failed', err);
      }
    } else if (c.phase === 'in' && c.t >= c.dur[1]) {
      this.cur = null;
      c.resolve();
    }
  }

  render(r) {
    const c = this.cur;
    if (!c) return;
    const ctx = r.dctx;
    const W = r.W, H = r.H;
    const p = c.phase === 'out' ? Math.min(1, c.t / c.dur[0]) : 1 - Math.min(1, c.t / c.dur[1]);
    ctx.save();
    switch (c.type) {
      case 'stairs': {
        const slats = 12, sh = Math.ceil(H / slats);
        ctx.fillStyle = '#120e18';
        for (let i = 0; i < slats; i++) {
          const w = Math.ceil(W * Math.min(1, p * 1.3 - (i % 3) * 0.1));
          if (w <= 0) continue;
          if (i % 2) ctx.fillRect(W - w, i * sh, w, sh);
          else ctx.fillRect(0, i * sh, w, sh);
        }
        break;
      }
      case 'iris': {
        const cx = c.opts.cx ?? W / 2, cy = c.opts.cy ?? H / 2;
        const maxR = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
        const rad = Math.max(0, (1 - p) * maxR);
        ctx.fillStyle = '#120e18';
        ctx.beginPath();
        ctx.rect(0, 0, W, H);
        ctx.arc(cx, cy, rad, 0, Math.PI * 2, true);
        ctx.fill('evenodd');
        break;
      }
      case 'battle': {
        if (c.phase === 'out') {
          const flashEnd = 0.38;
          if (c.t < flashEnd) {
            const on = Math.floor(c.t / 0.095) % 2 === 0;
            ctx.fillStyle = on ? 'rgba(255,255,255,0.85)' : 'rgba(20,14,30,0.55)';
            ctx.fillRect(0, 0, W, H);
          } else {
            const q = Math.min(1, (c.t - flashEnd) / (c.dur[0] - flashEnd));
            const bars = 10, bh = Math.ceil(H / bars);
            ctx.fillStyle = '#120e18';
            for (let i = 0; i < bars; i++) {
              const w = Math.ceil(W * easeIn(Math.min(1, q * 1.25 - i * 0.025)));
              if (w <= 0) continue;
              if (i % 2) ctx.fillRect(W - w, i * bh, w, bh);
              else ctx.fillRect(0, i * bh, w, bh);
            }
          }
        } else {
          ctx.fillStyle = `rgba(255,255,255,${p})`;
          ctx.fillRect(0, 0, W, H);
        }
        break;
      }
      default:
        ctx.fillStyle = `rgba(18,14,24,${p})`;
        ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }
}

function easeIn(t) {
  return Math.max(0, t) ** 2;
}
