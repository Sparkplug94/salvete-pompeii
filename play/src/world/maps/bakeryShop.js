// The little bakery (面包店) on 陕西南路: bread baskets, a glass case of cakes
// and two café tables. 丽丽 and you order 小李's birthday cake here (HSK 2
// side quest "The birthday cake", task birthday_cake).

import { questActive } from '../../core/gameState.js';
import { STORY_SPOTS } from './streetGen.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });
const W = 11;

async function talk(api, world, npc) {
  const s = world.state;
  const f = s.flags;
  if (questActive(s, 'h2_cake')) {
    const r = await api.encounter('birthday_cake', npc);
    if (!r?.success) return;
    await api.say([
      L('丽丽', '哇，好漂亮的蛋糕！可是……太大了，坐地铁不方便。', 'wā, hǎo piàoliang de dàngāo! kěshì… tài dà le, zuò dìtiě bù fāngbiàn.', 'Wow, what a beautiful cake! But… it’s too big for the metro.'),
      L('丽丽', '我们打车去小李家吧！外面马路上有出租车。', 'wǒmen dǎ chē qù Xiǎo Lǐ jiā ba! wàimiàn mǎlù shàng yǒu chūzūchē.', 'Let’s take a taxi to Xiao Li’s! There’s one out on the road.'),
      { text: 'New objective: take the taxi waiting on 陕西南路 (the teal car on the road).' },
    ]);
    return;
  }
  if (f.gotCake) {
    await api.say([L('面包店', '你朋友的生日怎么样？蛋糕好吃吗？', 'nǐ péngyou de shēngrì zěnmeyàng? dàngāo hǎochī ma?', 'How was your friend’s birthday? Was the cake good?')]);
    const c = await api.choose({ text: 'Practise ordering the cake again?' }, ['再来一次 · Again', '不用了 · No thanks']);
    if (c === 0) await api.encounter('birthday_cake', npc);
    return;
  }
  await api.say([L('面包店', '欢迎！面包刚出炉，很香！', 'huānyíng! miànbāo gāng chūlú, hěn xiāng!', 'Welcome! The bread is fresh out of the oven!')]);
}

export default {
  id: 'bakeryShop',
  name: { zh: '面包店', py: 'miànbāodiàn', en: 'Bakery · 陕西南路' },
  music: 'store',
  ambient: 'indoor',
  edge: 'void',
  grid: [
    'Ϛ'.repeat(W),
    'Ϛ'.repeat(W),
    ...Array.from({ length: 6 }, () => 'ϛ'.repeat(W)),
    `${' '.repeat(5)}ϛ${' '.repeat(5)}`,
  ],
  spawn: { x: 5, y: 7, dir: 'up' },
  decals: [
    { type: 'sign', x: 3.6, y: 0.2, w: 3.8, h: 0.6, bg: '#e06b98', border: '#a8456c' },
    { type: 'mat', x: 5, y: 8 },
  ],
  labels: [{ text: '面包店 Bakery', x: 3.6, y: 0.2, w: 3.8, h: 0.6, color: '#ffffff' }],
  props: [
    { type: 'cakeCase', x: 4, y: 3, talkTo: 'baker', examine: [L('Label', '生日蛋糕 · 一百二十八块起', 'shēngrì dàngāo · yìbǎi èrshíbā kuài qǐ', 'Birthday cakes · from ¥128')] },
    { type: 'homeTable', x: 1, y: 5, examine: [{ text: 'Someone left half an egg tart (蛋挞) here.' }] },
    { type: 'stool', x: 3, y: 5 },
    { type: 'homeTable', x: 8, y: 5, seed: 1 },
    { type: 'stool', x: 7, y: 5, seed: 1 },
    { type: 'pottedPlant', x: 10, y: 2 },
    { type: 'pottedPlant', x: 0, y: 2, seed: 1 },
  ],
  npcs: [
    { id: 'baker', char: 'baker', x: 5, y: 2, dir: 'down', name: '面包店', keepFacing: true, talk },
  ],
  warps: [{ x: 5, y: 8, script: (api, w) => api.warp({ to: 'street_shaanxinanlu', tx: STORY_SPOTS.bakeryDoor ?? 5, ty: 5, dir: 'down', style: 'fade', sfx: 'storeChime' }) }],
  examineTiles: {
    Ϛ: [{ text: 'Baguettes, milk bread (牛奶面包) and egg tarts in wicker baskets.' }],
  },
};
