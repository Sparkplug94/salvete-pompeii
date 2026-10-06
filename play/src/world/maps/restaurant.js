// A home-style restaurant (饭馆) on 太仓路. 小李 waits at a table once you
// know the way; the waiter runs the ordering task.

import { P } from '../../assets/palette.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });
const floor = ` ${'k'.repeat(14)} `;

export default {
  id: 'restaurant',
  name: { zh: '饭馆', py: 'fànguǎn', en: 'Restaurant · 太仓路' },
  music: 'restaurant',
  ambient: 'indoor',
  grid: [
    ` ${'4'.repeat(14)} `,
    ` ${'4'.repeat(14)} `,
    ` ${'k'.repeat(9)}KKKK${'k'} `,
    floor,
    floor,
    floor,
    floor,
    floor,
    floor,
    floor,
    floor,
    `${' '.repeat(7)}k${' '.repeat(8)}`,
  ],
  spawn: { x: 7, y: 10, dir: 'up' },
  decals: [
    { type: 'sign', x: 1.4, y: 0.2, w: 5.2, h: 1.3, bg: '#3a2d2a', border: P.woodHi },
    { type: 'sign', x: 10.1, y: 0.35, w: 1.8, h: 0.6, bg: '#b3261e', border: P.gold },
    { type: 'lantern', x: 7.3, y: 0.3 },
    { type: 'lantern', x: 8.8, y: 0.3 },
    { type: 'lantern', x: 14.3, y: 0.3 },
    { type: 'mat', x: 7, y: 11 },
  ],
  labels: [
    { text: '菜单', x: 1.4, y: 0.22, w: 5.2, h: 0.55, color: P.gold },
    { text: '米饭 面条 包子 饺子 茶', x: 1.5, y: 0.8, w: 5, h: 0.5, color: '#f1ece2', weight: 600 },
    { text: '厨房', x: 10.1, y: 0.35, w: 1.8, h: 0.6, color: P.gold },
  ],
  props: [
    { type: 'diningTable', x: 2, y: 4, seed: 0, examine: [{ text: 'Plates of dumplings and greens. Lunch rush!' }] },
    { type: 'diningTable', x: 6, y: 4, seed: 1, examine: [{ text: 'Your table — 小李 already poured the tea.' }] },
    { type: 'diningTable', x: 2, y: 7, seed: 2, examine: [{ text: 'Bowls of steaming noodles.' }] },
    { type: 'diningTable', x: 11, y: 5, seed: 1, examine: [{ text: 'A big family lunch — 很热闹 (hěn rènao, lively)!' }] },
    { type: 'diningTable', x: 11, y: 8, seed: 0, examine: [{ text: 'Someone left half a 包子. Tempting.' }] },
  ],
  npcs: [
    {
      id: 'friend_table', char: 'friend', x: 8, y: 4, dir: 'left', name: '小李',
      when: (s) => s.flags.knowsRestaurant && !s.flags.hadLunch,
      talk: async (api) => {
        await api.say([
          L('小李', '你点菜吧！我要一碗面条，一杯茶。', 'nǐ diǎn cài ba! wǒ yào yì wǎn miàntiáo, yì bēi chá.', 'You order! I’d like a bowl of noodles and a cup of tea.'),
          { text: 'Talk to the waiter (服务员) by the door to order.' },
        ]);
      },
    },
    {
      id: 'waiter', char: 'waiter', x: 9, y: 9, dir: 'down', name: '服务员',
      talk: async (api, w, npc) => {
        const f = w.state.flags;
        if (!f.knowsRestaurant) {
          await api.say([
            L('服务员', '欢迎！你一个人吗？你朋友呢？', 'huānyíng! nǐ yí ge rén ma? nǐ péngyou ne?', 'Welcome! Just you? Where’s your friend?'),
            { text: '小李 is still waiting by the 新天地站 exit — and wants you to ask a local for directions first.' },
          ]);
          return;
        }
        if (f.hadLunch) {
          await api.say([L('服务员', '欢迎再来！', 'huānyíng zài lái!', 'Welcome back!')]);
          const again = await api.choose({ text: 'Practice ordering lunch again?' }, ['再来一次 · Again', '不用了 · No thanks']);
          if (again === 0) await api.encounter('order_lunch', npc);
          return;
        }
        const r = await api.encounter('order_lunch', npc);
        if (r.success) {
          await api.say([
            L('小李', '吃饱了！很好吃！', 'chī bǎo le! hěn hǎochī!', 'I’m full! That was delicious!'),
            L('小李', '我们去复兴公园打篮球吧！公园在南边。', 'wǒmen qù Fùxīng Gōngyuán dǎ lánqiú ba! gōngyuán zài nánbian.', 'Let’s go play basketball in Fuxing Park! The park is to the south.'),
            { text: '小李 heads off to the park. Follow 马当路 south, cross 复兴中路 at the zebra crossing.' },
          ]);
        }
      },
    },
    {
      id: 'cook', char: 'cook', x: 12, y: 1, dir: 'down', name: 'Cook',
      lines: [L('Cook', '我们的饺子很好吃！', 'wǒmen de jiǎozi hěn hǎochī!', 'Our dumplings are delicious!')],
    },
    {
      id: 'diner1', char: 'granny', x: 4, y: 7, dir: 'left', name: 'Diner',
      lines: [L('Diner', '这儿的面条很好吃，也很便宜。', 'zhèr de miàntiáo hěn hǎochī, yě hěn piányi.', 'The noodles here are tasty — and cheap too.')],
    },
    {
      id: 'diner2', char: 'commuter', x: 13, y: 5, dir: 'left', name: 'Diner',
      lines: [L('Diner', '我在吃饭，很忙！', 'wǒ zài chī fàn, hěn máng!', 'I’m eating — very busy!')],
    },
  ],
  warps: [{ x: 7, y: 11, to: 'frenchConcession', tx: 38, ty: 8, dir: 'down', style: 'fade' }],
  examineTiles: {
    4: [{ text: 'Red lanterns and a chalkboard menu. It smells of garlic and ginger.' }],
    K: [L('Sign', '厨房', 'chúfáng', 'Kitchen')],
  },
};
