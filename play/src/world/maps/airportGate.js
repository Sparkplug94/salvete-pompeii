// Airside at Pudong T2, gates D28–D35: seats by the windows, planes at the
// jet bridges outside — and a gate change announced in Mandarin only.
// Stage 4 (and the game) ends when you board.

import { homeOf } from './stageFour.js';
import { airlinerSprite } from '../../assets/cityArt.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });
const W = 36;
const DOORS = { D28: 7, D35: 27 };

function grid() {
  const rows = [];
  for (let y = 0; y < 4; y++) rows.push('ø'.repeat(W));
  rows.push([...Array(W)].map((_, x) => (x === DOORS.D28 || x === DOORS.D35 ? 'E' : 'Ø')).join(''));
  for (let y = 5; y <= 11; y++) rows.push('ü'.repeat(W));
  for (let y = 12; y <= 14; y++) rows.push('ä'.repeat(W));
  rows.push([...Array(W)].map((_, x) => (x >= 16 && x <= 19 ? 'S' : 'µ')).join(''));
  return rows;
}

function gateLine(state) {
  const h = homeOf(state);
  return {
    speaker: '广播',
    zh: `旅客们请注意：飞往${h.zh}的${h.flight}次航班，登机口改为D三十五。`,
    py: `lǚkèmen qǐng zhùyì: fēiwǎng ${h.py} de ${h.flight} cì hángbān, dēngjīkǒu gǎi wéi D sānshíwǔ.`,
    en: '',
  };
}

async function gateChange(api, world, first) {
  await api.wait(900);
  const h = homeOf(world.state);
  if (first) await api.say([{ text: `Airside! Your boarding pass says ${h.flight} · gate D28 · boarding 19:20.` }]);
  await api.wait(500);
  api.sfx('arrivalChime');
  api.announce(gateLine(world.state));
  await api.wait(1800);
  for (let tries = 0; ; tries++) {
    const c = await api.choose(
      L('You', '嗯？登机口改到哪儿了？', 'ńg? dēngjīkǒu gǎi dào nǎr le?', 'Hm? Where did the gate change to? (Listen to the announcement.)'),
      ['D二十八 · D28', 'D三十五 · D35', 'D五十三 · D53'],
    );
    if (c === 1) break;
    await api.say([{ text: tries ? 'Listen for the number after 改为 (gǎi wéi, “changed to”): 三十五.' : 'Not quite — listen again.' }]);
    api.announce(gateLine(world.state));
    await api.wait(1500);
  }
  api.flag('gateChanged');
  await api.say([{ text: 'Gate D35 — at the far east end. New objective: board at gate D35.' }]);
}

async function boardPlane(api, world) {
  const f = world.state.flags;
  const pl = world.player;
  if (!f.boarding) {
    pl.place(pl.x, 5, 'down');
    await api.say([{ text: 'The jet-bridge door is closed. Show your boarding pass at the gate desk first.' }]);
    return;
  }
  const h = homeOf(world.state);
  api.flag('stage4Done');
  world.game.music.play('farewell');
  await api.card(
    { title: '再见，上海！', sub: 'Goodbye, Shanghai!', stage: `${h.flight} · 上海 → ${h.zh}` },
    () => {},
  );
  const choice = await api.stageComplete(4);
  if (choice === 'stay') {
    await api.card(
      { title: '欢迎回来！', sub: 'Some time later… welcome back to Shanghai!', stage: 'Free play · 自由探索' },
      () => api.loadMap('peoplesSquare', 5, 19, 'down'),
    );
  }
}

// Sky, the apron, and two widebodies at the jet bridges.
function drawApron(world, ctx, camX, camY, vw, vh) {
  const sky = ctx.createLinearGradient(0, 0, 0, vh);
  sky.addColorStop(0, '#f2a57a');
  sky.addColorStop(0.45, '#f7d4a8');
  sky.addColorStop(1, '#e6e0d6');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, vw, vh);
  const apronTop = Math.round(-26 - camY);
  ctx.fillStyle = '#8a8f98';
  ctx.fillRect(0, apronTop, vw, 90 + 26);
  ctx.fillStyle = '#9da2ab';
  ctx.fillRect(0, apronTop, vw, 3);
  // distant runway lights
  ctx.fillStyle = '#6f747e';
  ctx.fillRect(0, apronTop - 8, vw, 5);
  for (let x = (-camX % 24 + 24) % 24; x < vw; x += 24) {
    ctx.fillStyle = '#ffd76a';
    ctx.fillRect(Math.round(x), apronTop - 6, 2, 1);
  }
  // yellow taxi lines
  ctx.fillStyle = '#e2b53c';
  ctx.fillRect(0, apronTop + 40, vw, 1);
  const plane = airlinerSprite();
  for (const door of [DOORS.D28, DOORS.D35]) {
    const px = Math.round(door * 16 - 150 - camX);
    const py = Math.round(64 - plane.height - 2 - camY);
    ctx.drawImage(plane, px, py);
    // jet bridge from the window wall to the front door
    ctx.fillStyle = '#c9ccd2';
    ctx.fillRect(Math.round(door * 16 + 2 - camX), py + 30, 12, 64 - (py + camY) - 30 + 4);
    ctx.fillStyle = '#9aa0aa';
    ctx.fillRect(Math.round(door * 16 + 2 - camX), py + 30, 12, 3);
  }
  // a tug trundling across
  const tx = ((world.time * 20) % (vw + 60)) - 30;
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(Math.round(tx), apronTop + 44, 14, 6);
  ctx.fillStyle = '#1c1622';
  ctx.fillRect(Math.round(tx) + 2, apronTop + 50, 3, 2);
  ctx.fillRect(Math.round(tx) + 9, apronTop + 50, 3, 2);
}

export default {
  id: 'airportGate',
  name: { zh: '浦东国际机场 · D登机口', py: 'Pǔdōng Guójì Jīchǎng · D dēngjīkǒu', en: 'Pudong Airport · Gates D28–D35' },
  music: 'airport',
  ambient: 'indoor',
  edge: 'void',
  grid,
  spawn: { x: 17, y: 13, dir: 'up' },
  props: [
    { type: 'gateDesk', x: 4, y: 6, talkTo: 'agent28', labels: [{ text: 'D28', x: 30, y: 4, w: 14, h: 7, color: '#ffd76a' }] },
    { type: 'gateDesk', x: 24, y: 6, talkTo: 'agent35', labels: [{ text: 'D35', x: 30, y: 4, w: 14, h: 7, color: '#ffd76a' }] },
    { type: 'hangSignName', x: 8, y: 11, labels: [{ text: '登机口 D28 Gate', x: 6, y: 4, w: 68, h: 9, color: '#1c1622', overhead: true }] },
    { type: 'hangSignName', x: 28, y: 11, labels: [{ text: '登机口 D35 Gate', x: 6, y: 4, w: 68, h: 9, color: '#1c1622', overhead: true }] },
    ...[[2, 9], [10, 9], [20, 9], [31, 9], [2, 11], [10, 11], [22, 11], [31, 11]].map(([x, y]) => ({ type: 'rowSeats', x, y })),
    { type: 'pottedPlant', x: 15, y: 5 }, { type: 'pottedPlant', x: 20, y: 5, seed: 1 },
    { type: 'trolley', x: 34, y: 13 }, { type: 'suitcase', x: 6, y: 13, seed: 1 },
  ],
  npcs: [
    {
      id: 'agent28', char: 'agent', x: 5, y: 5, dir: 'down', name: '登机口 D28',
      talk: async (api, w) => {
        await api.say([w.state.flags.gateChanged
          ? L('D28', '您的航班改到D三十五了，在那边！', 'nín de hángbān gǎi dào D sānshíwǔ le, zài nàbian!', 'Your flight moved to D35 — over there!')
          : L('D28', '请稍等，还没开始登机。', 'qǐng shāo děng, hái méi kāishǐ dēngjī.', 'Please wait — boarding hasn’t started yet.')]);
      },
    },
    {
      id: 'agent35', char: 'agent', x: 25, y: 5, dir: 'down', name: '登机口 D35',
      talk: async (api, w) => {
        const f = w.state.flags;
        if (!f.gateChanged) {
          await api.say([L('D35', '这是D三十五。请看一下您的登机牌。', 'zhè shì D sānshíwǔ. qǐng kàn yíxià nín de dēngjīpái.', 'This is D35. Please check your boarding pass.')]);
          return;
        }
        if (f.boarding) {
          await api.say([L('D35', '请从登机桥上飞机。', 'qǐng cóng dēngjīqiáo shàng fēijī.', 'Please board through the jet bridge.')]);
          return;
        }
        await api.say([L('D35', '现在开始登机！请出示您的登机牌和护照。', 'xiànzài kāishǐ dēngjī! qǐng chūshì nín de dēngjīpái hé hùzhào.', 'Boarding now! Boarding pass and passport, please.')]);
        const c = await api.choose({ text: 'Hand them over:' }, ['给您。 · Here you are.', '等一下…… · Wait a moment…']);
        if (c === 1) {
          await api.say([L('D35', '好的，请准备好。', 'hǎo de, qǐng zhǔnbèi hǎo.', 'Sure — get them ready.')]);
          return;
        }
        await api.say([
          L('D35', '谢谢！祝您旅途愉快！', 'xièxie! zhù nín lǚtú yúkuài!', 'Thank you! Have a pleasant journey!'),
          { text: 'The jet-bridge door (登机桥) behind the desk opens.' },
        ]);
        api.flag('boarding');
      },
    },
    { id: 'windowKid', char: 'kid', x: 17, y: 5, dir: 'up', name: 'Kid', keepFacing: true, lines: [L('Kid', '飞机好大啊！', 'fēijī hǎo dà a!', 'The plane is so big!')] },
    { id: 'crew', char: 'pilot', x: 12, y: 13, dir: 'right', name: 'Pilot', wander: 3, lines: [L('Pilot', '今天飞十二个小时。', 'jīntiān fēi shí’èr ge xiǎoshí.', 'Twelve hours of flying today.')] },
    { id: 'waiting', char: 'businesswoman', x: 24, y: 10, dir: 'up', name: 'Traveller', lines: [L('Traveller', '登机口又改了？真麻烦！', 'dēngjīkǒu yòu gǎi le? zhēn máfan!', 'The gate changed again? Such a hassle!')] },
    { id: 'grannyT', char: 'granny', x: 8, y: 10, dir: 'up', name: 'Granny', lines: [L('Granny', '我去看我孙女，她在国外读书。', 'wǒ qù kàn wǒ sūnnǚ, tā zài guówài dúshū.', 'I’m visiting my granddaughter — she studies abroad.')] },
  ],
  warps: [DOORS.D28, DOORS.D35].map((x) => ({ x, y: 4, script: (api, w) => (x === DOORS.D35 ? boardPlane(api, w) : api.say([{ text: 'Gate D28’s jet bridge is closed.' }]).then(() => w.player.place(x, 5, 'down'))) })),
  examineTiles: {
    'Ø': [{ text: 'Planes at the gates, the evening sun on the tarmac.' }],
    S: [{ text: 'No going back now — your flight is waiting!' }],
  },
  drawBackdrop: drawApron,
  onEnter(world, api) {
    const f = world.state.flags;
    if (f.gateChanged || f.stage4Done) return;
    const first = !f.atGate;
    api.flag('atGate');
    world.run(() => gateChange(api, world, first));
  },
};
