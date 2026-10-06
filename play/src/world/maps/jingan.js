// Stage 3 start: Jing'an Temple (静安寺) on West Nanjing Road — golden
// roofs between glass towers, the metro info desk and Jing'an Park.

import { createGrid } from './mapBuilder.js';
import { enterStation } from './metroStations.js';
import { P } from '../../assets/palette.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });
const again = (api, prompt) => api.choose({ text: prompt }, ['再来一次 · Again', '不用了 · No thanks']);

function grid() {
  const g = createGrid(40, 32, ',');
  // glass towers either side of the temple
  g.fill(0, 0, 8, 10, 'U');
  g.fill(32, 0, 8, 10, 'U');
  // temple grounds, walls and gate
  g.fill(8, 0, 1, 9, '6');
  g.fill(31, 0, 1, 9, '6');
  g.fill(8, 9, 24, 1, '6');
  g.fill(15, 9, 3, 1, ',');
  // 南京西路
  g.fill(0, 12, 40, 1, 'r');
  g.fill(0, 13, 40, 1, ':');
  g.fill(0, 14, 40, 1, 'r');
  g.fill(15, 12, 3, 3, 'z');
  g.fill(0, 15, 40, 1, '.');
  g.fill(0, 16, 40, 1, 't');
  // metro entrance 静安寺站
  g.fill(3, 17, 5, 2, 'M');
  g.str(3, 19, 'mmsmm');
  // 静安公园
  g.fill(14, 17, 26, 1, 'h');
  g.fill(20, 17, 3, 1, ',');
  g.fill(14, 18, 1, 14, 'h');
  g.fill(39, 18, 1, 14, 'h');
  g.fill(14, 31, 26, 1, 'h');
  g.fill(15, 18, 24, 13, 'g');
  g.fill(20, 18, 3, 13, ',');
  g.fill(23, 25, 15, 1, ',');
  g.fill(27, 19, 10, 4, 'o');
  g.fill(28, 20, 8, 2, 'w');
  g.fill(16, 27, 3, 2, 'F');
  g.fill(30, 27, 4, 2, 'F');
  g.fill(0, 31, 14, 1, 'h');
  return g.toStrings();
}

export default {
  id: 'jingan',
  name: { zh: '静安寺', py: 'Jìng’ān Sì', en: 'Jing’an Temple · West Nanjing Rd' },
  music: 'jingan',
  ambient: 'day',
  grid,
  spawn: { x: 5, y: 20, dir: 'down' },

  decals: [
    { type: 'sign', x: 3.2, y: 17.08, w: 4.6, h: 0.72, bg: '#ffffff', border: P.steelDk },
    { type: 'roundel', x: 3.1, y: 19.05 },
    { type: 'sign', x: 6.35, y: 19.2, w: 0.5, h: 0.55, bg: P.line2, border: P.line2Dk },
    { type: 'sign', x: 15.2, y: 17.1, w: 4.6, h: 0.72, bg: '#2f5d4a', border: P.gold },
  ],
  labels: [
    { text: '静安寺站', x: 3.25, y: 17.1, w: 4.5, h: 0.68, color: '#1c1622' },
    { text: '2', x: 6.35, y: 19.2, w: 0.5, h: 0.55, color: '#ffffff' },
    { text: '静安公园 Park', x: 15.2, y: 17.1, w: 4.6, h: 0.72, color: '#ffffff' },
  ],

  props: [
    { type: 'glassTower', x: 1, y: 9, seed: 0 }, { type: 'glassTower', x: 4, y: 9, seed: 1 },
    { type: 'glassTower', x: 33, y: 9, seed: 2 }, { type: 'glassTower', x: 36, y: 9, seed: 0 },
    {
      type: 'templeHall', x: 13, y: 6,
      labels: [{ text: '静安寺', x: 46, y: 38, w: 20, h: 8, color: '#f2c14e' }],
      examine: [
        L('Plaque', '静安寺', 'Jìng’ān Sì', 'Jing’an Temple'),
        { text: 'First built in 247 AD and rebuilt many times — 有很长的历史 (it has a long history). The golden roofs glow between the glass towers.' },
      ],
    },
    { type: 'incenseBurner', x: 16, y: 7, examine: [{ text: 'Incense smoke curls up from the bronze burner.' }] },
    { type: 'magnolia', x: 10, y: 7, seed: 0 }, { type: 'magnolia', x: 28, y: 7, seed: 1 },
    { type: 'lion', x: 14, y: 10, seed: 0, examine: [{ text: 'A stone lion guards the gate. The one with the ball is male; the one with the cub is female.' }] },
    { type: 'lion', x: 18, y: 10, seed: 1, examine: [{ text: 'A stone lion guards the gate.' }] },
    { type: 'lamp', x: 4, y: 11 }, { type: 'lamp', x: 11, y: 11 }, { type: 'lamp', x: 24, y: 11 }, { type: 'lamp', x: 35, y: 11 },
    { type: 'planeTree', x: 10, y: 15, seed: 1 }, { type: 'planeTree', x: 26, y: 15, seed: 2 }, { type: 'planeTree', x: 34, y: 15, seed: 3 },
    { type: 'streetSign', x: 13, y: 15, labels: [{ text: '南京西路', x: 2, y: 2, w: 32, h: 8, color: '#ffffff' }] },
    { type: 'metroTotem', x: 9, y: 18, examine: [L('Sign', '地铁 · 静安寺站', 'dìtiě · Jìng’ān Sì zhàn', 'Metro · Jing’an Temple Station')] },
    {
      type: 'infoKiosk', x: 8, y: 21, talkTo: 'staffer',
      labels: [{ text: '服务台 Info', x: 12, y: 6, w: 32, h: 8, color: '#1d7068' }],
    },
    { type: 'bike', x: 1, y: 23, seed: 0 }, { type: 'bike', x: 2, y: 23, seed: 1 }, { type: 'bike', x: 3, y: 23, seed: 0 },
    { type: 'planter', x: 6, y: 26 }, { type: 'planter', x: 11, y: 26, seed: 1 },
    { type: 'bench', x: 7, y: 29, examine: [{ text: 'A bench. Office workers eat lunch here.' }] },
    { type: 'planeTree', x: 17, y: 21, seed: 0 }, { type: 'planeTree', x: 18, y: 30, seed: 1 },
    { type: 'planeTree', x: 25, y: 29, seed: 2 }, { type: 'planeTree', x: 36, y: 26, seed: 3 }, { type: 'planeTree', x: 33, y: 29, seed: 0 },
    { type: 'magnolia', x: 37, y: 20, seed: 2 },
    { type: 'bench', x: 25, y: 23, examine: [{ text: 'A bench by the pond.' }] },
  ],
  pigeons: [[12, 10], [22, 11], [26, 10], [7, 24]],

  npcs: [
    {
      id: 'friend_ja', char: 'friend', x: 7, y: 20, dir: 'right', name: '小李',
      talk: async (api, w) => {
        if (!w.state.flags.knowsRoute) {
          await api.say([L('小李', '那儿有一个服务台，你去问一下吧！', 'nàr yǒu yí ge fúwùtái, nǐ qù wèn yíxià ba!', 'There’s an info desk over there — go and ask!')]);
          return;
        }
        await api.say([
          L('小李', '太好了！我们坐地铁去豫园吧！', 'tài hǎo le! wǒmen zuò dìtiě qù Yùyuán ba!', 'Great! Let’s take the metro to Yu Garden!'),
          { text: 'Go down into 静安寺站, pick 豫园 at a ticket machine and ride — change to Line 10 at 南京东路.' },
        ]);
      },
    },
    {
      id: 'staffer', char: 'staffer', x: 11, y: 21, dir: 'down', name: '小周',
      talk: async (api, w, npc) => {
        if (w.state.flags.knowsRoute) {
          await api.say([L('小周', '先坐二号线，然后在南京东路换乘十号线。', 'xiān zuò èr hào xiàn, ránhòu zài Nánjīng Dōng Lù huànchéng shí hào xiàn.', 'First Line 2, then transfer to Line 10 at East Nanjing Road.')]);
          if (await again(api, 'Practice planning the route again?') === 0) await api.encounter('plan_route', npc);
          return;
        }
        await api.encounter('plan_route', npc);
      },
    },
    {
      id: 'tourist2', char: 'tourist2', x: 19, y: 11, dir: 'down', name: '游客',
      talk: async (api, w, npc) => {
        if (w.state.flags.tookPhoto) {
          await api.say([L('游客', '照片很漂亮！谢谢你！', 'zhàopiàn hěn piàoliang! xièxie nǐ!', 'The photo is lovely! Thank you!')]);
          if (await again(api, 'Take another photo for them?') === 0) await api.encounter('take_photo', npc);
          return;
        }
        await api.encounter('take_photo', npc);
      },
    },
    {
      id: 'tourist3', char: 'tourist3', x: 20, y: 11, dir: 'down', name: '游客',
      lines: [L('游客', '我们想在这儿照一张相。', 'wǒmen xiǎng zài zhèr zhào yì zhāng xiàng.', 'We’d like to take a photo here.')],
    },
    {
      id: 'volunteer', char: 'auntie2', x: 24, y: 8, dir: 'down', name: 'Volunteer',
      lines: [
        L('Volunteer', '静安寺有很长的历史。', 'Jìng’ān Sì yǒu hěn cháng de lìshǐ.', 'Jing’an Temple has a very long history.'),
        L('Volunteer', '虽然外面都是大楼，但是这儿很安静。', 'suīrán wàimian dōu shì dàlóu, dànshì zhèr hěn ānjìng.', 'Although it’s all skyscrapers outside, it’s peaceful in here.'),
      ],
    },
    {
      id: 'parkman', char: 'grandpa', x: 24, y: 26, dir: 'down', name: 'Old man', wander: 1,
      lines: [L('Old man', '静安公园的树比我还老！', 'Jìng’ān Gōngyuán de shù bǐ wǒ hái lǎo!', 'The trees in Jing’an Park are even older than me!')],
    },
  ],

  warps: [{ x: 5, y: 19, script: (api, w) => enterStation(api, w, 'jingansi') }],

  examineTiles: {
    6: [{ text: 'The ochre temple wall. Beyond it, golden roofs — 静安寺.' }],
    U: [{ text: 'Glass towers: offices and shopping malls on West Nanjing Road.' }],
    w: [{ text: 'Carp drift in the pond of 静安公园.' }],
    o: [{ text: 'Carp drift in the pond of 静安公园.' }],
    F: [{ text: 'Neatly trimmed flowerbeds.' }],
    m: [L('Sign', '静安寺站', 'Jìng’ān Sì zhàn', 'Jing’an Temple Station')],
    M: [L('Sign', '静安寺站', 'Jìng’ān Sì zhàn', 'Jing’an Temple Station')],
  },

  onEnter(world, api) {
    if (!world.state.flags.stage3) api.flag('stage3');
    if (world.state.flags.s3Met) return;
    world.run(async () => {
      await api.wait(400);
      await api.say([
        L('小李', '早上好！今天我们打算去豫园吃小笼包。', 'zǎoshang hǎo! jīntiān wǒmen dǎsuàn qù Yùyuán chī xiǎolóngbāo.', 'Good morning! Today we’re planning to eat soup dumplings at Yu Garden.'),
        L('小李', '晚上我们去外滩看夜景！', 'wǎnshang wǒmen qù Wàitān kàn yèjǐng!', 'And tonight we’ll see the Bund lit up!'),
        L('小李', '可是去豫园要换乘吗？我不知道怎么去……', 'kěshì qù Yùyuán yào huànchéng ma? wǒ bù zhīdào zěnme qù…', 'But do we need to transfer to get to Yu Garden? I don’t know how to get there…'),
        L('小李', '那儿有一个服务台，你去问一下吧！', 'nàr yǒu yí ge fúwùtái, nǐ qù wèn yíxià ba!', 'There’s an info desk over there — go and ask!'),
        { text: 'New objective: ask Xiao Zhou at the 服务台 (info desk) how to get to 豫园.' },
      ]);
      api.flag('s3Met');
    });
  },
};
