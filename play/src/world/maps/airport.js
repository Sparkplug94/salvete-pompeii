// 浦东国际机场 T2 departure hall: check-in islands with baggage belts, the
// departures board, an info desk and café — and security, where 小李 has to
// say goodbye. Arrivals from the Maglev (south-west) and Line 2 (south-east).

import { enterStation } from './metroStations.js';
import { homeOf } from './stageFour.js';
import { LINES } from '../../metro/network.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });
const W = 44;
const MAG = { line: LINES.MAG.color, lineDk: LINES.MAG.dark, lineHi: LINES.MAG.light };
const L2 = { line: LINES.L2.color, lineDk: LINES.L2.dark, lineHi: LINES.L2.light };
const LANES = [18, 25];

function grid() {
  const rows = ['ö'.repeat(W), 'ö'.repeat(W), 'ä'.repeat(W), 'ä'.repeat(W)];
  rows.push([...Array(W)].map((_, x) => (LANES.includes(x) ? 'ä' : '#')).join(''));
  for (let y = 5; y <= 27; y++) rows.push('ä'.repeat(W));
  rows.push('µ'.repeat(W));
  rows.push(' '.repeat(W));
  const set = (x, y, ch) => { rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1); };
  for (const x0 of [3, 29]) {
    for (let x = x0; x < x0 + 12; x++) {
      set(x, 9, '¤');
      set(x, 11, 'ß');
    }
    set(x0, 10, 'ß');
    set(x0 + 11, 10, 'ß');
  }
  // stairs: Maglev arrivals (south-west), down to Arrivals (south), Line 2 down (south-east)
  for (const [x0, ch] of [[3, 'S'], [26, 's'], [37, 's']]) {
    for (let y = 26; y <= 27; y++) {
      set(x0 - 1, y, '#');
      for (let x = x0; x < x0 + 4; x++) set(x, y, ch);
      set(x0 + 4, y, '#');
    }
  }
  return rows;
}

const board = (i) => (w) => {
  const h = homeOf(w.state);
  const f = w.state.flags;
  return [
    `${h.flight}  ${h.zh}  20:05  ${f.gateChanged ? 'D35' : 'D28'}  ${f.checkedIn ? '候机' : '值机'}`,
    'HP 1510  北京  19:40  C12  登机',
    'HP 9375  广州  20:30  D40  值机',
    'HP 2167  成都  21:10  C08  值机',
  ][i];
};

async function security(api, w) {
  const f = w.state.flags;
  const pl = w.player;
  const back = () => pl.place(pl.x, 5, 'down');
  if (f.stage4Done) {
    back();
    await api.say([L('安检员', '您今天没有航班吧？好好玩上海！', 'nín jīntiān méiyǒu hángbān ba? hǎohǎo wán Shànghǎi!', 'You don’t have a flight today, do you? Enjoy Shanghai!')]);
    return;
  }
  if (!f.checkedIn) {
    back();
    await api.say([L('安检员', '请先去值机，拿到登机牌再来。', 'qǐng xiān qù zhíjī, ná dào dēngjīpái zài lái.', 'Please check in first and come back with your boarding pass.')]);
    return;
  }
  if (!f.saidGoodbye) {
    back();
    await api.say([{ text: f.metLili ? '小李 and 丽丽 are standing right there… you can’t leave without saying goodbye!' : '小李 is standing right there… you can’t leave without saying goodbye!' }]);
    return;
  }
  await api.say([
    L('安检员', '请出示您的登机牌和护照。', 'qǐng chūshì nín de dēngjīpái hé hùzhào.', 'Boarding pass and passport, please.'),
    { text: 'Beep — 嘀. Your bag goes through the scanner; the arch lights up green.' },
    L('安检员', '好了，请进。祝您一路平安！', 'hǎo le, qǐng jìn. zhù nín yílù píng’ān!', 'All done — go ahead. Have a safe journey!'),
  ]);
  return api.warp({ to: 'airportGate', tx: 17, ty: 13, dir: 'up', style: 'fade' });
}

// The Maglev back to 龙阳路 (south-west stairs): a ¥50 single ticket, then
// the bird's-eye ride in reverse.
async function maglevBack(api, world) {
  const s = world.state;
  const p = world.player;
  p.place(p.x, 25, 'up');
  const c = await api.choose(
    L('售票员', '去龙阳路吗？单程票五十块。', 'qù Lóngyáng Lù ma? dānchéng piào wǔshí kuài.', 'To Longyang Road? A single ticket is ¥50.'),
    ['买一张票 · Buy a ticket (¥50)', '不坐了 · Not now'],
  );
  if (c !== 0) return;
  if (s.money < 50) {
    await api.say([L('售票员', '钱不够。', 'qián bú gòu.', 'Not enough money.'), { text: 'You need ¥50 for the Maglev.' }]);
    return;
  }
  s.money -= 50;
  world.game.bus.emit('money:changed');
  world.game.sfx.coin();
  s.maglevRide = { dir: -1 };
  await api.warp({ to: 'maglevRoute', style: 'fade' });
}

export default {
  id: 'airport',
  name: { zh: '浦东国际机场 · 出发大厅', py: 'Pǔdōng Guójì Jīchǎng · chūfā dàtīng', en: 'Pudong International Airport · Departures' },
  music: 'airport',
  ambient: 'indoor',
  theme: MAG,
  grid,
  spawn: { x: 38, y: 25, dir: 'up' },
  decals: [
    { type: 'sign', x: 15.5, y: 2.2, w: 13, h: 0.8, bg: '#2e4068', border: '#1f2c4a' },
  ],
  labels: [
    { text: '登机口 D · Gates D →', x: 15.5, y: 2.2, w: 13, h: 0.8, color: '#ffd76a' },
  ],
  props: [
    ...LANES.map((x) => ({ type: 'securityArch', x, y: 4 })),
    { type: 'xray', x: 19, y: 5, examine: [{ text: '安检 security: laptops out, liquids in a bag, jackets off.' }] },
    { type: 'xray', x: 26, y: 5, examine: [{ text: '安检 security: laptops out, liquids in a bag, jackets off.' }] },
    { type: 'hangSignExit', x: 21, y: 9, labels: [{ text: '安检 Security → 登机口', x: 3, y: 4, w: 58, h: 9, color: '#1c1622', overhead: true }] },
    { type: 'hangSignName', x: 8, y: 14, labels: [{ text: 'A–C 值机 Check-in', x: 6, y: 4, w: 68, h: 9, color: '#1c1622', overhead: true }] },
    { type: 'hangSignName', x: 34, y: 14, labels: [{ text: 'D 值机 Check-in · 黄浦航空', x: 6, y: 4, w: 68, h: 9, color: '#1c1622', overhead: true }] },
    ...[[5, 12], [5, 13], [11, 12], [11, 13], [31, 12], [31, 13], [37, 12], [37, 13]].map(([x, y]) => ({ type: 'queuePost', x, y })),
    {
      type: 'flightBoard', x: 22, y: 16,
      labels: [
        { text: '出发 Departures', x: 4, y: 2, w: 40, h: 6, color: '#ffffff', overhead: true },
        ...[0, 1, 2, 3].map((i) => ({ text: board(i), x: 4, y: 10 + i * 5, w: 72, h: 4.5, color: i ? '#ffd76a' : '#7affc0', overhead: true })),
      ],
      examine: (api, w) => {
        const h = homeOf(w.state);
        return api.say([L('Board', `${h.flight} · 飞往${h.zh} · 20:05 · 登机口 ${w.state.flags.gateChanged ? 'D35' : 'D28'}`, '', `${h.flight} to ${h.en} · 20:05 · gate ${w.state.flags.gateChanged ? 'D35' : 'D28'}`)]);
      },
    },
    { type: 'infoKiosk', x: 21, y: 22, talkTo: 'infolady', labels: [{ text: '问讯 Information', x: 8, y: 6, w: 32, h: 8, color: '#1d7068' }] },
    { type: 'coffeeCart', x: 9, y: 21, talkTo: 'barista' },
    { type: 'hangSignLine', x: 5, y: 29, theme: MAG, labels: [{ text: '磁浮 Maglev · 龙阳路', x: 5, y: 4, w: 70, h: 9, color: '#ffffff', overhead: true }] },
    { type: 'hangSignLine', x: 39, y: 29, theme: L2, labels: [{ text: '地铁2号线 Metro Line 2 ↓', x: 5, y: 4, w: 70, h: 9, color: '#ffffff', overhead: true }] },
    { type: 'hangSignName', x: 28, y: 29, labels: [{ text: '到达 Arrivals ↓', x: 6, y: 4, w: 68, h: 9, color: '#1c1622', overhead: true }] },
    ...[[3, 18], [14, 18], [28, 18], [39, 18]].map(([x, y]) => ({ type: 'rowSeats', x, y })),
    { type: 'pottedPlant', x: 1, y: 6 }, { type: 'pottedPlant', x: 42, y: 6, seed: 1 }, { type: 'pottedPlant', x: 16, y: 24 }, { type: 'pottedPlant', x: 28, y: 24, seed: 1 },
    { type: 'trolley', x: 26, y: 13 }, { type: 'trolley', x: 16, y: 20, seed: 1 }, { type: 'suitcase', x: 33, y: 20, seed: 2 },
  ],
  npcs: [
    {
      id: 'agentD', char: 'agent', x: 34, y: 10, dir: 'down', name: '值机员',
      talk: async (api, w, npc) => {
        if (!w.state.flags.rodeMaglev) {
          await api.say([L('值机员', '您好！请问您坐哪个航班？', 'nín hǎo! qǐngwèn nín zuò nǎge hángbān?', 'Hello! Which flight are you on?')]);
          return;
        }
        if (w.state.flags.checkedIn) {
          await api.say([L('值机员', '您已经办好了！登机口在安检后面。', 'nín yǐjīng bàn hǎo le! dēngjīkǒu zài ānjiǎn hòumiàn.', 'You’re all checked in! The gates are past security.')]);
          const c = await api.choose({ text: 'Practice checking in again?' }, ['再来一次 · Again', '不用了 · No thanks']);
          if (c === 0) await api.encounter('check_in', npc);
          return;
        }
        const r = await api.encounter('check_in', npc);
        if (r?.success) {
          await api.say([
            L('小李', '好了？那……我只能送你到安检口了。', 'hǎo le? nà… wǒ zhǐ néng sòng nǐ dào ānjiǎnkǒu le.', 'All done? Then… I can only walk you as far as security.'),
            { text: 'New objective: say goodbye to 小李 at the security gates (north).' },
          ]);
        }
      },
    },
    {
      id: 'agentA', char: 'agent', x: 8, y: 10, dir: 'down', name: '值机员',
      talk: async (api, w) => {
        const h = homeOf(w.state);
        await api.say([L('值机员', `这是A区。${h.flight}在D区值机，在那边。`, `zhè shì A qū. ${h.flight} zài D qū zhíjī, zài nàbian.`, `This is area A. ${h.flight} checks in at area D — over there.`)]);
      },
    },
    {
      id: 'friendAir1', char: 'friend', x: 9, y: 24, dir: 'up', name: '小李',
      when: (s) => s.flags.rodeMaglev && !s.flags.checkedIn,
      talk: async (api, w) => {
        const h = homeOf(w.state);
        await api.say([L('小李', `你的航班是${h.flight}，在D区值机。快去吧！`, `nǐ de hángbān shì ${h.flight}, zài D qū zhíjī. kuài qù ba!`, `Your flight is ${h.flight} — check in at area D. Go on!`)]);
      },
    },
    {
      id: 'friendAir2', char: 'friend', x: 21, y: 6, dir: 'down', name: '小李',
      when: (s) => s.flags.checkedIn && !s.flags.saidGoodbye,
      talk: async (api, w, npc) => {
        w.game.music.play('farewell');
        const r = await api.encounter('farewell', npc);
        if (r?.success) {
          await api.say([
            L('小李', '去吧！别忘了给我发照片！', 'qù ba! bié wàng le gěi wǒ fā zhàopiàn!', 'Off you go! Don’t forget to send me photos!'),
            { text: '小李 waves until you’re through security. New objective: go through security (安检) to the gates.' },
          ]);
        }
      },
    },
    {
      id: 'friendAir3', char: 'friend', x: 22, y: 7, dir: 'up', name: '小李', emote: '♪',
      when: (s) => Boolean(s.flags.saidGoodbye),
      lines: [L('小李', '一路平安！到了给我发消息！', 'yílù píng’ān! dào le gěi wǒ fā xiāoxi!', 'Safe travels! Message me when you land!')],
    },
    {
      // 丽丽 comes to see you off too.
      id: 'liliAir', char: 'lili', x: 19, y: 7, dir: 'up', name: '丽丽',
      when: (s) => Boolean(s.flags.checkedIn && s.flags.metLili && !s.flags.stage4Done),
      lines: [
        L('丽丽', '我也来送你了！你走了以后，我和小李一起去看你爷爷。', 'wǒ yě lái sòng nǐ le! nǐ zǒu le yǐhòu, wǒ hé Xiǎo Lǐ yìqǐ qù kàn nǐ yéye.', 'I came to see you off too! After you’ve gone, Xiao Li and I will visit your grandpa.'),
        L('丽丽', '一路平安！明年你再来上海吧！', 'yílù píng’ān! míngnián nǐ zài lái Shànghǎi ba!', 'Have a safe trip! Come back to Shanghai next year!'),
      ],
    },
    ...LANES.map((x, i) => ({
      id: `guard${i}`, char: 'guard', x: x - 1, y: 5, dir: 'down', name: '安检员',
      lines: [L('安检员', '请准备好您的登机牌和护照。', 'qǐng zhǔnbèi hǎo nín de dēngjīpái hé hùzhào.', 'Please have your boarding pass and passport ready.')],
    })),
    {
      id: 'infolady', char: 'infoLady', x: 24, y: 22, dir: 'left', name: '问讯处',
      talk: async (api, w) => {
        const h = homeOf(w.state);
        await api.say([L('问讯处', `飞往${h.zh}的${h.flight}？在D区值机，登机口在安检后面。`, `fēiwǎng ${h.py} de ${h.flight}? zài D qū zhíjī, dēngjīkǒu zài ānjiǎn hòumiàn.`, `${h.flight} to ${h.en}? Check in at area D; the gates are past security.`)]);
      },
    },
    {
      id: 'barista', char: 'barista', x: 12, y: 21, dir: 'left', name: 'Café',
      lines: [L('Café', '要一杯咖啡吗？上飞机前喝一杯吧！', 'yào yì bēi kāfēi ma? shàng fēijī qián hē yì bēi ba!', 'Coffee? Have one before your flight!')],
    },
    { id: 'pilotA', char: 'pilot', x: 30, y: 16, dir: 'left', name: 'Pilot', wander: 3, lines: [L('Pilot', '今天天气很好，飞得很稳。', 'jīntiān tiānqì hěn hǎo, fēi de hěn wěn.', 'Great weather today — it’ll be a smooth flight.')] },
    { id: 'family', char: 'kid', x: 17, y: 16, dir: 'down', name: 'Kid', wander: 2, lines: [L('Kid', '我第一次坐飞机！', 'wǒ dì-yī cì zuò fēijī!', 'It’s my first time on a plane!')] },
    { id: 'trav1', char: 'traveller', x: 36, y: 15, dir: 'up', name: 'Traveller', lines: [L('Traveller', '我的行李超重了……', 'wǒ de xíngli chāozhòng le…', 'My luggage is overweight…')] },
    { id: 'trav2', char: 'businesswoman', x: 6, y: 16, dir: 'down', name: 'Traveller', wander: 2, lines: [L('Traveller', '我的航班晚点了一个小时。', 'wǒ de hángbān wǎndiǎn le yí ge xiǎoshí.', 'My flight is delayed by an hour.')] },
  ],
  warps: [
    ...LANES.map((x) => ({ x, y: 4, script: (api, w) => security(api, w) })),
    ...[37, 38, 39, 40].flatMap((x) => [26, 27].map((y) => ({ x, y, script: (api, w) => enterStation(api, w, 'pudongjichang') }))),
    ...[26, 27, 28, 29].flatMap((x) => [26, 27].map((y) => ({ x, y, to: 'arrivals', tx: 24, ty: 13, dir: 'down', style: 'stairs' }))),
    ...[3, 4, 5, 6].flatMap((x) => [26, 27].map((y) => ({ x, y, script: (api, w) => maglevBack(api, w) }))),
  ],
  examineTiles: {
    'ö': [{ text: 'Outside the glass wall, planes taxi slowly towards the runway.' }],
    '¤': [{ text: 'The baggage belt. Suitcases disappear into the wall.' }],
    'ß': [{ text: 'A check-in counter.' }],
    S: [{ text: 'The Maglev platforms (磁浮) — trains back to 龙阳路 every 15 minutes.' }],
    '#': [{ text: 'Glass barriers. Only passengers with a boarding pass go through security.' }],
  },
  onEnter(world, api) {
    if (world.state.flags.atAirport || !world.state.flags.rodeMaglev) return;
    api.flag('atAirport');
    const h = homeOf(world.state);
    world.run(() => api.say([
      L('小李', '到机场了！真快！', 'dào jīchǎng le! zhēn kuài!', 'We’re at the airport! That was fast!'),
      L('小李', `你的航班是${h.flight}，飞${h.zh}。我们先去D区值机吧。`, `nǐ de hángbān shì ${h.flight}, fēi ${h.py}. wǒmen xiān qù D qū zhíjī ba.`, `Your flight is ${h.flight} to ${h.en}. Let’s check in at area D first.`),
      { text: 'New objective: check in at counter area D (north-east).' },
    ]));
  },
};
