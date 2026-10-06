// The walkable Shanghai Metro. Every hub station gets
//   stn_<id>                 – concourse: exit to the street, ticket machines
//                              (route planner), 服务中心 counter, security,
//                              fare gates, stairwells down to each platform
//   plt_<id>_<line>_<dir>    – a side platform per line and direction with
//                              platform screen doors, hanging signs and a
//                              live arrival board; trains come and go
// and every line has one carriage map, train_<line>, that rides stop by stop
// (announcements, in-car LED board, doors on the correct side, passengers
// getting on and off) until the planned leg ends.
//
// Trips: state.trip = { dest } is set with the route planner; boarding checks
// the route from the current station, so wrong lines / directions (坐反了)
// are caught at the platform doors.

import { StateMachine } from '../../core/stateMachine.js';
import { buildTrainSprite } from '../../assets/propArt.js';
import { createGrid } from './mapBuilder.js';
import { P } from '../../assets/palette.js';
import {
  LINES, STATIONS, hubs, isOpen, findRoute, fare, nextStation, terminus, transfersAt, unlockHint, routeSummary,
} from '../../metro/network.js';
import { gatesOpen, setTrip, tripGuidance } from '../../metro/metroState.js';
import { mulberry32, hashString } from '../../core/rng.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });

export const concourseId = (st) => `stn_${st}`;
export const platformId = (st, line, dir) => `plt_${st}_${line}_${dir}`;
export const trainId = (line) => `train_${line}`;
export const themeOf = (lineId) => {
  const l = LINES[lineId];
  return { line: l.color, lineDk: l.dark, lineHi: l.light };
};

// Metro lines stopping at a station (the Maglev has its own terminal).
const metroLines = (st) => STATIONS[st].lines.filter((l) => !LINES[l].separate);
const departs = (st, line, dir) => Boolean(nextStation(line, st, dir));

// Doors open on one side; which one depends on the station and direction.
function doorSide(st, dir) {
  const base = STATIONS[st].door ?? (hashString(st) % 2 ? 'left' : 'right');
  const side = dir ? base : base === 'left' ? 'right' : 'left';
  return side === 'left' ? { zh: '左', py: 'zuǒ', en: 'left' } : { zh: '右', py: 'yòu', en: 'right' };
}

const says = (api, world, lines) => world.run(() => api.say(lines));

// ================================================================ street

// Street entrance → concourse (just inside, below the exit stairs).
export function enterStation(api, world, st) {
  return api.warp({ to: concourseId(st), tx: 13, ty: 2, dir: 'down', style: 'stairs' });
}

async function leaveStation(api, world, st) {
  const S = STATIONS[st];
  const pl = world.player;
  if (!S.explore) {
    pl.place(pl.x, 2, 'down');
    await api.say([
      L('站务员', `${S.zh}站是换乘站。`, `${S.py} zhàn shì huànchéng zhàn.`, `${S.en} is a transfer station.`),
      { text: 'There’s nothing to explore up here (yet) — use the ticket machines to pick a destination.' },
    ]);
    return;
  }
  if (!isOpen(world.state, st)) {
    pl.place(pl.x, 2, 'down');
    await api.say([{ text: `The exits to ${S.zh} (${S.en}) are closed for now — this area opens ${unlockHint(st)}.` }]);
    return;
  }
  return api.warp({ to: S.explore.map, tx: S.explore.tx, ty: S.explore.ty, dir: 'down', style: 'stairs' });
}

// Ticket machines & wall maps open the route planner.
async function planner(api, world, st, mode = 'machine') {
  const r = await api.metroMap({ here: st, mode });
  if (!r?.dest) return;
  if (r.action === 'quick') return quickTrip(api, world, st, r.dest);
  setTrip(world.state, r.dest);
  world.game.hud.refresh();
  const route = findRoute(st, r.dest);
  const sum = routeSummary(route);
  await api.say([
    L('Screen', `去${STATIONS[r.dest].zh}：${sum.zh}`, '', `To ${STATIONS[r.dest].en}: ${sum.en}. About ${route.minutes} min · ¥${fare(st, r.dest)}.`),
    { text: world.state.flags.transitCard ? 'Tap your 交通卡 at the gates, then follow the coloured floor lines to the platform.' : 'Show your ticket at the gates, then follow the coloured floor lines to the platform.' },
  ]);
}

// Skip the walk: ride straight to the destination's street exit.
export async function quickTrip(api, world, from, dest) {
  const s = world.state;
  const S = STATIONS[dest];
  const route = findRoute(from, dest);
  const cost = fare(from, dest);
  if (s.card) s.card.balance -= cost;
  s.trip = null;
  s.metroIn = null;
  world.game.hud.refresh();
  const sum = routeSummary(route);
  return api.warp({
    to: S.explore.map, tx: S.explore.tx, ty: S.explore.ty, dir: 'down', style: 'stairs',
    toast: { icon: '🚇', text: `${sum.zh} · ${route.minutes} min · 交通卡 −¥${cost}` },
  });
}

// ================================================================ gates

function tapGate(world, api, st) {
  const s = world.state;
  const g = world.game;
  const pl = world.player;
  if (pl.dir === 'down') {
    if (s.flags.transitCard && s.card && s.card.balance < 0) {
      pl.place(pl.x, pl.y - 1, 'up');
      g.sfx.gateDenied();
      says(api, world, [
        L('Gate', '余额不足，请充值。', 'yú’é bùzú, qǐng chōngzhí.', 'Insufficient balance — please top up.'),
        { text: `Your 交通卡 is at ¥${s.card.balance}. Top it up at the 服务中心 counter.` },
      ]);
      return;
    }
    s.metroIn = st;
    g.bus.emit('toast', { icon: s.flags.transitCard ? '💳' : '🎫', text: s.flags.transitCard ? `嘀 — tapped in at ${STATIONS[st].zh} · 余额 ¥${s.card.balance}` : '嘀 — ticket accepted. 请进 (please go in).' });
    return;
  }
  if (pl.dir !== 'up') return;
  const from = s.metroIn ?? st;
  s.metroIn = null;
  if (s.flags.transitCard && s.card) {
    const f = from === st ? 0 : fare(from, st);
    s.card.balance -= f;
    g.bus.emit('toast', { icon: '💳', text: f ? `嘀 — ${STATIONS[from].zh} → ${STATIONS[st].zh} · −¥${f} · 余额 ¥${s.card.balance}` : `嘀 — 余额 ¥${s.card.balance}` });
  } else if (s.flags.hasTicket && !s.flags.ticketUsed && from !== st) {
    s.flags.ticketUsed = true;
    g.bus.emit('toast', { icon: '🎫', text: 'The gate keeps your single-journey ticket (单程票).' });
  }
  if (s.trip?.dest === st) s.trip = null;
  g.hud.refresh();
}

function gateBump(world, api, x, y) {
  if (world.map.tile(x, y) !== 'G' || world.dyn.gatesOpen) return false;
  world.game.sfx.gateDenied();
  if (world.time - (world.mapState.gateMsgAt ?? -99) < 6) return true;
  world.mapState.gateMsgAt = world.time;
  says(api, world, [
    L('Gate', '请刷票。', 'qǐng shuā piào.', 'Please scan your ticket.'),
    { text: world.state.flags.ticketUsed ? 'Your single ticket was used up. 小李 might be able to help…' : 'You need a ticket (票 piào). Buy one at the 服务中心 (service center) counter.' },
  ]);
  return true;
}

// ================================================================ staff

async function topUp(api, world, who) {
  const s = world.state;
  const c = await api.choose(L(who, '充多少？', 'chōng duōshao?', 'How much?'), ['五十块 · ¥50', '一百块 · ¥100', '不充了 · Never mind']);
  if (c === 2) return;
  const amt = c === 0 ? 50 : 100;
  if (s.money < amt) {
    let gift = 0;
    while (s.money + gift < amt) gift += 50;
    s.money += gift;
    api.toast({ icon: '🧧', text: `小李 sent you a 红包 (hóngbāo): +¥${gift}` });
  }
  s.money -= amt;
  s.card.balance += amt;
  world.game.bus.emit('money:changed', { money: s.money });
  api.sfx('coin');
  await api.say([L(who, `好了！你的交通卡余额${s.card.balance}块。`, `hǎo le! nǐ de jiāotōngkǎ yú’é ${s.card.balance} kuài.`, `Done! Your card balance is ¥${s.card.balance}.`)]);
}

export async function staffTalk(api, world, npc, st, who = '站务员') {
  const s = world.state;
  if (!s.flags.transitCard) {
    await api.say([L(who, '你好！买票请去人民广场站的服务中心。', 'nǐ hǎo! mǎi piào qǐng qù Rénmín Guǎngchǎng zhàn de fúwù zhōngxīn.', 'Hello! For tickets, go to the service center at People’s Square.')]);
    return;
  }
  const c = await api.choose(L(who, '你好！需要帮忙吗？', 'nǐ hǎo! xūyào bāngmáng ma?', 'Hello! Need any help?'), [
    '我要充值。 · Top up my 交通卡',
    '我的卡还有多少钱？ · Check my balance',
    '我去……怎么坐？ · How do I get to…?',
    '没事，谢谢！ · Nothing, thanks',
  ]);
  if (c === 0) return topUp(api, world, who);
  if (c === 1) {
    await api.say([L(who, `你的卡还有${s.card.balance}块钱。`, `nǐ de kǎ hái yǒu ${s.card.balance} kuài qián.`, `Your card has ¥${s.card.balance} left.`)]);
    return;
  }
  if (c === 2) {
    const guide = tripGuidance(s, st);
    if (guide?.leg) {
      const T = terminus(guide.leg.line, guide.leg.dir);
      const Ln = LINES[guide.leg.line];
      await api.say([L(who, `去${guide.dest.zh}？坐${Ln.zh}，往${T.zh}方向。`, `qù ${guide.dest.py}? zuò ${Ln.py}, wǎng ${T.py} fāngxiàng.`, `To ${guide.dest.en}? Take ${Ln.en} toward ${T.en}.`)]);
      return;
    }
    await api.say([L(who, '你要去哪儿？看一下地图吧。', 'nǐ yào qù nǎr? kàn yíxià dìtú ba.', 'Where do you want to go? Have a look at the map.')]);
    await planner(api, world, st, 'machine');
  }
}

// ================================================================ concourse

const CW = 28;
const CH = 17;
const EXIT_X = [13, 14];

// Stairwells down to every platform with departures, spread along row 11.
function stairwells(st) {
  const list = [];
  for (const line of metroLines(st)) for (const dir of [1, 0]) if (departs(st, line, dir)) list.push({ line, dir });
  const n = list.length;
  list.forEach((w, i) => {
    w.x = Math.round(1 + (26 / n) * (i + 0.5) - 1.5);
  });
  return list;
}

function concourseGrid(wells) {
  const g = createGrid(CW, CH, ' ');
  g.fill(0, 0, CW, 2, 'l');
  for (const x of EXIT_X) g.set(x, 0, 'S').set(x, 1, 'S');
  g.fill(1, 2, CW - 2, 13, 'f');
  g.str(20, 2, '#ffff#');
  g.str(20, 3, '#CCCC#');
  g.fill(1, 7, CW - 2, 1, '#');
  for (let x = 11; x <= 16; x++) g.set(x, 7, 'G');
  for (const w of wells) {
    g.fill(w.x, 11, 3, 2, 's');
    for (const y of [11, 12]) g.set(w.x - 1, y, '#').set(w.x + 3, y, '#');
    g.fill(w.x - 1, 13, 5, 1, '#');
  }
  return g.toStrings();
}

const COMMUTER_LINES = {
  renminguangchang: [
    L('Commuter', '人很多！我要迟到了！', 'rén hěn duō! wǒ yào chídào le!', 'So many people! I’m going to be late!'),
    L('Commuter', '人民广场站有三条线：一号线、二号线和八号线。', 'Rénmín Guǎngchǎng zhàn yǒu sān tiáo xiàn: yī hào xiàn, èr hào xiàn hé bā hào xiàn.', 'People’s Square has three lines: 1, 2 and 8.'),
  ],
  nanjingdonglu: [
    L('Shopper', '步行街就在上面！人非常多。', 'bùxíngjiē jiù zài shàngmiàn! rén fēicháng duō.', 'The pedestrian street is right upstairs! Super crowded.'),
    L('Commuter', '去外滩？出站往东走十分钟。', 'qù Wàitān? chū zhàn wǎng dōng zǒu shí fēnzhōng.', 'The Bund? Exit and walk east for ten minutes.'),
  ],
  lujiazui: [
    L('Office worker', '我每天在陆家嘴上班。', 'wǒ měitiān zài Lùjiāzuǐ shàngbān.', 'I work in Lujiazui every day.'),
    L('Tourist', '东方明珠就在出口外面！', 'Dōngfāng Míngzhū jiù zài chūkǒu wàimian!', 'The Oriental Pearl is right outside the exit!'),
  ],
  xintiandi: [
    L('Commuter', '新天地的咖啡很贵，但是很好喝。', 'Xīntiāndì de kāfēi hěn guì, dànshì hěn hǎohē.', 'The coffee in Xintiandi is pricey, but good.'),
  ],
  jingansi: [
    L('Commuter', '静安寺站很大，有很多出口。', 'Jìng’ān Sì zhàn hěn dà, yǒu hěn duō chūkǒu.', 'Jing’an Temple station is big — lots of exits.'),
  ],
  yuyuan: [
    L('Tourist', '豫园的小笼包最有名！', 'Yùyuán de xiǎolóngbāo zuì yǒumíng!', 'Yu Garden’s soup dumplings are the most famous!'),
  ],
  zhongshangongyuan: [
    L('Granny', '中山公园里有很多人跳舞。', 'Zhōngshān Gōngyuán lǐ yǒu hěn duō rén tiàowǔ.', 'Lots of people dance in Zhongshan Park.'),
  ],
  xujiahui: [
    L('Student', '徐家汇有一个很老的教堂。', 'Xújiāhuì yǒu yí ge hěn lǎo de jiàotáng.', 'Xujiahui has a very old cathedral.'),
  ],
  shaanxinanlu: [
    L('Commuter', '在这儿可以换乘一号线和十号线。', 'zài zhèr kěyǐ huànchéng yī hào xiàn hé shí hào xiàn.', 'You can change between Lines 1 and 10 here.'),
  ],
  longyanglu: [
    L('Traveller', '去机场？坐磁悬浮最快！', 'qù jīchǎng? zuò cíxuánfú zuì kuài!', 'To the airport? The Maglev is fastest!'),
  ],
  pudongjichang: [
    L('Traveller', '我刚下飞机，好累啊！', 'wǒ gāng xià fēijī, hǎo lèi a!', 'I just got off the plane — so tired!'),
  ],
};
const DEFAULT_LINES = [L('Commuter', '地铁很方便！', 'dìtiě hěn fāngbiàn!', 'The metro is so convenient!')];

function concourseNpcs(st) {
  const pool = COMMUTER_LINES[st] ?? DEFAULT_LINES;
  const rand = mulberry32(hashString(st));
  const chars = ['commuter', 'commuter2', 'passenger', 'tourist', 'tourist3', 'auntie2', 'grandpa', 'tourist2'];
  const pick = () => chars[Math.floor(rand() * chars.length)];
  return [
    { id: 'c1', char: pick(), x: 4, y: 5, dir: 'down', name: pool[0].speaker, wander: 2, lines: [pool[0]] },
    { id: 'c2', char: pick(), x: 14, y: 9, dir: 'left', name: (pool[1] ?? pool[0]).speaker, wander: 1, lines: [pool[1] ?? pool[0]] },
  ];
}

// Station-specific tweaks (People's Square hosts the Stage 1 ticket task).
const EXTRAS = {};
export function stationExtras(st, extras) {
  EXTRAS[st] = extras;
}

function makeConcourse(st) {
  const S = STATIONS[st];
  const lines = metroLines(st);
  const wells = stairwells(st);
  const ex = () => EXTRAS[st] ?? {};
  const decals = [
    { type: 'sign', x: 1.2, y: 0.08, w: 6.2, h: 0.95, bg: '#ffffff', border: '#2e4068' },
    { type: 'sign', x: 12.3, y: 0.12, w: 3.4, h: 0.62, bg: '#f2c230', border: '#3a3320' },
    { type: 'netmap', x: 16.6, y: 0.12, w: 3, h: 1.6 },
    { type: 'sign', x: 20.2, y: 0.25, w: 5.6, h: 0.8, bg: '#2e4068', border: P.steelDk },
    ...lines.map((l, i) => ({ type: 'linebadge', x: 9.8 + i * 0.95, y: 0.3, r: 6, color: LINES[l].color })),
  ];
  const labels = [
    { text: `${S.zh}站`, x: 1.4, y: 0.1, w: 5.8, h: 0.56, color: '#1c1622' },
    { text: S.en, x: 1.4, y: 0.64, w: 5.8, h: 0.36, color: '#2e4068', weight: 600 },
    { text: '出口 Exit ↑', x: 12.3, y: 0.12, w: 3.4, h: 0.62, color: '#1c1622' },
    { text: '服务中心 Service', x: 20.2, y: 0.25, w: 5.6, h: 0.8, color: '#ffffff' },
    ...lines.map((l, i) => ({ text: LINES[l].num, x: 9.8 + i * 0.95, y: 0.3, w: 0.75, h: 0.75, color: '#ffffff' })),
  ];
  // Coloured guide lines on the floor, from the gates to each stairwell.
  wells.forEach((w, i) => {
    const color = LINES[w.line].color;
    const y = 8.15 + (lines.indexOf(w.line) * 0.4);
    const a = Math.min(13.5, w.x + 1.4), b = Math.max(14.5, w.x + 1.6);
    decals.push({ type: 'stripe', x: a, y, w: b - a, h: 0.28, color });
    decals.push({ type: 'stripe', x: w.x + 1.36, y, w: 0.28, h: 10.9 - y, color });
    void i;
  });
  const props = [
    ...[2, 3, 4, 5].map((x) => ({ type: 'ticketMachine', x, y: 2, label: 'Ticket machine', examine: (api, w) => planner(api, w, st, 'machine') })),
    { type: 'mapBoard', x: 8, y: 2, label: 'Metro map', examine: (api, w) => planner(api, w, st, 'machine'), labels: [{ text: '线路图', x: 3, y: 3, w: 26, h: 4, color: '#ffffff' }] },
    { type: 'xray', x: 7, y: 5, examine: [{ text: 'Security check — 安检 (ānjiǎn). Every bag goes through the scanner, in every station.' }] },
    { type: 'pillar', x: 3, y: 9, seed: 0 },
    { type: 'pillar', x: 24, y: 9, seed: 1 },
    {
      type: 'hangSignExit', x: 13, y: 9,
      labels: [{ text: '↓ 进站 · 出站 ↑', x: 3, y: 4, w: 58, h: 9, color: '#1c1622', overhead: true }],
    },
    ...wells.map((w) => {
      const Ln = LINES[w.line];
      const T = Ln.termini[w.dir];
      return {
        type: 'hangSignLine', x: w.x + 1, y: 12, theme: themeOf(w.line),
        labels: [{ text: `${Ln.zh}  往 ${T.zh}`, x: 5, y: 4, w: 70, h: 9, color: '#ffffff', overhead: true }],
      };
    }),
  ];
  const staff = {
    id: 'staff', char: 'staffer', x: 22, y: 2, dir: 'down', name: '站务员',
    talk: (api, w, npc) => (ex().staffTalk ? ex().staffTalk(api, w, npc) : staffTalk(api, w, npc, st)),
  };
  const warps = [
    ...EXIT_X.map((x) => ({ x, y: 1, script: (api, w) => leaveStation(api, w, st) })),
    ...wells.flatMap((w) => [0, 1, 2].flatMap((dx) => [11, 12].map((y) => ({
      x: w.x + dx, y, to: platformId(st, w.line, w.dir), tx: 14, ty: 7, dir: 'up', style: 'stairs',
    })))),
  ];
  return {
    id: concourseId(st),
    station: st,
    name: { zh: `${S.zh}站`, py: `${S.py} zhàn`, en: `${S.en} Station` },
    music: 'metro',
    ambient: 'indoor',
    theme: themeOf(lines[0]),
    grid: concourseGrid(wells),
    spawn: { x: 13, y: 2, dir: 'down' },
    wells,
    decals,
    labels,
    props,
    // Built on first use so station extras registered later still apply;
    // cached because NPC identity matters to refreshNpcs().
    get npcs() {
      return (this.npcCache ??= [
        ...(ex().staff ? [ex().staff] : [staff]),
        { id: 'guard', char: 'guard', x: 9, y: 5, dir: 'left', name: 'Security guard', lines: [L('Security guard', '你好！请安检。', 'nǐ hǎo! qǐng ānjiǎn.', 'Hello! Security check, please.'), { text: 'The guard waves you through with a nod.' }] },
        ...(ex().npcs ?? concourseNpcs(st)),
      ]);
    },
    warps,
    gatesOpen: gatesOpen,
    examineTiles: {
      '#': [{ text: 'Glass barriers separate the paid area. The way through is the fare gates.' }],
      s: [{ text: 'Stairs down to the platforms. Follow the coloured signs.' }],
    },
    onEnter(world, api) {
      ex().onEnter?.(world, api);
      world.game.hud.refresh();
    },
    onStep(world, api, x, y) {
      if (world.map.tile(x, y) === 'G') tapGate(world, api, st);
    },
    onBump: gateBump,
  };
}

// ================================================================ platforms

const PW = 30;
const PDOORS = [5, 6, 14, 15, 23, 24];
const FAR = PW * 16 + 80;
const trainSprites = new Map();
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeIn = (t) => t * t * t;

function platformGrid() {
  return [
    '^'.repeat(PW),
    '^'.repeat(PW),
    'T'.repeat(PW),
    [...Array(PW)].map((_, x) => (PDOORS.includes(x) ? 'O' : '|')).join(''),
    'Y'.repeat(PW),
    'P'.repeat(PW),
    'P'.repeat(PW),
    'P'.repeat(PW),
    `${'P'.repeat(13)}SSSS${'P'.repeat(13)}`,
    `${'P'.repeat(13)}SSSS${'P'.repeat(13)}`,
    'P'.repeat(PW),
  ];
}

// The platform's trains. dir 1 trains run left → right on screen.
function platformTrain(world, ctl) {
  const sfx = world.game.sfx;
  const dyn = world.dyn;
  const sgn = ctl.dir ? -1 : 1; // side the train comes from
  return {
    away: {
      enter() { dyn.trainDocked = false; dyn.doorsOpen = 0; ctl.trainX = sgn * FAR; },
      update(dt, t) { if (t > ctl.gap) this.fsm.go('arriving'); },
    },
    arriving: {
      enter() { sfx.startRumble(); },
      update(dt, t) {
        const k = Math.min(1, t / 3.6);
        ctl.trainX = sgn * FAR * (1 - easeOut(k));
        sfx.setRumble(1 - k);
        if (k >= 1) this.fsm.go('docked');
      },
    },
    docked: {
      enter() { sfx.stopRumble(); sfx.arrivalChime(); dyn.trainDocked = true; ctl.trainX = 0; },
      update(dt, t) {
        dyn.doorsOpen = Math.min(1, Math.max(0, (t - 0.5) / 0.7));
        if (dyn.doorsOpen >= 1) this.fsm.go('open');
      },
    },
    open: {
      enter() { dyn.trainDocked = true; dyn.doorsOpen = 1; ctl.trainX = 0; },
      update(dt, t) { if (t > (ctl.arrived ? 2.5 : 14)) this.fsm.go('closing'); },
    },
    closing: {
      enter() { sfx.doorWarning(); },
      update(dt, t) {
        dyn.doorsOpen = Math.max(0, 1 - Math.max(0, t - 0.9) / 0.7);
        if (t > 1.8) this.fsm.go('leaving');
      },
    },
    leaving: {
      enter() { dyn.trainDocked = false; ctl.arrived = false; sfx.startRumble(); },
      update(dt, t) {
        const k = Math.min(1, t / 3.2);
        ctl.trainX = -sgn * FAR * easeIn(k);
        sfx.setRumble(k);
        if (k >= 1) {
          sfx.stopRumble();
          ctl.gap = 16;
          this.fsm.go('away');
        }
      },
    },
  };
}

// ---- platform effects: headlights in the tunnel, brake sparks, a gust of
// wind as the train sweeps in or out, lit windows (in buildTrainSprite).

const TRACK_Y = 2 * 16 + 10; // wheel level, world px

function trainFront(ctl) {
  // dir 1 trains run left → right (their front is the right end).
  return ctl.dir ? ctl.trainX + PW * 16 : ctl.trainX;
}

function platformFx(world, ctl, vx, dt) {
  const fx = (world.mapState.fx ??= { dust: [], sparks: [] });
  const moving = Math.abs(vx) > 4;
  const st = ctl.fsm.name;
  const front = trainFront(ctl);
  const onScreen = front > -40 && front < PW * 16 + 40;
  // the gust: litter and dust blown along the platform
  if (moving && onScreen && fx.dust.length < 60 && Math.random() < Math.min(1, Math.abs(vx) / 260)) {
    fx.dust.push({ x: front + (Math.random() - 0.5) * 60, y: 4 * 16 + Math.random() * 6 * 16, vx: vx * (0.5 + Math.random() * 0.5), vy: (Math.random() - 0.5) * 18, life: 0.9 + Math.random() * 0.8, t: 0, paper: Math.random() < 0.25 });
  }
  // sparks from the brakes in the last metres
  if (st === 'arriving' && Math.abs(vx) > 6 && Math.abs(vx) < 240 && onScreen) {
    for (let i = 0; i < 3; i++) {
      fx.sparks.push({ x: front - Math.sign(vx) * (8 + Math.random() * 30), y: TRACK_Y + Math.random() * 3, vx: -vx * 0.15 + (Math.random() - 0.5) * 60, vy: -30 - Math.random() * 50, life: 0.25 + Math.random() * 0.3, t: 0 });
    }
  }
  for (const list of [fx.dust, fx.sparks]) {
    for (const p of list) {
      p.t += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 1 - dt * 1.4;
      if (list === fx.sparks) p.vy += 220 * dt;
    }
  }
  fx.dust = fx.dust.filter((p) => p.t < p.life);
  fx.sparks = fx.sparks.filter((p) => p.t < p.life);
  // the rush of air as the front passes you
  world.camera.shake = moving && onScreen ? Math.min(0.8, Math.abs(vx) / 600) : 0;
}

// Before the train appears: its headlights brightening at the tunnel mouth,
// glinting along the rails.
function drawTunnelLight(world, ctx, ctl, camX, camY) {
  const st = ctl.fsm.name;
  if (st !== 'arriving' && st !== 'away') return;
  const k = st === 'arriving' ? Math.min(1, ctl.fsm.time / 1.6) : Math.max(0, 1 - (ctl.gap - ctl.fsm.time) / 2.2);
  if (k <= 0) return;
  const edgeX = (ctl.dir ? -2 : PW * 16 + 2) - camX;
  const front = trainFront(ctl) - camX;
  const lx = st === 'arriving' && Math.abs(front - edgeX) < 400 ? front : edgeX;
  const y = TRACK_Y - 8 - camY;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(lx, y, 0, lx, y, 70);
  g.addColorStop(0, `rgba(255,244,200,${0.55 * k})`);
  g.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = g;
  ctx.fillRect(lx - 70, y - 70, 140, 140);
  // rails catching the light
  const rail = ctx.createLinearGradient(lx, 0, lx + (ctl.dir ? 260 : -260), 0);
  rail.addColorStop(0, `rgba(255,240,190,${0.7 * k})`);
  rail.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = rail;
  ctx.fillRect(Math.min(lx, lx + (ctl.dir ? 260 : -260)), TRACK_Y + 2 - camY, 260, 1);
  ctx.fillRect(Math.min(lx, lx + (ctl.dir ? 260 : -260)), TRACK_Y + 5 - camY, 260, 1);
  ctx.restore();
}

function drawPlatformFx(world, ctx, ctl, camX, camY) {
  const fx = world.mapState.fx;
  const st = ctl.fsm.name;
  ctx.save();
  // headlights on the moving train's nose
  if (st === 'arriving' || st === 'leaving') {
    const nose = st === 'arriving' ? trainFront(ctl) : (ctl.dir ? ctl.trainX : ctl.trainX + PW * 16);
    const x = nose - camX + (ctl.dir ? -3 : 3);
    ctx.globalCompositeOperation = 'lighter';
    for (const dy of [-14, -6]) {
      const y = TRACK_Y + dy - 8 - camY;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 16);
      g.addColorStop(0, st === 'arriving' ? 'rgba(255,250,220,0.9)' : 'rgba(255,70,60,0.75)');
      g.addColorStop(1, 'rgba(255,240,200,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 16, y - 16, 32, 32);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  if (fx) {
    for (const p of fx.sparks) {
      const a = 1 - p.t / p.life;
      ctx.fillStyle = `rgba(255,${180 + Math.round(60 * a)},90,${a})`;
      ctx.fillRect(Math.round(p.x - camX), Math.round(p.y - camY), 1, 1);
    }
    for (const p of fx.dust) {
      const a = Math.min(1, (1 - p.t / p.life) * 1.5);
      ctx.fillStyle = p.paper ? `rgba(250,246,236,${a})` : `rgba(160,150,135,${a * 0.6})`;
      ctx.fillRect(Math.round(p.x - camX), Math.round(p.y - camY), p.paper ? 2 : 1, 1);
    }
  }
  ctx.restore();
}

function boardText(w) {
  const c = w.mapState.train;
  if (!c) return '';
  const st = c.fsm.name;
  if (st === 'away') {
    const left = c.gap - c.fsm.time;
    return left > 7 ? `下一班 ${Math.max(1, Math.ceil(left / 8))} 分钟` : '列车即将进站';
  }
  if (st === 'arriving') return '列车进站 · Arriving';
  if (st === 'docked' || st === 'open') return c.terminates ? '终点站 · 请勿上车' : '请上车 · Board now';
  if (st === 'closing') return '车门即将关闭';
  return '列车出站 · Departing';
}

function makePlatform(st, line, dir) {
  const S = STATIONS[st];
  const Ln = LINES[line];
  const T = Ln.termini[dir];
  const next = nextStation(line, st, dir);
  const N = next ? STATIONS[next] : null;
  const terminates = !next;
  const arrow = dir ? '→' : '←';
  const idx = Ln.stations.indexOf(st);
  const concourse = makeConcourseCache(st);
  const well = concourse.wells.find((w) => w.line === line && w.dir === dir);
  const upTo = well ? { tx: well.x + 1, ty: 10 } : { tx: 13, ty: 9 };
  const P2 = { st, line, dir, terminates };
  return {
    id: platformId(st, line, dir),
    station: st,
    name: { zh: `${Ln.zh} ${S.zh}站`, py: `${Ln.py} · ${S.py}`, en: `${Ln.en} · ${S.en} → ${T.en}` },
    music: 'metro',
    ambient: 'indoor',
    theme: themeOf(line),
    grid: platformGrid(),
    spawn: { x: 14, y: 7, dir: 'up' },
    decals: [
      { type: 'sign', x: 1, y: 0.1, w: 6, h: 1.25, bg: '#ffffff', border: '#2e4068' },
      { type: 'sign', x: 23, y: 0.1, w: 6, h: 1.25, bg: '#ffffff', border: '#2e4068' },
      { type: 'linestrip', x: 8.5, y: 0.3, w: 13, h: 0.8, n: Ln.stations.length, here: idx, dir, color: Ln.color, dark: Ln.dark },
    ],
    labels: [
      ...[1, 23].flatMap((x) => [
        { text: S.zh, x: x + 0.2, y: 0.12, w: 5.6, h: 0.8, color: '#1c1622', behindTrain: true },
        { text: `${S.py} · ${S.en}`, x: x + 0.2, y: 0.88, w: 5.6, h: 0.42, color: '#2e4068', weight: 600, behindTrain: true },
      ]),
    ],
    props: [
      {
        type: 'hangSignLine', x: 8, y: 10,
        labels: [{ text: `${Ln.zh} 往 ${T.zh} 方向 ${arrow}`, x: 4, y: 4, w: 72, h: 9, color: '#ffffff', overhead: true }],
      },
      {
        type: 'hangSignName', x: 21, y: 10,
        labels: N
          ? [
            { text: `下一站 ${N.zh}`, x: 6, y: 3.5, w: 68, h: 8, color: '#1c1622', overhead: true },
            { text: `Next: ${N.en}`, x: 6, y: 11, w: 68, h: 5, color: '#2e4068', weight: 600, overhead: true },
          ]
          : [{ text: '终点站 · Terminus', x: 6, y: 5, w: 68, h: 9, color: '#1c1622', overhead: true }],
      },
      {
        type: 'hangSignExit', x: 15, y: 11,
        labels: [{ text: STATIONS[st].lines.length > 1 ? '出口 · 换乘 ↑' : '出口 Exit ↑', x: 3, y: 4, w: 58, h: 9, color: '#1c1622', overhead: true }],
      },
      {
        type: 'arrivalBoard', x: 3, y: 7,
        labels: [
          { text: `往 ${T.zh}`, x: 2, y: 5, w: 36, h: 6, color: '#9fe6a0', overhead: true },
          { text: boardText, x: 2, y: 12, w: 36, h: 6, color: '#ffd76a', overhead: true },
        ],
      },
      {
        type: 'arrivalBoard', x: 26, y: 7,
        labels: [
          { text: `往 ${T.zh}`, x: 2, y: 5, w: 36, h: 6, color: '#9fe6a0', overhead: true },
          { text: boardText, x: 2, y: 12, w: 36, h: 6, color: '#ffd76a', overhead: true },
        ],
      },
      { type: 'pillar', x: 10, y: 6, seed: 0 },
      { type: 'pillar', x: 19, y: 6, seed: 1 },
      { type: 'bench', x: 6, y: 9 },
      { type: 'bench', x: 22, y: 9 },
    ],
    npcs: [
      {
        id: 'p_c1', char: 'commuter', x: 7, y: 5, dir: 'up', name: 'Commuter',
        talk: async (api, w) => {
          if (w.dyn.trainDocked) await api.say([L('Commuter', '车来了！快上车吧！', 'chē lái le! kuài shàng chē ba!', 'The train’s here! Hurry, get on!')]);
          else await api.say([L('Commuter', `这是往${T.zh}方向的车。`, `zhè shì wǎng ${T.py} fāngxiàng de chē.`, `This platform is for trains toward ${T.en}.`)]);
        },
      },
      {
        id: 'p_c2', char: 'commuter2', x: 22, y: 5, dir: 'up', name: 'Commuter',
        lines: [N
          ? L('Commuter', `下一站是${N.zh}。`, `xià yí zhàn shì ${N.py}.`, `The next stop is ${N.en}.`)
          : L('Commuter', '这是终点站。', 'zhè shì zhōngdiǎnzhàn.', 'This is the end of the line.')],
      },
    ],
    warps: [
      ...[13, 14, 15, 16].flatMap((x) => [8, 9].map((y) => ({ x, y, to: concourseId(st), tx: upTo.tx, ty: upTo.ty, dir: 'up', style: 'stairs' }))),
      ...PDOORS.map((x) => ({ x, y: 3, when: (w) => w.dyn.doorsOpen >= 1, script: (api, w) => boardTrain(api, w, P2) })),
    ],
    examineTiles: {
      '|': [{ text: 'Platform screen doors. Please stand behind the yellow line — 请站在黄线后面.' }],
      T: [{ text: 'The tracks. Best admired from behind the glass.' }],
      '^': [L('Sign', `${Ln.zh} · 往${T.zh}方向`, `${Ln.py} · wǎng ${T.py} fāngxiàng`, `${Ln.en} · toward ${T.en}`)],
    },
    onEnter(world) {
      const key = `${line}`;
      if (!trainSprites.has(key)) trainSprites.set(key, buildTrainSprite(PW, PDOORS, themeOf(line)));
      const arrived = Boolean(world.arrivedByTrain);
      world.arrivedByTrain = null;
      const ctl = { dir, gap: 3.5, trainX: FAR, terminates, arrived };
      ctl.fsm = new StateMachine(ctl, platformTrain(world, ctl), arrived ? 'open' : 'away');
      world.mapState.train = ctl;
      world.game.hud.refresh();
    },
    update(world, api, dt) {
      const ctl = world.mapState.train;
      if (!ctl) return;
      const prevX = ctl.trainX;
      ctl.fsm.update(dt);
      world.dyn.trainX = ctl.trainX;
      world.dyn.trainW = PW * 16;
      platformFx(world, ctl, (ctl.trainX - prevX) / Math.max(dt, 1e-3), dt);
    },
    drawUnder(world, ctx, camX, camY) {
      const ctl = world.mapState.train;
      const spr = trainSprites.get(line);
      if (!ctl || !spr) return;
      drawTunnelLight(world, ctx, ctl, camX, camY);
      const x = Math.round(ctl.trainX - camX);
      const y = 3 * 16 - spr.height - 1 - camY;
      if (x < world.game.renderer.viewW && x + spr.width > 0) ctx.drawImage(spr, x, y);
    },
    drawOver(world, ctx, camX, camY) {
      const ctl = world.mapState.train;
      if (ctl) drawPlatformFx(world, ctx, ctl, camX, camY);
    },
    onBump(world, api, x, y) {
      const ch = world.map.tile(x, y);
      if (ch !== 'O' && ch !== '|') return false;
      if (world.time - (world.mapState.doorMsgAt ?? -99) < 5) return true;
      world.mapState.doorMsgAt = world.time;
      world.game.sfx.bump();
      says(api, world, [L('广播', '列车进站时，请站在黄线后面。', 'lièchē jìn zhàn shí, qǐng zhàn zài huángxiàn hòumiàn.', 'When the train arrives, please stand behind the yellow line.')]);
      return true;
    },
  };
}

// Concourse defs are also needed by platforms (for stairwell positions).
const concourseCache = new Map();
function makeConcourseCache(st) {
  if (!concourseCache.has(st)) concourseCache.set(st, makeConcourse(st));
  return concourseCache.get(st);
}

async function boardTrain(api, world, P2) {
  const s = world.state;
  const pl = world.player;
  const doorX = pl.x;
  const back = () => pl.place(doorX, 4, 'down');
  if (P2.terminates) {
    back();
    await api.say([L('广播', '本次列车终点站，请勿上车。', 'běn cì lièchē zhōngdiǎnzhàn, qǐng wù shàng chē.', 'This train terminates here. Please do not board.')]);
    return;
  }
  if (!s.trip) {
    back();
    await api.say([{ text: 'Where are you headed? Pick a destination first.' }]);
    const r = await api.metroMap({ here: P2.st, mode: 'board' });
    if (!r?.dest) return;
    if (r.action === 'quick') return quickTrip(api, world, P2.st, r.dest);
    setTrip(s, r.dest);
    world.game.hud.refresh();
    if (!world.dyn.doorsOpen) {
      await api.say([{ text: 'Trip set! Wait for the next train.' }]);
      return;
    }
  }
  const dest = STATIONS[s.trip.dest];
  const route = findRoute(P2.st, s.trip.dest);
  const leg = route?.legs[0];
  if (!leg) {
    back();
    await api.say([{ text: `You’re already at ${dest.zh}! Head up the stairs to exit.` }]);
    return;
  }
  const here = LINES[P2.line];
  if (leg.line !== P2.line) {
    back();
    const want = LINES[leg.line];
    await api.say([
      L('Passenger', `这是${here.zh}。去${dest.zh}要坐${want.zh}。`, `zhè shì ${here.py}. qù ${dest.py} yào zuò ${want.py}.`, `This is ${here.en}. For ${dest.en} you need ${want.en}.`),
      { text: `Go back up the stairs and follow the ${want.en} signs.` },
    ]);
    return;
  }
  if (leg.dir !== P2.dir) {
    back();
    const T = terminus(leg.line, leg.dir);
    await api.say([
      L('站务员', `你坐反了！去${dest.zh}要坐往${T.zh}方向的车。`, `nǐ zuò fǎn le! qù ${dest.py} yào zuò wǎng ${T.py} fāngxiàng de chē.`, `Wrong direction! For ${dest.en}, take the train toward ${T.en}.`),
      { text: 'That’s the opposite platform (对面) — back up the stairs and down the other stairwell.' },
    ]);
    return;
  }
  const pair = Math.floor(PDOORS.indexOf(doorX) / 2);
  s.ride = { line: P2.line, dir: P2.dir, at: P2.st, to: leg.to, pax: randomPax() };
  return api.warp({ to: trainId(P2.line), tx: CAR_DOORS[pair * 2] ?? 5, ty: 2, dir: 'down', style: 'fade' });
}

// ================================================================ carriage

const TW = 24;
const CAR_DOORS = [5, 6, 11, 12, 17, 18];
const seatRow = `=${'u'.repeat(4)}ee${'u'.repeat(4)}ee${'u'.repeat(4)}ee${'u'.repeat(4)}=`;
const aisle = `=${'e'.repeat(TW - 2)}=`;

const PAX = [
  { id: 'x1', char: 'passenger', x: 3, y: 4, dir: 'up', name: 'Passenger', lines: [L('Passenger', '你在哪儿下车？', 'nǐ zài nǎr xià chē?', 'Where are you getting off?'), L('Passenger', '我在下一站下车。', 'wǒ zài xià yí zhàn xià chē.', 'I’m getting off at the next stop.')] },
  { id: 'x2', char: 'commuter', x: 9, y: 2, dir: 'down', name: 'Office worker', lines: [L('Office worker', '地铁比出租车快多了。', 'dìtiě bǐ chūzūchē kuài duō le.', 'The metro is way faster than a taxi.')] },
  { id: 'x3', char: 'tourist', x: 14, y: 4, dir: 'up', name: 'Tourist', lines: [L('Tourist', '你知道怎么换乘吗？我有点儿不明白。', 'nǐ zhīdào zěnme huànchéng ma? wǒ yǒudiǎnr bù míngbai.', 'Do you know how to transfer? I’m a bit confused.')] },
  { id: 'x4', char: 'granny', x: 20, y: 3, dir: 'left', name: 'Granny', lines: [L('Granny', '年轻人，你坐这儿吧！……哦，你站着也好。', 'niánqīng rén, nǐ zuò zhèr ba! … ò, nǐ zhànzhe yě hǎo.', 'Young one, have a seat! … Oh, standing is fine too.')] },
  { id: 'x5', char: 'tourist3', x: 16, y: 2, dir: 'down', name: 'Student', lines: [L('Student', '我每天坐地铁上学。', 'wǒ měitiān zuò dìtiě shàngxué.', 'I take the metro to school every day.')] },
  { id: 'x6', char: 'commuter2', x: 7, y: 4, dir: 'up', name: 'Commuter', lines: [L('Commuter', '请让一下，我要下车。', 'qǐng ràng yíxià, wǒ yào xià chē.', 'Excuse me, I need to get off.')] },
];

function randomPax() {
  return PAX.filter(() => Math.random() < 0.5).map((p) => p.id);
}

function announceNext(api, line, id) {
  const S = STATIONS[id];
  const tr = transfersAt(id, line).filter((l) => !l.separate || id === 'longyanglu' || id === 'pudongjichang');
  api.announce({
    speaker: '广播',
    zh: `下一站，${S.zh}。${tr.length ? `可换乘${tr.map((l) => l.zh).join('、')}。` : ''}`,
    py: `xià yí zhàn, ${S.py}.${tr.length ? ` kě huànchéng ${tr.map((l) => l.py).join(', ')}.` : ''}`,
    en: `Next station: ${S.en}.${tr.length ? ` Change here for ${tr.map((l) => l.en).join(' and ')}.` : ''}`,
  });
}

function announceArrival(api, line, dir, id) {
  const S = STATIONS[id];
  if (!nextStation(line, id, dir)) {
    api.announce({
      speaker: '广播',
      zh: `终点站，${S.zh}到了。请全体乘客下车。`,
      py: `zhōngdiǎnzhàn, ${S.py} dào le. qǐng quántǐ chéngkè xià chē.`,
      en: `This is the terminus, ${S.en}. All passengers please leave the train.`,
    });
    return;
  }
  const side = doorSide(id, dir);
  api.announce({
    speaker: '广播',
    zh: `${S.zh}到了。请从${side.zh}边门下车。`,
    py: `${S.py} dào le. qǐng cóng ${side.py}bian mén xià chē.`,
    en: `We are now at ${S.en}. Please exit from the ${side.en}-hand doors.`,
  });
}

// Information for the in-car LED board (HUD).
function ledInfo(r, phase, id, ff) {
  const Ln = LINES[r.line];
  const st = Ln.stations;
  const i = st.indexOf(id);
  const upcoming = r.dir ? st.slice(i, i + 6) : st.slice(Math.max(0, i - 5), i + 1).reverse();
  const toIdx = st.indexOf(r.to);
  return {
    line: Ln,
    toward: Ln.termini[r.dir],
    phase,
    station: STATIONS[id],
    transfers: transfersAt(id, r.line).filter((l) => !l.separate),
    upcoming: upcoming.map((u) => STATIONS[u]),
    dest: STATIONS[r.to],
    stopsLeft: Math.abs(toIdx - st.indexOf(r.at)),
    side: doorSide(id, r.dir),
    ff,
  };
}

function rideStates(world, api, ctl) {
  const g = world.game;
  const dyn = world.dyn;
  const s = world.state;
  const r = ctl.r;
  const board = (phase, id) => g.hud.metroBoard(ledInfo(r, phase, id, ctl.ff));
  const next = () => nextStation(r.line, r.at, r.dir);
  return {
    dwell: {
      enter(prev) {
        dyn.trainStation = true;
        dyn.platformVis = true;
        dyn.trainSpeed = 0;
        ctl.opened = prev === 'braking' ? 0 : 1;
        dyn.trainDoorsOpen = ctl.opened;
        dyn.trainExitOpen = false;
        dyn.doorSide = doorSide(r.at, r.dir).en;
        board('here', r.at);
      },
      update(dt, t) {
        if (dyn.trainDoorsOpen < 1) dyn.trainDoorsOpen = Math.min(1, Math.max(0, (t - 0.5) / 0.6));
        const atDest = r.at === r.to;
        if (atDest && dyn.trainDoorsOpen >= 1 && !dyn.trainExitOpen) {
          dyn.trainExitOpen = true;
          api.toast({ icon: '🚪', text: `${STATIONS[r.at].zh} — your stop! Walk out through the open doors.` });
        }
        if (!atDest && t > 2.6) this.fsm.go('closing');
      },
    },
    closing: {
      enter() { g.sfx.doorWarning(); },
      update(dt, t) {
        dyn.trainDoorsOpen = Math.max(0, 1 - Math.max(0, t - 0.8) / 0.6);
        if (t > 1.6) this.fsm.go('departing');
      },
    },
    departing: {
      enter() {
        dyn.trainStation = false;
        g.sfx.startRumble();
        this.announced = false;
        board('next', next());
      },
      update(dt, t) {
        dyn.trainSpeed = Math.min(1, t / 3);
        dyn.platformVis = t < 1.9;
        g.sfx.setRumble(dyn.trainSpeed);
        world.camera.shake = dyn.trainSpeed * 0.35;
        if (t > 1 && !this.announced) {
          this.announced = true;
          announceNext(api, r.line, next());
        }
        if (t >= 3) this.fsm.go('cruising');
      },
    },
    cruising: {
      enter() {
        dyn.platformVis = false;
        // now and then a train rushes past the other way
        this.passAt = Math.random() < 0.45 ? 0.5 + Math.random() * 1.8 : -1;
      },
      update(dt, t) {
        this.clack = (this.clack ?? 0) + dt;
        if (this.clack > 0.85) { this.clack = 0; g.sfx.clack(); }
        world.camera.shake = 0.4;
        if (this.passAt > 0 && t >= this.passAt) {
          this.passAt = -1;
          dyn.passT = 0;
          g.sfx.whoosh();
        }
        if (t >= 3.4) this.fsm.go('braking');
      },
    },
    braking: {
      enter() {
        announceArrival(api, r.line, r.dir, next());
        board('arriving', next());
      },
      update(dt, t) {
        dyn.trainSpeed = Math.max(0, 1 - t / 2.8);
        dyn.platformVis = t > 0.9;
        g.sfx.setRumble(dyn.trainSpeed);
        world.camera.shake = dyn.trainSpeed * 0.4;
        if (t >= 2.8) {
          world.camera.shake = 0;
          g.sfx.stopRumble();
          g.sfx.arrivalChime();
          r.at = next();
          // Some passengers get off, others get on.
          r.pax = PAX.filter((p) => (r.pax.includes(p.id) ? Math.random() < 0.7 : Math.random() < 0.3)).map((p) => p.id);
          world.refreshNpcs();
          this.fsm.go('dwell');
        }
      },
    },
  };
}

async function exitTrain(api, world) {
  const s = world.state;
  const r = s.ride;
  if (!r) return;
  const pl = world.player;
  const pair = Math.floor(Math.max(0, CAR_DOORS.indexOf(pl.x)) / 2);
  s.ride = null;
  world.game.hud.metroBoard(null);
  world.game.sfx.stopRumble();
  api.flag('rodeTrain');
  world.arrivedByTrain = true;
  return api.warp({ to: platformId(r.to, r.line, r.dir), tx: PDOORS[pair * 2], ty: 4, dir: 'down', style: 'fade' });
}

// ---- the ride: what you see around and inside the carriage

function drawTunnel(world, ctx, camX, camY, vw, vh, Ln) {
  const d = world.dyn;
  const sign = world.state.ride?.dir ? 1 : -1;
  const scroll = (d.scroll ?? 0) * sign;
  const mod = (a, n) => ((a % n) + n) % n;
  if (d.platformVis) {
    // a station platform sliding past (or standing still)
    ctx.fillStyle = '#d9d4c6';
    ctx.fillRect(0, 0, vw, vh);
    ctx.fillStyle = '#c8c2b3';
    for (let x = mod(-camX - scroll, 32) - 32; x < vw; x += 32) ctx.fillRect(Math.round(x), 0, 1, vh);
    for (let x = mod(-camX - scroll * 1.0, 160) - 160; x < vw; x += 160) {
      ctx.fillStyle = '#b8b2a3';
      ctx.fillRect(Math.round(x), 0, 12, vh);
      ctx.fillStyle = Ln.color;
      ctx.fillRect(Math.round(x), Math.round(vh * 0.2), 12, 6);
    }
    // people waiting on the platform
    for (let i = 0; i < 9; i++) {
      const x = mod(i * 97 - camX - scroll, vw + 160) - 80;
      const y = i % 2 ? vh - 30 : 6;
      ctx.fillStyle = ['#5a6478', '#8a4f6a', '#4f7a5a', '#6a5a8a'][i % 4];
      ctx.fillRect(Math.round(x), y + 8, 8, 14);
      ctx.fillStyle = '#e9b48b';
      ctx.fillRect(Math.round(x) + 2, y + 3, 4, 5);
    }
    ctx.fillStyle = '#e2b53c';
    ctx.fillRect(0, Math.round(-camY - 10), vw, 4);
    return;
  }
  // tunnel: dark walls with ribs, cable trays and passing lamps
  const g = ctx.createLinearGradient(0, 0, 0, vh);
  g.addColorStop(0, '#0e1016');
  g.addColorStop(0.5, '#1b1e28');
  g.addColorStop(1, '#0e1016');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, vw, vh);
  ctx.fillStyle = '#252a36';
  for (let x = mod(-scroll * 1.0, 26) - 26; x < vw; x += 26) ctx.fillRect(Math.round(x), 0, 3, vh);
  ctx.fillStyle = '#3a4152';
  for (const y of [8, 12, vh - 14, vh - 10]) ctx.fillRect(0, y, vw, 1);
  ctx.fillStyle = '#4b5366';
  for (let x = mod(-scroll, 48) - 48; x < vw; x += 48) {
    ctx.fillRect(Math.round(x), 7, 2, 7);
    ctx.fillRect(Math.round(x), vh - 15, 2, 7);
  }
  const speed = d.trainSpeed ?? 0;
  for (let x = mod(-scroll * 1.0 + 40, 180) - 180; x < vw + 20; x += 180) {
    for (const y of [3, vh - 5]) {
      const len = 3 + Math.round(speed * 18);
      ctx.fillStyle = 'rgba(255,226,150,0.25)';
      ctx.fillRect(Math.round(x) - len, y - 1, len * 2, 4);
      ctx.fillStyle = '#ffe6a0';
      ctx.fillRect(Math.round(x) - Math.round(len / 3), y, Math.max(3, Math.round(len * 0.66)), 2);
    }
  }
  // a train passing the other way on the next track: a long blur of lit windows
  if (d.passT != null) {
    const k = d.passT / 1.1;
    const x0 = sign > 0 ? vw + 40 - k * (vw + 900) : -900 + k * (vw + 900);
    const y = Math.max(0, -camY - 34);
    ctx.fillStyle = '#c9ccd2';
    ctx.fillRect(Math.round(x0), y, 860, 26);
    ctx.fillStyle = '#f1e3b4';
    for (let x = 6; x < 850; x += 14) ctx.fillRect(Math.round(x0 + x), y + 5, 10, 9);
    ctx.fillStyle = Ln.color;
    ctx.fillRect(Math.round(x0), y + 18, 860, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(sign > 0 ? x0 : x0 + 852), y + 8, 8, 3);
  }
  // streaks of light, longer the faster we go
  for (let i = 0; i < 26; i++) {
    const y = (i * 53) % vh;
    const span = vw + 120;
    const x = mod(i * 131 - scroll * 1.6, span) - 60;
    ctx.fillStyle = i % 4 === 0 ? 'rgba(246,231,176,0.7)' : 'rgba(80,90,110,0.7)';
    ctx.fillRect(Math.round(x), y, 3 + Math.round(speed * 40), 1);
  }
}

function drawCarInterior(world, ctx, camX, camY) {
  const d = world.dyn;
  const speed = d.trainSpeed ?? 0;
  const W2 = TW * 16;
  ctx.save();
  // tunnel lamps sweep through the windows and across the floor
  if (!d.platformVis && speed > 0.05) {
    const sign = world.state.ride?.dir ? 1 : -1;
    const scroll = (d.scroll ?? 0) * sign;
    for (let k = -1; k < 4; k++) {
      const x = ((((k * 180 + 40 - scroll) % 180) + 180) % 180) + k * 180 - camX;
      if (x < -60 || x > W2 + 60 - camX) continue;
      const g = ctx.createLinearGradient(x - 40, 0, x + 40, 0);
      g.addColorStop(0, 'rgba(255,232,170,0)');
      g.addColorStop(0.5, `rgba(255,232,170,${0.16 * speed})`);
      g.addColorStop(1, 'rgba(255,232,170,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 40, 16 - camY, 80, 5 * 16);
    }
  }
  // hand straps along the two rails, swinging with the ride
  const lean = Math.max(-1, Math.min(1, -(d.accel ?? 0) * 0.9));
  for (const ry of [2 * 16 + 1, 5 * 16 - 1]) {
    ctx.fillStyle = 'rgba(200,205,214,0.9)';
    ctx.fillRect(16 - camX, ry - camY, W2 - 32, 1);
    for (let x = 22; x < W2 - 20; x += 12) {
      const sw = Math.round(lean * 2 + Math.sin(world.time * 3 + x * 0.3) * speed * 1.2);
      ctx.fillStyle = 'rgba(120,128,140,0.85)';
      ctx.fillRect(x - camX + Math.round(sw / 2), ry + 1 - camY, 1, 2);
      ctx.fillStyle = 'rgba(240,242,245,0.95)';
      ctx.fillRect(x - camX + sw - 1, ry + 3 - camY, 3, 2);
    }
  }
  ctx.restore();
}

function makeTrain(line) {
  const Ln = LINES[line];
  return {
    id: trainId(line),
    name: { zh: Ln.zh, py: Ln.py, en: `${Ln.en} · on board` },
    music: 'train',
    ambient: 'train',
    theme: themeOf(line),
    grid: [
      [...Array(TW)].map((_, x) => (CAR_DOORS.includes(x) ? 'Z' : 'X')).join(''),
      seatRow,
      aisle,
      aisle,
      aisle,
      seatRow,
      '_'.repeat(TW),
    ],
    spawn: { x: 5, y: 2, dir: 'down' },
    // fill the screen with the carriage plus the tunnel above and below
    fit: { w: TW, h: 13 },
    props: [{ type: 'pole', x: 9, y: 3 }, { type: 'pole', x: 15, y: 3 }],
    npcs: PAX.map((p) => ({ ...p, keepFacing: true, when: (s) => Boolean(s.ride?.pax?.includes(p.id)) })),
    warps: CAR_DOORS.map((x) => ({ x, y: 0, when: (w) => w.dyn.trainExitOpen, script: (api, w) => exitTrain(api, w) })),
    examineTiles: {
      X: (api, w) => api.say(w.dyn.trainStation
        ? [{ text: 'Through the window: the platform.' }]
        : [{ text: 'Tunnel lights streak past the window.' }]),
      u: [{ text: 'Stainless-steel seats. Cool to the touch.' }],
    },
    onBump(world, api, x, y) {
      if (world.map.tile(x, y) !== 'Z') return false;
      if (world.time - (world.mapState.doorMsgAt ?? -99) < 5) return true;
      world.mapState.doorMsgAt = world.time;
      const r = world.state.ride;
      if (!r) return false;
      const left = Math.abs(LINES[r.line].stations.indexOf(r.to) - LINES[r.line].stations.indexOf(r.at));
      says(api, world, world.dyn.trainDoorsOpen >= 1
        ? [{ text: `Not your stop — you’re riding to ${STATIONS[r.to].zh} (${left} more stop${left === 1 ? '' : 's'}).` }]
        : [{ text: 'The doors are closed. 下一站… hold Shift (or B on touch screens) to fast-forward the ride.' }]);
      return true;
    },
    // The tunnel (or the platform) seen around the carriage.
    drawBackdrop(world, ctx, camX, camY, vw, vh) {
      drawTunnel(world, ctx, camX, camY, vw, vh, LINES[line]);
    },
    // Tunnel lights sweeping through the car, and the swinging hand straps.
    drawOver(world, ctx, camX, camY) {
      drawCarInterior(world, ctx, camX, camY);
    },
    onEnter(world, api) {
      const s = world.state;
      // Old saves (or a reload mid-ride) without ride info: Line 2 to Lujiazui.
      s.ride ??= { line, dir: 1, at: 'renminguangchang', to: 'lujiazui', pax: randomPax() };
      const ctl = { r: s.ride, ff: false };
      ctl.fsm = new StateMachine(ctl, rideStates(world, api, ctl), 'dwell');
      world.mapState.ride = ctl;
      world.refreshNpcs();
    },
    update(world, api, dt) {
      const ctl = world.mapState.ride;
      if (!ctl) return;
      const g = world.game;
      const frozen = world.busy || g.transitions.active || world.warping;
      const ff = !frozen && g.input.isDown('run') && world.dyn.trainSpeed > 0;
      if (ff !== ctl.ff) {
        ctl.ff = ff;
        g.hud.metroBoardFF(ff);
      }
      const step = dt * (ff ? 4 : 1);
      ctl.fsm.update(step);
      const d = world.dyn;
      const prev = d.trainSpeed ?? 0;
      d.scroll = (d.scroll ?? 0) + (d.trainSpeed ?? 0) * 640 * step;
      d.accel = ((d.trainSpeed ?? 0) - (ctl.lastSpeed ?? prev)) / Math.max(step, 1e-3);
      ctl.lastSpeed = d.trainSpeed ?? 0;
      if (d.passT != null) d.passT = d.passT + step > 1.1 ? null : d.passT + step;
    },
    onLeave(world) {
      world.game.hud.metroBoard(null);
      world.game.sfx.stopRumble();
    },
  };
}

// ================================================================ registry

export function metroMaps() {
  const out = [];
  for (const S of hubs()) {
    out.push(makeConcourseCache(S.id));
    for (const line of metroLines(S.id)) for (const dir of [0, 1]) out.push(makePlatform(S.id, line, dir));
  }
  for (const line of Object.keys(LINES)) if (!LINES[line].separate) out.push(makeTrain(line));
  return out;
}
