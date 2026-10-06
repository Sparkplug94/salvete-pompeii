// 中山公园 Zhongshan Park — a neighbourhood park on Line 2: a lake with a
// long bridge, an old carousel, aunties square-dancing on the plaza,
// grandpas bent over Chinese chess, and 王爷爷 whose watch has stopped.

import { createGrid } from './mapBuilder.js';
import { enterStation } from './metroStations.js';
import { P } from '../../assets/palette.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });

function grid() {
  const g = createGrid(44, 36, 'g');
  g.fill(0, 0, 44, 1, 'h');
  g.fill(0, 0, 1, 28, 'h');
  g.fill(43, 0, 1, 28, 'h');
  g.fill(0, 27, 44, 1, 'h');
  g.fill(19, 27, 5, 1, ',');
  // paths
  g.fill(20, 1, 3, 26, ',');
  g.fill(1, 12, 42, 2, ',');
  // square-dance plaza
  g.fill(3, 15, 13, 7, ',');
  // lake with a long bridge
  g.fill(26, 2, 16, 10, 'o');
  g.fill(27, 3, 14, 8, 'w');
  g.fill(26, 7, 16, 1, 'k');
  // flowerbeds
  g.fill(4, 2, 3, 2, 'F');
  g.fill(14, 3, 4, 2, 'F');
  g.fill(25, 16, 3, 2, 'F');
  g.fill(36, 22, 4, 2, 'F');
  g.fill(10, 24, 5, 1, 'F');
  // street outside the south gate
  g.fill(0, 28, 44, 1, '.');
  g.fill(0, 29, 44, 3, '.');
  g.fill(3, 29, 5, 2, 'M');
  g.str(3, 31, 'mmsmm');
  g.fill(0, 32, 44, 1, 't');
  g.fill(0, 33, 44, 1, 'r');
  g.fill(0, 34, 44, 1, ':');
  g.fill(0, 35, 44, 1, 'r');
  return g.toStrings();
}

const again = (api, prompt) => api.choose({ text: prompt }, ['再来一次 · Again', '不用了 · No thanks']);

export default {
  id: 'zhongshanPark',
  name: { zh: '中山公园', py: 'Zhōngshān Gōngyuán', en: 'Zhongshan Park' },
  music: 'park',
  ambient: 'day',
  grid,
  spawn: { x: 5, y: 32, dir: 'down' },

  decals: [
    { type: 'sign', x: 3.2, y: 29.08, w: 4.6, h: 0.72, bg: '#ffffff', border: P.steelDk },
    { type: 'roundel', x: 3.1, y: 30.05 },
    { type: 'sign', x: 6.35, y: 30.2, w: 0.5, h: 0.55, bg: P.line2, border: P.line2Dk },
    { type: 'sign', x: 18.6, y: 26.2, w: 5.8, h: 0.72, bg: '#2f5d4a', border: P.gold },
  ],
  labels: [
    { text: '中山公园站', x: 3.25, y: 29.1, w: 4.5, h: 0.68, color: '#1c1622' },
    { text: '2', x: 6.35, y: 30.2, w: 0.5, h: 0.55, color: '#ffffff' },
    { text: '中山公园 Zhongshan Park', x: 18.6, y: 26.2, w: 5.8, h: 0.72, color: '#ffffff' },
  ],

  props: [
    { type: 'gatePillar', x: 18, y: 27 }, { type: 'gatePillar', x: 24, y: 27 },
    { type: 'metroTotem', x: 9, y: 30, examine: [L('Sign', '地铁 · 中山公园站', 'dìtiě · Zhōngshān Gōngyuán zhàn', 'Metro · Zhongshan Park (Line 2)')] },
    {
      type: 'carousel', x: 6, y: 8,
      examine: [
        L('Sign', '旋转木马', 'xuánzhuǎn mùmǎ', 'Carousel'),
        { text: 'An old carousel, painted horses bobbing to tinny music. Kids shriek with delight.' },
      ],
    },
    { type: 'pavilion', x: 36, y: 14, examine: [{ text: 'A pavilion by the lake. Retirees gather here to sing Peking opera.' }] },
    { type: 'chessTable', x: 29, y: 17, examine: [{ text: '象棋 (xiàngqí) — Chinese chess. The red side always moves first.' }] },
    { type: 'chessTable', x: 34, y: 17, examine: [{ text: '象棋 (xiàngqí) — Chinese chess. A crowd of uncles offers loud advice.' }] },
    { type: 'birdcage', x: 29, y: 21, examine: [{ text: 'A songbird in a bamboo cage. Grandpas take their birds for walks in the park.' }] },
    { type: 'bench', x: 31, y: 21, examine: [{ text: 'A bench under the plane trees.' }] },
    { type: 'bench', x: 16, y: 9 }, { type: 'bench', x: 8, y: 23 },
    ...[[2, 6], [12, 7], [16, 25], [25, 25], [40, 14], [34, 25], [2, 25], [41, 20]].map(([x, y], i) => ({ type: 'planeTree', x, y, seed: i })),
    ...[[11, 3], [24, 14], [38, 18], [1, 17]].map(([x, y], i) => ({ type: 'magnolia', x, y, seed: i })),
    { type: 'lamp', x: 19, y: 14 }, { type: 'lamp', x: 23, y: 11 }, { type: 'lamp', x: 17, y: 20 },
  ],
  pigeons: [[21, 18], [22, 20], [9, 13]],

  npcs: [
    {
      id: 'wangyeye', char: 'grandpaWang', x: 30, y: 20, dir: 'down', name: '王爷爷',
      talk: async (api, w, npc) => {
        if (w.state.flags.toldTime) {
          await api.say([L('王爷爷', '年轻人，谢谢你！我孙子快来了。', 'niánqīng rén, xièxie nǐ! wǒ sūnzi kuài lái le.', 'Thank you, young one! My grandson will be here soon.')]);
          if (await again(api, 'Tell 王爷爷 the time again?') === 0) await api.encounter('tell_time', npc);
          return;
        }
        await api.encounter('tell_time', npc);
      },
    },
    {
      id: 'danceLead', char: 'auntie', x: 9, y: 15, dir: 'down', name: '领舞阿姨', dance: true,
      talk: async (api, w) => {
        await api.say([L('领舞阿姨', '年轻人，一起跳广场舞吧！', 'niánqīng rén, yìqǐ tiào guǎngchǎngwǔ ba!', 'Young one, come square-dance with us!')]);
        const c = await api.choose({ text: 'Join in?' }, ['好啊！ · Sure!', '我不会跳…… · I can’t dance…']);
        if (c === 1) {
          await api.say([L('领舞阿姨', '没关系！很简单，跟我学！', 'méi guānxi! hěn jiǎndān, gēn wǒ xué!', 'No problem! It’s easy — follow me!')]);
        }
        const p = api.player();
        for (const d of ['left', 'down', 'right', 'up', 'left', 'down', 'right', 'down']) {
          p.dir = d;
          await api.wait(260);
        }
        api.sfx('cheer');
        if (!w.state.flags.danced) {
          api.flag('danced');
          api.toast({ icon: '💃', text: 'You danced 广场舞 (guǎngchǎngwǔ, square dance) with the aunties!' });
        }
        await api.say([L('领舞阿姨', '跳得不错！明天早上七点再来！', 'tiào de búcuò! míngtiān zǎoshang qī diǎn zài lái!', 'Not bad! Come back tomorrow at 7 a.m.!')]);
      },
    },
    ...[[5, 17, 'dancer'], [9, 17, 'dancer2'], [13, 17, 'auntie2'], [5, 19, 'dancer2'], [9, 19, 'auntie'], [13, 19, 'dancer']].map(([x, y, char], i) => ({
      id: `dancer${i}`, char, x, y, dir: 'up', name: 'Auntie', dance: true,
      lines: [L('Auntie', ['一、二、三、四！', '跟着音乐跳！', '我们每天都在这儿跳舞。'][i % 3], ['yī, èr, sān, sì!', 'gēnzhe yīnyuè tiào!', 'wǒmen měitiān dōu zài zhèr tiàowǔ.'][i % 3], ['One, two, three, four!', 'Dance to the music!', 'We dance here every day.'][i % 3])],
    })),
    {
      id: 'chess1', char: 'grandpa', x: 29, y: 16, dir: 'down', name: 'Chess player',
      lines: [L('Chess player', '你会下象棋吗？', 'nǐ huì xià xiàngqí ma?', 'Can you play Chinese chess?'), L('Chess player', '别说话，我在想……', 'bié shuōhuà, wǒ zài xiǎng…', 'Shh, I’m thinking…')],
    },
    {
      id: 'chess2', char: 'passenger', x: 35, y: 16, dir: 'down', name: 'Uncle',
      lines: [L('Uncle', '他下得太慢了！', 'tā xià de tài màn le!', 'He plays way too slowly!')],
    },
    {
      id: 'taichi', char: 'granny', x: 37, y: 20, dir: 'down', name: 'Tai chi granny', spin: true,
      lines: [L('Tai chi granny', '太极拳：慢慢来，别着急。', 'tàijíquán: mànmàn lái, bié zháojí.', 'Tai chi: take it slow, don’t rush.')],
    },
    {
      id: 'carouselKid', char: 'kid', x: 11, y: 10, dir: 'left', name: 'Kid', wander: 1,
      lines: [L('Kid', '旋转木马！我还要坐！', 'xuánzhuǎn mùmǎ! wǒ hái yào zuò!', 'The carousel! I want another ride!')],
    },
    {
      id: 'lakeCouple', char: 'commuter2', x: 33, y: 8, dir: 'down', name: 'Local',
      lines: [L('Local', '中山公园有一百多年的历史了。', 'Zhōngshān Gōngyuán yǒu yìbǎi duō nián de lìshǐ le.', 'Zhongshan Park is over a hundred years old.')],
    },
  ],

  warps: [{ x: 5, y: 31, script: (api, w) => enterStation(api, w, 'zhongshangongyuan') }],

  examineTiles: {
    w: [{ text: 'Goldfish drift under lotus leaves.' }],
    o: [{ text: 'Goldfish drift under lotus leaves.' }],
    k: [{ text: 'A long wooden bridge across the lake.' }],
    F: [{ text: 'Neat flowerbeds — someone waters them every morning.' }],
    h: [{ text: 'A trimmed hedge around the park.' }],
    M: [L('Sign', '中山公园站', 'Zhōngshān Gōngyuán zhàn', 'Zhongshan Park Station')],
    m: [L('Sign', '中山公园站 · 2号线', 'Zhōngshān Gōngyuán zhàn · èr hào xiàn', 'Zhongshan Park Station · Line 2')],
  },

  onEnter(world, api) {
    if (world.state.flags.visitedZhongshan) return;
    api.flag('visitedZhongshan');
    world.run(async () => {
      await api.wait(500);
      await api.say([{ text: 'Zhongshan Park (中山公园). Music drifts over from the plaza — the aunties are square-dancing again.' }]);
    });
  },
};
