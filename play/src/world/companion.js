// Pokémon-style followers: during some quests a friend walks one step behind
// you — through streets, stations and trains. Who follows is derived from
// story flags (no extra save state):
//   小李  limping home to 江苏路 after the Pearl Tower   (metFriend → xlHome)
//   丽丽  from the airport to her hotel on 南京西路      (metLili → liliHotel)
//   爷爷  from his lane to the Bund with his old photo  (yeyePhoto → comparedPhoto)
//   丽丽  shopping for 小李's birthday, cake & taxi       (giftMet → atParty)
//   爷爷  to the wet market and back home                (yeyeMarket → yeyeHome)

import { NPC, DELTA } from './entities.js';
import { tileBlocked } from './collision.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });

export function companionOf(state) {
  const f = state.flags;
  if (f.metFriend && !f.xlHome && !f.stage2) return 'friend';
  if (f.metLili && !f.liliHotel) return 'lili';
  if (f.yeyePhoto && !f.comparedPhoto && !f.stage4) return 'yeye';
  if (f.giftMet && !f.atParty) return 'lili';
  if (f.yeyeMarket && !f.yeyeHome) return 'yeye';
  return null;
}

// What each companion says when you talk to them, depending on where you are.
const TALK = {
  friend(api, world) {
    const f = world.state.flags;
    if (!f.xlAtJiangsu) {
      return api.say([
        L('小李', '我家在江苏路。坐二号线，往徐泾东方向，从陆家嘴坐五站。', 'wǒ jiā zài Jiāngsū Lù. zuò èr hào xiàn, wǎng Xújīng Dōng fāngxiàng, cóng Lùjiāzuǐ zuò wǔ zhàn.', 'I live at Jiangsu Road. Line 2 toward Xujing East — five stops from Lujiazui.'),
        L('小李', '哎哟，我的脚……你走慢一点儿！', 'āiyō, wǒ de jiǎo… nǐ zǒu màn yìdiǎnr!', 'Ow, my foot… walk a little slower!'),
      ]);
    }
    if (!f.xlGate) {
      return api.say([L('小李', '我们小区叫长宁花园，就在前面。保安不认识你，你跟他说吧！', 'wǒmen xiǎoqū jiào Chángníng Huāyuán, jiù zài qiánmiàn. bǎo’ān bú rènshi nǐ, nǐ gēn tā shuō ba!', 'Our compound is called Changning Garden, just ahead. The guard doesn’t know you — you talk to him!')]);
    }
    return api.say([L('小李', '我家是一号楼，三零二。快到了！', 'wǒ jiā shì yī hào lóu, sān líng èr. kuài dào le!', 'I’m in Building 1, flat 302. Nearly there!')]);
  },
  lili(api, world) {
    const f = world.state.flags;
    if (f.liliHotel) return liliBirthday(api, world);
    if (world.map.def.id === 'street_nanjingxilu') {
      return api.say([L('丽丽', '我看见了！梧桐酒店就在那边！', 'wǒ kànjiàn le! Wútóng Jiǔdiàn jiù zài nàbian!', 'I see it! The Plane Tree Hotel is right there!')]);
    }
    return api.say([
      L('丽丽', '我的酒店叫梧桐酒店，在南京西路。', 'wǒ de jiǔdiàn jiào Wútóng Jiǔdiàn, zài Nánjīng Xī Lù.', 'My hotel is called the Plane Tree Hotel, on West Nanjing Road.'),
      L('丽丽', '坐二号线，往徐泾东方向！上海的地铁好大啊！', 'zuò èr hào xiàn, wǎng Xújīng Dōng fāngxiàng! Shànghǎi de dìtiě hǎo dà a!', 'Line 2, toward Xujing East! Shanghai’s metro is enormous!'),
    ]);
  },
  async yeye(api, world, npc) {
    const f = world.state.flags;
    const p = world.player;
    if (f.yeyeMarket && !f.yeyeHome) {
      if (!f.boughtGroceries) {
        return api.say([world.map.def.id === 'street_laoximen'
          ? L('爷爷', '菜场就在广场上，蓝色的那个摊儿。我们买两斤西红柿，一斤鸡蛋。', 'càichǎng jiù zài guǎngchǎng shàng, lánsè de nàge tānr. wǒmen mǎi liǎng jīn xīhóngshì, yì jīn jīdàn.', 'The market stall is in the square — the blue one. Two jin of tomatoes, one jin of eggs.')
          : L('爷爷', '菜场在外面，弄堂南边的广场上。你带路！', 'càichǎng zài wàimiàn, lòngtáng nánbian de guǎngchǎng shàng. nǐ dài lù!', 'The market is outside, in the square south of the lane. You lead the way!')]);
      }
      return api.say([L('爷爷', '买好了！我们回家做饭吧。108弄5号！', 'mǎi hǎo le! wǒmen huí jiā zuò fàn ba. yāolíngbā nòng wǔ hào!', 'All bought! Let’s go home and cook. Lane 108, No. 5!')]);
    }
    if (world.map.def.id === 'bund' && f.yeyeAtBund) {
      if (p.y >= 16 && p.x >= 19) return api.encounter('old_photo', npc);
      return api.say([L('爷爷', '我们去江边吧！在东边。', 'wǒmen qù jiāngbiān ba! zài dōngbian.', 'Let’s go down to the river! It’s to the east.')]);
    }
    return api.say([
      L('爷爷', '外滩不远。在老西门坐十号线，往新江湾城方向，坐一站就到豫园。', 'Wàitān bù yuǎn. zài Lǎo Xīmén zuò shí hào xiàn, wǎng Xīnjiāngwānchéng fāngxiàng, zuò yí zhàn jiù dào Yùyuán.', 'The Bund isn’t far. From Laoximen take Line 10 toward Xinjiangwancheng — one stop to Yu Garden.'),
    ]);
  },
};

// 丽丽 during 小李's birthday errands (present → cake → taxi → his flat).
function liliBirthday(api, world) {
  const f = world.state.flags;
  const here = world.map.def.id;
  if (!f.boughtGift) {
    return api.say([here === 'nanjingRoad'
      ? L('丽丽', '服装店就在这儿！我们进去看看吧。小李喜欢蓝色。', 'fúzhuāngdiàn jiù zài zhèr! wǒmen jìnqu kànkan ba. Xiǎo Lǐ xǐhuan lánsè.', 'The clothes shop is right here! Let’s go in and look. Xiao Li likes blue.')
      : L('丽丽', '我们去南京东路的服装店吧！', 'wǒmen qù Nánjīng Dōng Lù de fúzhuāngdiàn ba!', 'Let’s go to the clothes shop on East Nanjing Road!')]);
  }
  if (!f.gotCake) {
    return api.say([L('丽丽', '还要买生日蛋糕！面包店在陕西南路，坐一号线或者十号线。', 'hái yào mǎi shēngrì dàngāo! miànbāodiàn zài Shǎnxī Nán Lù, zuò yī hào xiàn huòzhě shí hào xiàn.', 'We still need a birthday cake! The bakery is on South Shaanxi Road — Line 1 or Line 10.')]);
  }
  if (!f.tookTaxi) {
    return api.say([L('丽丽', '蛋糕太大了，坐地铁不方便。马路上有出租车，我们打车吧！', 'dàngāo tài dà le, zuò dìtiě bù fāngbiàn. mǎlù shàng yǒu chūzūchē, wǒmen dǎ chē ba!', 'The cake’s too big for the metro. There’s a taxi on the road — let’s take it!')]);
  }
  return api.say([L('丽丽', '小李家在一号楼。快走吧，他还不知道！', 'Xiǎo Lǐ jiā zài yī hào lóu. kuài zǒu ba, tā hái bù zhīdào!', 'Xiao Li lives in Building 1. Hurry — he has no idea!')]);
}

const NAMES = { friend: '小李', lili: '丽丽', yeye: '爷爷' };

export class Follower extends NPC {
  constructor(cid, x, y, dir) {
    super({
      id: `follow_${cid}`, char: cid, x, y, dir, name: NAMES[cid], keepFacing: true,
      talk: (api, world, npc) => TALK[cid](api, world, npc),
    });
    this.cid = cid;
  }

  // The player just left (tx, ty): step into it (or catch up after a warp).
  follow(tx, ty, speed) {
    if (this.x === tx && this.y === ty) return;
    const dx = tx - this.x, dy = ty - this.y;
    if (!this.moving && Math.abs(dx) + Math.abs(dy) === 1) {
      const dir = dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up';
      this.startMove(dir, speed);
      return;
    }
    this.place(tx, ty, this.dir);
  }

  update(dt) {
    if (this.moving) this.stepMotion(dt);
  }
}

// Put the follower on a free tile next to the player (behind them if possible).
export function placeBehind(world, follower) {
  const p = world.player;
  const back = { up: 'down', down: 'up', left: 'right', right: 'left' }[p.dir];
  for (const d of [back, 'left', 'right', 'down', 'up']) {
    const [dx, dy] = DELTA[d];
    const x = p.x + dx, y = p.y + dy;
    if (!tileBlocked(world, x, y) && !world.npcs.some((n) => n.occupies(x, y))) {
      follower.place(x, y, p.dir);
      return;
    }
  }
  follower.place(p.x, p.y, p.dir);
}
