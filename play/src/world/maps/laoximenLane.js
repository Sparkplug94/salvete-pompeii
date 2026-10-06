// 老西门 · 108弄: the stone-gate lane where 爷爷 lives (No. 5). Laundry on
// bamboo poles, a mahjong table, a birdcage, neighbours who know everyone.

import { createGrid } from './mapBuilder.js';
import { questActive } from '../../core/gameState.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });
const W = 30;
const DOORS = { 1: 4, 3: 10, 5: 16, 7: 22 };

function grid() {
  const g = createGrid(W, 16, 'λ');
  g.fill(0, 0, W, 3, 'R');
  for (let x = 0; x < W; x++) {
    const door = Object.values(DOORS).includes(x);
    g.set(x, 3, door ? 'd' : x % 3 === 1 ? 'W' : 'b');
    g.set(x, 4, door ? 'D' : x % 3 === 0 ? 'W' : 'b');
  }
  // the backs of the next row of houses, south of the lane
  g.fill(0, 11, W, 1, 'b');
  for (let x = 1; x < W; x += 4) g.set(x, 11, 'W');
  g.fill(0, 12, W, 4, 'R');
  // lane end
  g.fill(W - 1, 5, 1, 6, 'b');
  return g.toStrings();
}

async function knock(api, world) {
  const f = world.state.flags;
  api.sfx('door');
  if (!f.metYeye) {
    await api.say([
      { text: '咚咚咚 — you knock on the black lacquered door of No. 5.' },
      L('爷爷', '谁啊？', 'shéi a?', 'Who is it?'),
      L('You', '爷爷，是我！', 'yéye, shì wǒ!', 'Grandpa, it’s me!'),
    ]);
  }
  return api.warp({ to: 'grandpaHome', tx: 5, ty: 8, dir: 'up', style: 'fade' });
}

export default {
  id: 'laoximenLane',
  name: { zh: '老西门 · 108弄', py: 'Lǎo Xīmén · yāolíngbā nòng', en: 'Laoximen · Lane 108' },
  music: 'lane',
  ambient: 'day',
  grid,
  spawn: { x: 1, y: 7, dir: 'right' },
  decals: [
    ...Object.entries(DOORS).map(([n, x]) => ({ type: 'sign', x: x + 0.2, y: 2.35, w: 0.6, h: 0.5, bg: '#2f5d9a', border: '#fbf5ef' })),
    { type: 'fu', x: 16.1, y: 3.55 },
    { type: 'lantern', x: 15.3, y: 2.9 }, { type: 'lantern', x: 17.2, y: 2.9 },
  ],
  labels: Object.entries(DOORS).map(([n, x]) => ({ text: n, x: x + 0.2, y: 2.35, w: 0.6, h: 0.5, color: '#ffffff' })),
  props: [
    { type: 'laundry', x: 2, y: 10, seed: 0 }, { type: 'laundry', x: 19, y: 10, seed: 2 }, { type: 'laundry', x: 24, y: 10, seed: 1 },
    { type: 'mahjongTable', x: 7, y: 8, examine: [L('Auntie', '碰！', 'pèng!', 'Pung!'), { text: 'The aunties slap down tiles without looking up.' }] },
    { type: 'stool', x: 6, y: 8 }, { type: 'stool', x: 9, y: 8, seed: 1 },
    { type: 'birdcage', x: 13, y: 5, examine: [L('You', '小鸟在唱歌！', 'xiǎo niǎo zài chàng gē!', 'The little bird is singing!')] },
    { type: 'bike', x: 20, y: 5, seed: 1 }, { type: 'scooter', x: 21, y: 5, seed: 2 },
    { type: 'pottedPlant', x: 11, y: 5 }, { type: 'pottedPlant', x: 17, y: 5, seed: 1 }, { type: 'pottedPlant', x: 23, y: 5 },
    { type: 'chessTable', x: 25, y: 8, examine: [{ text: 'A game of Chinese chess (象棋), abandoned mid-move.' }] },
  ],
  npcs: [
    {
      id: 'zhangayi', char: 'auntie', x: 7, y: 7, dir: 'down', name: '张阿姨',
      talk: async (api, w) => {
        const f = w.state.flags;
        if (!f.metYeye) {
          await api.say([L('张阿姨', '你找你爷爷吗？他住五号，门口有红色的“福”。', 'nǐ zhǎo nǐ yéye ma? tā zhù wǔ hào, ménkǒu yǒu hóngsè de “fú”.', 'Looking for your grandpa? He’s at No. 5 — the door with the red 福.')]);
          return;
        }
        if (f.yeyeSick && !f.yeyeBetter) {
          await api.say([L('张阿姨', '你爷爷感冒了？药店就在外面的大路上。', 'nǐ yéye gǎnmào le? yàodiàn jiù zài wàimiàn de dà lù shàng.', 'Your grandpa has a cold? The pharmacy is just out on the main road.')]);
          return;
        }
        await api.say([L('张阿姨', '你爷爷常常说起你！他很高兴你来上海。', 'nǐ yéye chángcháng shuō qǐ nǐ! tā hěn gāoxìng nǐ lái Shànghǎi.', 'Your grandpa talks about you all the time! He’s so happy you came to Shanghai.')]);
      },
    },
    { id: 'wangnn', char: 'granny', x: 9, y: 7, dir: 'down', name: '王奶奶', lines: [L('王奶奶', '我在这个弄堂住了七十年了。', 'wǒ zài zhège lòngtáng zhù le qīshí nián le.', 'I’ve lived in this lane for seventy years.')] },
    { id: 'kid', char: 'kid', x: 14, y: 8, dir: 'left', name: 'Kid', wander: 3, lines: [
      L('Kid', '你会说中文！你从哪儿来？', 'nǐ huì shuō Zhōngwén! nǐ cóng nǎr lái?', 'You speak Chinese! Where are you from?'),
      L('You', '我从{C}来。我是{C}人。', 'wǒ cóng {Cpy} lái. wǒ shì {Cpy} rén.', 'I’m from {Cen}. I’m {Cadj}.'),
      L('Kid', '哇，{C}！好远啊！', 'wā, {Cpy}! hǎo yuǎn a!', 'Wow, {Cen}! That’s so far away!'),
    ] },
    { id: 'uncle', char: 'uncle', x: 26, y: 7, dir: 'left', name: '老陈', lines: [L('老陈', '下象棋吗？我等你爷爷来下。', 'xià xiàngqí ma? wǒ děng nǐ yéye lái xià.', 'Fancy a game of chess? I’m waiting for your grandpa.')] },
  ],
  warps: [
    { x: 0, y: 6, to: 'street_laoximen', tx: 23, ty: 14, dir: 'up', style: 'fade' },
    { x: 0, y: 7, to: 'street_laoximen', tx: 23, ty: 14, dir: 'up', style: 'fade' },
    { x: 0, y: 8, to: 'street_laoximen', tx: 23, ty: 14, dir: 'up', style: 'fade' },
  ],
  examine: {
    [`${DOORS[5]},4`]: (api, w) => knock(api, w),
    [`${DOORS[1]},4`]: [{ text: 'No. 1. A pair of slippers by the door.' }],
    [`${DOORS[3]},4`]: [{ text: 'No. 3. Someone is practising the erhu (二胡) inside.' }],
    [`${DOORS[7]},4`]: [{ text: 'No. 7. A cat watches you from the window.' }],
  },
  examineTiles: {
    W: [{ text: 'Wooden shutters, a pot of spring onions on the sill.' }],
    b: [{ text: 'Grey and red brick — these lane houses are almost a hundred years old.' }],
    R: [{ text: 'Tiled roofs, and a tangle of laundry poles above.' }],
  },
  onEnter(world, api) {
    if (questActive(world.state, 'h1_yeye') && !world.state.flags.atLane) {
      api.flag('atLane');
      world.run(() => api.say([{ text: '108弄 — 爷爷’s lane. Neighbours chat on stools; someone is frying spring-onion pancakes. 爷爷 lives at No. 5.' }]));
    }
  },
};
