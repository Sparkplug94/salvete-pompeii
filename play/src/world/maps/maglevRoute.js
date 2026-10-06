// The Maglev ride from above: a cinematic, bird's-eye map of the 30 km run
// from 龙阳路 to Pudong Airport. The camera follows the white train along
// its elevated guideway — out of the city, over a highway, fields, canals,
// villages and wetlands, past the runways — at up to 300 km/h, and into the
// airport Maglev station. Hold Shift to fast-forward. No walking here
// (def.cinematic): WorldScene hides the player and follows cameraTarget.

import { StateMachine } from '../../core/stateMachine.js';
import { mulberry32 } from '../../core/rng.js';
import { maglevTopSprite } from '../../assets/maglevArt.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });
const W = 214;
const H = 28;
const GY = 13; // the guideway row
const LEN = 9; // train length in tiles
const START = 13 * 16; // train nose at Longyang Road
const END = 207 * 16; // …and at the airport
const TOP = 300;
const ACC = 10, CRUISE = 8, DEC = 9;
const VMAX = (END - START) / (ACC / 2.3 + CRUISE + DEC / 2);
const CANALS = [[66, 2], [102, 2], [124, 4], [146, 2]];

function grid() {
  const rand = mulberry32(3011);
  const rows = Array.from({ length: H }, () => Array(W).fill('g'));
  const set = (x, y, ch) => { if (x >= 0 && y >= 0 && x < W && y < H) rows[y][x] = ch; };
  const fill = (x0, y0, w, h, ch) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) set(x, y, ch); };
  // ---- the city at the start: Longyang Road and Zhangjiang
  for (let x = 0; x < 36; x++) for (let y = 0; y < H; y++) set(x, y, (x + y * 3) % 7 < 4 ? 'U' : 'R');
  for (const ry of [5, 21]) fill(0, ry, 36, 2, 'r');
  for (const rx of [16, 26]) fill(rx, 0, 2, H, 'r');
  fill(0, 11, 36, 5, ',');
  // ---- the highway
  fill(35, 0, 4, H, 'r');
  // ---- countryside: a patchwork of fields
  const crops = ['ϟ', 'ϡ', 'Ϟ', 'ϟ', 'ϟ', 'g'];
  for (let x = 39; x < 176;) {
    const w = 5 + Math.floor(rand() * 7);
    for (const [y0, h] of [[0, 5], [6, 5], [16, 5], [22, 6]]) fill(x, y0, w - 1, h, crops[Math.floor(rand() * crops.length)]);
    x += w;
  }
  // villages: farmhouse roofs with a lane
  for (const [vx, vy] of [[50, 2], [78, 17], [92, 3], [112, 18], [136, 2], [168, 19]]) {
    fill(vx - 1, vy - 1, 8, 6, 'g');
    for (let i = 0; i < 6; i++) set(vx + (i % 3) * 2 + (i > 2 ? 1 : 0), vy + (i > 2 ? 2 : 0), 'Ϫ');
    fill(vx - 1, vy + 4, 8, 1, '.');
  }
  // wetlands with ponds before the airport
  fill(152, 0, 24, 11, 'ϖ');
  fill(152, 16, 24, 12, 'ϖ');
  for (const [px, py, pw, ph] of [[156, 2, 5, 3], [165, 6, 6, 3], [158, 19, 7, 4], [170, 23, 4, 3]]) fill(px, py, pw, ph, 'w');
  // canals and a river crossing under the guideway
  for (const [cx, cw] of CANALS) fill(cx, 0, cw, H, 'w');
  // ---- the airport: runways and the terminal
  fill(176, 0, W - 176, H, ',');
  for (const ry of [2, 22]) {
    fill(176, ry, W - 176, 3, 'Ϻ');
    fill(176, ry + 1, W - 176, 1, 'ϼ');
  }
  fill(182, 16, 13, 4, 'ϵ');
  // ---- the guideway corridor and the two stations' canopies
  fill(0, GY - 1, W, 3, 'g');
  fill(0, GY, W, 1, 'ϻ');
  for (const sx of [2, 196]) {
    fill(sx, GY - 4, 13, 3, 'ϵ');
    fill(sx, GY + 2, 13, 3, 'ϵ');
  }
  return rows.map((r) => r.join(''));
}

// ---- the ride
function rideStates(world, api, ctl) {
  const g = world.game;
  const setKmh = (v) => {
    ctl.kmh = v;
    g.hud.speedo(Math.round(v));
    g.sfx.setRumble(0.2 + (v / TOP) * 0.55);
  };
  return {
    docked: {
      enter() {
        ctl.s = 0;
        g.hud.speedo(0);
        g.sfx.doorWarning();
      },
      update(dt, t) { if (t > 2.2) this.fsm.go('accel'); },
    },
    accel: {
      enter() {
        g.sfx.startRumble();
        api.announce(rev(world)
          ? L('广播', '欢迎乘坐上海磁浮列车。本次列车开往龙阳路，运行时间约七分钟。', 'huānyíng chéngzuò Shànghǎi cífú lièchē. běn cì lièchē kāiwǎng Lóngyáng Lù, yùnxíng shíjiān yuē qī fēnzhōng.', 'Welcome aboard the Shanghai Maglev. This train runs to Longyang Road; the journey takes about seven minutes.')
          : L('广播', '欢迎乘坐上海磁浮列车。本次列车开往浦东国际机场，运行时间约七分钟。', 'huānyíng chéngzuò Shànghǎi cífú lièchē. běn cì lièchē kāiwǎng Pǔdōng Guójì Jīchǎng, yùnxíng shíjiān yuē qī fēnzhōng.', 'Welcome aboard the Shanghai Maglev. This train runs to Pudong International Airport; the journey takes about seven minutes.'));
      },
      update(dt, t) {
        const k = Math.min(1, t / ACC);
        ctl.s = (VMAX * ACC * Math.pow(k, 2.3)) / 2.3;
        setKmh(TOP * Math.pow(k, 1.3));
        if (k >= 1) this.fsm.go('cruise');
      },
    },
    cruise: {
      enter() {
        api.announce(L('广播', '现在的速度是每小时三百公里。', 'xiànzài de sùdù shì měi xiǎoshí sānbǎi gōnglǐ.', 'We are now travelling at 300 kilometres per hour.'));
        g.sfx.fanfare();
      },
      update(dt, t) {
        ctl.s += VMAX * dt;
        setKmh(TOP - Math.abs(Math.sin(t * 2)) * 2);
        if (t >= CRUISE) this.fsm.go('decel');
      },
    },
    decel: {
      enter() { ctl.s0 = ctl.s; },
      update(dt, t) {
        const k = Math.min(1, t / DEC);
        ctl.s = ctl.s0 + (END - START - ctl.s0) * (1 - (1 - k) * (1 - k));
        setKmh(TOP * (1 - k));
        if (k >= 1) this.fsm.go('arrived');
      },
    },
    arrived: {
      enter() {
        ctl.s = END - START;
        setKmh(0);
        g.sfx.stopRumble();
        g.sfx.arrivalChime();
        api.announce(rev(world)
          ? L('广播', '龙阳路站到了。请带好您的行李。', 'Lóngyáng Lù zhàn dào le. qǐng dài hǎo nín de xíngli.', 'We have arrived at Longyang Road. Please take all your luggage with you.')
          : L('广播', '浦东国际机场站到了。请带好您的行李。', 'Pǔdōng Guójì Jīchǎng zhàn dào le. qǐng dài hǎo nín de xíngli.', 'We have arrived at Pudong International Airport. Please take all your luggage with you.'));
      },
      update(dt, t) {
        if (t > 2.6 && !ctl.leaving) {
          ctl.leaving = true;
          world.run((a) => exit(a, world));
        }
      },
    },
  };
}

async function exit(api, world) {
  world.game.hud.speedo(null);
  world.game.sfx.stopRumble();
  const back = rev(world);
  world.state.maglevRide = null;
  if (back) return api.warp({ to: 'maglevStation', tx: 16, ty: 7, dir: 'down', style: 'fade' });
  api.flag('rodeMaglev');
  return api.warp({ to: 'airport', tx: 5, ty: 25, dir: 'up', style: 'fade' });
}

// The route strip at the top of the screen: 龙阳路 ━━●━━ 浦东国际机场.
function routeBar(world) {
  const el = document.createElement('div');
  el.className = 'mg-route';
  el.innerHTML = `<span class="mg-a">龙阳路<small>Longyang Rd</small></span>
    <span class="mg-track"><i class="mg-fill"></i><b class="mg-dot">🚄</b></span>
    <span class="mg-b">浦东国际机场<small>Pudong Airport · 30 km</small></span>
    <span class="mg-ff"><kbd data-touch="B">Shift</kbd> ⏩</span>`;
  world.game.ui.appendChild(el);
  return el;
}

// The return trip (state.maglevRide.dir === -1) runs airport → 龙阳路.
const rev = (world) => world.state.maglevRide?.dir === -1;
const nose = (world) => (rev(world) ? END - (world.mapState.ride?.s ?? 0) : START + (world.mapState.ride?.s ?? 0));
const speedK = (world) => (world.mapState.ride?.kmh ?? 0) / TOP;

// Drifting clouds (drawn over everything) and their shadows (on the ground).
function clouds(ctx, camX, camY, time, shadow) {
  for (let i = 0; i < 14; i++) {
    const span = W * 16 + 400;
    const x = ((i * 397 + time * 9) % span) - 200 - camX;
    const y = ((i * 131) % (H * 16)) - camY + (shadow ? 26 : 0);
    const r = 26 + (i % 4) * 9;
    ctx.fillStyle = shadow ? 'rgba(20,30,45,0.10)' : 'rgba(255,255,255,0.42)';
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.55, 0, 0, Math.PI * 2);
    ctx.ellipse(x + r * 0.7, y + 6, r * 0.7, r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// A plane seen from above, pointing right.
function plane(ctx, x, y, k = 1) {
  ctx.fillStyle = '#f4f6f9';
  ctx.fillRect(x - 14 * k, y - 2 * k, 28 * k, 4 * k);
  ctx.fillRect(x - 2 * k, y - 13 * k, 6 * k, 26 * k);
  ctx.fillRect(x - 13 * k, y - 6 * k, 3 * k, 12 * k);
  ctx.fillStyle = '#1f78c8';
  ctx.fillRect(x - 14 * k, y - 1 * k, 3 * k, 2 * k);
}

export default {
  id: 'maglevRoute',
  name: { zh: '磁浮列车', py: 'cífú lièchē', en: 'Shanghai Maglev · 龙阳路 → Pudong Airport' },
  music: 'maglev',
  ambient: 'day',
  bikes: false,
  cinematic: true,
  grid,
  spawn: { x: 1, y: 1, dir: 'right' },
  cameraTarget(world) {
    const lead = 40 + speedK(world) * 120;
    const half = (LEN * 16) / 2;
    return rev(world) ? { x: nose(world) + half - lead, y: GY * 16 + 8 } : { x: nose(world) - half + lead, y: GY * 16 + 8 };
  },
  props: [
    ...[[44, 9], [58, 10], [71, 16], [88, 9], [97, 16], [118, 9], [131, 16], [142, 10], [180, 10], [186, 15]].map(([x, y], i) => ({ type: 'planeTree', x, y, seed: i })),
  ],
  // traffic, boats, the train's shadow and the clouds' shadows
  drawUnder(world, ctx, camX, camY) {
    const t = world.time;
    // cars on the highway and the city roads
    for (let i = 0; i < 10; i++) {
      const down = i % 2 === 0;
      const y = ((i * 97 + t * (down ? 70 : -60)) % (H * 16) + H * 16) % (H * 16);
      ctx.fillStyle = ['#d63c3a', '#f4f6f9', '#3d7fc4', '#f2c14e', '#2b1d2a'][i % 5];
      ctx.fillRect(35 * 16 + (down ? 4 : 38) - camX, y - camY, 8, 14);
    }
    for (let i = 0; i < 8; i++) {
      const right = i % 2 === 0;
      const x = ((i * 131 + t * (right ? 55 : -50)) % (36 * 16) + 36 * 16) % (36 * 16);
      ctx.fillStyle = ['#f4f6f9', '#d63c3a', '#2b9a8d', '#f2c14e'][i % 4];
      ctx.fillRect(x - camX, (i < 4 ? 5 : 21) * 16 + (right ? 3 : 19) - camY, 13, 7);
    }
    // little boats on the canals
    CANALS.forEach(([cx, cw], i) => {
      const y = ((i * 211 + t * (12 + i * 3)) % (H * 16));
      ctx.fillStyle = '#8a5a3a';
      ctx.fillRect(cx * 16 + cw * 8 - 3 - camX, y - camY, 6, 14);
      ctx.fillStyle = '#e8d8b8';
      ctx.fillRect(cx * 16 + cw * 8 - 2 - camX, y + 4 - camY, 4, 5);
    });
    // a plane rolling down the far runway
    const px = 176 * 16 + ((t * 70) % ((W - 176) * 16 + 200)) - 100;
    plane(ctx, px - camX, 3 * 16 + 8 - camY, 1.2);
    plane(ctx, 205 * 16 - camX, 23 * 16 + 8 - camY, 1.2);
    // the train's shadow on the ground beside the guideway
    const len = LEN * 16;
    ctx.fillStyle = 'rgba(20,20,30,0.22)';
    const tail = rev(world) ? nose(world) : nose(world) - len;
    ctx.fillRect(tail + 6 - camX, GY * 16 + 14 - camY, len - 10, 7);
    clouds(ctx, camX, camY, t, true);
  },
  drawOver(world, ctx, camX, camY) {
    const spr = maglevTopSprite(LEN);
    const k = speedK(world);
    const back = rev(world) ? -1 : 1;
    const x = Math.round((rev(world) ? nose(world) : nose(world) - spr.width) - camX);
    const y = Math.round(GY * 16 + 1 - camY);
    // motion blur and speed lines
    if (k > 0.25) {
      for (const [d, a] of [[10, 0.22], [22, 0.12], [36, 0.06]]) {
        ctx.globalAlpha = a * k;
        ctx.drawImage(spr, x - d * k * back, y);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgba(255,255,255,${0.5 * k})`;
      for (let i = 0; i < 6; i++) {
        const ly = y - 6 + ((i * 7) % 26);
        const lx = back > 0 ? x - 40 - ((world.time * 600 + i * 53) % 120) : x + spr.width + 14 + ((world.time * 600 + i * 53) % 120);
        ctx.fillRect(Math.round(lx), ly, 26 + Math.round(30 * k), 1);
      }
    }
    ctx.drawImage(spr, x, y);
    clouds(ctx, camX, camY, world.time, false);
  },
  labels: [
    { text: '龙阳路站 · 磁浮', x: 3, y: GY - 3.6, w: 7, h: 0.8, color: '#155591' },
    { text: '浦东国际机场站 · 磁浮', x: 197, y: GY - 3.6, w: 9, h: 0.8, color: '#155591' },
    { text: '张江 Zhangjiang', x: 18, y: 8.2, w: 7, h: 0.7, color: '#ffffff' },
    { text: '浦东国际机场 Pudong Airport', x: 182.5, y: 17.2, w: 12, h: 0.8, color: '#155591' },
  ],
  onEnter(world, api) {
    const ctl = { s: 0, kmh: 0 };
    ctl.fsm = new StateMachine(ctl, rideStates(world, api, ctl), 'docked');
    world.mapState.ride = ctl;
    world.mapState.bar?.remove();
    world.mapState.bar = routeBar(world);
    if (rev(world)) world.mapState.bar.classList.add('rev');
  },
  update(world, api, dt) {
    const ctl = world.mapState.ride;
    if (!ctl) return;
    const g = world.game;
    const frozen = world.busy || g.transitions.active || world.warping;
    const ff = !frozen && g.input.isDown('run') && ctl.fsm.name !== 'arrived';
    if (!frozen || ctl.fsm.name === 'arrived') ctl.fsm.update(dt * (ff ? 3 : 1));
    world.camera.shake = speedK(world) * 0.6;
    const bar = world.mapState.bar;
    if (bar) {
      const k = Math.min(1, ctl.s / (END - START));
      bar.querySelector('.mg-fill').style.width = `${k * 100}%`;
      bar.querySelector('.mg-dot').style.left = `${k * 100}%`;
      bar.classList.toggle('ff', ff);
    }
  },
  onLeave(world) {
    world.game.hud.speedo(null);
    world.game.sfx.stopRumble();
    world.mapState.bar?.remove();
  },
};
