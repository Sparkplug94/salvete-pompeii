// Collision grid queries: static tiles, state-dependent tiles (fare gates,
// platform screen doors, train doors), prop footprints and actors.

import { tileDef } from '../assets/tileArt.js';

const DYNAMIC_PASSABLE = {
  G: (dyn) => dyn.gatesOpen,
  O: (dyn) => dyn.doorsOpen >= 1,
  Z: (dyn) => Boolean(dyn.trainExitOpen),
};

export function tileBlocked(world, x, y) {
  const map = world.map;
  if (x < 0 || y < 0 || x >= map.w || y >= map.h) return true;
  const ch = map.tile(x, y);
  if (DYNAMIC_PASSABLE[ch]) return !DYNAMIC_PASSABLE[ch](world.dyn);
  if (tileDef(ch).solid) return true;
  return map.propAt.has(`${x},${y}`);
}

export function isBlocked(world, x, y, mover) {
  if (tileBlocked(world, x, y)) return true;
  for (const npc of world.npcs) if (npc !== mover && npc.occupies(x, y)) return true;
  if (mover !== world.player && world.player.occupies(x, y)) return true;
  return false;
}
