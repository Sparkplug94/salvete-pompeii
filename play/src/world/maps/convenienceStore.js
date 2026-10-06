// A 24h convenience store (便利店) off People's Square.

import { P } from '../../assets/palette.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });

const SHELF_ITEMS = [
  L('Shelf', '水 · 两块', 'shuǐ · liǎng kuài', 'Water · ¥2'),
  L('Shelf', '茶 · 三块', 'chá · sān kuài', 'Tea · ¥3'),
  L('Shelf', '牛奶 · 五块', 'niúnǎi · wǔ kuài', 'Milk · ¥5'),
  L('Shelf', '面包 · 六块', 'miànbāo · liù kuài', 'Bread · ¥6'),
];

export default {
  id: 'convenienceStore',
  name: { zh: '便利店', py: 'biànlìdiàn', en: 'Convenience store' },
  music: 'store',
  ambient: 'indoor',
  grid: [
    ' JJJJJJJJJJ ',
    ' IIIIIJJJJJ ',
    ' qqqqqHqqqq ',
    ' qqqqqqKKKK ',
    ' qqqqqqqqqq ',
    ' qHHqHHqqqq ',
    ' qqqqqqqqqq ',
    ' qHHqHHqqqq ',
    ' qqqqqqqqqq ',
    '      q     ',
  ],
  spawn: { x: 6, y: 8, dir: 'up' },
  decals: [
    { type: 'mat', x: 6, y: 9 },
    { type: 'poster', x: 7.3, y: 0.25, w: 1.4, h: 1.2, bg: P.orange },
    { type: 'poster', x: 9.0, y: 0.25, w: 1.4, h: 1.2, bg: P.teal },
    { type: 'sign', x: 1.2, y: 0.2, w: 4.6, h: 0.55, bg: '#ffffff', border: P.teal },
  ],
  labels: [{ text: '冷饮 · Cold drinks', x: 1.2, y: 0.2, w: 4.6, h: 0.55, color: P.tealDk }],
  npcs: [
    {
      id: 'clerk', char: 'clerk', x: 8, y: 2, dir: 'down', name: 'Clerk',
      lines: [
        L('Clerk', '欢迎！你要买什么？', 'huānyíng! nǐ yào mǎi shénme?', 'Welcome! What would you like to buy?'),
        L('Clerk', '我们有水，也有茶。', 'wǒmen yǒu shuǐ, yě yǒu chá.', 'We have water, and tea too.'),
        { text: '(Your wallet is for the metro today — just browsing.)' },
      ],
    },
  ],
  warps: [{ x: 6, y: 9, to: 'peoplesSquare', tx: 34, ty: 5, dir: 'down', style: 'fade' }],
  examineTiles: {
    I: [L('Fridge', '水、茶、牛奶、咖啡', 'shuǐ, chá, niúnǎi, kāfēi', 'Water, tea, milk, coffee')],
    J: [{ text: 'Posters for bubble tea and hot buns.' }],
  },
  examine: Object.fromEntries(
    [[2, 5], [3, 5], [5, 5], [6, 5], [2, 7], [3, 7], [5, 7], [6, 7], [6, 2]].map(([x, y], i) => [`${x},${y}`, [SHELF_ITEMS[i % SHELF_ITEMS.length]]]),
  ),
};
