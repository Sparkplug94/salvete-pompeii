// On board the Shanghai Maglev: 0 → 300 km/h in a couple of minutes (well,
// seconds — hold Shift to go faster still), fields and towns streaking past
// the windows, the famous speed display, and Pudong Airport 7 minutes later.

import { StateMachine } from '../../core/stateMachine.js';
import { LINES } from '../../metro/network.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });
const W = 24;
const DOOR_X = [5, 6, 17, 18];
const THEME = { line: LINES.MAG.color, lineDk: LINES.MAG.dark, lineHi: LINES.MAG.light };
const seats = `=${'u'.repeat(4)}ee${'u'.repeat(10)}ee${'u'.repeat(4)}=`;
const aisle = `=${'e'.repeat(W - 2)}=`;
const TOP = 300;

function rideStates(world, api, ctl) {
  const g = world.game;
  const dyn = world.dyn;
  const kmh = (v) => {
    ctl.kmh = v;
    dyn.trainSpeed = v / TOP;
    g.hud.speedo(v);
    g.sfx.setRumble(0.25 + (v / TOP) * 0.55);
  };
  return {
    boarding: {
      enter() {
        dyn.trainDaylight = true;
        dyn.trainStation = true;
        dyn.trainDoorsOpen = 1;
        dyn.trainExitOpen = false;
        g.hud.speedo(0);
      },
      update(dt, t) { if (t > 1.5) this.fsm.go('closing'); },
    },
    closing: {
      enter() { g.sfx.doorWarning(); },
      update(dt, t) {
        dyn.trainDoorsOpen = Math.max(0, 1 - Math.max(0, t - 0.8) / 0.6);
        if (t > 1.6) this.fsm.go('accel');
      },
    },
    accel: {
      enter() {
        dyn.trainStation = false;
        g.sfx.startRumble();
        api.announce(L('广播', '欢迎乘坐上海磁浮列车。本次列车开往浦东国际机场，运行时间约七分钟。', 'huānyíng chéngzuò Shànghǎi cífú lièchē. běn cì lièchē kāiwǎng Pǔdōng Guójì Jīchǎng, yùnxíng shíjiān yuē qī fēnzhōng.', 'Welcome aboard the Shanghai Maglev. This train runs to Pudong International Airport; the journey takes about seven minutes.'));
      },
      update(dt, t) {
        kmh(Math.min(TOP, TOP * Math.pow(t / 11, 1.3)));
        world.camera.shake = 0.3 + dyn.trainSpeed * 0.5;
        if (t >= 11) this.fsm.go('cruise');
      },
    },
    cruise: {
      enter() {
        kmh(TOP);
        api.announce(L('广播', '现在的速度是每小时三百公里。', 'xiànzài de sùdù shì měi xiǎoshí sānbǎi gōnglǐ.', 'We are now travelling at 300 kilometres per hour.'));
        g.sfx.fanfare();
      },
      update(dt, t) {
        kmh(TOP - Math.abs(Math.sin(t * 2)) * 2);
        world.camera.shake = 0.8;
        if (t >= 6) this.fsm.go('decel');
      },
    },
    decel: {
      update(dt, t) {
        kmh(Math.max(0, TOP * (1 - t / 9)));
        world.camera.shake = dyn.trainSpeed * 0.7;
        if (t >= 9) this.fsm.go('arrived');
      },
    },
    arrived: {
      enter() {
        kmh(0);
        world.camera.shake = 0;
        g.sfx.stopRumble();
        g.sfx.arrivalChime();
        dyn.trainStation = true;
        api.announce(L('广播', '浦东国际机场站到了。请带好您的行李。', 'Pǔdōng Guójì Jīchǎng zhàn dào le. qǐng dài hǎo nín de xíngli.', 'We have arrived at Pudong International Airport. Please take all your luggage with you.'));
      },
      update(dt, t) {
        dyn.trainDoorsOpen = Math.min(1, Math.max(0, (t - 0.8) / 0.6));
        if (dyn.trainDoorsOpen >= 1 && !dyn.trainExitOpen) {
          dyn.trainExitOpen = true;
          api.toast({ icon: '✈️', text: 'Pudong International Airport! Walk out through the open doors.' });
        }
      },
    },
  };
}

async function exit(api, world) {
  world.game.hud.speedo(null);
  world.game.sfx.stopRumble();
  world.state.maglevRide = null;
  api.flag('rodeMaglev');
  return api.warp({ to: 'airport', tx: 5, ty: 25, dir: 'up', style: 'fade' });
}

export default {
  id: 'maglevTrain',
  name: { zh: '磁浮列车', py: 'cífú lièchē', en: 'Shanghai Maglev · to Pudong Airport' },
  music: 'maglev',
  ambient: 'train',
  theme: THEME,
  grid: [
    [...Array(W)].map((_, x) => (DOOR_X.includes(x) ? 'Z' : 'X')).join(''),
    seats,
    aisle,
    aisle,
    aisle,
    seats,
    '_'.repeat(W),
  ],
  spawn: { x: 6, y: 2, dir: 'down' },
  npcs: [
    {
      id: 'friendMT', char: 'friend', x: 10, y: 3, dir: 'up', name: '小李', keepFacing: true,
      talk: async (api, w) => {
        const v = Math.round(w.mapState.ride?.kmh ?? 0);
        await api.say([v > 250
          ? L('小李', `你看速度表！每小时${v}公里！太快了！`, `nǐ kàn sùdùbiǎo! měi xiǎoshí ${v} gōnglǐ! tài kuài le!`, `Look at the speedometer — ${v} km/h! So fast!`)
          : L('小李', '磁悬浮以前最快每小时四百三十一公里！', 'cíxuánfú yǐqián zuì kuài měi xiǎoshí sìbǎi sānshíyī gōnglǐ!', 'The Maglev used to go up to 431 km/h!')]);
      },
    },
    {
      id: 'bizman', char: 'commuter', x: 15, y: 4, dir: 'up', name: 'Business traveller', keepFacing: true,
      lines: [L('Business traveller', '我每个星期都坐磁悬浮去机场。', 'wǒ měi ge xīngqī dōu zuò cíxuánfú qù jīchǎng.', 'I take the Maglev to the airport every week.')],
    },
    {
      id: 'tourists', char: 'tourist', x: 20, y: 2, dir: 'down', name: 'Tourist', keepFacing: true,
      lines: [L('Tourist', '哇，外面的房子都变成线了！', 'wā, wàimiàn de fángzi dōu biànchéng xiàn le!', 'Wow, the houses outside have turned into streaks!')],
    },
  ],
  warps: DOOR_X.map((x) => ({ x, y: 0, when: (w) => w.dyn.trainExitOpen, script: (api, w) => exit(api, w) })),
  examineTiles: {
    X: [{ text: 'Fields, canals and apartment blocks whip past the window.' }],
    u: [{ text: 'Soft blue seats. Much comfier than the metro.' }],
  },
  onBump(world, api, x, y) {
    if (world.map.tile(x, y) !== 'Z' || world.dyn.trainExitOpen) return false;
    if (world.time - (world.mapState.doorMsgAt ?? -99) < 5) return true;
    world.mapState.doorMsgAt = world.time;
    world.run(() => api.say([{ text: 'The doors are closed. Hold Shift (or B on touch screens) to speed up the ride.' }]));
    return true;
  },
  // Daylight countryside streaming past (parallax layers).
  drawBackdrop(world, ctx, camX, camY, vw, vh) {
    const d = world.dyn;
    const speed = d.trainSpeed ?? 0;
    const t = world.time;
    const sky = ctx.createLinearGradient(0, 0, 0, vh);
    sky.addColorStop(0, '#7ec3ea');
    sky.addColorStop(0.55, '#d7ecf6');
    sky.addColorStop(0.56, '#9cc07a');
    sky.addColorStop(1, '#7fa860');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, vw, vh);
    const mid = Math.round(vh * 0.55);
    const layer = (k, gap, h, col, seed) => {
      const off = ((t * speed * 900 * k) % (gap * 20));
      for (let i = -1; i < vw / gap + 2; i++) {
        const x = Math.round(i * gap - off);
        const hh = h + ((i * seed) % 7) * 3;
        ctx.fillStyle = col;
        ctx.fillRect(x, mid - hh, Math.round(gap * 0.6 + speed * gap * 0.8), hh);
      }
    };
    layer(0.15, 70, 26, '#b9c8d4', 5);
    layer(0.35, 44, 14, '#d8d1c1', 3);
    layer(0.9, 30, 6, '#5f8f4a', 7);
    // near-field streaks (the guideway fence)
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 18; i++) {
      const y = mid + 6 + ((i * 37) % Math.max(1, vh - mid - 6));
      const span = vw + 200;
      const x = ((((i * 173) - t * (40 + speed * 1400)) % span) + span) % span - 100;
      ctx.fillRect(Math.round(x), y, 4 + Math.round(speed * 60), 1);
    }
  },
  onEnter(world, api) {
    const ctl = { kmh: 0 };
    ctl.fsm = new StateMachine(ctl, rideStates(world, api, ctl), 'boarding');
    world.mapState.ride = ctl;
  },
  update(world, api, dt) {
    const ctl = world.mapState.ride;
    if (!ctl) return;
    const g = world.game;
    const frozen = world.busy || g.transitions.active || world.warping;
    const ff = !frozen && g.input.isDown('run') && !world.dyn.trainStation;
    ctl.fsm.update(dt * (ff ? 3 : 1));
  },
  onLeave(world) {
    world.game.hud.speedo(null);
    world.game.sfx.stopRumble();
  },
};
