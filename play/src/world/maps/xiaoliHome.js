// 小李's flat: 长宁花园 · 1号楼 302, at 江苏路. A small living room with a
// kitchen corner. 李妈妈 makes dumplings (HSK 1 dinner task), you sleep on the
// sofa, and the next morning 丽丽 lands and 爷爷 wants to see you. In HSK 2
// you and 丽丽 throw him a surprise birthday party here (birthday_party).
// Also in HSK 2: the family cat 咪咪 has three kittens, and 李妈妈 offers you
// two of them (kitten_offer, optional quest h2_kittens — see story/cats.js).

import { questActive, nextStageReady } from '../../core/gameState.js';
import { startNextStage } from '../../story/chapter.js';
import { adoptKittens, nameKittens, KITTENS } from '../../story/cats.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });
const W = 14;
const floor = (k) => `${'Φ'.repeat(k)}${'ω'.repeat(W - k)}`;

async function afterDinner(api, world) {
  await api.say([
    L('小李', '我妈妈做的饺子是上海最好吃的！', 'wǒ māma zuò de jiǎozi shì Shànghǎi zuì hǎochī de!', 'My mum’s dumplings are the best in Shanghai!'),
    L('李妈妈', '已经十点了！太晚了，你今天就住在我们家吧！', 'yǐjīng shí diǎn le! tài wǎn le, nǐ jīntiān jiù zhù zài wǒmen jiā ba!', 'It’s already ten! Too late to go — stay with us tonight!'),
    { text: 'You sleep on the sofa. 李妈妈 brings you a blanket and a glass of warm milk.' },
  ]);
  await api.card(
    { title: '第二天', sub: 'The next morning…', stage: 'HSK 1 · 丽丽 arrives & a visit to 爷爷' },
    () => {
      api.flag('day2');
      world.player.place(8, 6, 'up');
    },
  );
  await api.say([
    L('小李', '早上好！你睡得好吗？', 'zǎoshang hǎo! nǐ shuì de hǎo ma?', 'Good morning! Did you sleep well?'),
    L('小李', '今天上午十点，丽丽的飞机到浦东机场。我的脚还疼……你可以去接她吗？', 'jīntiān shàngwǔ shí diǎn, Lìli de fēijī dào Pǔdōng Jīchǎng. wǒ de jiǎo hái téng… nǐ kěyǐ qù jiē tā ma?', 'Lili’s plane lands at Pudong Airport at ten this morning. My foot still hurts… could you pick her up?'),
    L('小李', '坐二号线到终点站就是机场。还有，你爷爷也给你发消息了！', 'zuò èr hào xiàn dào zhōngdiǎnzhàn jiù shì jīchǎng. hái yǒu, nǐ yéye yě gěi nǐ fā xiāoxi le!', 'Take Line 2 to the end of the line — that’s the airport. Oh, and your grandpa messaged you too!'),
    { text: 'New quests: pick up 丽丽 at the airport · visit 爷爷 in 老西门. Check 📱 Messages.' },
  ]);
}

const partyOn = (s) => s.flags.atParty && !s.flags.partyOver;

// The family cat and her kittens (born in Stage 2; one stays when you adopt two).
const MIMI = { id: 'mimi', coat: 'orange', name: '咪咪', age: 999, hat: null };
const LITTER = [
  ...KITTENS.map((k) => ({ ...k, name: '小猫', age: 0, hat: null })),
  { id: 'k3', coat: 'grey', name: '小灰', age: 0, hat: null },
];
const BASKET = { x: 1, y: 8 };

async function offerKittens(api, world) {
  const i = await api.choose(
    L('李妈妈', '你想养吗？', 'nǐ xiǎng yǎng ma?', 'Would you like to take them?'),
    ['想！我来照顾它们。 · Yes! I’ll look after them.', '对不起，我现在不能养猫。 · Sorry, I can’t keep cats right now.'],
  );
  if (i !== 0) {
    api.flag('kittensDeclined');
    await api.say([L('李妈妈', '没关系！如果你想养，随时来找我。', 'méi guānxi! rúguǒ nǐ xiǎng yǎng, suíshí lái zhǎo wǒ.', 'No problem! If you change your mind, come and find me any time.')]);
    return;
  }
  await api.say([L('李妈妈', '太好了！它们还没有名字，你给它们起名字吧！', 'tài hǎo le! tāmen hái méiyǒu míngzi, nǐ gěi tāmen qǐ míngzi ba!', 'Wonderful! They don’t have names yet — you name them!')]);
  const names = await nameKittens(world.game);
  adoptKittens(world.state, names);
  api.flag('kittensAdopted');
  world.refreshNpcs();
  await api.say([
    L('李妈妈', '好名字！这是一袋猫粮。你每天要喂它们，也要常常跟它们玩。', 'hǎo míngzi! zhè shì yí dài māoliáng. nǐ měitiān yào wèi tāmen, yě yào chángcháng gēn tāmen wán.', 'Lovely names! Here’s a bag of cat food. Feed them every day, and play with them often.'),
    { text: `${names[0]} and ${names[1]} will follow you everywhere. Open the tablet’s 猫 Cats tab to feed them and check how they are — or leave them in 爷爷’s cat basket (108弄 5号) while you’re busy.` },
  ]);
}

async function party(api, world) {
  const xl = world.npcs.find((n) => n.id === 'xl_party');
  const r = await api.encounter('birthday_party', xl);
  if (!r?.success) return;
  await api.say([
    L('李妈妈', '来，大家一起吃蛋糕！小李，你穿这件衣服真帅！', 'lái, dàjiā yìqǐ chī dàngāo! Xiǎo Lǐ, nǐ chuān zhè jiàn yīfu zhēn shuài!', 'Come on, cake for everyone! Xiao Li, you look so handsome in that!'),
    L('丽丽', '小李，生日快乐！明年我们还给你过生日！', 'Xiǎo Lǐ, shēngrì kuàilè! míngnián wǒmen hái gěi nǐ guò shēngrì!', 'Happy birthday, Xiao Li! We’ll celebrate with you next year too!'),
  ]);
}

export default {
  id: 'xiaoliHome',
  name: { zh: '小李家', py: 'Xiǎo Lǐ jiā', en: '小李’s flat · 长宁花园 1号楼 302' },
  music: 'home',
  ambient: 'indoor',
  edge: 'void',
  grid: [
    'Ω'.repeat(W),
    'Ω'.repeat(W),
    floor(4),
    floor(4),
    floor(4),
    floor(0),
    floor(0),
    floor(0),
    floor(0),
    floor(0),
    `${' '.repeat(6)}ω${' '.repeat(7)}`,
  ],
  spawn: { x: 6, y: 9, dir: 'up' },
  labels: [{ text: (w) => (partyOn(w.state) ? '生日快乐！' : ''), x: 0.4, y: 0.12, w: 2.6, h: 0.62, color: '#d63c3a' }],
  // Party decorations while the surprise party is on: a banner and balloons.
  drawUnder(world, ctx, camX, camY) {
    if (!partyOn(world.state)) return;
    const x = 0.3 * 16 - camX, y = 0 - camY;
    ctx.fillStyle = '#fbf1dc';
    ctx.fillRect(Math.round(x), Math.round(y), 45, 13);
    ctx.fillStyle = '#f2c14e';
    for (let i = 0; i < 45; i += 6) ctx.fillRect(Math.round(x) + i, Math.round(y) + 13, 3, 3);
    const t = world.time;
    [[2, 2, '#d63c3a'], [12.6, 2.3, '#3d7fc4'], [1, 5, '#f2c14e'], [8, 4.6, '#e06b98']].forEach(([bx, by, col], i) => {
      const px = bx * 16 - camX + 8, py = by * 16 - camY - 10 + Math.sin(t * 1.6 + i) * 1.5;
      ctx.strokeStyle = '#c9ccd2';
      ctx.beginPath();
      ctx.moveTo(px, py + 6);
      ctx.lineTo(px + 1, py + 22);
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(px, py, 5, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillRect(Math.round(px) - 2, Math.round(py) - 3, 2, 2);
    });
  },
  decals: [
    { type: 'winWall', x: 5.4, y: 0.25, w: 2.2, h: 1.4, night: true },
    { type: 'frame', x: 8.4, y: 0.4, w: 1.2, h: 1, photo: true },
    { type: 'fu', x: 3.4, y: 0.45 },
    { type: 'rug', x: 7.5, y: 5.6, w: 5, h: 2.2, color: '#b3423a' },
    { type: 'mat', x: 6, y: 10 },
  ],
  props: [
    { type: 'stove', x: 0, y: 2, examine: [{ text: 'A wok, still warm. It smells of ginger and spring onion.' }] },
    { type: 'homeFridge', x: 2, y: 2, examine: [L('You', '冰箱里有很多饺子！', 'bīngxiāng lǐ yǒu hěn duō jiǎozi!', 'The fridge is full of dumplings!')] },
    { type: 'homeTable', x: 4, y: 6, seed: 1, examine: [{ text: 'The dinner table, with a plate of dumplings and a bowl of vinegar.' }] },
    { type: 'stool', x: 3, y: 6 }, { type: 'stool', x: 6, y: 6, seed: 1 },
    { type: 'tvStand', x: 10, y: 2, examine: [L('TV', '今天的天气：晴，二十五度。', 'jīntiān de tiānqì: qíng, èrshíwǔ dù.', 'Today’s weather: sunny, 25 degrees.')] },
    { type: 'bookshelf', x: 12, y: 2, examine: [{ text: '小李’s comics, basketball magazines and a dusty English textbook.' }] },
    { type: 'sofa', x: 9, y: 8, examine: [{ text: 'A comfy blue sofa. Perfect for a nap.' }] },
    { type: 'pottedPlant', x: 13, y: 8 },
    { type: 'catBasket', x: BASKET.x, y: BASKET.y, examine: [{ text: '咪咪’s basket (猫窝). It smells of warm milk and cat.' }] },
  ],
  cats(s) {
    if (!s.flags.stage2) return [{ cat: MIMI, x: BASKET.x, y: BASKET.y, radius: 2 }];
    const kittens = s.flags.kittensAdopted ? LITTER.slice(2) : LITTER;
    return [
      { cat: MIMI, x: BASKET.x, y: BASKET.y, radius: 1 },
      ...kittens.map((k, i) => ({ cat: k, x: BASKET.x + 1 + (i % 2), y: BASKET.y + Math.floor(i / 2), radius: 2 })),
    ];
  },
  npcs: [
    {
      id: 'mama', char: 'liMama', x: 5, y: 4, dir: 'down', name: '李妈妈',
      talk: async (api, w, npc) => {
        const f = w.state.flags;
        if (!f.liDinner) {
          const r = await api.encounter('family_dinner', npc);
          if (r?.success) await afterDinner(api, w);
          return;
        }
        if (f.stage2 && !f.kittensAdopted && !partyOn(w.state)) {
          if (!f.kittensOffered) {
            const r = await api.encounter('kitten_offer', npc);
            if (r?.success) await offerKittens(api, w);
            return;
          }
          const c = await api.choose(L('李妈妈', '小猫们还在等你呢！', 'xiǎomāo men hái zài děng nǐ ne!', 'The kittens are still waiting for you!'), ['我想养小猫！ · I’d like the kittens!', '再想想 · Let me think']);
          if (c === 0) await offerKittens(api, w);
          return;
        }
        if (f.kittensAdopted && !partyOn(w.state)) {
          await api.say([L('李妈妈', '小猫们好吗？咪咪很想它们！', 'xiǎomāo men hǎo ma? Mīmi hěn xiǎng tāmen!', 'How are the kittens? Mimi misses them!')]);
          return;
        }
        if (questActive(w.state, 'h1_lili') || questActive(w.state, 'h1_yeye')) {
          await api.say([L('李妈妈', '路上小心！晚上回来吃饭吗？', 'lùshang xiǎoxīn! wǎnshang huílai chī fàn ma?', 'Take care out there! Coming back for dinner tonight?')]);
          return;
        }
        await api.say([L('李妈妈', '欢迎你常来！我再给你包饺子！', 'huānyíng nǐ cháng lái! wǒ zài gěi nǐ bāo jiǎozi!', 'Come by any time! I’ll make you dumplings again!')]);
        const c = await api.choose({ text: 'Practise the dinner conversation again?' }, ['再来一次 · Again', '不用了 · No thanks']);
        if (c === 0) await api.encounter('family_dinner', npc);
      },
    },
    {
      id: 'xl_party', char: 'friend', x: 11, y: 5, dir: 'left', name: '小李',
      when: partyOn,
      talk: async (api, w) => {
        if (!w.state.flags.xlBirthday) return party(api, w);
        await api.say([L('小李', '这件衣服太好看了！谢谢你们！', 'zhè jiàn yīfu tài hǎokàn le! xièxie nǐmen!', 'This hoodie is awesome! Thank you both!')]);
        const c = await api.choose({ text: 'Replay the party conversation?' }, ['再来一次 · Again', '不用了 · No thanks']);
        if (c === 0) await api.encounter('birthday_party', w.npcs.find((n) => n.id === 'xl_party'));
      },
    },
    {
      id: 'lili_party', char: 'lili', x: 8, y: 5, dir: 'right', name: '丽丽',
      when: partyOn,
      lines: [L('丽丽', '小李的妈妈做菜太好吃了！我也想学。', 'Xiǎo Lǐ de māma zuò cài tài hǎochī le! wǒ yě xiǎng xué.', 'Xiao Li’s mum is an amazing cook! I want to learn too.')],
    },
    {
      id: 'xiaoli', char: 'friend', x: 10, y: 7, dir: 'down', name: '小李',
      when: (s) => s.flags.xlHome && !s.flags.stage2,
      talk: async (api, w) => {
        const f = w.state.flags;
        if (!f.liDinner) {
          await api.say([L('小李', '这是我家！我妈妈做了饺子，你跟她说吧。', 'zhè shì wǒ jiā! wǒ māma zuò le jiǎozi, nǐ gēn tā shuō ba.', 'This is my place! Mum made dumplings — go and talk to her.')]);
          return;
        }
        if (nextStageReady(w.state) === 2) {
          await api.say([L('小李', '我的脚好了！明天我们去新天地吧！', 'wǒ de jiǎo hǎo le! míngtiān wǒmen qù Xīntiāndì ba!', 'My foot’s better! Let’s go to Xintiandi tomorrow!')]);
          const c = await api.choose({ text: 'What now?' }, ['好！去新天地 · Start Stage 2', 'Keep exploring']);
          if (c === 0) await startNextStage(api, w);
          return;
        }
        const todo = [];
        if (!f.metLili) todo.push(L('小李', '丽丽十点到浦东机场。坐二号线到终点站！', 'Lìli shí diǎn dào Pǔdōng Jīchǎng. zuò èr hào xiàn dào zhōngdiǎnzhàn!', 'Lili lands at Pudong at ten. Take Line 2 to the end of the line!'));
        if (!f.heardStory) todo.push(L('小李', '你爷爷住在老西门吧？坐十号线可以到。', 'nǐ yéye zhù zài Lǎo Xīmén ba? zuò shí hào xiàn kěyǐ dào.', 'Your grandpa lives in Laoximen, right? You can get there on Line 10.'));
        await api.say(todo.length ? todo : [L('小李', '我的脚好多了，谢谢你！', 'wǒ de jiǎo hǎo duō le, xièxie nǐ!', 'My foot is much better — thanks!')]);
      },
    },
  ],
  warps: [{ x: 6, y: 10, to: 'street_jiangsulu', tx: 17, ty: 19, dir: 'down', style: 'fade' }],
  examineTiles: {
    Ω: [{ text: 'Family photos and a calendar from the bank.' }],
  },
  onEnter(world, api) {
    const f = world.state.flags;
    if (!f.atParty || f.xlBirthday) return;
    world.run(async () => {
      await api.wait(400);
      await api.say([
        { text: 'The flat is dark. 李妈妈 waves you in and whispers…' },
        L('李妈妈', '快快快！小李在他的房间里。蛋糕给我！', 'kuài kuài kuài! Xiǎo Lǐ zài tā de fángjiān lǐ. dàngāo gěi wǒ!', 'Quick, quick! Xiao Li is in his room. Give me the cake!'),
        { text: '丽丽 hides the present behind her back. A door opens — the lights go on!' },
      ]);
      await party(api, world);
    });
  },
  // The party's over once you leave (小李 and 丽丽 go out to celebrate).
  onLeave(world, api) {
    const f = world.state.flags;
    if (f.xlBirthday && f.atParty && !f.partyOver) api.flag('partyOver');
  },
};
