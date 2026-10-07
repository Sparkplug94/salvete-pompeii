// Pokémon-style followers: during some quests a friend walks one step behind
// you, through streets and doors. Who follows is derived from story flags
// (no extra save state):
//   Lucius, very drunk   from his dinner to Milo's door, 24 March  (nightWalk → nightDone)
//   the donkey (Lucius)  from Milo's house to Avus's stable  (knowsCure → donkeyHome)

import { NPC, DELTA } from './entities.js';
import { tileBlocked } from './collision.js';

const L = (speaker, la, en) => ({ speaker, zh: la, py: '', en });

export function companionOf(state) {
  const f = state.flags;
  // Drunk Lucius, on the night before the Hilaria.
  if (f.nightWalk && !f.nightDone) return 'lucius';
  // Lucius the donkey, from Milo's house to Avus's stable.
  if (f.knowsCure && !f.donkeyHome) return 'donkey';
  // Stage II: Lucius, just bought at auction, until the priests' "blessing".
  if (f.wonAuction && !f.goatMiracle) return 'donkey';
  return null;
}

// What each companion says when you talk to them, depending on where you are.
const TALK = {
  lucius(api) {
    return api.say([L('Lūcius', 'Lūna... duae lūnae sunt! Hahae! Ubi est domus Milōnis?', 'The moon… there are two moons! Ha! Where is Milo’s house?'), { text: 'He leans on you heavily. Milo’s house is down the street, across from the fountain.' }]);
  },
  donkey(api, world) {
    if (world.state.flags.wonAuction) {
      return api.say([L('Asinus', 'Ō!', 'O!'), { text: 'He nudges you with his nose, then looks nervously at the men in saffron robes.' }]);
    }
    if (world.map.def.id === 'miloDomus') {
      return api.say([L('Asinus', 'Ō!', 'O!'), { text: 'He nods toward the door. He would like to leave before Milo sees him.' }]);
    }
    return api.say([L('Asinus', 'Ō! Ō!', 'O! O!'), { text: 'He looks at you, then very pointedly at the bakery. Avus’s house is next door to it.' }]);
  },
};

const NAMES = { donkey: 'Asinus', lucius: 'Lūcius' };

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
