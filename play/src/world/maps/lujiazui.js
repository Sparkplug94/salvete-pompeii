// Lujiazui (陆家嘴), Pudong: the skyscraper district — Jin Mao, the “bottle
// opener” and the Shanghai Tower (with its entrance) — across the ring road
// from the Oriental Pearl Tower park and the Huangpu riverside.
// Stage 1: you meet 小李 here at dusk by the Pearl Tower (he gives you his
// transit card, then needs walking home); Stage 4: 小李 meets you here on
// the last morning.

import { createGrid } from './mapBuilder.js';
import { chooseHome } from './stageFour.js';
import { enterStation } from './metroStations.js';
import { giveCard, setTrip } from '../../metro/metroState.js';
import { P } from '../../assets/palette.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });
const stage4Day = (s) => Boolean(s.flags.stage4 && !s.flags.stage4Done);

function grid() {
  const g = createGrid(50, 36, 'g');
  // ---- tower district (north)
  g.fill(0, 0, 50, 2, 'U');
  g.fill(2, 4, 4, 2, 'F');
  g.fill(44, 3, 4, 2, 'F');
  g.fill(0, 11, 50, 5, ',');
  g.fill(19, 2, 3, 9, ',');
  g.fill(4, 12, 3, 2, 'F');
  g.fill(40, 12, 4, 2, 'F');
  // Shanghai Tower entrance vestibule
  g.set(24, 16, 'M').set(25, 16, 'E').set(26, 16, 'M');
  g.fill(0, 16, 24, 1, '.');
  g.fill(27, 16, 23, 1, '.');
  g.fill(0, 17, 50, 1, '.');
  g.fill(0, 18, 50, 1, 't');
  // ---- 陆家嘴环路 ring road
  g.fill(0, 19, 50, 1, 'r');
  g.fill(0, 20, 50, 1, ':');
  g.fill(0, 21, 50, 1, 'r');
  g.fill(11, 19, 3, 3, 'z');
  g.fill(35, 19, 3, 3, 'z');
  g.fill(0, 22, 50, 1, 't');
  g.fill(0, 23, 50, 1, '.');
  // ---- Pearl Tower park (south)
  g.fill(10, 24, 30, 7, ',');
  g.fill(14, 25, 4, 2, 'F');
  g.fill(40, 25, 4, 2, 'F');
  g.fill(3, 24, 5, 2, 'M');
  g.str(3, 26, 'mmsmm');
  // ---- riverside
  g.fill(0, 31, 50, 2, 'k');
  g.fill(0, 33, 50, 1, 'i');
  g.fill(0, 34, 50, 2, 'w');
  return g.toStrings();
}

async function stage1Talk(api, w) {
  const f = w.state.flags;
  await api.say([L('小李', '你好！你来了！', 'nǐ hǎo! nǐ lái le!', 'Hi! You made it!')]);
  const c = await api.choose(
    L('小李', '你坐地铁来的吗？', 'nǐ zuò dìtiě lái de ma?', 'Did you come by metro?'),
    ['对！二号线。 · Yes! Line 2.', '不是……我走路来的。 · No… I walked.'],
  );
  if (c === 0) await api.say([L('小李', '太好了！', 'tài hǎo le!', 'Great!')]);
  else await api.say([L('小李', '走路？很远啊！', 'zǒulù? hěn yuǎn a!', 'Walked? That’s far!')]);
  if (f.boughtApples) {
    await api.say([
      L('小李', '苹果？给我的吗？谢谢你！', 'píngguǒ? gěi wǒ de ma? xièxie nǐ!', 'Apples? For me? Thank you!'),
      L('小李', '嗯……很好吃！', 'ńg… hěn hǎochī!', 'Mmm… delicious!'),
    ]);
  }
  await api.say([
    L('小李', '你看，这是东方明珠。很漂亮吧！', 'nǐ kàn, zhè shì Dōngfāng Míngzhū. hěn piàoliang ba!', 'Look — the Oriental Pearl Tower. Pretty, right?'),
  ]);
  api.flag('metFriend');
  await api.say([
    L('小李', '对了，这是我的旧交通卡，给你！里面有五十块。', 'duì le, zhè shì wǒ de jiù jiāotōngkǎ, gěi nǐ! lǐmiàn yǒu wǔshí kuài.', 'Oh right — here’s my old transit card, for you! It has ¥50 on it.'),
    { text: '💳 Got a 交通卡 (Shanghai transit card)! Tap it at any fare gate. Fares depend on distance; top up at any 服务中心.' },
  ]);
  giveCard(w.state);
  w.game.hud.refresh();
  // …and then he hurts his foot: the first follow-up quest.
  api.sfx('bump');
  await api.say([
    L('小李', '哎哟！', 'āiyō!', 'Ouch!'),
    L('小李', '我的脚……下午打篮球的时候就有点儿疼，现在更疼了。', 'wǒ de jiǎo… xiàwǔ dǎ lánqiú de shíhou jiù yǒudiǎnr téng, xiànzài gèng téng le.', 'My foot… it was already sore from basketball this afternoon, and now it’s worse.'),
    L('小李', '你可以送我回家吗？我家在江苏路，坐二号线，往徐泾东方向，五站就到。', 'nǐ kěyǐ sòng wǒ huí jiā ma? wǒ jiā zài Jiāngsū Lù, zuò èr hào xiàn, wǎng Xújīng Dōng fāngxiàng, wǔ zhàn jiù dào.', 'Could you take me home? I live at Jiangsu Road — Line 2 toward Xujing East, five stops.'),
    { text: 'New quest: Walk 小李 home. He’ll follow you (slowly). Take Line 2 toward 徐泾东 and get off at 江苏路. (Trip planned.)' },
  ]);
  setTrip(w.state, 'jiangsulu');
  w.game.hud.refresh();
}

export default {
  id: 'lujiazui',
  name: { zh: '陆家嘴', py: 'Lùjiāzuǐ', en: 'Lujiazui · Pudong' },
  music: (s) => (stage4Day(s) ? 'pudong' : 'lujiazui'),
  ambient: (s) => (stage4Day(s) ? 'day' : 'dusk'),
  grid,
  spawn: { x: 5, y: 27, dir: 'down' },
  decals: [
    { type: 'sign', x: 3.2, y: 24.08, w: 4.6, h: 0.72, bg: '#ffffff', border: P.steelDk },
    { type: 'roundel', x: 3.1, y: 25.05 },
    { type: 'sign', x: 6.35, y: 25.2, w: 0.5, h: 0.55, bg: P.line2, border: P.line2Dk },
    { type: 'sign', x: 23.4, y: 15.2, w: 4.2, h: 0.62, bg: '#2f6f8a', border: '#1c3f52' },
  ],
  labels: [
    { text: '陆家嘴站', x: 3.25, y: 24.1, w: 4.5, h: 0.68, color: '#1c1622' },
    { text: '2', x: 6.35, y: 25.2, w: 0.5, h: 0.55, color: '#ffffff' },
    { text: '上海中心 入口', x: 23.4, y: 15.2, w: 4.2, h: 0.62, color: '#ffffff' },
  ],
  props: [
    { type: 'jinmao', x: 8, y: 15, examine: [{ text: 'Jin Mao Tower (金茂大厦), 420 m. Its stacked tiers echo a pagoda.' }] },
    { type: 'swfc', x: 15, y: 15, examine: [{ text: 'Shanghai World Financial Center, 492 m — locals call it “the bottle opener” (开瓶器).' }] },
    {
      type: 'shTower', x: 25, y: 15,
      examine: [
        L('Plaque', '上海中心大厦', 'Shànghǎi Zhōngxīn Dàshà', 'Shanghai Tower'),
        { text: '632 m — the tallest building in China. It twists 120° as it rises. The entrance is just below.' },
      ],
    },
    { type: 'glassTower', x: 32, y: 14, seed: 0 }, { type: 'glassTower', x: 37, y: 14, seed: 1 }, { type: 'glassTower', x: 42, y: 14, seed: 2 },
    { type: 'glassTower', x: 1, y: 14, seed: 1 },
    ...[[5, 9], [11, 6], [22, 7], [29, 9], [46, 8]].map(([x, y], i) => ({ type: 'magnolia', x, y, seed: i })),
    ...[3, 10, 18, 30, 40, 47].map((x) => ({ type: 'lamp', x, y: 17 })),
    ...[3, 10, 18, 26, 34, 42, 48].map((x) => ({ type: 'lamp', x, y: 23 })),
    {
      type: 'pearlTower', x: 30, y: 29,
      examine: [
        L('Plaque', '东方明珠', 'Dōngfāng Míngzhū', 'The Oriental Pearl Tower'),
        { text: '468 m tall, opened in 1994. Its pink spheres are meant to look like pearls on a jade plate.' },
      ],
    },
    { type: 'planeTree', x: 11, y: 28, seed: 1 }, { type: 'planeTree', x: 22, y: 25, seed: 2 }, { type: 'planeTree', x: 38, y: 28, seed: 3 }, { type: 'planeTree', x: 46, y: 25, seed: 0 },
    { type: 'bench', x: 16, y: 31 }, { type: 'bench', x: 27, y: 31 }, { type: 'bench', x: 40, y: 31 },
    ...[4, 12, 20, 33, 44].map((x) => ({ type: 'lamp', x, y: 32 })),
    { type: 'metroTotem', x: 9, y: 25, examine: [L('Sign', '地铁 · 陆家嘴站', 'dìtiě · Lùjiāzuǐ zhàn', 'Metro · Lujiazui Station (Line 2)')] },
    { type: 'streetSign', x: 13, y: 22, labels: [{ text: '陆家嘴环路', x: 2, y: 2, w: 32, h: 8, color: '#ffffff' }] },
    { type: 'bins', x: 20, y: 23 },
  ],
  pigeons: [[18, 27], [24, 29], [34, 26]],
  npcs: [
    {
      // Stage 1: 小李 waits by the Pearl Tower (then limps home with you).
      id: 'friend', char: 'friend', x: 27, y: 27, dir: 'left', name: '小李',
      when: (s) => !s.flags.metFriend,
      talk: (api, w) => stage1Talk(api, w),
    },
    {
      // Stage 4: 小李 waits at the metro exit…
      id: 'friend4', char: 'friend', x: 7, y: 27, dir: 'left', name: '小李',
      when: (s) => stage4Day(s) && !s.flags.towerTickets,
      talk: async (api) => {
        await api.say([L('小李', '上海中心在北边，过马路就到了！', 'Shànghǎi Zhōngxīn zài běibian, guò mǎlù jiù dào le!', 'The Shanghai Tower is to the north — just across the road!')]);
      },
    },
    {
      // …and after the tower, next to the station again.
      id: 'friend4b', char: 'friend', x: 7, y: 27, dir: 'left', name: '小李',
      when: (s) => stage4Day(s) && s.flags.sawView && !s.flags.maglevTicket,
      talk: async (api) => {
        await api.say([L('小李', '我们坐二号线去龙阳路，往浦东国际机场方向，坐五站！', 'wǒmen zuò èr hào xiàn qù Lóngyáng Lù, wǎng Pǔdōng Guójì Jīchǎng fāngxiàng, zuò wǔ zhàn!', 'We take Line 2 to Longyang Road — toward Pudong Airport, five stops!')]);
      },
    },
    {
      id: 'towerGuard', char: 'guard', x: 27, y: 17, dir: 'down', name: 'Guard',
      lines: [L('Guard', '欢迎来到上海中心！入口在这儿。', 'huānyíng láidào Shànghǎi Zhōngxīn! rùkǒu zài zhèr.', 'Welcome to the Shanghai Tower! The entrance is here.')],
    },
    {
      id: 'tourist', char: 'tourist', x: 22, y: 31, dir: 'down', name: 'Tourist',
      lines: [
        L('Tourist', '外滩在对面！很漂亮！', 'Wàitān zài duìmiàn! hěn piàoliang!', 'The Bund is right across the river! So pretty!'),
        { text: 'Across the Huangpu River (黄浦江), the Bund’s old banks line the far shore.' },
      ],
    },
    {
      id: 'banker', char: 'businesswoman', x: 20, y: 12, dir: 'down', name: 'Office worker', wander: 2,
      lines: [L('Office worker', '我在金茂大厦上班，每天都很忙。', 'wǒ zài Jīnmào Dàshà shàngbān, měitiān dōu hěn máng.', 'I work in the Jin Mao Tower — busy every day.')],
    },
    {
      id: 'runner', char: 'baller1', x: 36, y: 31, dir: 'left', name: 'Jogger', wander: 3,
      lines: [L('Jogger', '早上在江边跑步最舒服！', 'zǎoshang zài jiāngbiān pǎobù zuì shūfu!', 'Running by the river in the morning is the best!')],
    },
  ],
  warps: [
    { x: 5, y: 26, script: (api, w) => enterStation(api, w, 'lujiazui') },
    { x: 25, y: 16, to: 'towerLobby', tx: 11, ty: 11, dir: 'up', style: 'fade' },
  ],
  examine: {
    '24,16': [{ text: 'The Shanghai Tower’s glass lobby. The doors are in the middle.' }],
    '26,16': [{ text: 'The Shanghai Tower’s glass lobby. The doors are in the middle.' }],
  },
  examineTiles: {
    w: [{ text: 'The Huangpu River (黄浦江). Across the water: the Bund — 外滩 (Wàitān).' }],
    i: [L('You', '外滩很漂亮！', 'Wàitān hěn piàoliang!', 'The Bund is beautiful!')],
    M: [L('Sign', '陆家嘴站', 'Lùjiāzuǐ zhàn', 'Lujiazui Station')],
    m: [L('Sign', '陆家嘴站 · 2号线', 'Lùjiāzuǐ zhàn · èr hào xiàn', 'Lujiazui Station · Line 2')],
    E: [{ text: 'The Shanghai Tower’s glass lobby doors.' }],
    U: [{ text: 'More towers. Lujiazui is a forest of glass.' }],
  },
  onEnter(world, api) {
    const f = world.state.flags;
    if (stage4Day(world.state) && !f.s4Met) {
      world.run(() => stage4Intro(api, world));
      return;
    }
    if (f.metFriend) return;
    world.npcs.find((n) => n.id === 'friend')?.say('!', world.time + 0.8, 3);
  },
};

async function stage4Intro(api, world) {
  await api.wait(500);
  await api.say([
    L('小李', '早上好！今天是你在上海的最后一天……', 'zǎoshang hǎo! jīntiān shì nǐ zài Shànghǎi de zuìhòu yì tiān…', 'Good morning! Today is your last day in Shanghai…'),
  ]);
  await chooseHome(api, world);
  await api.say([
    L('小李', '我们先去上海中心看看吧！那是中国最高的楼！', 'wǒmen xiān qù Shànghǎi Zhōngxīn kànkan ba! nà shì Zhōngguó zuì gāo de lóu!', 'Let’s go up the Shanghai Tower first — the tallest building in China!'),
    L('小李', '然后坐磁悬浮去机场，我送你！', 'ránhòu zuò cíxuánfú qù jīchǎng, wǒ sòng nǐ!', 'Then we take the Maglev to the airport — I’ll see you off!'),
    { text: 'New objective: buy tickets at the Shanghai Tower (上海中心) — north, across the ring road.' },
  ]);
  api.flag('s4Met');
}
