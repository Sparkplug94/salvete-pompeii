// 龙阳路磁浮站 — the Shanghai Maglev terminal at Longyang Road (above the
// Line 2 station). An elevated platform open to the morning sky — the
// Pudong skyline in the distance — under a white canopy; glass walls and
// fare gates; and a bright hall with the ticket office, a scale model of
// the train and the 431 km/h record board. Boarding starts the bird's-eye
// ride (maglevRoute).

import { StateMachine } from '../../core/stateMachine.js';
import { buildMaglevSprite } from '../../assets/propArt.js';
import { TILE_DEFS } from '../../assets/tileArt.js';
import { enterStation } from './metroStations.js';
import { LINES } from '../../metro/network.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });
const W = 34;
const THEME = { line: LINES.MAG.color, lineDk: LINES.MAG.dark, lineHi: LINES.MAG.light };
const L2 = { line: LINES.L2.color, lineDk: LINES.L2.dark, lineHi: LINES.L2.light };
export const MAG_DOORS = [8, 9, 16, 17, 24, 25];
const FAR = W * 16 + 120;
let sprite = null;

// The open side of the platform: nothing drawn, so the sky backdrop shows.
TILE_DEFS['Ю'] ??= { name: 'open-sky', solid: true, draw() {} };

function grid() {
  const rows = [
    'Ю'.repeat(W),
    'Ю'.repeat(W),
    'Ю'.repeat(W),
    '§'.repeat(W),
    [...Array(W)].map((_, x) => (MAG_DOORS.includes(x) ? 'O' : '|')).join(''),
    'Y'.repeat(W),
    'Ξ'.repeat(W),
    'Ξ'.repeat(W),
    'Ξ'.repeat(W),
    'Ξ'.repeat(W),
    `${'Ж'.repeat(15)}GGGG${'Ж'.repeat(15)}`,
    'Ш'.repeat(W),
    'Ш'.repeat(W),
    `ШШ${'C'.repeat(6)}${'Ш'.repeat(W - 8)}`,
  ];
  for (let y = 14; y <= 19; y++) rows.push('Ш'.repeat(W));
  rows.push(`${'Ш'.repeat(14)}#ssss#${'Ш'.repeat(14)}`);
  rows.push(`${'Ш'.repeat(14)}#ssss#${'Ш'.repeat(14)}`);
  rows.push(' '.repeat(W));
  return rows;
}

// Morning sky over Pudong behind the open platform.
function drawSky(world, ctx, camX, camY, vw, vh) {
  const horizon = 3 * 16 - camY;
  const g = ctx.createLinearGradient(0, horizon - 60, 0, horizon);
  g.addColorStop(0, '#8cc8ec');
  g.addColorStop(1, '#e8f3f8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, vw, Math.max(0, horizon));
  // distant skyline (Shanghai Tower, Jin Mao, SWFC, the Pearl Tower)
  ctx.fillStyle = '#b9cbd9';
  const base = horizon - 2;
  const sx = -camX * 0.25 + 40;
  const blocks = [[0, 10, 18], [22, 16, 12], [40, 12, 22], [70, 14, 14], [130, 18, 16], [160, 10, 26], [196, 14, 12], [260, 20, 14], [300, 12, 20], [340, 16, 10]];
  for (const [x, w, h] of blocks) ctx.fillRect(Math.round(sx + x), base - h, w, h);
  ctx.fillStyle = '#a7bccd';
  ctx.fillRect(Math.round(sx + 96), base - 44, 7, 44); // Shanghai Tower
  ctx.fillRect(Math.round(sx + 98), base - 48, 3, 4);
  ctx.fillRect(Math.round(sx + 110), base - 34, 6, 34); // Jin Mao
  ctx.fillRect(Math.round(sx + 112), base - 38, 2, 4);
  ctx.fillRect(Math.round(sx + 120), base - 38, 6, 38); // SWFC
  ctx.fillStyle = '#c9a3b6';
  ctx.fillRect(Math.round(sx + 230), base - 40, 1, 40); // Pearl Tower
  ctx.fillRect(Math.round(sx + 228), base - 14, 5, 5);
  ctx.fillRect(Math.round(sx + 229), base - 28, 3, 3);
  // drifting clouds
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 5; i++) {
    const x = ((i * 173 + world.time * 6) % (vw + 160)) - 80;
    const y = horizon - 40 + (i % 3) * 9;
    ctx.fillRect(Math.round(x), Math.round(y), 34, 4);
    ctx.fillRect(Math.round(x + 6), Math.round(y - 3), 18, 3);
  }
  // below the platform: the station's concrete
  ctx.fillStyle = '#3a3f4a';
  if (horizon < vh) ctx.fillRect(0, Math.max(0, horizon), vw, vh - Math.max(0, horizon));
}

// The canopy's edge over the platform, with slim columns.
function drawCanopy(world, ctx, camX, camY) {
  const y = -camY;
  ctx.fillStyle = '#1f78c8';
  ctx.fillRect(-camX, y, W * 16, 3);
  ctx.fillStyle = '#dfe3e8';
  for (let x = 4; x < W; x += 10) ctx.fillRect(x * 16 + 6 - camX, y + 3, 3, 3 * 16 - 3);
}

function trainStates(world, ctl) {
  const sfx = world.game.sfx;
  const dyn = world.dyn;
  return {
    away: {
      enter() { dyn.trainDocked = false; dyn.doorsOpen = 0; ctl.trainX = FAR; },
      update(dt, t) { if (t > 2.2) this.fsm.go('arriving'); },
    },
    arriving: {
      enter() { sfx.startRumble(); },
      update(dt, t) {
        const k = Math.min(1, t / 2.8);
        ctl.trainX = FAR * Math.pow(1 - k, 3);
        sfx.setRumble((1 - k) * 0.6);
        if (k >= 1) this.fsm.go('docked');
      },
    },
    docked: {
      enter() { sfx.stopRumble(); sfx.arrivalChime(); dyn.trainDocked = true; ctl.trainX = 0; },
      update(dt, t) {
        dyn.doorsOpen = Math.min(1, Math.max(0, (t - 0.5) / 0.7));
      },
    },
  };
}

async function board(api, world) {
  world.state.maglevRide = { t: 0 };
  return api.warp({ to: 'maglevRoute', style: 'fade' });
}

export default {
  id: 'maglevStation',
  name: { zh: '龙阳路 · 磁浮站', py: 'Lóngyáng Lù · cífú zhàn', en: 'Longyang Road · Maglev station' },
  music: 'airport',
  ambient: 'indoor',
  edge: 'void',
  theme: THEME,
  grid,
  spawn: { x: 16, y: 19, dir: 'up' },
  gatesOpen: (s) => Boolean(s.flags.maglevTicket),
  drawBackdrop: drawSky,
  decals: [
    { type: 'sign', x: 1, y: 0.4, w: 9, h: 0.5, bg: '#ffffff', border: '#ffffff' },
    { type: 'sign', x: 12, y: 0.4, w: 10, h: 0.5, bg: '#ffffff', border: '#ffffff' },
    { type: 'sign', x: 24, y: 0.4, w: 9, h: 0.5, bg: '#ffffff', border: '#ffffff' },
    { type: 'sign', x: 0.5, y: 10.2, w: 6, h: 0.62, bg: LINES.MAG.color, border: LINES.MAG.dark },
    { type: 'sign', x: 27.5, y: 10.2, w: 6, h: 0.62, bg: '#0c1420', border: '#1f78c8' },
  ],
  labels: [
    { text: '龙阳路站 · 磁浮 Longyang Road Maglev', x: 1, y: 0.4, w: 9, h: 0.5, color: '#155591', behindTrain: true },
    { text: (w) => ({ away: '下一班列车即将进站 · Next train arriving', arriving: '列车进站 · Train arriving', docked: '请上车 · Boarding now' })[w.mapState.train?.fsm?.name] ?? '', x: 12, y: 0.4, w: 10, h: 0.5, color: '#1c1622', behindTrain: true },
    { text: '往 浦东国际机场 → 约7分钟', x: 24, y: 0.4, w: 9, h: 0.5, color: '#155591', behindTrain: true },
    { text: '磁浮 Maglev ↑', x: 0.5, y: 10.2, w: 6, h: 0.62, color: '#ffffff' },
    { text: '最高速度 431 km/h', x: 27.5, y: 10.2, w: 6, h: 0.62, color: '#7ad0ff' },
  ],
  props: [
    { type: 'hangSignLine', x: 5, y: 15, labels: [{ text: '售票处 · Tickets', x: 5, y: 4, w: 70, h: 9, color: '#ffffff', overhead: true }] },
    { type: 'hangSignExit', x: 17, y: 13, labels: [{ text: '↑ 进站 · Maglev', x: 3, y: 4, w: 58, h: 9, color: '#1c1622', overhead: true }] },
    { type: 'hangSignLine', x: 17, y: 22, theme: L2, labels: [{ text: '地铁2号线 Metro Line 2 ↓', x: 5, y: 4, w: 70, h: 9, color: '#ffffff', overhead: true }] },
    {
      type: 'maglevModel', x: 23, y: 13,
      examine: [
        { text: 'A scale model of the Shanghai Maglev. The line opened in 2002 — the world’s first commercial maglev.' },
        L('Plaque', '上海磁浮示范运营线，全长三十公里。', 'Shànghǎi cífú shìfàn yùnyíng xiàn, quán cháng sānshí gōnglǐ.', 'Shanghai Maglev demonstration line, 30 km long.'),
      ],
    },
    {
      type: 'speedPlaque', x: 28, y: 13,
      examine: [
        L('Plaque', '最高速度：每小时四百三十一公里。', 'zuì gāo sùdù: měi xiǎoshí sìbǎi sānshíyī gōnglǐ.', 'Top speed: 431 kilometres per hour.'),
        { text: 'Today it runs at up to 300 km/h — still the fastest train ride in Shanghai.' },
      ],
    },
    { type: 'flightBoard', x: 29, y: 7,
      labels: [
        { text: '磁浮 Maglev', x: 4, y: 2, w: 40, h: 6, color: '#ffffff', overhead: true },
        { text: '浦东国际机场  7分钟', x: 4, y: 10, w: 72, h: 4.5, color: '#7affc0', overhead: true },
        { text: '每15分钟一班', x: 4, y: 15, w: 72, h: 4.5, color: '#ffd76a', overhead: true },
        { text: '单程 ¥50 · 往返 ¥80', x: 4, y: 20, w: 72, h: 4.5, color: '#ffd76a', overhead: true },
      ],
      examine: [L('Board', '浦东国际机场，七分钟。每十五分钟一班。', 'Pǔdōng Guójì Jīchǎng, qī fēnzhōng. měi shíwǔ fēnzhōng yì bān.', 'Pudong Airport: 7 minutes. A train every 15 minutes.')],
    },
    { type: 'rowSeats', x: 3, y: 8 }, { type: 'rowSeats', x: 12, y: 8 }, { type: 'rowSeats', x: 20, y: 8 },
    { type: 'rowSeats', x: 21, y: 17 }, { type: 'rowSeats', x: 26, y: 17 },
    { type: 'pottedPlant', x: 11, y: 12 }, { type: 'pottedPlant', x: 22, y: 12, seed: 1 }, { type: 'pottedPlant', x: 33, y: 19 },
    { type: 'trolley', x: 30, y: 16 }, { type: 'suitcase', x: 25, y: 16, seed: 1 },
  ],
  npcs: [
    {
      id: 'magstaff', char: 'maglevStaff', x: 4, y: 12, dir: 'down', name: '售票员',
      talk: async (api, w, npc) => {
        if (w.state.flags.maglevTicket) {
          await api.say([L('售票员', '你们有票了！请进站，列车马上开。', 'nǐmen yǒu piào le! qǐng jìn zhàn, lièchē mǎshàng kāi.', 'You have tickets! Please go through — the train leaves soon.')]);
          const c = await api.choose({ text: 'Practice buying Maglev tickets again?' }, ['再来一次 · Again', '不用了 · No thanks']);
          if (c === 0) await api.encounter('maglev_ticket', npc);
          return;
        }
        await api.encounter('maglev_ticket', npc);
      },
    },
    {
      id: 'friendM', char: 'friend', x: 10, y: 15, dir: 'left', name: '小李',
      when: (s) => !s.flags.rodeMaglev,
      talk: async (api, w) => {
        await api.say([w.state.flags.maglevTicket
          ? L('小李', '走吧！磁悬浮在上面等我们。从上面可以看到整个浦东！', 'zǒu ba! cíxuánfú zài shàngmiàn děng wǒmen. cóng shàngmiàn kěyǐ kàn dào zhěng ge Pǔdōng!', 'Let’s go! The Maglev is waiting up there — you can see all of Pudong from the top!')
          : L('小李', '你去售票处买票吧。你有今天的机票，可以便宜一点儿！', 'nǐ qù shòupiàochù mǎi piào ba. nǐ yǒu jīntiān de jīpiào, kěyǐ piányi yìdiǎnr!', 'Go buy tickets at the ticket office. With today’s plane ticket it’s a bit cheaper!')]);
      },
    },
    {
      id: 'pilot', char: 'pilot', x: 19, y: 16, dir: 'down', name: 'Pilot', wander: 1,
      lines: [L('Pilot', '我每天坐磁悬浮去机场上班！', 'wǒ měitiān zuò cíxuánfú qù jīchǎng shàngbān!', 'I ride the Maglev to work at the airport every day!')],
    },
    {
      id: 'traveller', char: 'traveller', x: 27, y: 15, dir: 'up', name: 'Traveller',
      lines: [L('Traveller', '三百公里！比高铁还快！', 'sānbǎi gōnglǐ! bǐ gāotiě hái kuài!', '300 km/h! Even faster than the bullet train!')],
    },
    {
      id: 'kidM', char: 'kid', x: 24, y: 14, dir: 'up', name: 'Kid',
      lines: [L('Kid', '这个火车没有轮子！它会飞！', 'zhège huǒchē méiyǒu lúnzi! tā huì fēi!', 'This train has no wheels! It flies!')],
    },
    {
      id: 'platformGuard', char: 'guard', x: 14, y: 7, dir: 'down', name: 'Staff',
      lines: [L('Staff', '列车进站，请站在黄线后面！', 'lièchē jìn zhàn, qǐng zhàn zài huángxiàn hòumiàn!', 'Train arriving — please stand behind the yellow line!')],
    },
  ],
  warps: [
    ...[15, 16, 17, 18].flatMap((x) => [20, 21].map((y) => ({ x, y, script: (api, w) => enterStation(api, w, 'longyanglu') }))),
    ...MAG_DOORS.map((x) => ({ x, y: 4, when: (w) => w.dyn.doorsOpen >= 1, script: (api, w) => board(api, w) })),
  ],
  examineTiles: {
    '§': [{ text: 'The Maglev guideway. No wheels, no rails — the train floats a centimetre above it on magnets.' }],
    '|': [{ text: 'Platform screen doors. Beyond them, the morning sky over Pudong.' }],
    'Ж': [{ text: 'Tall glass walls. You can see the platform — and the white train when it pulls in.' }],
  },
  onBump(world, api, x, y) {
    if (world.map.tile(x, y) !== 'G' || world.dyn.gatesOpen) return false;
    world.game.sfx.gateDenied();
    if (world.time - (world.mapState.gateMsgAt ?? -99) < 6) return true;
    world.mapState.gateMsgAt = world.time;
    world.run(() => api.say([
      L('Gate', '请刷票。', 'qǐng shuā piào.', 'Please scan your ticket.'),
      { text: 'The Maglev has its own tickets — buy them at the 售票处 (ticket office) on the left.' },
    ]));
    return true;
  },
  onEnter(world, api) {
    sprite ??= buildMaglevSprite(W, MAG_DOORS);
    const ctl = { trainX: FAR };
    ctl.fsm = new StateMachine(ctl, trainStates(world, ctl), 'away');
    world.mapState.train = ctl;
    if (world.state.flags.atLongyang) return;
    api.flag('atLongyang');
    world.run(() => api.say([
      L('小李', '到了！这是磁悬浮站。我们去买票吧！', 'dào le! zhè shì cíxuánfú zhàn. wǒmen qù mǎi piào ba!', 'Here we are — the Maglev station! Let’s buy tickets!'),
      { text: 'New objective: buy Maglev tickets at the 售票处 (ticket office, left of the hall).' },
    ]));
  },
  update(world, api, dt) {
    const ctl = world.mapState.train;
    if (!ctl) return;
    ctl.fsm.update(dt);
    world.dyn.trainX = ctl.trainX;
    world.dyn.trainW = W * 16;
  },
  drawUnder(world, ctx, camX, camY) {
    const ctl = world.mapState.train;
    if (!ctl || !sprite) return;
    const x = Math.round(ctl.trainX - camX);
    const y = 4 * 16 - sprite.height - camY;
    ctx.drawImage(sprite, x, y);
  },
  drawOver: drawCanopy,
};
