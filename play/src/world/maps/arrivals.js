// 浦东国际机场 · 国际到达 (International Arrivals), one floor below the
// departure hall: the frosted customs doors, a crowd at the barrier with
// name signs, the Line 2 stairs and the escalator up to Departures.
// A new trip starts here: you walk out of customs and your travel guide
// 张导游 waits behind the barrier with your name on a sign (quest
// "Welcome to Shanghai!", task airport_welcome), then drives you to 人民广场.
// 丽丽 lands here on day two (HSK 1 quest "Welcome to Shanghai, 丽丽!").

import { enterStation } from './metroStations.js';
import { LINES } from '../../metro/network.js';
import { questActive } from '../../core/gameState.js';
import { setTrip } from '../../metro/metroState.js';
import { tokens, fill } from '../../story/profile.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });
const W = 30;
const L2 = { line: LINES.L2.color, lineDk: LINES.L2.dark, lineHi: LINES.L2.light };
const OPEN = [13, 14, 15, 16];

function grid() {
  const rows = ['µ'.repeat(W), 'µ'.repeat(W), 'ä'.repeat(W), 'ä'.repeat(W)];
  rows.push([...Array(W)].map((_, x) => (OPEN.includes(x) ? 'ä' : '#')).join(''));
  for (let y = 5; y <= 15; y++) rows.push('ä'.repeat(W));
  rows.push('µ'.repeat(W));
  rows.push(' '.repeat(W));
  const set = (x, y, ch) => { rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1); };
  // Line 2 stairs down (south-west) and the escalator up to Departures (south-east)
  for (const [x0, ch] of [[3, 's'], [23, 'S']]) {
    for (let y = 14; y <= 15; y++) {
      set(x0 - 1, y, '#');
      for (let x = x0; x < x0 + 4; x++) set(x, y, ch);
      set(x0 + 4, y, '#');
    }
  }
  return rows;
}

const liliHere = (s) => questActive(s, 'h1_lili') && !s.flags.metLili;
const welcoming = (s) => !s.flags.arrived;

async function welcome(api, w, npc) {
  const r = await api.encounter('airport_welcome', npc);
  if (!r?.success) return;
  await api.say([L('张导游', '我的车在外面。走吧！', 'wǒ de chē zài wàimiàn. zǒu ba!', 'My car is outside. Let’s go!')]);
  await api.card(
    { title: '人民广场', sub: 'Mr Zhang drives you into the city…', stage: 'Stage 1 · 你好，上海 · HSK 1' },
    () => api.loadMap('peoplesSquare'),
  );
}

export default {
  id: 'arrivals',
  name: { zh: '浦东国际机场 · 国际到达', py: 'Pǔdōng Guójì Jīchǎng · guójì dàodá', en: 'Pudong International Airport · Arrivals' },
  music: 'airport',
  ambient: 'indoor',
  theme: L2,
  grid,
  spawn: { x: 5, y: 13, dir: 'up' },
  decals: [
    { type: 'sign', x: 11.2, y: 0.2, w: 7.6, h: 0.75, bg: '#2e4068', border: '#1f2c4a' },
    { type: 'sign', x: 12.6, y: 1.05, w: 4.8, h: 0.9, bg: '#dfe9ee', border: '#9ab0bc' },
  ],
  labels: [
    { text: '国际到达 International Arrivals', x: 11.2, y: 0.2, w: 7.6, h: 0.75, color: '#ffd76a' },
    { text: '海关 Customs', x: 12.6, y: 1.05, w: 4.8, h: 0.9, color: '#5a6a78' },
    // 张导游's sign with your name, held up at the barrier.
    { text: (w) => fill('欢迎 {NAME}!', tokens(w.state)), x: 13.1, y: 6.02, w: 2.8, h: 0.56, color: '#d63c3a', bg: '#fffdf6', weight: 800, onProp: true, overhead: true, sortY: 0, when: (w) => welcoming(w.state) },
  ],
  props: [
    {
      type: 'flightBoard', x: 3, y: 7,
      labels: [
        { text: '到达 Arrivals', x: 4, y: 2, w: 40, h: 6, color: '#ffffff', overhead: true },
        { text: 'HP 116  巴黎  10:05  已到达', x: 4, y: 10, w: 72, h: 4.5, color: '#7affc0', overhead: true },
        { text: (w) => fill('{FLIGHTIN}  {CITY}  10:40  已到达', tokens(w.state)), x: 4, y: 15, w: 72, h: 4.5, color: '#ffd76a', overhead: true },
        { text: 'HP 169  伦敦  11:25  延误', x: 4, y: 20, w: 72, h: 4.5, color: '#ff8a7a', overhead: true },
        { text: 'HP 919  东京  12:10  预计', x: 4, y: 25, w: 72, h: 4.5, color: '#ffd76a', overhead: true },
      ],
      examine: [L('Board', 'HP 116 · 巴黎 · 10:05 · 已到达', 'HP yāo yāo liù · Bālí · shí diǎn líng wǔ · yǐ dàodá', 'HP 116 from Paris · 10:05 · landed')],
    },
    { type: 'infoKiosk', x: 19, y: 9, talkTo: 'info', labels: [{ text: '问讯 Information', x: 8, y: 6, w: 32, h: 8, color: '#1d7068' }] },
    { type: 'hangSignLine', x: 5, y: 12, theme: L2, labels: [{ text: '地铁2号线 Metro Line 2 ↓', x: 5, y: 4, w: 70, h: 9, color: '#ffffff', overhead: true }] },
    { type: 'hangSignName', x: 25, y: 12, labels: [{ text: '出发 Departures ↑', x: 6, y: 4, w: 68, h: 9, color: '#1c1622', overhead: true }] },
    { type: 'rowSeats', x: 10, y: 11 }, { type: 'rowSeats', x: 16, y: 11 },
    { type: 'trolley', x: 26, y: 6 }, { type: 'trolley', x: 27, y: 6, seed: 1 }, { type: 'suitcase', x: 9, y: 8, seed: 1 },
    { type: 'pottedPlant', x: 1, y: 5 }, { type: 'pottedPlant', x: 28, y: 9, seed: 1 },
  ],
  npcs: [
    {
      id: 'guideZhang', char: 'tourGuide', x: 14, y: 6, dir: 'up', name: '张导游', emote: '!',
      when: welcoming,
      talk: welcome,
    },
    {
      id: 'lili', char: 'lili', x: 14, y: 3, dir: 'down', name: '丽丽', emote: '!',
      when: liliHere,
      talk: async (api, w, npc) => {
        const r = await api.encounter('meet_lili', npc);
        if (!r?.success) return;
        setTrip(w.state, 'nanjingxilu');
        w.game.hud.refresh();
        await api.say([
          L('丽丽', '我们走吧！你带路，我跟着你。', 'wǒmen zǒu ba! nǐ dài lù, wǒ gēnzhe nǐ.', 'Let’s go! You lead the way, I’ll follow you.'),
          { text: 'New objective: take 丽丽 to her hotel — Line 2 toward 徐泾东, get off at 南京西路. (Trip planned.)' },
        ]);
      },
    },
    { id: 'driver1', char: 'commuter', x: 11, y: 5, dir: 'up', name: 'Driver', lines: [L('Driver', '我在等我的客人，“王先生”。', 'wǒ zài děng wǒ de kèrén, “Wáng xiānsheng”.', 'I’m waiting for my client, “Mr Wang”.')] },
    { id: 'family', char: 'auntie2', x: 18, y: 5, dir: 'up', name: 'Auntie', lines: [L('Auntie', '我女儿从英国回来！我很高兴！', 'wǒ nǚ’ér cóng Yīngguó huílai! wǒ hěn gāoxìng!', 'My daughter is coming back from the UK! I’m so happy!')] },
    { id: 'kidA', char: 'kid', x: 17, y: 6, dir: 'up', name: 'Kid', wander: 1, lines: [L('Kid', '爸爸的飞机到了吗？', 'bàba de fēijī dào le ma?', 'Has Daddy’s plane landed?')] },
    { id: 'info', char: 'infoLady', x: 20, y: 8, dir: 'down', name: '问讯处', lines: [L('问讯处', '地铁二号线在那边，出发大厅在楼上。', 'dìtiě èr hào xiàn zài nàbian, chūfā dàtīng zài lóu shàng.', 'Metro Line 2 is over there; departures are upstairs.')] },
    { id: 'traveller', char: 'traveller', x: 22, y: 7, dir: 'left', name: 'Traveller', wander: 2, lines: [L('Traveller', '我刚下飞机，好累啊！', 'wǒ gāng xià fēijī, hǎo lèi a!', 'Just off the plane — so tired!')] },
  ],
  warps: [
    // Before the welcome: the guide is waiting, don't wander off.
    ...[3, 4, 5, 6, 23, 24, 25, 26].map((x) => ({ x, y: 14, when: (w) => welcoming(w.state), script: (api) => api.say([{ text: 'Your travel guide is waiting behind the barrier with your name on a sign — go and say hello first!' }]) })),
    ...[3, 4, 5, 6].flatMap((x) => [14, 15].map((y) => ({ x, y, script: (api, w) => enterStation(api, w, 'pudongjichang') }))),
    ...[23, 24, 25, 26].flatMap((x) => [14, 15].map((y) => ({ x, y, to: 'airport', tx: 27, ty: 25, dir: 'up', style: 'stairs' }))),
  ],
  examineTiles: {
    µ: [{ text: 'The frosted customs doors slide open every few seconds — new arrivals blink at the crowd.' }],
    '#': [{ text: 'The barrier: people wait here with flowers and name signs.' }],
    S: [{ text: 'The escalator up to the departure hall (出发).' }],
  },
  onEnter(world, api) {
    const f = world.state.flags;
    if (welcoming(world.state)) {
      world.run(async () => {
        await api.wait(600);
        await api.say([
          { text: 'Pudong International Airport, Shanghai. Flight {FLIGHTIN} from {CITYen} has landed — welcome to China, {NAME}!' },
          { text: 'The customs doors slide open. Behind the barrier, a man in a suit is holding up a sign: 欢迎 {NAME}!' },
          { text: 'That’s your travel guide. Walk over and talk to him.' },
        ]);
      });
      return;
    }
    if (!questActive(world.state, 'h1_lili') || f.atArrivals) return;
    api.flag('atArrivals');
    world.run(() => api.say([
      { text: 'International Arrivals. The board says HP 116 from Paris has landed — passengers are coming out of customs.' },
      { text: 'There! A girl with a big yellow backpack is waving at you from the customs exit.' },
    ]));
  },
};
