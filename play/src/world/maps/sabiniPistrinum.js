// Sabinus's mill and bakery, at the east end of the main street (south
// side). From 7 June Lucius turns one of its millstones; on the Vestalia
// (9 June) he wears a garland and has the day off.

import { L, N, sabinusTalk } from '../../story/stageTwo.js';

const W = 10;
const atMill = (s) => s.flags.caughtPriests && !s.flags.newsDay; // sold "this morning" on the 26th

export default {
  id: 'sabiniPistrinum',
  name: { zh: 'Pistrīnum Sabīnī', py: 'the mill', en: 'Sabinus’s mill' },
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
    { id: 'sabinus', char: 'sabinus', x: 6, y: 3, dir: 'down', name: 'Sabīnus', talk: (api, w, npc) => sabinusTalk(api, w, npc) },
    { id: 'donkey', char: 'donkey', x: 2, y: 4, dir: 'left', name: 'Asinus', when: atMill, talk: (api, w) => api.say(w.state.flags.vestaliaDay
      ? [N('Lucius has a garland of violets between his ears and is fast asleep, standing up.'), L('Asinus', 'Ō... zzz...', 'O… zzz…')]
      : [N('Lucius is walking round and round the millstone. He sees you and walks round faster.'), L('Asinus', 'Ō! Ō! Ō!', 'O! O! O!')]) },
  ],
  warps: [{ x: 4, y: 7, to: 'via', tx: 32, ty: 9, dir: 'down', style: 'fade' }],
  onEnter(world, api) {
    const f = world.state.flags;
    // The Vestalia: the first time you see Lucius since the priests' cart.
    if (f.vestaliaDay && !f.knowsPrice && !f.millReunion) {
      api.flag('millReunion');
      world.run((a) => a.say([
        N('There he is, by the millstone: Lucius, with a garland of violets between his ears, dozing on his feet. He opens one eye. Then the other.'),
        L('Asinus', 'Ō!', 'O!'),
        N('Sabinus, floury to the elbows, looks up from his oven.'),
      ]));
    }
  },
  examineTiles: {
    ψ: [N('A millstone shaped like an hourglass. The donkey pushes the wooden bar round and round; flour falls out at the bottom.')],
    ϙ: [N('The oven. Sabinus’s loaves are stamped with his name, so nobody can steal the credit.')],
  },
};
