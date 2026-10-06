// Stage 2 exterior: Xintiandi & the former French Concession (法租界).
// 太仓路 runs east–west past villas, a café, a bank and the 饭馆; 马当路 runs
// south past Grandpa Chen to 复兴中路, the 新天地站 exit and 复兴公园.
// Its layout matches Grandpa Chen's directions: north up 马当路, right at the
// junction, the restaurant is next to the bank.

import { createGrid } from './mapBuilder.js';
import { chapterDone, nextStageReady } from '../../core/gameState.js';
import { startNextStage } from '../../story/chapter.js';
import { enterStation } from './metroStations.js';
import { P } from '../../assets/palette.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });

function villaFacade(g, x0, x1, y0, doorX) {
  for (let x = x0; x <= x1; x++) {
    g.set(x, y0, x % 2 ? 'B' : 'A');
    g.set(x, y0 + 1, 'A');
    g.set(x, y0 + 2, x === doorX ? 'D' : x % 2 ? 'B' : 'A');
  }
}

function shikumenFacade(g, x0, x1, y0, doors, rows = 2) {
  for (let x = x0; x <= x1; x++) {
    const door = doors.includes(x);
    if (rows === 3) g.set(x, y0, x % 2 ? 'W' : 'b');
    const top = y0 + rows - 2;
    g.set(x, top, door ? 'd' : x % 3 === 1 ? 'W' : 'b');
    g.set(x, top + 1, door ? 'D' : x % 3 === 0 ? 'W' : 'b');
  }
}

function grid() {
  const g = createGrid(48, 46, ',');

  // ---- north side of 太仓路 (rows 0–7): villa · café · shikumen · bank · 饭馆 · villa
  g.fill(0, 0, 9, 5, 'Q');
  villaFacade(g, 0, 8, 5, 4);
  g.fill(9, 0, 7, 5, 'U');
  g.fill(9, 5, 7, 1, 'c');
  g.str(9, 6, 'cLLcLLc');
  g.str(9, 7, 'cLLcLLc');
  g.fill(16, 0, 11, 5, 'R');
  shikumenFacade(g, 16, 26, 5, [18, 24], 3);
  g.fill(27, 0, 7, 5, 'U');
  g.fill(27, 5, 7, 3, 'j');
  g.set(30, 7, '1');
  g.fill(34, 0, 8, 5, 'Q');
  g.fill(34, 5, 8, 1, 'n');
  g.str(34, 6, 'nyynnyyn');
  g.str(34, 7, 'nyynpyyn');
  g.fill(42, 0, 6, 5, 'Q');
  villaFacade(g, 42, 47, 5, 44);

  // ---- 太仓路 (rows 8–11)
  g.fill(0, 8, 48, 1, '.');
  g.fill(0, 9, 48, 2, '3');
  g.fill(0, 11, 48, 1, '.');

  // ---- west block: a walled garden villa (x0–20, rows 12–27)
  g.fill(0, 12, 21, 1, 'h');
  g.fill(1, 13, 19, 14, 'g');
  g.fill(0, 13, 1, 15, 'h');
  g.fill(20, 13, 1, 15, 'h');
  g.fill(3, 14, 11, 4, 'Q');
  villaFacade(g, 3, 13, 18, 8);
  g.fill(8, 21, 1, 6, ',');
  g.fill(2, 22, 4, 2, 'F');
  g.fill(11, 22, 3, 2, 'F');
  g.fill(0, 27, 15, 1, 'h');
  g.set(8, 27, ',');
  // metro exit 新天地站
  g.fill(15, 25, 5, 2, 'M');
  g.str(15, 27, 'mmsmm');

  // ---- 马当路 (x21–27, rows 12–27)
  g.fill(21, 12, 1, 16, '.');
  g.fill(22, 12, 5, 16, '3');
  g.fill(27, 12, 1, 16, '.');

  // ---- east block: Xintiandi shikumen lane (x28–47, rows 12–27)
  g.fill(28, 12, 20, 3, 'R');
  shikumenFacade(g, 28, 47, 15, [31, 37, 43]);
  g.fill(28, 17, 19, 4, '3');
  g.fill(47, 17, 1, 4, 'h');
  g.fill(28, 21, 20, 4, 'R');
  shikumenFacade(g, 28, 47, 25, [33, 40, 46]);
  g.fill(28, 27, 20, 1, '.');

  // ---- 复兴中路 (rows 28–32)
  g.fill(0, 28, 48, 1, '.');
  g.fill(0, 29, 48, 1, 'r');
  g.fill(0, 30, 48, 1, ':');
  g.fill(0, 31, 48, 1, 'r');
  g.fill(23, 29, 3, 3, 'z');
  g.fill(0, 32, 48, 1, '.');

  // ---- 复兴公园 Fuxing Park (rows 33–45)
  g.fill(0, 33, 48, 1, 'h');
  g.fill(21, 33, 7, 1, ',');
  g.fill(0, 34, 1, 12, 'h');
  g.fill(47, 34, 1, 12, 'h');
  g.fill(0, 45, 48, 1, 'h');
  g.fill(1, 34, 46, 11, 'g');
  g.fill(21, 34, 7, 11, ',');
  g.fill(12, 38, 9, 6, ',');
  g.fill(2, 35, 9, 9, 'o');
  g.fill(3, 36, 7, 7, 'w');
  g.fill(2, 39, 9, 1, 'k');
  g.fill(13, 35, 3, 1, 'F');
  g.fill(17, 35, 3, 1, 'F');
  g.fill(28, 42, 2, 2, 'F');
  g.fill(31, 35, 13, 10, 'x');
  g.fill(32, 36, 11, 8, 'a');
  g.fill(32, 35, 2, 1, 'a');
  return g.toStrings();
}

async function finishStage2(api, world) {
  const f = world.state.flags;
  if (!f.hadLunch || !f.playedBall || f.stage2Done) return;
  await api.say([
    L('小李', '你打篮球打得很好！', 'nǐ dǎ lánqiú dǎ de hěn hǎo!', 'You play basketball really well!'),
    L('小李', '今天很开心！谢谢你！', 'jīntiān hěn kāixīn! xièxie nǐ!', 'Today was so much fun! Thank you!'),
  ]);
  api.flag('stage2Done');
  await remindChapter2(api, world);
}

// What's still open in the HSK 2 chapter (丽丽 / 爷爷), from 小李.
async function remindChapter2(api, world) {
  const f = world.state.flags;
  if (chapterDone(world.state, 2)) return;
  const lines = [];
  if (f.metLili && !f.liliFound) lines.push(L('小李', '对了，丽丽说她迷路了！你看看手机，给她打个电话吧。', 'duì le, Lìli shuō tā mílù le! nǐ kànkan shǒujī, gěi tā dǎ ge diànhuà ba.', 'Oh — Lili says she’s lost! Check your phone and give her a call.'));
  if (f.metYeye && !f.yeyeBetter) lines.push(L('小李', '你爷爷怎么样？你有空去老西门看看他吧。', 'nǐ yéye zěnmeyàng? nǐ yǒu kòng qù Lǎo Xīmén kànkan tā ba.', 'How’s your grandpa? Pop over to Laoximen when you have time.'));
  if (lines.length) await api.say(lines);
}

const again = (api, prompt) => api.choose({ text: prompt }, ['再来一次 · Again', '不用了 · No thanks']);

export default {
  id: 'frenchConcession',
  name: { zh: '新天地 · 法租界', py: 'Xīntiāndì · Fǎzūjiè', en: 'Xintiandi · French Concession' },
  music: 'concession',
  ambient: 'day',
  grid,
  spawn: { x: 17, y: 28, dir: 'down' },

  decals: [
    { type: 'sign', x: 9.5, y: 5.1, w: 6, h: 0.7, bg: '#244a3a', border: P.gold },
    { type: 'awning', x: 9, y: 5.85, w: 7, colors: ['#2f5d4a', '#f1ece2'] },
    { type: 'sign', x: 27.6, y: 5.12, w: 5.8, h: 0.72, bg: '#2f3f66', border: P.gold },
    { type: 'sign', x: 35, y: 5.1, w: 6, h: 0.75, bg: '#b3261e', border: '#5b3620' },
    { type: 'lantern', x: 34.3, y: 5.0 },
    { type: 'lantern', x: 41.1, y: 5.0 },
    { type: 'sign', x: 28.2, y: 15.1, w: 2.6, h: 0.7, bg: '#3a2d3a', border: P.gold },
    { type: 'lantern', x: 34.4, y: 15.0 },
    { type: 'lantern', x: 40.4, y: 15.0 },
    { type: 'lantern', x: 45.4, y: 15.0 },
    { type: 'sign', x: 15.2, y: 26.08, w: 4.6, h: 0.72, bg: '#ffffff', border: P.steelDk },
    { type: 'roundel', x: 15.1, y: 27.05 },
    { type: 'sign', x: 18.3, y: 27.2, w: 0.62, h: 0.55, bg: '#b8a0d0', border: '#8a6fa8' },
    { type: 'sign', x: 28.25, y: 33.12, w: 4.5, h: 0.72, bg: '#2f5d4a', border: P.gold },
    { type: 'court', x: 32, y: 36, w: 11, h: 8 },
  ],
  labels: [
    { text: '咖啡店 Café', x: 9.5, y: 5.1, w: 6, h: 0.7, color: P.gold },
    { text: '银行 BANK', x: 27.6, y: 5.12, w: 5.8, h: 0.72, color: P.gold },
    { text: '饭馆', x: 35, y: 5.1, w: 6, h: 0.75, color: P.gold },
    { text: '新天地', x: 28.2, y: 15.1, w: 2.6, h: 0.7, color: P.gold },
    { text: '新天地站', x: 15.25, y: 26.1, w: 4.5, h: 0.68, color: '#1c1622' },
    { text: '10', x: 18.3, y: 27.2, w: 0.62, h: 0.55, color: '#ffffff' },
    { text: '复兴公园 Fuxing Park', x: 28.25, y: 33.12, w: 4.5, h: 0.72, color: '#ffffff' },
  ],

  props: [
    { type: 'coffeeCart', x: 10, y: 8, talkTo: 'barista' },
    { type: 'lamp', x: 1, y: 8 }, { type: 'lamp', x: 16, y: 8 }, { type: 'lamp', x: 26, y: 8 },
    { type: 'lamp', x: 33, y: 8 }, { type: 'lamp', x: 46, y: 8 },
    { type: 'planeTree', x: 3, y: 11, seed: 0 }, { type: 'planeTree', x: 17, y: 11, seed: 1 },
    { type: 'planeTree', x: 32, y: 11, seed: 2 }, { type: 'planeTree', x: 43, y: 11, seed: 3 },
    { type: 'streetSign', x: 20, y: 11, labels: [{ text: '太仓路', x: 2, y: 2, w: 32, h: 8, color: '#ffffff' }] },
    { type: 'magnolia', x: 2, y: 15, seed: 0 }, { type: 'magnolia', x: 17, y: 17, seed: 1 }, { type: 'magnolia', x: 16, y: 22, seed: 2 },
    { type: 'planeTree', x: 21, y: 15, seed: 1 }, { type: 'planeTree', x: 21, y: 19, seed: 2 }, { type: 'planeTree', x: 21, y: 23, seed: 3 },
    { type: 'planeTree', x: 27, y: 15, seed: 0 }, { type: 'planeTree', x: 27, y: 23, seed: 2 },
    { type: 'birdcage', x: 27, y: 19, examine: [{ text: 'A songbird in a bamboo cage. Taking your bird for a walk is an old Shanghai pastime.' }] },
    { type: 'parasolTable', x: 30, y: 18, seed: 0 }, { type: 'parasolTable', x: 35, y: 18, seed: 1 }, { type: 'parasolTable', x: 40, y: 18, seed: 0 },
    { type: 'planter', x: 45, y: 17 }, { type: 'planter', x: 45, y: 20, seed: 1 },
    { type: 'streetSign', x: 28, y: 27, labels: [{ text: '马当路', x: 2, y: 2, w: 32, h: 8, color: '#ffffff' }] },
    { type: 'bike', x: 12, y: 28, seed: 0 }, { type: 'bike', x: 13, y: 28, seed: 1 },
    { type: 'lamp', x: 4, y: 28 }, { type: 'lamp', x: 31, y: 28 }, { type: 'lamp', x: 41, y: 28 },
    { type: 'planeTree', x: 5, y: 32, seed: 0 }, { type: 'planeTree', x: 14, y: 32, seed: 1 },
    { type: 'planeTree', x: 33, y: 32, seed: 2 }, { type: 'planeTree', x: 42, y: 32, seed: 3 },
    { type: 'streetSign', x: 20, y: 32, labels: [{ text: '复兴中路', x: 2, y: 2, w: 32, h: 8, color: '#ffffff' }] },
    { type: 'gatePillar', x: 21, y: 33 }, { type: 'gatePillar', x: 27, y: 33 },
    { type: 'pavilion', x: 14, y: 37, examine: [{ text: 'A little pavilion (亭子 tíngzi) with red columns and upturned eaves.' }] },
    { type: 'planeTree', x: 21, y: 37, seed: 0 }, { type: 'planeTree', x: 27, y: 37, seed: 1 },
    { type: 'planeTree', x: 21, y: 42, seed: 2 }, { type: 'planeTree', x: 27, y: 42, seed: 3 },
    { type: 'magnolia', x: 29, y: 39, seed: 1 }, { type: 'magnolia', x: 45, y: 36, seed: 2 }, { type: 'magnolia', x: 45, y: 41, seed: 0 },
    { type: 'bench', x: 23, y: 44, examine: [{ text: 'A park bench under the plane trees.' }] },
    { type: 'hoopN', x: 37, y: 36 }, { type: 'hoopS', x: 37, y: 43 },
  ],
  pigeons: [[24, 36], [25, 40], [22, 39], [9, 28]],

  npcs: [
    {
      id: 'friend_exit', char: 'friend', x: 19, y: 28, dir: 'left', name: '小李',
      when: (s) => !s.flags.knowsRestaurant,
      talk: async (api) => {
        await api.say([L('小李', '你问问那个爷爷吧！他在马当路。', 'nǐ wènwen nàge yéye ba! tā zài Mǎdāng Lù.', 'Go ask that grandpa! He’s on Madang Road (north).')]);
      },
    },
    {
      id: 'grandpa', char: 'grandpa', x: 26, y: 19, dir: 'down', name: '陈爷爷',
      talk: async (api, w, npc) => {
        if (w.state.flags.knowsRestaurant) {
          await api.say([L('陈爷爷', '饭馆在银行旁边。慢走！', 'fànguǎn zài yínháng pángbiān. màn zǒu!', 'The restaurant is next to the bank. Take care!')]);
          if (await again(api, 'Practice asking for directions again?') === 0) await api.encounter('ask_directions', npc);
          return;
        }
        await api.encounter('ask_directions', npc);
      },
    },
    {
      id: 'barista', char: 'barista', x: 13, y: 8, dir: 'down', name: '咖啡师',
      talk: async (api, w, npc) => {
        if (w.state.flags.gotCoffee) {
          await api.say([L('咖啡师', '还要一杯吗？', 'hái yào yì bēi ma?', 'Another cup?')]);
          if (await again(api, 'Practice ordering coffee again?') === 0) await api.encounter('buy_coffee', npc);
          return;
        }
        await api.encounter('buy_coffee', npc);
      },
    },
    {
      id: 'tourist', char: 'tourist', x: 32, y: 19, dir: 'left', name: 'Tourist', wander: 1,
      lines: [L('Tourist', '新天地很漂亮！我很喜欢这儿。', 'Xīntiāndì hěn piàoliang! wǒ hěn xǐhuan zhèr.', 'Xintiandi is so pretty! I really like it here.')],
    },
    {
      id: 'diner', char: 'commuter2', x: 37, y: 19, dir: 'up', name: 'Café guest',
      lines: [L('Café guest', '这儿的咖啡很好喝，可是很贵。', 'zhèr de kāfēi hěn hǎohē, kěshì hěn guì.', 'The coffee here is great — but expensive.')],
    },
    { id: 'dancer1', char: 'granny', x: 14, y: 40, dir: 'down', name: 'Auntie', dance: true, emote: '♪', phase: 0,
      lines: [L('Auntie', '我们每天在这儿跳舞！', 'wǒmen měitiān zài zhèr tiàowǔ!', 'We dance here every day!'), { text: 'Square dancing (广场舞) — Shanghai’s favourite park workout.' }] },
    { id: 'dancer2', char: 'auntie', x: 16, y: 40, dir: 'down', name: 'Auntie', dance: true, emote: '♪', phase: 0.15,
      lines: [L('Auntie', '你也来跳吧！', 'nǐ yě lái tiào ba!', 'Come dance with us!')] },
    { id: 'dancer3', char: 'auntie2', x: 18, y: 40, dir: 'down', name: 'Auntie', dance: true, emote: '♪', phase: 0.3,
      lines: [L('Auntie', '运动很好！', 'yùndòng hěn hǎo!', 'Exercise is good for you!')] },
    {
      id: 'captain', char: 'captain', x: 35, y: 39, dir: 'left', name: '大伟',
      talk: async (api, w, npc) => {
        if (w.state.flags.playedBall) {
          await api.say([L('大伟', '明天见！', 'míngtiān jiàn!', 'See you tomorrow!')]);
          if (await again(api, 'Shoot some more hoops with Da Wei?') === 0) await api.encounter('play_ball', npc);
          await finishStage2(api, w);
          return;
        }
        const r = await api.encounter('play_ball', npc);
        if (r.success) {
          if (w.state.flags.hadLunch) await finishStage2(api, w);
          else await api.say([{ text: 'Great game! Now go find 小李 — you two still need lunch.' }]);
        }
      },
    },
    { id: 'baller1', char: 'baller1', x: 39, y: 41, dir: 'left', name: 'Basketball player', wander: 2,
      lines: [L('Basketball player', '大伟打得很好！', 'Dà Wěi dǎ de hěn hǎo!', 'Da Wei plays really well!')] },
    { id: 'baller2', char: 'baller2', x: 36, y: 42, dir: 'up', name: 'Basketball player', wander: 1,
      lines: [L('Basketball player', '我很累，可是很开心！', 'wǒ hěn lèi, kěshì hěn kāixīn!', 'I’m tired, but I’m having fun!')] },
    {
      id: 'friend_park', char: 'friend', x: 29, y: 36, dir: 'right', name: '小李',
      when: (s) => Boolean(s.flags.hadLunch),
      talk: async (api, w) => {
        const f = w.state.flags;
        if (!f.playedBall) {
          await api.say([L('小李', '大伟在那儿！我们跟他们一起打篮球吧！', 'Dà Wěi zài nàr! wǒmen gēn tāmen yìqǐ dǎ lánqiú ba!', 'Da Wei’s over there! Let’s play basketball with them!')]);
          return;
        }
        if (!f.stage2Done) {
          await finishStage2(api, w);
          return;
        }
        if (nextStageReady(w.state) !== 3) {
          await api.say([L('小李', '今天很开心！', 'jīntiān hěn kāixīn!', 'Today was so much fun!')]);
          await remindChapter2(api, w);
          return;
        }
        await api.say([L('小李', '今天很开心！明天我们去静安寺吧！', 'jīntiān hěn kāixīn! míngtiān wǒmen qù Jìng’ān Sì ba!', 'Today was so much fun! Tomorrow let’s go to Jing’an Temple!')]);
        const c = await api.choose({ text: 'What now?' }, ['好！去静安寺 · Start Stage 3', 'Keep exploring']);
        if (c === 0) await startNextStage(api, w);
      },
    },
  ],

  warps: [
    { x: 38, y: 7, to: 'restaurant', tx: 7, ty: 10, dir: 'up', style: 'fade' },
    { x: 17, y: 27, script: (api, w) => enterStation(api, w, 'xintiandi') },
  ],

  examineTiles: {
    A: [{ text: 'A 1930s garden villa (洋房). The French Concession is famous for them.' }],
    B: [{ text: 'Green shutters and white window frames — classic French Concession style.' }],
    c: [L('Sign', '咖啡店', 'kāfēidiàn', 'Café')],
    L: [{ text: 'Warm light, the hiss of an espresso machine. The barista is serving outside at the cart.' }],
    j: [L('Sign', '银行 · 今天不开门', 'yínháng · jīntiān bù kāimén', 'Bank · closed today')],
    1: [L('Sign', '银行 · 今天不开门', 'yínháng · jīntiān bù kāimén', 'Bank · closed today')],
    n: [L('Sign', '饭馆', 'fànguǎn', 'Restaurant')],
    y: [{ text: 'Through the lattice window: steaming bowls of noodles. Your stomach rumbles.' }],
    D: [{ text: 'A carved stone doorway. Someone’s home — best not to knock.' }],
    W: [{ text: 'Shikumen windows. Somebody is practising the piano upstairs.' }],
    w: [{ text: 'Koi circle lazily in the pond.' }],
    o: [{ text: 'Koi circle lazily in the pond.' }],
    F: [{ text: 'Roses — Fuxing Park’s rose garden.' }],
    m: [L('Sign', '新天地站', 'Xīntiāndì zhàn', 'Xintiandi Station')],
    M: [L('Sign', '新天地站', 'Xīntiāndì zhàn', 'Xintiandi Station')],
  },

  onEnter(world, api) {
    if (!world.state.flags.stage2) api.flag('stage2');
    if (world.state.flags.s2Met) return;
    world.run(async () => {
      await api.wait(400);
      await api.say([
        L('小李', '你来了！', 'nǐ lái le!', 'You’re here!'),
        L('小李', '我饿了！我们去饭馆吃饭吧。', 'wǒ è le! wǒmen qù fànguǎn chī fàn ba.', 'I’m hungry! Let’s go eat at a restaurant.'),
        L('小李', '饭馆在哪儿？我不知道……', 'fànguǎn zài nǎr? wǒ bù zhīdào…', 'But where is the restaurant? I don’t know…'),
        L('小李', '你问问别人吧！那个爷爷可能知道。', 'nǐ wènwen biérén ba! nàge yéye kěnéng zhīdào.', 'Why don’t you ask someone? That grandpa up the road might know.'),
        { text: 'New objective: ask a local where the 饭馆 (restaurant) is. Grandpa Chen is north, up 马当路.' },
      ]);
      api.flag('s2Met');
    });
  },

  finishStage2,
};
