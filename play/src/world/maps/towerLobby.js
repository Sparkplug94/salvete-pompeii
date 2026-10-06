// 上海中心 lobby (B1): the observation-deck ticket counter, security and the
// famous high-speed lifts to the 118th floor.

import { liftRide } from './stageFour.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });
const THEME = { line: '#4f8fb8', lineDk: '#2f6f8a', lineHi: '#9fd0ec' };
const LIFTS = [8, 11, 14];

function grid() {
  const rows = [
    'l'.repeat(22),
    [...Array(22)].map((_, x) => (LIFTS.includes(x) ? '¶' : 'l')).join(''),
    ` #¦¦¦¦¦#${'¦'.repeat(13)} `,
    ` #CCCCC#${'¦'.repeat(13)} `,
  ];
  for (let y = 4; y <= 12; y++) rows.push(` ${'¦'.repeat(20)} `);
  rows.push('µµµµµµµµµµEEµµµµµµµµµµ');
  return rows;
}

async function goUp(api, w) {
  if (!w.state.flags.towerTickets) {
    await api.say([L('电梯员', '请先去售票处买票。', 'qǐng xiān qù shòupiàochù mǎi piào.', 'Please buy tickets at the ticket counter first.')]);
    return;
  }
  await liftRide(api, w, { from: 1, to: 118, mid: () => w.loadMap('towerDeck', 14, 11, 'down') });
}

export default {
  id: 'towerLobby',
  name: { zh: '上海中心 · 观光厅入口', py: 'Shànghǎi Zhōngxīn · guānguāngtīng rùkǒu', en: 'Shanghai Tower · Observation deck entrance' },
  music: 'tower',
  ambient: 'indoor',
  theme: THEME,
  grid,
  spawn: { x: 11, y: 11, dir: 'up' },
  decals: [
    { type: 'sign', x: 1.4, y: 0.2, w: 6.2, h: 0.7, bg: '#1c1a21', border: '#4f8fb8' },
    { type: 'sign', x: 8.2, y: 0.12, w: 7.6, h: 0.7, bg: '#1c1a21', border: '#ffb347' },
    { type: 'sign', x: 16.5, y: 0.2, w: 4.6, h: 1.4, bg: '#e9ecef', border: '#2f6f8a' },
  ],
  labels: [
    { text: '售票处 Tickets', x: 1.4, y: 0.2, w: 6.2, h: 0.7, color: '#9fd0ec' },
    { text: '电梯 → 118F 观光厅', x: 8.2, y: 0.12, w: 7.6, h: 0.7, color: '#ffb347' },
    { text: '632 米', x: 16.6, y: 0.25, w: 4.4, h: 0.62, color: '#2f6f8a' },
    { text: '中国最高 · Tallest in China', x: 16.6, y: 0.9, w: 4.4, h: 0.5, color: '#2f6f8a', weight: 600 },
  ],
  props: [
    { type: 'securityArch', x: 11, y: 7 },
    { type: 'xray', x: 13, y: 7, examine: [{ text: '安检 — even the view has a security check.' }] },
    ...[[9, 5], [9, 6], [9, 7], [9, 8], [15, 5], [15, 6]].map(([x, y]) => ({ type: 'queuePost', x, y })),
    { type: 'pottedPlant', x: 1, y: 11 }, { type: 'pottedPlant', x: 20, y: 11, seed: 1 },
    { type: 'pottedPlant', x: 20, y: 3, seed: 1 },
    { type: 'bench', x: 3, y: 9 }, { type: 'bench', x: 17, y: 9 },
  ],
  npcs: [
    {
      id: 'clerk', char: 'towerClerk', x: 4, y: 2, dir: 'down', name: '售票员',
      talk: async (api, w, npc) => {
        if (w.state.flags.towerTickets) {
          await api.say([L('售票员', '你们已经有票了！电梯在那边。', 'nǐmen yǐjīng yǒu piào le! diàntī zài nàbian.', 'You already have tickets! The lifts are over there.')]);
          const c = await api.choose({ text: 'Practice buying the tickets again?' }, ['再来一次 · Again', '不用了 · No thanks']);
          if (c === 0) await api.encounter('tower_tickets', npc);
          return;
        }
        await api.encounter('tower_tickets', npc);
      },
    },
    {
      id: 'liftman', char: 'staffer', x: 17, y: 2, dir: 'down', name: '电梯员',
      talk: async (api, w) => {
        if (!w.state.flags.towerTickets) {
          await api.say([L('电梯员', '去观光厅吗？请先买票。', 'qù guānguāngtīng ma? qǐng xiān mǎi piào.', 'Going up to the deck? Buy tickets first, please.')]);
          return;
        }
        await api.say([L('电梯员', '请上电梯！五十五秒到一百一十八层。', 'qǐng shàng diàntī! wǔshíwǔ miǎo dào yìbǎi yīshíbā céng.', 'In you go! 55 seconds to the 118th floor.')]);
        await goUp(api, w);
      },
    },
    {
      id: 'friendT', char: 'friend', x: 6, y: 6, dir: 'right', name: '小李',
      when: (s) => !s.flags.sawView,
      talk: async (api, w) => {
        await api.say([w.state.flags.towerTickets
          ? L('小李', '我们坐电梯上去吧！听说耳朵会有点儿不舒服。', 'wǒmen zuò diàntī shàngqu ba! tīngshuō ěrduo huì yǒudiǎnr bù shūfu.', 'Let’s take the lift up! I hear your ears pop a bit.')
          : L('小李', '你去买票吧，我有学生证！', 'nǐ qù mǎi piào ba, wǒ yǒu xuéshēngzhèng!', 'You buy the tickets — I have my student ID!')]);
      },
    },
    {
      id: 'visitor', char: 'traveller', x: 12, y: 10, dir: 'up', name: 'Visitor', wander: 1,
      lines: [L('Visitor', '听说在上面可以看见整个上海！', 'tīngshuō zài shàngmiàn kěyǐ kànjiàn zhěnggè Shànghǎi!', 'I hear you can see all of Shanghai from up there!')],
    },
  ],
  warps: [10, 11].map((x) => ({ x, y: 13, to: 'lujiazui', tx: 25, ty: 17, dir: 'down', style: 'fade' })),
  examineTiles: {
    '¶': (api, w) => goUp(api, w),
    '¦': [{ text: 'Polished dark marble. Your footsteps echo.' }],
  },
  onEnter(world, api) {
    if (world.state.flags.towerLobbySeen) return;
    api.flag('towerLobbySeen');
    world.run(() => api.say([
      L('小李', '哇，好高的楼！你去售票处买票吧。', 'wā, hǎo gāo de lóu! nǐ qù shòupiàochù mǎi piào ba.', 'Wow, what a tall building! Go buy tickets at the counter.'),
      { text: 'The ticket counter (售票处) is on the left.' },
    ]));
  },
};
