// Stage 1 exterior: People's Square (人民广场). Shikumen lane houses, a
// noodle shop and a convenience store line the north side of the road; the
// park holds the Metro Line 2 entrance, a fountain and a basketball court.

import { createGrid } from './mapBuilder.js';
import { rackUse, bikeWorkerTalk } from '../bikes.js';
import { enterStation } from './metroStations.js';
import { P } from '../../assets/palette.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });

function grid() {
  const g = createGrid(44, 34, ',');
  // north buildings (rows 0–4)
  g.fill(0, 0, 19, 3, 'R');
  for (let x = 0; x < 19; x++) {
    const m = x % 6;
    g.set(x, 3, m === 3 ? 'd' : m === 1 || m === 5 ? 'W' : 'b');
    g.set(x, 4, m === 3 ? 'D' : m === 1 ? 'W' : 'b');
  }
  g.fill(19, 0, 9, 3, 'Q');
  g.str(19, 3, 'nyynnnyyn');
  g.str(19, 4, 'nyynNnyyn');
  g.fill(28, 0, 2, 3, 'R');
  g.str(28, 3, 'bW');
  g.str(28, 4, 'bb');
  g.fill(30, 0, 10, 3, 'U');
  g.fill(30, 3, 10, 1, 'v');
  g.str(30, 4, 'VVVVEVVVVV');
  g.fill(40, 0, 4, 3, 'R');
  g.str(40, 3, 'bdbW');
  g.str(40, 4, 'bDbb');

  // sidewalks + road
  g.fill(0, 5, 44, 1, '.');
  g.fill(0, 6, 44, 1, 't');
  g.fill(0, 7, 44, 1, '.');
  g.fill(0, 8, 44, 1, 'r');
  g.fill(0, 9, 44, 1, ':');
  g.fill(0, 10, 44, 1, '-');
  g.fill(0, 11, 44, 1, 'r');
  g.fill(0, 12, 44, 1, ':');
  for (const x0 of [14, 35]) g.fill(x0, 8, 3, 5, 'z');
  g.fill(0, 13, 44, 1, '.');
  g.fill(0, 14, 44, 1, 't');
  g.fill(0, 15, 44, 1, '.');

  // park
  g.fill(0, 16, 44, 1, 'h');
  for (const [x, w] of [[14, 3], [21, 2], [35, 3]]) g.fill(x, 16, w, 1, ',');
  g.fill(3, 16, 5, 2, 'M');
  g.str(3, 18, 'mmsmm');
  g.fill(0, 17, 1, 17, 'h');
  g.fill(43, 17, 1, 17, 'h');
  g.fill(0, 33, 44, 1, 'h');

  g.fill(1, 21, 11, 5, 'g');
  g.fill(4, 22, 5, 2, 'F');
  g.fill(1, 28, 11, 5, 'g');
  g.fill(5, 29, 3, 1, 'F');

  g.str(20, 22, 'ooooo');
  for (let y = 23; y <= 25; y++) g.str(19, y, 'owwwwwo');
  g.str(20, 26, 'ooooo');

  g.fill(30, 17, 13, 2, 'g');
  g.fill(30, 19, 13, 14, 'x');
  g.fill(31, 20, 11, 12, 'a');
  g.fill(31, 19, 2, 1, 'a');
  return g.toStrings();
}

export default {
  id: 'peoplesSquare',
  name: { zh: '人民广场', py: 'Rénmín Guǎngchǎng', en: 'People’s Square' },
  music: 'street',
  ambient: 'day',
  grid,
  spawn: { x: 14, y: 20, dir: 'up' },

  decals: [
    { type: 'court', x: 31, y: 20, w: 11, h: 12 },
    { type: 'sign', x: 3.2, y: 17.08, w: 4.6, h: 0.72, bg: '#ffffff', border: P.steelDk },
    { type: 'roundel', x: 3.1, y: 18.05 },
    { type: 'sign', x: 6.35, y: 18.2, w: 0.5, h: 0.55, bg: P.line2, border: P.line2Dk },
    { type: 'sign', x: 21.7, y: 3.08, w: 2.6, h: 0.72, bg: '#b3261e', border: '#5b3620' },
    { type: 'lantern', x: 20.3, y: 3.0 },
    { type: 'lantern', x: 26.3, y: 3.0 },
    { type: 'sign', x: 31.2, y: 3.05, w: 4.2, h: 0.55, bg: '#ffffff', border: '#ffffff' },
  ],
  labels: [
    { text: '人民广场站', x: 3.25, y: 17.1, w: 4.5, h: 0.68, color: '#1c1622' },
    { text: '2', x: 6.35, y: 18.2, w: 0.5, h: 0.55, color: '#ffffff' },
    { text: '面馆', x: 21.7, y: 3.08, w: 2.6, h: 0.72, color: '#f2c14e' },
    { text: '便利店 24h', x: 31.2, y: 3.05, w: 4.2, h: 0.55, color: P.tealDk },
  ],

  props: [
    { type: 'bikeRack', x: 7, y: 20, label: 'Ride', use: rackUse },
    { type: 'fruitStall', x: 6, y: 5, talkTo: 'vendor' },
    { type: 'bike', x: 11, y: 5, seed: 0, examine: [{ text: 'Shared bikes (共享单车). You’d need an app to unlock one.' }] },
    { type: 'bike', x: 12, y: 5, seed: 1, examine: [{ text: 'Shared bikes (共享单车). You’d need an app to unlock one.' }] },
    { type: 'bike', x: 13, y: 5, seed: 0, examine: [{ text: 'Shared bikes (共享单车). You’d need an app to unlock one.' }] },
    { type: 'bins', x: 28, y: 5, examine: [{ text: 'Shanghai sorts its rubbish: dry, wet, recyclable and hazardous. Very strictly.' }] },
    { type: 'lamp', x: 3, y: 7 }, { type: 'lamp', x: 19, y: 7 }, { type: 'lamp', x: 29, y: 7 }, { type: 'lamp', x: 42, y: 7 },
    // North-curb trees sit where their canopies don't hide the vendor/chef.
    { type: 'planeTree', x: 1, y: 7, seed: 0 }, { type: 'planeTree', x: 21, y: 7, seed: 1 },
    { type: 'planeTree', x: 32, y: 7, seed: 2 }, { type: 'planeTree', x: 40, y: 7, seed: 3 },
    { type: 'planeTree', x: 1, y: 13, seed: 1 }, { type: 'planeTree', x: 11, y: 13, seed: 2 },
    { type: 'planeTree', x: 26, y: 13, seed: 3 }, { type: 'planeTree', x: 32, y: 13, seed: 0 }, { type: 'planeTree', x: 41, y: 13, seed: 1 },
    { type: 'lamp', x: 7, y: 13 }, { type: 'lamp', x: 19, y: 13 }, { type: 'lamp', x: 29, y: 13 }, { type: 'lamp', x: 38, y: 13 },
    {
      type: 'metroTotem', x: 9, y: 15,
      examine: [
        { speaker: 'Sign', zh: '地铁 · 人民广场站', py: 'dìtiě · Rénmín Guǎngchǎng zhàn', en: 'Metro · People’s Square Station' },
        { text: 'Lines 1, 2 and 8 meet here. The entrance is just behind this sign — walk around to the stairs.' },
      ],
    },
    { type: 'bench', x: 24, y: 15, examine: [{ text: 'A bench. A pigeon eyes you hopefully.' }] },
    { type: 'magnolia', x: 2, y: 24, seed: 0 }, { type: 'magnolia', x: 10, y: 22, seed: 1 },
    { type: 'planeTree', x: 12, y: 18, seed: 2 }, { type: 'planeTree', x: 28, y: 18, seed: 3 },
    { type: 'planeTree', x: 3, y: 31, seed: 0 }, { type: 'planeTree', x: 9, y: 31, seed: 1 },
    { type: 'planeTree', x: 28, y: 31, seed: 2 }, { type: 'planeTree', x: 13, y: 31, seed: 3 },
    { type: 'bench', x: 16, y: 28, examine: [{ text: 'A bench facing the fountain.' }] },
    { type: 'bench', x: 25, y: 20, examine: [{ text: 'A bench facing the fountain.' }] },
    { type: 'planter', x: 18, y: 21 }, { type: 'planter', x: 26, y: 27, seed: 1 },
    { type: 'magnolia', x: 33, y: 17, seed: 2 }, { type: 'magnolia', x: 40, y: 17, seed: 0 },
    { type: 'hoopN', x: 36, y: 20 }, { type: 'hoopS', x: 36, y: 31 },
  ],
  fx: [{ type: 'fountain', x: 22, y: 24 }],
  pigeons: [[17, 23], [18, 26], [27, 24], [24, 28], [13, 26], [16, 19]],

  npcs: [
    {
      id: 'bikeworker', char: 'bikeWorker', x: 10, y: 19, dir: 'left', name: '单车师傅',
      emote: '!', when: (s) => s.flags.transitCard && !s.flags.bikePass, talk: bikeWorkerTalk,
    },
    {
      id: 'bikeworker2', char: 'bikeWorker', x: 10, y: 19, dir: 'left', name: '单车师傅',
      when: (s) => s.flags.bikePass, talk: bikeWorkerTalk,
    },
    {
      id: 'vendor', char: 'vendor', x: 9, y: 5, dir: 'down', name: '李叔叔',
      talk: async (api, w, npc) => {
        if (w.state.flags.boughtApples) {
          await api.say([L('李叔叔', '苹果很好吃吧？', 'píngguǒ hěn hǎochī ba?', 'The apples are tasty, right?')]);
          const again = await api.choose(L('李叔叔', '还要吗？', 'hái yào ma?', 'Want more?'), ['要！ Practice again', '不要，谢谢 · No thanks']);
          if (again === 0) await api.encounter('fruit_stall', npc);
          return;
        }
        await api.encounter('fruit_stall', npc);
      },
    },
    {
      id: 'chef', char: 'chef', x: 24, y: 5, dir: 'down', name: '张师傅',
      lines: [
        L('张师傅', '你好！我们的面很好吃！', 'nǐ hǎo! wǒmen de miàn hěn hǎochī!', 'Hi! Our noodles are really tasty!'),
        L('张师傅', '今天不开门，明天来吃吧！', 'jīntiān bù kāimén, míngtiān lái chī ba!', 'We’re closed today — come eat tomorrow!'),
      ],
    },
    {
      id: 'baller1', char: 'baller1', x: 34, y: 24, dir: 'right', name: 'Basketball player', wander: 2,
      lines: [
        L('Basketball player', '你好！我们打篮球。', 'nǐ hǎo! wǒmen dǎ lánqiú.', 'Hi! We’re playing basketball.'),
        L('Basketball player', '你喜欢打篮球吗？明天一起打吧！', 'nǐ xǐhuan dǎ lánqiú ma? míngtiān yìqǐ dǎ ba!', 'Do you like basketball? Let’s play together tomorrow!'),
      ],
    },
    {
      id: 'baller2', char: 'baller2', x: 38, y: 27, dir: 'left', name: 'Basketball player', wander: 2,
      lines: [L('Basketball player', '我很快！你看！', 'wǒ hěn kuài! nǐ kàn!', 'I’m fast! Watch!')],
    },
    {
      id: 'granny', char: 'granny', x: 16, y: 30, dir: 'up', name: 'Granny', wander: 1,
      lines: [
        L('Granny', '年轻人，你好！', 'niánqīng rén, nǐ hǎo!', 'Hello, young one!'),
        L('Granny', '上海欢迎你！地铁站在那儿。', 'Shànghǎi huānyíng nǐ! dìtiě zhàn zài nàr.', 'Shanghai welcomes you! The metro station is over there.'),
      ],
    },
  ],

  warps: [
    { x: 5, y: 18, script: (api, w) => enterStation(api, w, 'renminguangchang') },
    { x: 34, y: 4, to: 'convenienceStore', tx: 6, ty: 8, dir: 'up', style: 'fade', sfx: 'storeChime' },
  ],

  examine: {
    '23,4': [
      { speaker: 'Sign', zh: '面馆 · 明天开门', py: 'miànguǎn · míngtiān kāimén', en: 'Noodle shop · Open tomorrow' },
    ],
  },
  examineTiles: {
    D: [{ text: 'A shikumen (石库门) door: black lacquer in a carved stone frame. Classic 1920s Shanghai lane-house.' }],
    d: [{ text: 'A carved stone pediment above a shikumen door.' }],
    W: [{ text: 'Someone inside is cooking. It smells amazing.' }],
    o: [{ speaker: 'You', zh: '很漂亮！', py: 'hěn piàoliang!', en: 'So pretty!' }],
    V: [{ speaker: 'Sign', zh: '便利店 · 欢迎', py: 'biànlìdiàn · huānyíng', en: 'Convenience store · Welcome' }],
    F: [{ text: 'Magnolias and marigolds. The white magnolia (白玉兰) is Shanghai’s city flower.' }],
    '-': [{ text: 'A railing down the middle of the road. Use the zebra crossings.' }],
    m: [{ speaker: 'Sign', zh: '地铁 二号线', py: 'dìtiě èr hào xiàn', en: 'Metro Line 2' }],
    M: [{ speaker: 'Sign', zh: '人民广场站', py: 'Rénmín Guǎngchǎng zhàn', en: 'People’s Square Station' }],
  },

  onEnter(world, api) {
    if (world.state.flags.introDone) return;
    world.run(async () => {
      await api.wait(700);
      world.game.sfx.vibrate();
      world.player.say('!', world.time, 1.6);
      await api.wait(900);
      await api.say([
        { text: world.state.profile?.legacy ? 'Welcome to Shanghai! You’re standing in People’s Square (人民广场).' : '张导游 drops you off in People’s Square (人民广场), right in the middle of Shanghai. Your hotel is just around the corner.' },
        { text: 'Your phone buzzes — a message from your friend 小李 (Xiǎo Lǐ).' },
        { text: 'Press Tab (or tap 📱) to open your phone, then check 消息 Messages.' },
      ]);
      api.flag('introDone');
    });
  },
};
