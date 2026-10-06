// 徐家汇 Xujiahui (Line 1): the red-brick St Ignatius Cathedral and the old
// library across the road from glass shopping malls — and a bubble-tea
// stall where you order 珍珠奶茶, 半糖少冰 like a local.

import { createGrid } from './mapBuilder.js';
import { enterStation } from './metroStations.js';
import { P } from '../../assets/palette.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });

// Everything sits 2 rows lower than the original sketch so the cathedral's
// spires fit on screen (rows 0–1 are the compound's back lawn).
const O = 2;

function grid() {
  const base = createGrid(46, 34 + O, ',');
  base.fill(0, 0, 18, O, 'g');
  base.fill(18, 0, 13, O, 'Q');
  base.fill(31, 0, 15, O, 'U');
  // Offset drawing helper: same API, y shifted by O.
  const g = {
    fill: (x, y, w, h, ch) => base.fill(x, y + O, w, h, ch),
    set: (x, y, ch) => base.set(x, y + O, ch),
    str: (x, y, str) => base.str(x, y + O, str),
    toStrings: () => base.toStrings(),
  };
  // ---- cathedral compound (north-west)
  base.fill(0, 0, 18, 1, 'h');
  base.fill(0, 0, 1, 13 + O, 'h');
  base.fill(17, 0, 1, 13 + O, 'h');
  base.fill(1, 1, 16, O, 'g');
  g.fill(1, 1, 16, 12, 'g');
  g.fill(7, 10, 3, 3, ',');
  g.fill(0, 12, 18, 1, 'h');
  g.fill(7, 12, 3, 1, ',');
  g.fill(2, 10, 3, 2, 'F');
  g.fill(12, 10, 3, 2, 'F');
  // ---- the old library (藏书楼)
  g.fill(18, 0, 13, 4, 'Q');
  for (let x = 18; x < 31; x++) for (let y = 4; y < 8; y++) g.set(x, y, y > 4 && x % 2 ? '7' : 'j');
  g.set(24, 7, '1');
  g.fill(18, 8, 13, 5, ',');
  g.fill(19, 9, 3, 2, 'F');
  g.fill(27, 9, 3, 2, 'F');
  // ---- malls (north-east)
  g.fill(31, 0, 15, 6, 'U');
  g.fill(31, 6, 15, 1, 'v');
  g.fill(31, 7, 15, 2, 'V');
  // ---- 漕溪北路 / 华山路 crossroads
  g.fill(0, 13, 46, 1, '.');
  g.fill(0, 14, 46, 1, 't');
  g.fill(0, 15, 46, 1, 'r');
  g.fill(0, 16, 46, 1, ':');
  g.fill(0, 17, 46, 1, 'r');
  g.fill(20, 15, 3, 3, 'z');
  g.fill(0, 18, 46, 1, 't');
  g.fill(0, 19, 46, 1, '.');
  // ---- metro entrance 徐家汇站 (south-west)
  g.fill(3, 20, 5, 2, 'M');
  g.str(3, 22, 'mmsmm');
  // ---- 徐家汇公园 (south-middle)
  g.fill(14, 20, 16, 1, 'h');
  g.fill(20, 20, 3, 1, ',');
  g.fill(14, 21, 1, 13, 'h');
  g.fill(15, 21, 15, 13, 'g');
  g.fill(20, 21, 3, 13, ',');
  g.fill(23, 26, 7, 1, ',');
  g.fill(24, 28, 5, 4, 'o');
  g.fill(25, 29, 3, 2, 'w');
  g.fill(16, 30, 3, 2, 'F');
  // mall block along the south edge of the plaza
  g.fill(31, 30, 15, 4, 'U');
  return g.toStrings();
}

const again = (api, prompt) => api.choose({ text: prompt }, ['再来一次 · Again', '不用了 · No thanks']);

export default {
  id: 'xujiahui',
  name: { zh: '徐家汇', py: 'Xújiāhuì', en: 'Xujiahui' },
  music: 'xujiahui',
  ambient: 'day',
  grid,
  spawn: { x: 5, y: 25, dir: 'down' },

  decals: [
    { type: 'sign', x: 3.2, y: 22.08, w: 4.6, h: 0.72, bg: '#ffffff', border: P.steelDk },
    { type: 'roundel', x: 3.1, y: 23.05 },
    { type: 'sign', x: 6.35, y: 23.2, w: 0.5, h: 0.55, bg: '#e3002b', border: '#a30020' },
    { type: 'sign', x: 20.2, y: 6.2, w: 8.6, h: 0.62, bg: '#3a2d2a', border: P.gold },
    { type: 'sign', x: 33, y: 8.15, w: 11, h: 0.6, bg: '#1c1622', border: '#1c1622' },
    { type: 'sign', x: 14.6, y: 21.15, w: 5.2, h: 0.62, bg: '#2f5d4a', border: P.gold },
  ],
  labels: [
    { text: '徐家汇站', x: 3.25, y: 22.1, w: 4.5, h: 0.68, color: '#1c1622' },
    { text: '1', x: 6.35, y: 23.2, w: 0.5, h: 0.55, color: '#ffffff' },
    { text: '徐家汇藏书楼 · 图书馆', x: 20.2, y: 6.2, w: 8.6, h: 0.62, color: P.gold },
    { text: '港汇广场 Grand Gateway', x: 33, y: 8.15, w: 11, h: 0.6, color: '#7ad0ff' },
    { text: '徐家汇公园 Park', x: 14.6, y: 21.15, w: 5.2, h: 0.62, color: '#ffffff' },
  ],

  props: [
    {
      type: 'cathedral', x: 5, y: 11,
      examine: [
        L('Plaque', '徐家汇天主教堂', 'Xújiāhuì Tiānzhǔ Jiàotáng', 'St Ignatius Cathedral, Xujiahui'),
        { text: 'Built in 1910 of red brick, with two 50-metre spires — once called “the first cathedral of the Far East”.' },
      ],
    },
    { type: 'magnolia', x: 2, y: 6, seed: 0 }, { type: 'magnolia', x: 15, y: 6, seed: 1 },
    { type: 'planeTree', x: 2, y: 10, seed: 0 }, { type: 'planeTree', x: 15, y: 10, seed: 1 },
    { type: 'bench', x: 24, y: 13, examine: [{ text: 'Students read on the benches outside the library.' }] },
    { type: 'metroTotem', x: 9, y: 23, examine: [L('Sign', '地铁 · 徐家汇站', 'dìtiě · Xújiāhuì zhàn', 'Metro · Xujiahui (Line 1)')] },
    ...[4, 12, 26, 36, 43].map((x) => ({ type: 'lamp', x, y: 16 })),
    { type: 'teaStall', x: 36, y: 26, talkTo: 'teagirl' },
    { type: 'parasolTable', x: 32, y: 28 }, { type: 'parasolTable', x: 40, y: 28 },
    ...[[16, 25], [27, 25], [18, 30], [28, 34]].map(([x, y], i) => ({ type: 'planeTree', x, y, seed: i + 2 })),
    { type: 'bike', x: 9, y: 27, seed: 0 }, { type: 'bike', x: 10, y: 27, seed: 1 }, { type: 'bike', x: 11, y: 27, seed: 0 },
    { type: 'planter', x: 2, y: 29 }, { type: 'planter', x: 11, y: 32, seed: 1 },
  ],
  pigeons: [[8, 16], [30, 23], [22, 14]],

  npcs: [
    {
      id: 'teagirl', char: 'teaGirl', x: 37, y: 25, dir: 'down', name: '奶茶店',
      talk: async (api, w, npc) => {
        if (w.state.flags.gotTea) {
          await api.say([L('奶茶店', '又来了！还是半糖少冰吗？', 'yòu lái le! háishi bàn táng shǎo bīng ma?', 'Back again! Half sugar, less ice as usual?')]);
          if (await again(api, 'Order another bubble tea?') === 0) await api.encounter('bubble_tea', npc);
          return;
        }
        await api.encounter('bubble_tea', npc);
      },
    },
    {
      id: 'volunteer', char: 'auntie2', x: 10, y: 13, dir: 'down', name: 'Volunteer',
      lines: [
        L('Volunteer', '徐家汇天主教堂有一百多年的历史了。', 'Xújiāhuì Tiānzhǔ Jiàotáng yǒu yìbǎi duō nián de lìshǐ le.', 'The cathedral is over a hundred years old.'),
        L('Volunteer', '以前这儿叫“远东第一大教堂”。', 'yǐqián zhèr jiào “Yuǎndōng dì-yī dà jiàotáng”.', 'It used to be called “the biggest cathedral in the Far East”.'),
      ],
    },
    {
      id: 'student', char: 'tourist3', x: 26, y: 12, dir: 'down', name: 'Student', wander: 1,
      lines: [L('Student', '我每天在图书馆看书。这儿很安静。', 'wǒ měitiān zài túshūguǎn kàn shū. zhèr hěn ānjìng.', 'I read in the library every day. It’s so quiet here.')],
    },
    {
      id: 'shopper', char: 'businesswoman', x: 38, y: 13, dir: 'down', name: 'Shopper', wander: 2,
      lines: [L('Shopper', '徐家汇的商场很大，东西很多。', 'Xújiāhuì de shāngchǎng hěn dà, dōngxi hěn duō.', 'The malls in Xujiahui are huge — they have everything.')],
    },
    {
      id: 'teakid', char: 'kid', x: 34, y: 30, dir: 'up', name: 'Kid',
      lines: [L('Kid', '珍珠奶茶最好喝！我要大杯的！', 'zhēnzhū nǎichá zuì hǎohē! wǒ yào dà bēi de!', 'Bubble tea is the best! I want a large one!')],
    },
    {
      id: 'parkman', char: 'grandpa', x: 25, y: 25, dir: 'down', name: 'Grandpa', wander: 1,
      lines: [L('Grandpa', '以前这儿有一个很老的工厂，现在是公园了。', 'yǐqián zhèr yǒu yí ge hěn lǎo de gōngchǎng, xiànzài shì gōngyuán le.', 'There used to be an old factory here — now it’s a park.')],
    },
  ],

  warps: [{ x: 5, y: 24, script: (api, w) => enterStation(api, w, 'xujiahui') }],

  examineTiles: {
    j: [{ text: 'The old library (藏书楼) — its collection goes back to 1847.' }],
    '7': [{ text: 'Tall windows. Rows of old books inside.' }],
    '1': [L('Sign', '图书馆 · 请保持安静', 'túshūguǎn · qǐng bǎochí ānjìng', 'Library · please keep quiet')],
    V: [{ text: 'A huge mall — phones, fashion, a food court.' }],
    v: [{ text: 'A huge mall — phones, fashion, a food court.' }],
    h: [{ text: 'A trimmed hedge.' }],
    w: [{ text: 'A little pond in 徐家汇公园.' }],
    o: [{ text: 'A little pond in 徐家汇公园.' }],
    M: [L('Sign', '徐家汇站', 'Xújiāhuì zhàn', 'Xujiahui Station')],
    m: [L('Sign', '徐家汇站 · 1号线', 'Xújiāhuì zhàn · yī hào xiàn', 'Xujiahui Station · Line 1')],
  },

  onEnter(world, api) {
    if (world.state.flags.visitedXujiahui) return;
    api.flag('visitedXujiahui');
    world.run(async () => {
      await api.wait(500);
      await api.say([{ text: 'Xujiahui (徐家汇): a red-brick cathedral on one side of the road, glass malls on the other. Somebody walks past with a giant bubble tea…' }]);
    });
  },
};
