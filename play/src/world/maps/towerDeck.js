// 上海中心 118F observation deck (观光厅), 546 m up. A ring of floor around
// the lift core behind floor-to-ceiling glass; far below, the whole city
// drifts past with parallax, the Huangpu snaking through it.

import { liftRide } from './stageFour.js';
import { hash2 } from '../../core/rng.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });
const THEME = { line: '#4f8fb8', lineDk: '#2f6f8a', lineHi: '#9fd0ec' };
const W = 30;
const H = 18;

function grid() {
  const rows = [];
  for (let y = 0; y < H; y++) {
    let r = '';
    for (let x = 0; x < W; x++) {
      const edge = x < 2 || x > 27 || y < 2 || y > 15;
      const glass = !edge && (x === 2 || x === 27 || y === 2 || y === 15);
      const core = x >= 12 && x <= 17 && y >= 7 && y <= 10;
      r += edge ? 'ø' : glass ? '©' : core ? (y === 10 && (x === 14 || x === 15) ? '¶' : 'l') : '®';
    }
    rows.push(r);
  }
  return rows;
}

async function goDown(api, w) {
  if (!w.state.flags.sawView) {
    const c = await api.choose({ text: 'Go back down? (The guide by the east windows hasn’t shown you around yet.)' }, ['下去 · Go down', '再看看 · Stay a bit']);
    if (c === 1) return;
  }
  await liftRide(api, w, { from: 118, to: 1, mid: () => w.loadMap('towerLobby', 11, 2, 'down') });
}

// The city 546 m below, with parallax so it feels far away.
function drawCity(world, ctx, camX, camY, vw, vh) {
  const par = 0.3;
  const ox = camX * par, oy = camY * par;
  const t = world.time;
  ctx.fillStyle = '#b3c8d4';
  ctx.fillRect(0, 0, vw, vh);
  const S = 22;
  const gx0 = Math.floor(ox / S) - 1, gy0 = Math.floor(oy / S) - 1;
  for (let gy = gy0; gy < gy0 + vh / S + 3; gy++) {
    for (let gx = gx0; gx < gx0 + vw / S + 3; gx++) {
      const x = Math.round(gx * S - ox), y = Math.round(gy * S - oy);
      const h = hash2(gx, gy, 3);
      if (h < 0.12) {
        ctx.fillStyle = '#8fb87a';
        ctx.fillRect(x + 1, y + 1, S - 2, S - 2);
        ctx.fillStyle = '#7aa866';
        ctx.fillRect(x + 4, y + 5, 4, 4);
        ctx.fillRect(x + 12, y + 10, 5, 5);
        continue;
      }
      ctx.fillStyle = '#9aa9b4';
      ctx.fillRect(x, y, S, S);
      for (let k = 0; k < 4; k++) {
        const bx = x + 2 + (k % 2) * 10, by = y + 2 + Math.floor(k / 2) * 10;
        const v = hash2(gx * 4 + k, gy, 9);
        ctx.fillStyle = v < 0.3 ? '#dfe6ec' : v < 0.6 ? '#c7d1d9' : v < 0.85 ? '#b4c0ca' : '#8fc3d9';
        ctx.fillRect(bx, by, 8, 8);
        ctx.fillStyle = 'rgba(40,50,70,0.25)';
        ctx.fillRect(bx + 8, by + 2, 1, 7);
      }
    }
  }
  // the Huangpu River snaking through (west of the tower)
  ctx.fillStyle = '#6f9fc0';
  for (let y = 0; y < vh; y++) {
    const wy = y + oy;
    const x = Math.round(-ox + 140 + Math.sin(wy / 90) * 60);
    ctx.fillRect(x, y, 34, 1);
    if ((wy | 0) % 23 === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(x + 8, y, 6, 1);
      ctx.fillStyle = '#6f9fc0';
    }
  }
  // tiny Oriental Pearl Tower far below
  const px = Math.round(200 - ox), py = Math.round(200 - oy);
  ctx.fillStyle = '#e0508e';
  ctx.fillRect(px - 2, py - 2, 5, 5);
  ctx.fillRect(px - 1, py - 8, 3, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px, py - 12, 1, 4);
  // haze + drifting clouds between us and the city
  ctx.fillStyle = 'rgba(220,235,245,0.35)';
  ctx.fillRect(0, 0, vw, vh);
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 157 + t * (6 + i)) % (vw + 200)) - 100;
    const cy = (i * 97) % vh;
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let r = 0; r < 3; r++) ctx.fillRect(Math.round(cx + r * 10), Math.round(cy - r * 3), 60 - r * 14, 10 + r * 2);
  }
}

export default {
  id: 'towerDeck',
  name: { zh: '上海中心 · 118层观光厅', py: 'Shànghǎi Zhōngxīn · yìbǎi yīshíbā céng guānguāngtīng', en: 'Shanghai Tower · 118F observation deck (546 m)' },
  music: 'tower',
  ambient: 'indoor',
  edge: 'void',
  theme: THEME,
  grid,
  spawn: { x: 14, y: 11, dir: 'down' },
  decals: [
    { type: 'sign', x: 12.3, y: 7.25, w: 5.4, h: 0.75, bg: '#1c1a21', border: '#4f8fb8' },
    { type: 'sign', x: 13.8, y: 3.2, w: 2.4, h: 0.6, bg: '#2f6f8a', border: '#1c3f52' },
  ],
  labels: [
    { text: '118F · 546 米', x: 12.3, y: 7.25, w: 5.4, h: 0.75, color: '#9fd0ec' },
    { text: '↑ 北 N', x: 13.8, y: 3.2, w: 2.4, h: 0.6, color: '#ffffff' },
  ],
  props: [
    { type: 'telescope', x: 6, y: 3, examine: [{ text: 'Through the telescope: the Bund’s old banks, tiny cars, the river full of barges.' }] },
    { type: 'telescope', x: 22, y: 3, examine: [{ text: 'Through the telescope: the Pearl Tower — from up here, it looks small!' }] },
    { type: 'telescope', x: 3, y: 12, examine: [{ text: 'West: the Huangpu River bends past the Bund. Somewhere down there is People’s Square.' }] },
    { type: 'telescope', x: 26, y: 12, examine: [{ text: 'East: Pudong stretches out to the sea. The airport is out there somewhere.' }] },
    { type: 'bench', x: 7, y: 13 }, { type: 'bench', x: 20, y: 13 },
    { type: 'pottedPlant', x: 11, y: 7 }, { type: 'pottedPlant', x: 18, y: 7, seed: 1 },
  ],
  npcs: [
    {
      id: 'guide', char: 'guide', x: 20, y: 5, dir: 'down', name: '导游',
      talk: async (api, w, npc) => {
        if (w.state.flags.sawView) {
          await api.say([L('导游', '风景很美吧？欢迎再来！', 'fēngjǐng hěn měi ba? huānyíng zài lái!', 'Beautiful view, isn’t it? Come again!')]);
          const c = await api.choose({ text: 'Do the tour again?' }, ['再来一次 · Again', '不用了 · No thanks']);
          if (c === 0) await api.encounter('tower_view', npc);
          return;
        }
        const r = await api.encounter('tower_view', npc);
        if (r?.success) {
          await api.say([
            L('小李', '时间差不多了！我们下去，坐二号线去龙阳路吧。', 'shíjiān chàbuduō le! wǒmen xiàqu, zuò èr hào xiàn qù Lóngyáng Lù ba.', 'It’s about time! Let’s go down and take Line 2 to Longyang Road.'),
            L('小李', '在龙阳路坐磁悬浮去机场，最快！', 'zài Lóngyáng Lù zuò cíxuánfú qù jīchǎng, zuì kuài!', 'From Longyang Road the Maglev to the airport is fastest!'),
            { text: 'New objective: take Line 2 from 陆家嘴 to 龙阳路 (toward 浦东国际机场).' },
          ]);
        }
      },
    },
    {
      id: 'friendD', char: 'friend', x: 9, y: 5, dir: 'up', name: '小李',
      talk: async (api, w) => {
        await api.say([w.state.flags.sawView
          ? L('小李', '走吧！我们去龙阳路。', 'zǒu ba! wǒmen qù Lóngyáng Lù.', 'Let’s go! On to Longyang Road.')
          : L('小李', '好高啊！我有点儿怕……那个导游好像在介绍风景。', 'hǎo gāo a! wǒ yǒudiǎnr pà… nàge dǎoyóu hǎoxiàng zài jièshào fēngjǐng.', 'So high! I’m a little scared… That guide seems to be explaining the view.')]);
      },
    },
    {
      id: 'kid', char: 'kid', x: 24, y: 10, dir: 'right', name: 'Kid',
      lines: [L('Kid', '妈妈，下面的车好小啊！', 'māma, xiàmiàn de chē hǎo xiǎo a!', 'Mum, the cars down there are so tiny!')],
    },
    {
      id: 'couple', char: 'tourist2', x: 5, y: 8, dir: 'left', name: 'Tourist', wander: 1,
      lines: [L('Tourist', '天气真好，可以看得很远！', 'tiānqì zhēn hǎo, kěyǐ kàn de hěn yuǎn!', 'The weather’s great — you can see so far!')],
    },
  ],
  examineTiles: {
    '©': [{ text: 'Floor-to-ceiling glass. Far below, the city looks like a map.' }],
    '¶': (api, w) => goDown(api, w),
    l: [{ text: 'The lift core. These lifts climb 18 metres per second.' }],
  },
  drawBackdrop: drawCity,
  onEnter(world, api) {
    if (world.state.flags.deckSeen) return;
    api.flag('deckSeen');
    world.run(() => api.say([
      { text: '耳朵…… Your ears pop. The doors open onto sky.' },
      L('小李', '哇！太高了！你看，下面就是陆家嘴！', 'wā! tài gāo le! nǐ kàn, xiàmiàn jiù shì Lùjiāzuǐ!', 'Wow! So high! Look — Lujiazui is right below!'),
    ]));
  },
};
