// The boutique on 南京东路 (under the 服装 neon): rails of clothes, a fitting
// room and a mirror. 丽丽 and you buy 小李's birthday present here (HSK 2
// side quest "A present for 小李", task clothes_shop).

import { questActive } from '../../core/gameState.js';
import { setTrip } from '../../metro/metroState.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });
const W = 12;

async function talk(api, world, npc) {
  const s = world.state;
  const f = s.flags;
  if (questActive(s, 'h2_gift') && f.giftMet && !f.boughtGift) {
    const r = await api.encounter('clothes_shop', npc);
    if (!r?.success) return;
    await api.say([
      L('丽丽', '太好了！小李一定会喜欢！', 'tài hǎo le! Xiǎo Lǐ yídìng huì xǐhuan!', 'Brilliant! Xiao Li is going to love it!'),
      L('丽丽', '现在我们去买蛋糕吧。陕西南路有一个很好的面包店——坐十号线就到。', 'xiànzài wǒmen qù mǎi dàngāo ba. Shǎnxī Nán Lù yǒu yí ge hěn hǎo de miànbāodiàn — zuò shí hào xiàn jiù dào.', 'Now let’s get the cake. There’s a great bakery on South Shaanxi Road — Line 10 goes straight there.'),
      { text: 'New objective: the 面包店 on 陕西南路 (Line 10 toward 虹桥火车站, or Line 1). (Trip planned.)' },
    ]);
    setTrip(s, 'shaanxinanlu');
    world.game.hud.refresh();
    return;
  }
  if (f.boughtGift) {
    await api.say([L('店员', '欢迎再来！你朋友喜欢那件衣服吗？', 'huānyíng zài lái! nǐ péngyou xǐhuan nà jiàn yīfu ma?', 'Welcome back! Did your friend like the hoodie?')]);
    const c = await api.choose({ text: 'Practise the shopping conversation again?' }, ['再来一次 · Again', '不用了 · No thanks']);
    if (c === 0) await api.encounter('clothes_shop', npc);
    return;
  }
  await api.say([
    L('店员', '欢迎光临！随便看看！', 'huānyíng guānglín! suíbiàn kànkan!', 'Welcome! Have a look around!'),
    ...(questActive(s, 'h2_gift') ? [{ text: '(丽丽 said she’d wait for you outside the shop.)' }] : []),
  ]);
}

export default {
  id: 'clothesShop',
  name: { zh: '服装店', py: 'fúzhuāngdiàn', en: 'Boutique · 南京东路' },
  music: 'store',
  ambient: 'indoor',
  edge: 'void',
  grid: [
    'Ϙ'.repeat(W),
    'Ϙ'.repeat(W),
    ...Array.from({ length: 7 }, () => 'ϙ'.repeat(W)),
    `${' '.repeat(5)}ϙ${' '.repeat(6)}`,
  ],
  spawn: { x: 5, y: 8, dir: 'up' },
  decals: [
    { type: 'sign', x: 4.2, y: 0.2, w: 3.6, h: 0.6, bg: '#e06b98', border: '#a8456c' },
    { type: 'rug', x: 3.6, y: 5.2, w: 4.8, h: 2.2, color: '#e9c6cf' },
    { type: 'mat', x: 5, y: 9 },
  ],
  labels: [{ text: '服装 FASHION', x: 4.2, y: 0.2, w: 3.6, h: 0.6, color: '#ffffff' }],
  props: [
    { type: 'fittingRoom', x: 0, y: 2, examine: [L('Sign', '试衣间', 'shìyījiān', 'Fitting room')] },
    { type: 'mirror', x: 3, y: 2, examine: [{ text: 'You check your hair in the mirror. Not bad.' }] },
    { type: 'shopCounter', x: 7, y: 3, talkTo: 'shopgirl' },
    { type: 'pottedPlant', x: 11, y: 2 },
    { type: 'clothesRack', x: 1, y: 5, seed: 0, examine: [L('Label', '衬衫 · 一百九十九块', 'chènshān · yìbǎi jiǔshíjiǔ kuài', 'Shirts · ¥199')] },
    { type: 'clothesRack', x: 1, y: 7, seed: 1, examine: [L('Label', '裙子 · 两百五十块', 'qúnzi · liǎngbǎi wǔshí kuài', 'Skirts · ¥250')] },
    { type: 'clothesRack', x: 9, y: 6, seed: 2, examine: [L('Label', '卫衣 · 三百九十九块', 'wèiyī · sānbǎi jiǔshíjiǔ kuài', 'Hoodies · ¥399')] },
    { type: 'clothesRack', x: 9, y: 8, seed: 3, examine: [{ text: 'A rail of winter coats. Way too warm for today.' }] },
  ],
  npcs: [
    { id: 'shopgirl', char: 'shopGirl', x: 8, y: 2, dir: 'down', name: '店员', keepFacing: true, talk },
  ],
  warps: [{ x: 5, y: 9, to: 'nanjingRoad', tx: 14, ty: 8, dir: 'down', style: 'fade', sfx: 'storeChime' }],
  examineTiles: {
    Ϙ: [{ text: 'Neatly folded T-shirts in every colour.' }],
  },
};
