// Modestus's bakery: two millstones, an oven, and a counter. The side quest
// "Pānis Modestī" happens here; stealing the loaves starts a chase outside.

import { L, N, startChase } from '../../story/stageOne.js';

const W = 10;

async function talk(api, world, npc) {
  const f = world.state.flags;
  if (f.stoleLoaf && !f.paidForLoaves) {
    await api.say([L('Modestus', 'FŪR! Ubi est pecūnia mea?!', 'THIEF! Where is my money?!')]);
    return;
  }
  const r = await api.encounter('pistrinum', npc);
  if (r?.outcome === 'stoleLoaf') {
    await api.warp({ to: 'via', tx: 5, ty: 5, dir: 'down', style: 'fade' });
    startChase(world);
  }
}

export default {
  id: 'pistrinumMap',
  name: { zh: 'Pistrīnum', py: 'the bakery', en: 'Modestus’s bakery' },
  music: 'home',
  ambient: 'indoor',
  edge: 'void',
  grid: [
    'ω'.repeat(W),
    'ωωωωωωωωωω',
    'εεεεεεεϙεε',
    'εψεεεεεεεε',
    'εεεεκκκκεε',
    'εψεεεεεεεε',
    'εεεεεεεεεε',
    `${' '.repeat(4)}ε${' '.repeat(5)}`,
  ],
  spawn: { x: 4, y: 6, dir: 'up' },
  npcs: [
    { id: 'baker', char: 'baker', x: 6, y: 3, dir: 'down', name: 'Modestus', talk },
  ],
  warps: [{ x: 4, y: 7, to: 'via', tx: 5, ty: 5, dir: 'down', style: 'fade' }],
  examineTiles: {
    ψ: [N('A millstone shaped like an hourglass. A donkey walks round and round it, pushing the wooden bar, all day.')],
    ϙ: [N('The oven. It smells wonderful. Eighty-one loaves would fit in it, easily.')],
  },
};
