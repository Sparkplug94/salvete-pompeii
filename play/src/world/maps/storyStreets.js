// Story hooks on the generated station streets:
//   江苏路        小李's compound 长宁花园 — the 保安 at the gate, 1号楼's door
//   南京西路      丽丽's hotel (梧桐酒店)
//   老西门        the gate of 爷爷's lane (108弄) and the 药店
//   交通大学      the 房屋中介 where 丽丽 rents a room, and the cat pop-up store
//   上海图书馆    where 丽丽 waits after getting lost
//   陕西南路      the bakery (小李's birthday cake) and the taxi to 江苏路
//   老西门 square  the wet-market stall where 爷爷 buys tomatoes and eggs
// Must be imported before streetMaps() builds the maps (see maps/index.js).

import { streetExtras, STORY_SPOTS } from './streetGen.js';
import { questActive } from '../../core/gameState.js';
import { companionOf } from '../companion.js';
import { SIDE_QUESTS, sideFlag } from '../../story/sideQuests.js';
import { catPopup } from '../../story/cats.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });
const seg = (layout, shop) => layout.segments.find((s) => s.shop === shop);
// A free pavement tile in front of a shop (streetGen puts lamps at x ≡ 3
// mod 8 and bikes/bins/trees at x = 6, 17, 28 on row 5).
const pavementX = (s) => {
  let x = s.x0 + Math.floor((s.x1 - s.x0 + 1) / 2);
  while ((x - 3) % 8 === 0 || [6, 17, 28].includes(x)) x += 1;
  return x;
};

// ------------------------------------------------------- 江苏路 · 小李's home

// The compound's boom barrier lifts when someone allowed in walks up to it
// (and drops again behind them); 1号楼's security door swings open as you go in.
const BARRIER = { x: 23 * 16 + 15, y: 211, len: 34, open: 1.45 };
const gateAllowed = (s) => !(questActive(s, 'h1_home') && !s.flags.xlGate);

function updateBarrier(world, dt) {
  const ms = world.mapState;
  const near = [world.player, world.follower].some((a) => a && a.x >= 22 && a.x <= 27 && a.y >= 11 && a.y <= 15);
  const target = gateAllowed(world.state) && near ? BARRIER.open : 0;
  const a = ms.barrier ?? 0;
  if (target !== ms.barrierTarget) {
    if (Math.abs(target - a) > 0.05) world.game.sfx.barrier();
    ms.barrierTarget = target;
  }
  ms.barrier = a + Math.sign(target - a) * Math.min(Math.abs(target - a), dt * 1.9);
}

function drawBarrier(ctx, cam, time, world) {
  const a = world.mapState.barrier ?? 0;
  const cx = BARRIER.x - cam.x, cy = BARRIER.y - cam.y;
  const dx = Math.cos(a), dy = -Math.sin(a);
  // a pixel-stepped arm: yellow and black stripes, a red tip light
  for (let i = 0; i <= BARRIER.len; i++) {
    ctx.fillStyle = Math.floor(i / 5) % 2 ? '#1c1622' : '#e2b53c';
    ctx.fillRect(Math.round(cx + dx * i) - 1, Math.round(cy + dy * i) - 1, 3, 3);
  }
  const blink = a > 0.05 && a < BARRIER.open - 0.05 ? Math.floor(time * 6) % 2 : 1;
  ctx.fillStyle = blink ? '#ff5a4a' : '#8a2f2a';
  ctx.fillRect(Math.round(cx + dx * BARRIER.len) - 1, Math.round(cy + dy * BARRIER.len) - 2, 3, 3);
  ctx.fillStyle = '#6b737c';
  ctx.fillRect(Math.round(cx) - 2, Math.round(cy) - 2, 4, 4);
}

function drawDoor(ctx, cam, time, world, door) {
  const k = world.mapState.doorOpen ?? 0;
  if (k <= 0) return;
  const x = door.x * 16 - cam.x, y = door.y * 16 - cam.y;
  // dark hallway with a warm light, the door panel swinging inward
  ctx.fillStyle = '#1c1a22';
  ctx.fillRect(x + 3, y + 2, 10, 14);
  ctx.fillStyle = `rgba(255,217,138,${0.55 * k})`;
  ctx.fillRect(x + 5, y + 4, 7, 12);
  const pw = Math.max(2, Math.round(10 * (1 - k)));
  ctx.fillStyle = '#2f5a4a';
  ctx.fillRect(x + 3, y + 2, pw, 14);
  ctx.fillStyle = '#3b6d5a';
  ctx.fillRect(x + 4, y + 3, Math.max(1, pw - 2), 12);
}

streetExtras('jiangsulu', (layout) => {
  const c = layout.special.compound;
  const gate = (api, w) => gateCheck(api, w);
  return {
    fx: [
      { id: 'barrier', sortY: (13 + 1) * 16 + 1, draw: drawBarrier },
      { id: 'door1', sortY: (c.doorA.y + 1) * 16 - 1, draw: (ctx, cam, time, world) => drawDoor(ctx, cam, time, world, c.doorA) },
    ],
    update(world, api, dt) {
      updateBarrier(world, dt);
      const ms = world.mapState;
      if (ms.doorOpening) ms.doorOpen = Math.min(1, (ms.doorOpen ?? 0) + dt * 2.6);
    },
    tiles: [[c.doorA.x, c.doorA.y, 'γ']],
    npcs: [
      {
        id: 'baoan', char: 'guard', x: 23, y: 12, dir: 'right', name: '保安',
        talk: async (api, w, npc) => {
          const f = w.state.flags;
          if (questActive(w.state, 'h1_home') && !f.xlGate) return runGate(api, w, npc);
          if (f.xlHome && !f.stage2) {
            await api.say([L('保安', '小李的脚好一点儿了吗？', 'Xiǎo Lǐ de jiǎo hǎo yìdiǎnr le ma?', 'Is Xiao Li’s foot any better?')]);
            return;
          }
          await api.say([L('保安', '你好！你是小李的朋友吧？请进。', 'nǐ hǎo! nǐ shì Xiǎo Lǐ de péngyou ba? qǐng jìn.', 'Hello! You’re Xiao Li’s friend, right? Go on in.')]);
        },
      },
    ],
    warps: [
      ...[24, 25].map((x) => ({ x, y: 13, when: (w) => questActive(w.state, 'h1_home') && !w.state.flags.xlGate, script: gate })),
      { x: c.doorA.x, y: c.doorA.y, script: (api, w) => homeDoor(api, w) },
    ],
    examine: { [`${c.doorA.x},${c.doorA.y - 1}`]: [L('Sign', '1号楼', 'yī hào lóu', 'Building 1')] },
    onEnter(world, api) {
      const f = world.state.flags;
      if (companionOf(world.state) !== 'friend' || f.xlAtJiangsu) return;
      api.flag('xlAtJiangsu');
      world.run(() => api.say([
        L('小李', '到了！这就是江苏路。我家在长宁花园，就在前面。', 'dào le! zhè jiù shì Jiāngsū Lù. wǒ jiā zài Chángníng Huāyuán, jiù zài qiánmiàn.', 'We’re here! This is Jiangsu Road. I live in Changning Garden, just ahead.'),
        L('小李', '小区门口有保安。他不认识你，你跟他说吧！', 'xiǎoqū ménkǒu yǒu bǎo’ān. tā bú rènshi nǐ, nǐ gēn tā shuō ba!', 'There’s a guard at the gate. He doesn’t know you — you do the talking!'),
        { text: 'New objective: walk through the compound gate (south-east, the red arch) and talk your way past the 保安.' },
      ]));
    },
  };
});

async function gateCheck(api, world) {
  const guard = world.npcs.find((n) => n.id === 'baoan');
  guard?.faceToward(world.player);
  await api.say([L('保安', '等一下！你找谁？', 'děng yíxià! nǐ zhǎo shéi?', 'Hold on! Who are you looking for?')]);
  return runGate(api, world, guard);
}

async function runGate(api, world, npc) {
  const r = await api.encounter('compound_gate', npc);
  if (!r?.success) {
    world.player.place(world.player.x, 12, 'down');
    return;
  }
  await api.say([
    L('小李', '谢谢你！我家是一号楼，在左边。', 'xièxie nǐ! wǒ jiā shì yī hào lóu, zài zuǒbian.', 'Thanks! I’m in Building 1 — on the left.'),
    { text: 'New objective: walk 小李 to the door of Building 1 (1号楼, west side of the compound).' },
  ]);
}

async function homeDoor(api, world) {
  const f = world.state.flags;
  const pl = world.player;
  if (questActive(world.state, 'h1_home') && f.xlGate && !f.xlHome) {
    api.flag('xlHome');
    await api.say([
      L('小李', '到家了！谢谢你送我回家！', 'dào jiā le! xièxie nǐ sòng wǒ huí jiā!', 'Home at last! Thanks for bringing me home!'),
      L('小李', '我妈妈今天包了饺子。进来吃饭吧！', 'wǒ māma jīntiān bāo le jiǎozi. jìnlai chī fàn ba!', 'My mum made dumplings today. Come in and eat!'),
    ]);
  } else if (!f.xlHome) {
    pl.place(pl.x, pl.y + 1, 'down');
    await api.say([{ text: 'A green security door: 1号楼. You don’t know anyone here (yet).' }]);
    return;
  }
  if (f.tookTaxi && !f.atParty) {
    await api.say([
      L('丽丽', '嘘——小声一点儿！李妈妈说小李在他的房间里。', 'xū — xiǎo shēng yìdiǎnr! Lǐ māma shuō Xiǎo Lǐ zài tā de fángjiān lǐ.', 'Shh — keep it down! Li’s mum says he’s in his room.'),
    ]);
    api.flag('atParty');
  }
  // the security door buzzes and swings open
  world.mapState.doorOpening = true;
  world.game.sfx.door();
  await api.wait(450);
  await api.warp({ to: 'xiaoliHome', tx: 6, ty: 9, dir: 'up', style: 'fade' });
}

// ------------------------------------------------------- 南京西路 · 丽丽's hotel

streetExtras('nanjingxilu', (layout) => {
  const hotel = seg(layout, 'jiudian');
  const x = hotel.door;
  // the doorman stands beside the door, clear of lamps and bikes
  const free = (dx) => !((dx - 3) % 8 === 0 || [6, 17, 28].includes(dx));
  const dmx = free(x + 1) ? x + 1 : x - 1;
  return {
    warps: [{ x, y: 4, script: (api, w) => hotelDoor(api, w, x) }],
    npcs: [
      { id: 'doorman', char: 'guard', x: dmx, y: 5, dir: 'down', name: 'Doorman', lines: [L('Doorman', '欢迎光临梧桐酒店！', 'huānyíng guānglín Wútóng Jiǔdiàn!', 'Welcome to the Plane Tree Hotel!')] },
    ],
  };
});

async function hotelDoor(api, world, x) {
  const f = world.state.flags;
  world.player.place(x, 5, 'down');
  if (companionOf(world.state) === 'lili') {
    await api.say([
      L('丽丽', '梧桐酒店！我们到了！', 'Wútóng Jiǔdiàn! wǒmen dào le!', 'The Plane Tree Hotel! We made it!'),
      L('丽丽', '谢谢你来接我。没有你，我一定会迷路！', 'xièxie nǐ lái jiē wǒ. méiyǒu nǐ, wǒ yídìng huì mílù!', 'Thanks for picking me up. Without you I’d definitely have got lost!'),
      L('丽丽', '我要睡觉了……明天见！', 'wǒ yào shuìjiào le… míngtiān jiàn!', 'I need to sleep… See you tomorrow!'),
    ]);
    api.flag('liliHotel');
    api.toast({ icon: '🏨', text: '丽丽 is checked in at the Plane Tree Hotel.' });
    return;
  }
  await api.say([
    L('Doorman', '欢迎光临！', 'huānyíng guānglín!', 'Welcome!'),
    { text: f.liliHotel ? 'The lobby smells of white tea. 丽丽 is out exploring.' : 'A smart hotel lobby with a huge flower arrangement.' },
  ]);
}

// ------------------------------------------------------- 老西门 · 108弄 & 药店

streetExtras('laoximen', (layout) => {
  const lane = layout.special.lane;
  const pharm = seg(layout, 'yaodian');
  STORY_SPOTS.pharmacyDoor = pharm.door;
  return {
    props: [
      { type: 'vegStall', x: 36, y: 20, talkTo: 'caiayi', examine: [L('Sign', '西红柿六块一斤 · 鸡蛋八块一斤', 'xīhóngshì liù kuài yì jīn · jīdàn bā kuài yì jīn', 'Tomatoes ¥6/jin · eggs ¥8/jin')] },
    ],
    decals: [{ type: 'sign', x: 35.9, y: 17.9, w: 2.2, h: 0.62, bg: '#3d7fc4', border: '#26375c' }],
    labels: [{ text: '菜场', x: 35.9, y: 17.9, w: 2.2, h: 0.62, color: '#ffffff' }],
    npcs: [
      { id: 'caiayi', char: 'caiAyi', x: 37, y: 19, dir: 'down', name: '菜场阿姨', keepFacing: true, talk: marketTalk },
    ],
    warps: [
      { x: lane.gate.x, y: lane.gate.y, to: 'laoximenLane', tx: 1, ty: 7, dir: 'right', style: 'fade' },
      { x: pharm.door, y: 4, to: 'pharmacyShop', tx: 5, ty: 7, dir: 'up', style: 'fade', sfx: 'storeChime' },
    ],
    examine: { [`${lane.gate.x},${lane.gate.y - 1}`]: [L('Sign', '108弄', 'yāolíngbā nòng', 'Lane 108 — 爷爷’s lane.')] },
  };
});

async function marketTalk(api, world, npc) {
  const s = world.state;
  const f = s.flags;
  if (questActive(s, 'h2_market') && f.yeyeMarket && !f.boughtGroceries) {
    const r = await api.encounter('wet_market', npc);
    if (r?.success) {
      await api.say([
        L('爷爷', '买得很好！你比爷爷还会讲价！我们回家做饭吧。', 'mǎi de hěn hǎo! nǐ bǐ yéye hái huì jiǎngjià! wǒmen huí jiā zuò fàn ba.', 'Well bought! You haggle better than I do! Let’s go home and cook.'),
        { text: 'New objective: walk 爷爷 home — 108弄 No. 5 (through the lane gate).' },
      ]);
    }
    return;
  }
  if (questActive(s, 'h2_market') && !f.yeyeMarket) {
    await api.say([L('菜场阿姨', '你是5号爷爷家的孩子吧？你爷爷每天早上都来买菜！', 'nǐ shì wǔ hào yéye jiā de háizi ba? nǐ yéye měitiān zǎoshang dōu lái mǎi cài!', 'You’re the grandkid from No. 5, right? Your grandpa comes for vegetables every morning!')]);
    return;
  }
  await api.say([L('菜场阿姨', '新鲜的菜！西红柿六块一斤，鸡蛋八块一斤！', 'xīnxiān de cài! xīhóngshì liù kuài yì jīn, jīdàn bā kuài yì jīn!', 'Fresh veg! Tomatoes ¥6 a jin, eggs ¥8 a jin!')]);
  if (f.boughtGroceries) {
    const c = await api.choose({ text: 'Practise shopping at the market again?' }, ['再来一次 · Again', '不用了 · No thanks']);
    if (c === 0) await api.encounter('wet_market', npc);
  }
}

// ------------------------------------------------------- 陕西南路 · cake & taxi

streetExtras('shaanxinanlu', (layout) => {
  const bakery = seg(layout, 'mianbaodian');
  STORY_SPOTS.bakeryDoor = bakery.door;
  return {
    warps: [{ x: bakery.door, y: 4, to: 'bakeryShop', tx: 5, ty: 7, dir: 'up', style: 'fade', sfx: 'storeChime' }],
    props: [
      { type: 'taxi', x: 24, y: 9, talkTo: 'taxi', examine: [L('Sign', '空车', 'kōng chē', 'For hire — the green light on the roof says 空车 (empty).')] },
    ],
    npcs: [
      { id: 'taxi', char: 'taxiDriver', x: 25, y: 10, dir: 'down', name: '师傅', talk: taxiTalk },
    ],
  };
});

async function taxiTalk(api, world, npc) {
  const s = world.state;
  const f = s.flags;
  if (questActive(s, 'h2_taxi')) {
    const r = await api.encounter('taxi_ride', npc);
    if (!r?.success) return;
    await api.warp({ to: 'street_jiangsulu', tx: 26, ty: 11, dir: 'down', style: 'fade' });
    await api.say([
      L('丽丽', '到了！蛋糕没问题！我们快去小李家吧——一号楼！', 'dào le! dàngāo méi wèntí! wǒmen kuài qù Xiǎo Lǐ jiā ba — yī hào lóu!', 'We’re here! The cake survived! Quick, to Xiao Li’s — Building 1!'),
      { text: 'New objective: through the compound gate to 1号楼 (west side of the compound).' },
    ]);
    return;
  }
  if (f.tookTaxi) {
    await api.say([L('师傅', '又是你！今天去哪儿？', 'yòu shì nǐ! jīntiān qù nǎr?', 'You again! Where to today?')]);
    const c = await api.choose({ text: 'Practise the taxi conversation again? (You’ll stay here.)' }, ['再来一次 · Again', '不用了 · No thanks']);
    if (c === 0) await api.encounter('taxi_ride', npc);
    return;
  }
  await api.say([
    L('师傅', '要打车吗？', 'yào dǎ chē ma?', 'Need a taxi?'),
    { text: '(You don’t need a taxi right now — the metro is cheaper!)' },
  ]);
}

// ------------------------------------------------------- 交通大学 · renting a room

streetExtras('jiaotongdaxue', (layout) => {
  const agency = seg(layout, 'zhongjie');
  const x = pavementX(agency);
  const liliRoom = (s) => questActive(s, 'h3_room');
  return {
    // The cat pop-up store (猫咪快闪店), tucked away by the teaching building.
    props: [{ type: 'catPopup', x: 33, y: 25, talkTo: 'catLady' }],
    labels: [{ text: '🐾 猫咪快闪店 Cat pop-up', x: 32.7, y: 22.7, w: 3.6, h: 0.55, color: '#c94f80', bg: '#fff3f7', weight: 800, onProp: true, overhead: true, sortY: 0 }],
    npcs: [
      { id: 'catLady', char: 'catLady', x: 32, y: 25, dir: 'down', name: '猫店老板', talk: catPopup },
      {
        id: 'agent', char: 'estateAgent', x, y: 5, dir: 'down', name: '王经理',
        talk: async (api, w, npc) => {
          const f = w.state.flags;
          if (liliRoom(w.state) && f.liliAtSchool) {
            const r = await api.encounter('rent_room', npc);
            if (r?.success) {
              await api.say([L('丽丽', '太好了！我有自己的厨房了！以后请你来我家吃饭！', 'tài hǎo le! wǒ yǒu zìjǐ de chúfáng le! yǐhòu qǐng nǐ lái wǒ jiā chī fàn!', 'Brilliant! My own kitchen! I’ll cook dinner for you sometime!')]);
            }
            return;
          }
          if (f.liliRoom) {
            await api.say([L('王经理', '你朋友很喜欢那个房子！你也要租吗？', 'nǐ péngyou hěn xǐhuan nàge fángzi! nǐ yě yào zū ma?', 'Your friend loves the flat! Want to rent one too?')]);
            return;
          }
          await api.say([L('王经理', '你好！要租房子吗？学校附近的房子很多！', 'nǐ hǎo! yào zū fángzi ma? xuéxiào fùjìn de fángzi hěn duō!', 'Hello! Looking to rent? Plenty of flats near the university!')]);
        },
      },
      {
        id: 'lili_school', char: 'lili', x: x + 2, y: 6, dir: 'left', name: '丽丽',
        when: (s) => liliRoom(s),
        talk: async (api, w) => {
          const f = w.state.flags;
          if (!f.liliAtSchool) {
            await api.say([
              L('丽丽', '你来了！酒店太贵了，我想在学校附近租一个房子。', 'nǐ lái le! jiǔdiàn tài guì le, wǒ xiǎng zài xuéxiào fùjìn zū yí ge fángzi.', 'You came! The hotel is too expensive — I want to rent a flat near the university.'),
              L('丽丽', '我想要厨房，因为我喜欢做饭。房租不要超过三千五。', 'wǒ xiǎng yào chúfáng, yīnwèi wǒ xǐhuan zuò fàn. fángzū bú yào chāoguò sānqiān wǔ.', 'I want a kitchen, because I love cooking. The rent mustn’t be over ¥3,500.'),
              L('丽丽', '我的中文还不太好……你帮我跟中介说，好吗？', 'wǒ de Zhōngwén hái bú tài hǎo… nǐ bāng wǒ gēn zhōngjiè shuō, hǎo ma?', 'My Chinese isn’t great yet… could you talk to the agent for me?'),
              { text: 'New objective: talk to 王经理, the estate agent. Remember: a kitchen, and no more than ¥3,500 a month.' },
            ]);
            api.flag('liliAtSchool');
            return;
          }
          await api.say([L('丽丽', '记住：要有厨房，三千五以下！', 'jìzhù: yào yǒu chúfáng, sānqiān wǔ yǐxià!', 'Remember: a kitchen, under ¥3,500!')]);
        },
      },
    ],
  };
});

// ------------------------------------------------------- 上海图书馆 · lost 丽丽

streetExtras('shanghaitushuguan', () => ({
  npcs: [
    {
      id: 'lili_lost', char: 'lili', x: 24, y: 20, dir: 'down', name: '丽丽', emote: '!',
      when: (s) => s.flags.liliCalled && !s.flags.liliFound,
      talk: async (api) => {
        await api.say([
          L('丽丽', '你来了！太好了！', 'nǐ lái le! tài hǎo le!', 'You came! Thank goodness!'),
          L('丽丽', '我想去一个书店，可是坐错了地铁……上海太大了！', 'wǒ xiǎng qù yí ge shūdiàn, kěshì zuò cuò le dìtiě… Shànghǎi tài dà le!', 'I wanted to go to a bookshop, but I took the wrong metro… Shanghai is so big!'),
          L('丽丽', '不过这个图书馆很漂亮。谢谢你来找我！', 'búguò zhège túshūguǎn hěn piàoliang. xièxie nǐ lái zhǎo wǒ!', 'Still, this library is beautiful. Thanks for coming to find me!'),
          L('丽丽', '对了！明天是小李的生日。我们一起给他买礼物吧？我在南京东路的服装店门口等你！', 'duì le! míngtiān shì Xiǎo Lǐ de shēngrì. wǒmen yìqǐ gěi tā mǎi lǐwù ba? wǒ zài Nánjīng Dōng Lù de fúzhuāngdiàn ménkǒu děng nǐ!', 'Oh! Tomorrow is Xiao Li’s birthday. Shall we buy him a present together? I’ll wait outside the clothes shop on East Nanjing Road!'),
          { text: 'New optional quest: “A present for 小李” (📱 → Quests).' },
        ]);
        api.flag('liliFound');
        api.toast({ icon: '🤗', text: 'Found 丽丽 at the Shanghai Library!' });
      },
    },
  ],
}));

// ------------------------------------------------------- side quests (Lines 8, 9, 11)
// One or two people on the south pavement of each new station's street.

const SLOT_X = [21, 34];
const byStation = {};
for (const q of SIDE_QUESTS) (byStation[q.st] ??= []).push(q);

for (const [st, quests] of Object.entries(byStation)) {
  streetExtras(st, () => ({
    npcs: quests.flatMap((q) => {
      const base = { char: q.char, x: SLOT_X[q.slot], y: 11, dir: 'up', name: q.name };
      const active = (s) => questActive(s, `hs_${q.id}`);
      return [
        { ...base, id: `sq_${q.id}`, emote: '!', when: active, talk: (api, w, npc) => api.encounter(`side_${q.id}`, npc) },
        {
          ...base, id: `sq_${q.id}_idle`, when: (s) => !active(s),
          talk: async (api, w, npc) => {
            if (!w.state.flags[sideFlag(q)]) {
              await api.say([L(q.name, '你好！', 'nǐ hǎo!', 'Hello!'), { text: `(Come back later — this side quest opens in HSK ${q.level}.)` }]);
              return;
            }
            await api.say([L(q.name, ...q.after)]);
            const c = await api.choose({ text: 'Practise this conversation again?' }, ['再来一次 · Again', '不用了 · No thanks']);
            if (c === 0) await api.encounter(`side_${q.id}`, npc);
          },
        },
      ];
    }),
  }));
}
