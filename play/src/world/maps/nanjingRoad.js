// 南京东路步行街 — East Nanjing Road pedestrian street. Department stores
// and time-honoured shops under vertical neon signs, a little sightseeing
// train (当当车) rolling through the crowds, and 孙阿姨's roasted chestnuts.

import { createGrid } from './mapBuilder.js';
import { enterStation } from './metroStations.js';
import { tramSprite } from '../../assets/cityArt.js';
import { P } from '../../assets/palette.js';
import { questActive } from '../../core/gameState.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });
const W = 52;
const TRAM_Y = 17;

function grid() {
  const g = createGrid(W, 28, 'π');
  // ---- north side: five buildings
  g.fill(0, 0, 10, 4, 'R');
  for (let x = 0; x < 10; x++) for (let y = 4; y < 8; y++) g.set(x, y, y < 7 && x % 2 ? '7' : 'j');
  g.set(5, 7, '1');
  g.fill(10, 0, 8, 5, 'U');
  g.fill(10, 5, 8, 3, 'V');
  g.set(14, 7, 'E'); // the boutique's door (服装)
  g.fill(18, 0, 10, 4, 'Q');
  for (let x = 18; x < 28; x++) {
    g.set(x, 4, x % 3 === 1 ? 'y' : 'n');
    g.set(x, 5, x % 3 === 1 ? 'y' : 'n');
    g.set(x, 6, 'n');
    g.set(x, 7, x === 22 ? 'N' : x % 3 === 1 ? 'y' : 'n');
  }
  g.fill(28, 0, 10, 3, 'R');
  for (let x = 28; x < 38; x++) for (let y = 3; y < 8; y++) g.set(x, y, y > 3 && y < 7 && x % 2 === 0 ? '7' : 'j');
  g.set(32, 7, '1');
  g.set(33, 7, '1');
  g.fill(38, 0, 14, 5, 'U');
  g.fill(38, 5, 14, 1, 'v');
  g.fill(38, 6, 14, 2, 'V');
  // ---- metro entrance 南京东路站 at the west end of the street
  g.fill(3, 9, 5, 2, 'M');
  g.str(3, 11, 'mmsmm');
  // ---- south side: rooftops
  g.fill(0, 20, 12, 8, 'R');
  g.fill(12, 20, 14, 8, 'U');
  g.fill(26, 20, 14, 8, 'Q');
  g.fill(40, 20, 12, 8, 'U');
  return g.toStrings();
}

// Vertical neon blades: [x, y, h, text, colour].
const NEON = [
  [0.15, 3.6, 4.2, '海上百货', '#ff5a5a'],
  [9.05, 3.8, 3.2, '服装', '#7ad0ff'],
  [18.1, 3.7, 3.6, '糕团老店', '#ffd24a'],
  [27.05, 3.7, 3.6, '金银首饰', '#ff8ad0'],
  [28.1, 2.6, 4.8, '长乐百货', '#7affc0'],
  [37.05, 3.0, 4.4, '食品商店', '#ffd24a'],
  [50.9, 4.2, 3.6, '星光城', '#9f8aff'],
];

export default {
  id: 'nanjingRoad',
  name: { zh: '南京东路步行街', py: 'Nánjīng Dōng Lù bùxíngjiē', en: 'East Nanjing Road · pedestrian street' },
  music: 'nanjing',
  ambient: 'day',
  bikes: false, // 步行街 — pedestrians only
  grid,
  spawn: { x: 5, y: 12, dir: 'down' },

  decals: [
    ...NEON.map(([x, y, h]) => ({ type: 'sign', x, y, w: 0.9, h, bg: '#1c1622', border: '#3a3040' })),
    { type: 'sign', x: 1.5, y: 6.1, w: 7, h: 0.7, bg: '#b3261e', border: P.gold },
    { type: 'sign', x: 19.6, y: 6.25, w: 6.8, h: 0.62, bg: '#3a2d2a', border: P.gold },
    { type: 'sign', x: 29.4, y: 6.15, w: 7.2, h: 0.7, bg: '#2f5d4a', border: P.gold },
    { type: 'sign', x: 10.6, y: 4.3, w: 6.8, h: 0.6, bg: '#ffffff', border: '#ffffff' },
    { type: 'sign', x: 39, y: 4.35, w: 11, h: 0.55, bg: '#1c1622', border: '#1c1622' },
    { type: 'sign', x: 3.2, y: 9.08, w: 4.6, h: 0.72, bg: '#ffffff', border: P.steelDk },
    { type: 'roundel', x: 3.1, y: 10.05 },
    { type: 'sign', x: 6.1, y: 10.2, w: 0.6, h: 0.55, bg: P.line2, border: P.line2Dk },
    { type: 'sign', x: 6.75, y: 10.2, w: 0.75, h: 0.55, bg: '#b89ed2', border: '#7e62a0' },
  ],
  labels: [
    ...NEON.map(([x, y, h, text, color]) => ({ text, x: x + 0.05, y: y + 0.08, w: 0.8, h: h - 0.16, color, vertical: true, glow: color })),
    { text: '海上百货商店', x: 1.5, y: 6.1, w: 7, h: 0.7, color: P.gold },
    { text: '糕团老店 · 老字号', x: 19.6, y: 6.25, w: 6.8, h: 0.62, color: P.gold },
    { text: '长乐百货 Changle', x: 29.4, y: 6.15, w: 7.2, h: 0.7, color: P.gold },
    { text: 'FASHION 时装', x: 10.6, y: 4.3, w: 6.8, h: 0.6, color: '#1c1622' },
    { text: '星光城 Starlight Mall', x: 39, y: 4.35, w: 11, h: 0.55, color: '#9f8aff' },
    { text: '南京东路站', x: 3.25, y: 9.1, w: 4.5, h: 0.68, color: '#1c1622' },
    { text: '2', x: 6.1, y: 10.2, w: 0.6, h: 0.55, color: '#ffffff' },
    { text: '10', x: 6.75, y: 10.2, w: 0.75, h: 0.55, color: '#ffffff' },
  ],

  props: [
    { type: 'metroTotem', x: 9, y: 11, examine: [L('Sign', '地铁 · 南京东路站', 'dìtiě · Nánjīng Dōng Lù zhàn', 'Metro · East Nanjing Road (Lines 2 & 10)')] },
    { type: 'chestnutStall', x: 14, y: 10, talkTo: 'sunayi' },
    { type: 'bins', x: 26, y: 9, examine: [{ text: 'Rubbish sorting: dry (干垃圾), wet (湿垃圾), recyclable (可回收物) and hazardous (有害垃圾).' }] },
    ...[10, 20, 30, 40, 48].map((x) => ({ type: 'lamp', x, y: 14 })),
    { type: 'planter', x: 16, y: 14 }, { type: 'planter', x: 24, y: 14, seed: 1 }, { type: 'planter', x: 34, y: 14 }, { type: 'planter', x: 44, y: 14, seed: 1 },
    { type: 'bench', x: 12, y: 14, examine: [{ text: 'A bench. Shoppers rest their feet here, bags piled up beside them.' }] },
    { type: 'bench', x: 36, y: 14, examine: [{ text: 'A bench. Shoppers rest their feet here, bags piled up beside them.' }] },
    { type: 'magnolia', x: 28, y: 14, seed: 1 },
    { type: 'magnolia', x: 2, y: 18, seed: 2 },
    {
      type: 'streetSign', x: 49, y: 18,
      labels: [{ text: '外滩 The Bund →', x: 2, y: 2, w: 32, h: 8, color: '#ffffff' }],
      examine: [
        L('Sign', '外滩 · 往东走十分钟', 'Wàitān · wǎng dōng zǒu shí fēnzhōng', 'The Bund · ten minutes’ walk east'),
        { text: 'The street ends at the river. (See the Bund lit up at night in Stage 3 — ride Line 10 to 豫园.)' },
      ],
    },
  ],
  fx: [{
    // 当当车: the little sightseeing train loops along the street.
    sortY: (TRAM_Y + 1) * 16,
    draw(ctx, cam, time) {
      const spr = tramSprite();
      const span = W * 16 + spr.width * 2;
      const x = ((time * 24) % span) - spr.width;
      ctx.drawImage(spr, Math.round(x - cam.x), (TRAM_Y + 1) * 16 - spr.height + 2 - cam.y);
    },
  }],
  pigeons: [[21, 12], [22, 13], [42, 11]],

  npcs: [
    {
      id: 'sunayi', char: 'sunAyi', x: 17, y: 10, dir: 'left', name: '孙阿姨', keepFacing: true,
      talk: async (api, w, npc) => {
        if (w.state.flags.boughtChestnuts) {
          await api.say([L('孙阿姨', '栗子好吃吧？还要吗？', 'lìzi hǎochī ba? hái yào ma?', 'Tasty chestnuts, right? Want more?')]);
          const c = await api.choose({ text: 'Buy chestnuts again? (Hint-free runs count toward Mastery.)' }, ['再来半斤 · Again', '不用了 · No thanks']);
          if (c === 0) await api.encounter('chestnuts', npc);
          return;
        }
        await api.encounter('chestnuts', npc);
      },
    },
    {
      id: 'lili_gift', char: 'lili', x: 12, y: 8, dir: 'down', name: '丽丽', emote: '!',
      when: (s) => questActive(s, 'h2_gift') && !s.flags.giftMet,
      talk: async (api) => {
        await api.say([
          L('丽丽', '你来了！明天是小李的生日，我们给他买一件衣服吧！', 'nǐ lái le! míngtiān shì Xiǎo Lǐ de shēngrì, wǒmen gěi tā mǎi yí jiàn yīfu ba!', 'You’re here! Tomorrow is Xiao Li’s birthday — let’s buy him some clothes!'),
          L('丽丽', '他喜欢蓝色，因为他的篮球队是蓝色的。这个服装店很好，我们进去吧！', 'tā xǐhuan lánsè, yīnwèi tā de lánqiú duì shì lánsè de. zhège fúzhuāngdiàn hěn hǎo, wǒmen jìnqu ba!', 'He likes blue, because his basketball team plays in blue. This boutique is nice — let’s go in!'),
          L('丽丽', '我的中文还不太好，你帮我跟店员说，好吗？', 'wǒ de Zhōngwén hái bú tài hǎo, nǐ bāng wǒ gēn diànyuán shuō, hǎo ma?', 'My Chinese still isn’t great — will you talk to the shop assistant for me?'),
          { text: '丽丽 will follow you. New objective: go into the boutique (the door under FASHION 时装) and talk to the shop assistant.' },
        ]);
        api.flag('giftMet');
      },
    },
    {
      id: 'shopper', char: 'auntie', x: 12, y: 12, dir: 'down', name: 'Shopper', wander: 2,
      lines: [L('Shopper', '南京路是中国最有名的商业街！', 'Nánjīng Lù shì Zhōngguó zuì yǒumíng de shāngyèjiē!', 'Nanjing Road is China’s most famous shopping street!')],
    },
    {
      id: 'kid', char: 'kid', x: 20, y: 12, dir: 'down', name: 'Kid', wander: 2,
      lines: [L('Kid', '我想坐当当车！', 'wǒ xiǎng zuò dāngdāng chē!', 'I want to ride the ding-ding train!')],
    },
    {
      id: 'bizwoman', char: 'businesswoman', x: 31, y: 11, dir: 'left', name: 'Office worker', wander: 2,
      lines: [L('Office worker', '这儿的东西有点贵，但是很好看。', 'zhèr de dōngxi yǒudiǎn guì, dànshì hěn hǎokàn.', 'Things here are a bit pricey, but they look great.')],
    },
    {
      id: 'oldman', char: 'grandpa', x: 40, y: 12, dir: 'down', name: 'Grandpa', wander: 1,
      lines: [L('Grandpa', '我年轻的时候，南京路没有这么多人。', 'wǒ niánqīng de shíhou, Nánjīng Lù méiyǒu zhème duō rén.', 'When I was young, Nanjing Road wasn’t this crowded.')],
    },
    {
      id: 'traveller', char: 'traveller', x: 45, y: 12, dir: 'down', name: 'Traveller', wander: 2,
      lines: [L('Traveller', '外滩在东边，走路十分钟就到了！', 'Wàitān zài dōngbian, zǒulù shí fēnzhōng jiù dào le!', 'The Bund is to the east — ten minutes on foot!')],
    },
    {
      id: 'lost', char: 'tourist3', x: 24, y: 15, dir: 'down', name: 'Tourist',
      talk: async (api) => {
        await api.say([L('Tourist', '请问，海上百货在哪儿？', 'qǐngwèn, Hǎishàng Bǎihuò zài nǎr?', 'Excuse me, where’s the Haishang Department Store?')]);
        const c = await api.choose({ text: 'Help them out:' }, ['在西边，地铁站旁边。 · West, next to the metro', '在东边，外滩旁边。 · East, by the Bund']);
        await api.say([c === 0
          ? L('Tourist', '西边？地铁站旁边？太好了，谢谢你！', 'xībian? dìtiě zhàn pángbiān? tài hǎo le, xièxie nǐ!', 'West, next to the metro? Great, thank you!')
          : L('Tourist', '东边？我刚从那儿来……我再看看地图吧。', 'dōngbian? wǒ gāng cóng nàr lái… wǒ zài kànkan dìtú ba.', 'East? I just came from there… I’ll check my map again.')]);
      },
    },
    {
      id: 'musician', char: 'commuter', x: 34, y: 11, dir: 'down', name: 'Musician', emote: '♪',
      lines: [L('Musician', '这是二胡。你喜欢中国音乐吗？', 'zhè shì èrhú. nǐ xǐhuan Zhōngguó yīnyuè ma?', 'This is an erhu. Do you like Chinese music?')],
    },
    {
      id: 'tourist', char: 'tourist', x: 8, y: 13, dir: 'right', name: 'Tourist', wander: 1,
      lines: [L('Tourist', '人好多啊！', 'rén hǎo duō a!', 'So many people!')],
    },
  ],

  warps: [
    { x: 5, y: 11, script: (api, w) => enterStation(api, w, 'nanjingdonglu') },
    { x: 14, y: 7, to: 'clothesShop', tx: 5, ty: 8, dir: 'up', style: 'fade', sfx: 'storeChime' },
  ],

  examineTiles: {
    '7': [{ text: 'Art Deco windows from the 1920s–30s, when these were China’s grandest department stores.' }],
    j: [{ text: 'Old stone facades — Nanjing Road has been Shanghai’s shopping street for over a century.' }],
    '1': [{ text: 'Revolving brass doors. Air-conditioning blasts out every time they turn.' }],
    y: [{ text: 'Pastries, dried meat, silk… time-honoured shops (老字号 lǎozìhào).' }],
    n: [{ text: 'Carved wooden shopfronts of a 老字号 — a “time-honoured brand”.' }],
    N: [{ text: 'The shop is packed — a queue snakes out of the door.' }],
    V: [{ text: 'Shop windows full of phones, sneakers and handbags.' }],
    v: [{ text: 'A giant mall. You could get lost in there for hours.' }],
    M: [L('Sign', '南京东路站', 'Nánjīng Dōng Lù zhàn', 'East Nanjing Road Station')],
    m: [L('Sign', '南京东路站 · 2号线 · 10号线', 'Nánjīng Dōng Lù zhàn', 'East Nanjing Road Station · Lines 2 & 10')],
    R: [{ text: 'Rooftops. Somewhere up there, laundry is drying.' }],
    Q: [{ text: 'Rooftops. Somewhere up there, laundry is drying.' }],
    U: [{ text: 'The back of a mall. Air-conditioning units hum.' }],
  },

  onEnter(world, api) {
    if (world.state.flags.visitedNanjing) return;
    api.flag('visitedNanjing');
    world.run(async () => {
      await api.wait(500);
      await api.say([
        { text: 'East Nanjing Road — 南京东路步行街, the pedestrian shopping street. It’s packed!' },
        { text: 'That smell… roasted chestnuts! 孙阿姨’s stall is just ahead.' },
      ]);
    });
  },
};
