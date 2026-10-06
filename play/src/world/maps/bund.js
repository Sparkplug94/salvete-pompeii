// Stage 3 finale (night): Yu Garden's lantern-lit bazaar and mid-lake
// teahouse, then the Bund promenade — historic facades on one side, the
// Pudong skyline glittering across the Huangpu River on the other.

import { createGrid } from './mapBuilder.js';
import { enterStation } from './metroStations.js';
import { chapterDone, nextStageReady } from '../../core/gameState.js';
import { startNextStage } from '../../story/chapter.js';
import { P } from '../../assets/palette.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });
const again = (api, prompt) => api.choose({ text: prompt }, ['再来一次 · Again', '不用了 · No thanks']);
const BUND_DOORS = [24, 33, 42, 50];

function grid() {
  const g = createGrid(56, 44, ',');
  // ---- Yu Garden bazaar (x0–19): roofs, lit lattice facades, cobbled lane
  g.fill(0, 0, 20, 8, 'R');
  for (let x = 0; x < 20; x++) {
    g.set(x, 8, x % 3 === 1 ? 'y' : 'n');
    g.set(x, 9, 'n');
    g.set(x, 10, x % 3 === 1 ? 'y' : 'n');
  }
  g.fill(0, 11, 20, 5, '3');
  // ---- the Bund (x20–55): stone facades, road, promenade, railing
  g.fill(20, 0, 36, 8, 'U');
  for (let x = 20; x < 56; x++) {
    g.set(x, 8, 'j');
    g.set(x, 9, x % 2 ? '7' : 'j');
    g.set(x, 10, x % 2 ? '7' : 'j');
    g.set(x, 11, BUND_DOORS.includes(x) ? '1' : x % 2 ? '7' : 'j');
  }
  g.fill(20, 12, 36, 1, '.');
  g.fill(20, 13, 36, 1, 'r');
  g.fill(20, 14, 36, 1, ':');
  g.fill(20, 15, 36, 1, 'r');
  g.fill(26, 13, 3, 3, 'z');
  g.fill(44, 13, 3, 3, 'z');
  g.fill(20, 16, 36, 1, '.');
  g.fill(20, 17, 36, 8, 'P');
  g.fill(20, 25, 36, 1, 'i');
  // ---- Yu Garden pond with the zigzag bridge to the mid-lake teahouse
  g.fill(0, 16, 13, 9, 'o');
  g.fill(1, 17, 11, 7, 'w');
  for (const [x, y] of [[3, 16], [3, 17], [4, 17], [5, 17], [5, 18], [5, 19], [6, 19], [7, 19], [7, 20]]) g.set(x, y, 'k');
  g.fill(6, 20, 5, 1, 'k');
  // metro exit 豫园站
  g.fill(13, 16, 5, 2, 'M');
  g.str(13, 18, 'mmsmm');
  g.fill(0, 25, 20, 1, 'h');
  // ---- Huangpu River and the Pudong bank
  g.fill(0, 26, 56, 10, 'w');
  g.fill(0, 36, 56, 1, 'o');
  g.fill(0, 37, 56, 7, 'g');
  return g.toStrings();
}

async function phoneLost(api) {
  await api.say([
    L('小李', '你看！外滩的夜景比陆家嘴的更漂亮！', 'nǐ kàn! Wàitān de yèjǐng bǐ Lùjiāzuǐ de gèng piàoliang!', 'Look! The Bund at night is even prettier than Lujiazui!'),
    L('小李', '我要拍一张照片……', 'wǒ yào pāi yì zhāng zhàopiàn…', 'Let me take a photo…'),
    L('小李', '糟糕！我的红色手机呢？！不见了！', 'zāogāo! wǒ de hóngsè shǒujī ne?! bú jiàn le!', 'Oh no! Where’s my red phone?! It’s gone!'),
    L('小李', '我们去游客服务台问一下吧！在那儿。', 'wǒmen qù yóukè fúwùtái wèn yíxià ba! zài nàr.', 'Let’s ask at the tourist info desk — it’s over there.'),
    { text: 'New objective: ask the tourist info desk (游客服务台) on the promenade for help.' },
  ]);
  api.flag('phoneLost');
}

async function finale(api, world) {
  await api.say([
    L('小李', '我的手机！太好了！谢谢你！', 'wǒ de shǒujī! tài hǎo le! xièxie nǐ!', 'My phone! Wonderful — thank you!'),
    L('小李', '虽然今天有很多问题，但是我们都解决了！', 'suīrán jīntiān yǒu hěn duō wèntí, dànshì wǒmen dōu jiějué le!', 'We had lots of problems today, but we solved them all!'),
  ]);
  const c = await api.choose(
    L('小李', '你觉得上海怎么样？', 'nǐ juéde Shànghǎi zěnmeyàng?', 'So what do you think of Shanghai?'),
    ['上海非常漂亮！我很喜欢！ · It’s beautiful, I love it!', '上海比我想的更大！ · It’s bigger than I imagined!', '上海的小笼包最好吃！ · The soup dumplings are the best!'],
  );
  const reply = [
    L('小李', '我也很喜欢！欢迎你以后再来！', 'wǒ yě hěn xǐhuan! huānyíng nǐ yǐhòu zài lái!', 'Me too! Come back again some day!'),
    L('小李', '对，上海非常大！还有很多地方你没去呢！', 'duì, Shànghǎi fēicháng dà! hái yǒu hěn duō dìfang nǐ méi qù ne!', 'Yes, it’s huge! There are lots of places you haven’t been yet!'),
    L('小李', '哈哈，我也觉得！明天再去吃吧！', 'hāha, wǒ yě juéde! míngtiān zài qù chī ba!', 'Haha, I agree! Let’s go again tomorrow!'),
  ][c];
  await api.say([reply, L('小李', '来，我们一起拍一张照片吧！一、二、三——', 'lái, wǒmen yìqǐ pāi yì zhāng zhàopiàn ba! yī, èr, sān——', 'Come on, let’s take a photo together! One, two, three—')]);
  api.sfx('shutter');
  api.flag('stage3Done');
  await remindChapter3(api, world);
}

// What's still open in the HSK 3 chapter (丽丽 / 爷爷), from 小李.
async function remindChapter3(api, world) {
  const f = world.state.flags;
  if (chapterDone(world.state, 3)) return;
  const lines = [];
  if (f.metLili && !f.liliRoom) lines.push(L('小李', '丽丽想在交通大学附近租房子，你可以去帮帮她吗？', 'Lìli xiǎng zài Jiāotōng Dàxué fùjìn zū fángzi, nǐ kěyǐ qù bāngbang tā ma?', 'Lili wants to rent a flat near Jiaotong University — could you help her?'));
  if (f.metYeye && !f.comparedPhoto) lines.push(L('小李', '你爷爷说他有一张老照片想给你看。', 'nǐ yéye shuō tā yǒu yì zhāng lǎo zhàopiàn xiǎng gěi nǐ kàn.', 'Your grandpa says he has an old photo he wants to show you.'));
  if (lines.length) await api.say(lines);
}

export default {
  id: 'bund',
  name: { zh: '豫园 · 外滩', py: 'Yùyuán · Wàitān', en: 'Yu Garden · the Bund (night)' },
  music: 'bund',
  ambient: 'night',
  bikes: false, // the promenade is for walking
  grid,
  spawn: { x: 15, y: 19, dir: 'down' },
  // On the promenade, look out across the river at the Pudong skyline.
  cameraBias: (w) => (w.player.y >= 16 && w.player.x >= 19 ? 56 : 0),

  decals: [
    ...[1.3, 4.3, 7.3, 10.3, 13.3, 16.3].map((x) => ({ type: 'lantern', x, y: 7.9 })),
    { type: 'sign', x: 6.1, y: 8.15, w: 4.8, h: 0.7, bg: '#3a2d2a', border: P.gold },
    { type: 'sign', x: 13.2, y: 8.15, w: 3.6, h: 0.7, bg: '#b3261e', border: P.gold },
    { type: 'sign', x: 13.2, y: 17.08, w: 4.6, h: 0.72, bg: '#ffffff', border: P.steelDk },
    { type: 'roundel', x: 13.1, y: 18.05 },
    { type: 'sign', x: 16.35, y: 18.2, w: 0.6, h: 0.55, bg: '#b8a0d0', border: '#8a6fa8' },
    { type: 'sign', x: 20.6, y: 8.1, w: 7, h: 0.7, bg: '#2f3f66', border: P.gold },
    { type: 'sign', x: 45.6, y: 8.1, w: 7, h: 0.7, bg: '#2f5d4a', border: P.gold },
  ],
  labels: [
    { text: '黄师傅小笼包', x: 6.1, y: 8.15, w: 4.8, h: 0.7, color: P.gold },
    { text: '豫园', x: 13.2, y: 8.15, w: 3.6, h: 0.7, color: P.gold },
    { text: '豫园站', x: 13.25, y: 17.1, w: 4.5, h: 0.68, color: '#1c1622' },
    { text: '10', x: 16.35, y: 18.2, w: 0.6, h: 0.55, color: '#ffffff' },
    { text: '海关大楼 Custom House', x: 20.6, y: 8.1, w: 7, h: 0.7, color: P.gold },
    { text: '沙逊大厦 Sassoon House', x: 45.6, y: 8.1, w: 7, h: 0.7, color: P.gold },
  ],
  lights: [
    { x: 30.5, y: 34, r: 90, color: 'rgba(224,80,142,0.35)' },
    { x: 22.5, y: 34, r: 60, color: 'rgba(160,200,255,0.25)' },
    { x: 38.5, y: 33, r: 60, color: 'rgba(160,210,255,0.22)' },
    { x: 47.5, y: 32, r: 70, color: 'rgba(160,210,255,0.25)' },
    { x: 24.5, y: 5, r: 36, color: 'rgba(255,230,170,0.3)' },
    { x: 33, y: 7, r: 40, color: 'rgba(255,230,170,0.25)' },
    { x: 49.5, y: 6, r: 36, color: 'rgba(160,255,210,0.25)' },
  ],

  props: [
    { type: 'steamerStall', x: 7, y: 11, talkTo: 'chefHuang' },
    { type: 'planter', x: 1, y: 11 }, { type: 'planter', x: 16, y: 11, seed: 1 },
    { type: 'pavilion', x: 6, y: 22, examine: [{ text: '湖心亭 — the Mid-Lake Teahouse, reached by a zigzag bridge. Zigzags keep evil spirits away (they can only travel in straight lines).' }] },
    { type: 'magnolia', x: 18, y: 21, seed: 1 },
    { type: 'bench', x: 14, y: 23, examine: [{ text: 'A bench under red lanterns.' }] },
    { type: 'clockTower', x: 23, y: 7, examine: [{ text: 'The Custom House clock tower. Its bells have chimed over the Bund since 1927.' }] },
    { type: 'dome', x: 31, y: 7, examine: [{ text: 'A grand domed bank building from the 1920s.' }] },
    { type: 'greenPyramid', x: 48, y: 7, examine: [{ text: 'Sassoon House’s famous green copper pyramid roof.' }] },
    { type: 'streetSign', x: 21, y: 16, labels: [{ text: '中山东一路', x: 2, y: 2, w: 32, h: 8, color: '#ffffff' }] },
    ...[22, 29, 36, 43, 50].map((x) => ({ type: 'lamp', x, y: 17 })),
    ...[24, 31, 38, 45, 52].map((x) => ({ type: 'lamp', x, y: 24 })),
    {
      type: 'infoKiosk', x: 30, y: 18, talkTo: 'infoLady',
      labels: [{ text: '游客服务台', x: 12, y: 6, w: 32, h: 8, color: '#1d7068' }],
    },
    { type: 'bench', x: 27, y: 21 }, { type: 'bench', x: 41, y: 21 },
    { type: 'planter', x: 35, y: 23 }, { type: 'planter', x: 48, y: 23, seed: 1 },
    { type: 'glassTower', x: 8, y: 42, seed: 0 }, { type: 'glassTower', x: 13, y: 42, seed: 1 },
    { type: 'jinmao', x: 22, y: 42 },
    { type: 'pearlTower', x: 30, y: 42 },
    { type: 'swfc', x: 38, y: 42 },
    { type: 'shTower', x: 47, y: 42 },
    { type: 'glassTower', x: 52, y: 42, seed: 2 },
  ],

  npcs: [
    {
      id: 'friend_yy', char: 'friend', x: 17, y: 19, dir: 'left', name: '小李',
      when: (s) => !s.flags.ateXLB,
      talk: async (api) => {
        await api.say([L('小李', '我们去吃小笼包吧！黄师傅的店在那儿。', 'wǒmen qù chī xiǎolóngbāo ba! Huáng shīfu de diàn zài nàr.', 'Let’s go eat soup dumplings! Master Huang’s shop is over there (north, on the lane).')]);
      },
    },
    {
      id: 'chefHuang', char: 'chefHuang', x: 10, y: 11, dir: 'down', name: '黄师傅',
      talk: async (api, w, npc) => {
        const f = w.state.flags;
        if (f.knowsPhone && !f.gotPhone) {
          await api.say([L('黄师傅', '你来了！这是你朋友的手机吧？', 'nǐ lái le! zhè shì nǐ péngyou de shǒujī ba?', 'There you are! This is your friend’s phone, right?')]);
          for (;;) {
            const c = await api.choose(L('黄师傅', '手机是什么颜色的？', 'shǒujī shì shénme yánsè de?', 'What colour is the phone?'), ['是红色的。 · It’s red.', '是蓝色的。 · It’s blue.']);
            if (c === 0) break;
            await api.say([L('黄师傅', '蓝色的？这儿没有蓝色的手机……你再想一下。', 'lánsè de? zhèr méiyǒu lánsè de shǒujī… nǐ zài xiǎng yíxià.', 'Blue? There’s no blue phone here… think again. (What did 小李 say?)')]);
          }
          await api.say([L('黄师傅', '对！给你。以后小心一点！', 'duì! gěi nǐ. yǐhòu xiǎoxīn yìdiǎn!', 'Right! Here you go. Be a bit more careful next time!')]);
          api.flag('gotPhone');
          api.toast({ icon: '📱', text: 'Got 小李’s red phone! Bring it back to 小李 on the Bund.' });
          return;
        }
        if (f.ateXLB) {
          await api.say([L('黄师傅', '还想吃吗？', 'hái xiǎng chī ma?', 'Hungry for more?')]);
          if (await again(api, 'Practice ordering soup dumplings again?') === 0) await api.encounter('eat_xiaolongbao', npc);
          return;
        }
        const r = await api.encounter('eat_xiaolongbao', npc);
        if (r.success) {
          await api.say([
            L('小李', '太好吃了！我们去外滩看夜景吧！', 'tài hǎochī le! wǒmen qù Wàitān kàn yèjǐng ba!', 'So good! Let’s go see the Bund lit up!'),
            L('小李', '外滩在东边，走路十分钟。', 'Wàitān zài dōngbian, zǒulù shí fēnzhōng.', 'The Bund is to the east — a ten-minute walk.'),
            { text: '小李 heads to the Bund promenade. Follow the lane east.' },
          ]);
        }
      },
    },
    {
      id: 'bazaar', char: 'auntie2', x: 4, y: 13, dir: 'down', name: 'Shopkeeper', wander: 1,
      lines: [L('Shopkeeper', '豫园有四百多年的历史！', 'Yùyuán yǒu sìbǎi duō nián de lìshǐ!', 'Yu Garden is over four hundred years old!')],
    },
    {
      id: 'teafan', char: 'tourist3', x: 18, y: 23, dir: 'up', name: 'Tourist',
      lines: [L('Tourist', '湖心亭的茶很有名！', 'húxīntíng de chá hěn yǒumíng!', 'The tea at the Mid-Lake Teahouse is famous!')],
    },
    {
      id: 'infoLady', char: 'infoLady', x: 33, y: 18, dir: 'down', name: '服务台',
      talk: async (api, w, npc) => {
        const f = w.state.flags;
        if (f.knowsPhone) {
          await api.say([L('服务台', '手机在豫园的小笼包店，快去吧！', 'shǒujī zài Yùyuán de xiǎolóngbāo diàn, kuài qù ba!', 'The phone is at the dumpling shop in Yu Garden — hurry!')]);
          if (await again(api, 'Practice this conversation again?') === 0) await api.encounter('find_phone', npc);
          return;
        }
        if (!f.phoneLost) {
          await api.say([L('服务台', '晚上好！欢迎来外滩！', 'wǎnshang hǎo! huānyíng lái Wàitān!', 'Good evening! Welcome to the Bund!')]);
          return;
        }
        await api.encounter('find_phone', npc);
      },
    },
    {
      id: 'friend_bund', char: 'friend', x: 40, y: 24, dir: 'down', name: '小李',
      when: (s) => Boolean(s.flags.ateXLB),
      talk: async (api, w) => {
        const f = w.state.flags;
        if (!f.phoneLost) return phoneLost(api);
        if (!f.gotPhone) {
          await api.say([f.knowsPhone
            ? L('小李', '手机在小笼包店？太好了！你可以帮我去拿吗？', 'shǒujī zài xiǎolóngbāo diàn? tài hǎo le! nǐ kěyǐ bāng wǒ qù ná ma?', 'It’s at the dumpling shop? Great! Could you go get it for me?')
            : L('小李', '我很着急！你去游客服务台问问吧！', 'wǒ hěn zháojí! nǐ qù yóukè fúwùtái wènwen ba!', 'I’m so worried! Please ask at the tourist info desk!')]);
          return;
        }
        if (!f.stage3Done) return finale(api, w);
        if (nextStageReady(w.state) !== 4) {
          await api.say([L('小李', '外滩的夜景真漂亮！', 'Wàitān de yèjǐng zhēn piàoliang!', 'The Bund at night is so beautiful!')]);
          await remindChapter3(api, w);
          return;
        }
        await api.say([L('小李', '外滩的夜景真漂亮！明天是你的最后一天……', 'Wàitān de yèjǐng zhēn piàoliang! míngtiān shì nǐ de zuìhòu yì tiān…', 'The Bund at night is so beautiful! Tomorrow is your last day…')]);
        const c = await api.choose({ text: 'What now?' }, ['开始第四天 · Start Stage 4', 'Keep exploring']);
        if (c === 0) await startNextStage(api, w);
      },
    },
    {
      id: 'musician', char: 'baller2', x: 37, y: 19, dir: 'down', name: 'Musician', emote: '♪',
      lines: [L('Musician', '外滩的晚上最漂亮！', 'Wàitān de wǎnshang zuì piàoliang!', 'The Bund is at its most beautiful at night!')],
    },
    {
      id: 'stroller', char: 'tourist', x: 46, y: 22, dir: 'down', name: 'Tourist', wander: 1,
      lines: [L('Tourist', '对面是陆家嘴！东方明珠很漂亮！', 'duìmiàn shì Lùjiāzuǐ! Dōngfāng Míngzhū hěn piàoliang!', 'Across the river is Lujiazui! The Oriental Pearl is gorgeous!')],
    },
    {
      id: 'couple', char: 'commuter2', x: 25, y: 20, dir: 'right', name: 'Local',
      lines: [L('Local', '我每天晚上在这儿走路。', 'wǒ měitiān wǎnshang zài zhèr zǒulù.', 'I walk here every evening.')],
    },
  ],

  warps: [{ x: 15, y: 18, script: (api, w) => enterStation(api, w, 'yuyuan') }],

  examineTiles: {
    n: [L('Sign', '豫园商城', 'Yùyuán shāngchéng', 'Yu Garden Bazaar')],
    y: [{ text: 'Warm light through carved lattice windows. Someone is folding dumplings.' }],
    j: [{ text: 'Granite facades from the 1920s — banks, trading houses, hotels.' }],
    7: [{ text: 'Tall arched windows glowing gold.' }],
    1: [{ text: 'Heavy bronze doors, closed for the night.' }],
    i: [L('You', '对面是陆家嘴！', 'duìmiàn shì Lùjiāzuǐ!', 'Lujiazui is right across the river!')],
    w: [L('Sign', '黄浦江', 'Huángpǔ Jiāng', 'The Huangpu River')],
    o: [{ text: 'The pond around the Mid-Lake Teahouse. Fat koi drift by.' }],
    M: [L('Sign', '豫园站', 'Yùyuán zhàn', 'Yu Garden Station')],
    m: [L('Sign', '豫园站', 'Yùyuán zhàn', 'Yu Garden Station')],
  },

  onEnter(world, api) {
    const f0 = world.state.flags;
    if (f0.yeyePhoto && !f0.comparedPhoto && !f0.yeyeAtBund) {
      api.flag('yeyeAtBund');
      world.run(() => api.say([
        L('爷爷', '到了！这就是外滩……和以前一样漂亮。', 'dào le! zhè jiù shì Wàitān… hé yǐqián yíyàng piàoliang.', 'Here we are! The Bund… as beautiful as ever.'),
        { text: 'New objective: walk 爷爷 east to the riverside promenade, then talk to him to compare his photo with the view.' },
      ]));
    }
    if (!world.state.flags.stage3) api.flag('stage3');
    if (world.state.flags.s3AtYuyuan) return;
    api.flag('s3AtYuyuan');
    world.run(async () => {
      await api.wait(400);
      await api.say([
        L('小李', '到了！这是豫园。', 'dào le! zhè shì Yùyuán.', 'We’re here! This is Yu Garden.'),
        L('小李', '我们先去吃小笼包，然后去外滩看夜景！', 'wǒmen xiān qù chī xiǎolóngbāo, ránhòu qù Wàitān kàn yèjǐng!', 'First soup dumplings, then the Bund at night!'),
        { text: 'New objective: eat 小笼包 at Master Huang’s stall on the bazaar lane (north).' },
      ]);
    });
  },
};
