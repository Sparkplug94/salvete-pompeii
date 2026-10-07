// Modestus's bakery: two millstones, an oven, and a counter. The side quest
// "Pānis Modestī" happens here; stealing the loaves starts a chase outside.

import { L, N, startChase } from '../../story/stageOne.js';

const W = 10;

async function talk(api, world, npc) {
  const f = world.state.flags;
  // A thief who never paid: Modestus lets you pay him back (no failure is
  // permanent).
  if (f.stoleLoaf && !f.paidForLoaves) {
    await api.encounter('pistrinum_solvere', npc);
    return;
  }
  // After the loaves are paid for: a short repeat visit, not the whole sale.
  if (f.stoleLoaf) {
    await api.say([L('Modestus', 'Ecce fūr meus! Pecūniam habeō... sed tē spectō!', 'Well, if it isn’t my thief! I have my money… but I’m watching you!')]);
    return;
  }
  if (f.boughtBread) {
    await api.say([L('Modestus', 'Salvē iterum! Pānis bonus erat, nōn?', 'Hello again! The bread was good, wasn’t it?')]);
    return;
  }
  const r = await api.encounter('pistrinum', npc);
  if (r?.outcome === 'stoleLoaf') {
    // Severus is already in the street when the fade lifts.
    await api.warp({ to: 'via', tx: 5, ty: 5, dir: 'down', style: 'fade', mid: () => startChase(world) });
    await api.say([
      N('Modestus is shouting behind you. Out in the street, a broad man in a belted tunic, with a club at his side, turns round: Severus, the aedile’s man, who keeps order on the main street.'),
      L('Sevērus', 'Fūr! Siste!', 'Thief! Stop!'),
      N('He is coming for you. Run for a door, or stand still and talk your way out.'),
    ]);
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
