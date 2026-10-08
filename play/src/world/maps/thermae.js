// Side quests · The Stabian Baths, off the main street (south side). Up top
// the changing room (apodyterium), with niches in the walls for clothes; below
// it the exercise yard (palaestra) with its sundial. Here your tunic is
// stolen (sq_tunica), and a slave calls the hours (sq_hora). Open from
// Stage II; see story/sideQuests.js.

import { L, N } from '../../story/stageOne.js';
import { capsariusTalk, thiefTalk, horariusTalk } from '../../story/sideQuests.js';

const W = 14;
const stage2 = (s) => Boolean(s.flags.stage2);

export default {
  id: 'thermae',
  name: { zh: 'Thermae', py: 'the baths', en: 'Pompeii · the Stabian Baths' },
  music: 'home',
  ambient: 'day',
  edge: 'void',
  grid: [
    'ω'.repeat(W),
    'Π'.repeat(W),
    'μ'.repeat(W),
    'μ'.repeat(W),
    'ωωωωωωδδωωωωωω',
    `χ${'ϕ'.repeat(W - 2)}χ`,
    'ϕ'.repeat(W),
    `χ${'ϕ'.repeat(W - 2)}χ`,
    `${' '.repeat(6)}ϕ${' '.repeat(7)}`,
  ],
  spawn: { x: 6, y: 7, dir: 'up' },
  props: [
    { type: 'solarium', x: 10, y: 6, examine: [
      N('The sundial: a stone bowl cut with eleven hour lines, and a bronze pointer whose shadow walks across them from sunrise to sunset.'),
      N('Its inscription is in Oscan, Pompeii’s old language from before the Romans came, and names the quaestor Maras Atinius, who had it made. (Real: the sundial of the Stabian Baths.)'),
    ] },
    { type: 'bench', x: 2, y: 3, examine: [N('A bench for taking off your sandals. Someone has scratched a lot of names into it.')] },
  ],
  npcs: [
    { id: 'capsarius', char: 'capsarius', x: 6, y: 2, dir: 'down', name: 'Capsārius', when: stage2, talk: (api, w, npc) => capsariusTalk(api, w, npc) },
    { id: 'furBalnearius', char: 'furBalnearius', x: 3, y: 6, dir: 'right', name: 'Vir', when: (s) => stage2(s) && !s.flags.sqTunicaBack, talk: (api, w, npc) => thiefTalk(api, w, npc) },
    { id: 'horarius', char: 'horarius', x: 11, y: 6, dir: 'left', name: 'Hōrārius', when: stage2, talk: (api, w, npc) => horariusTalk(api, w, npc) },
    { id: 'luctator1', char: 'athleta1', x: 8, y: 7, dir: 'left', name: 'Āthlēta', when: stage2, lines: [L('Āthlēta', 'Pugnāmus! Spectā!', 'We’re wrestling! Watch!')] },
    { id: 'luctator2', char: 'athleta2', x: 7, y: 7, dir: 'right', name: 'Āthlēta', when: stage2, lines: [N('He is losing, and pretending it is part of his plan.')] },
  ],
  warps: [{ x: 6, y: 8, to: 'via', tx: 27, ty: 9, dir: 'down', style: 'fade' }],
  examineTiles: {
    Π: [N('Niches in the painted wall, one for each bather’s clothes. The attendant watches them. Mostly.')],
    χ: [N('The colonnade round the exercise yard. Men wrestle, play ball and show off in the sun.')],
  },
  onEnter(world, api) {
    if (world.state.flags.stage2 && !world.state.flags.sqThermaeIntro) {
      api.flag('sqThermaeIntro');
      world.run(() => api.say([N('The Stabian Baths. Here is the exercise yard, the palaestra, with a sundial in the sun; up ahead, the changing room, with niches in the walls for clothes. Through there are the warm room, the hot room and the cold plunge.')]));
    }
  },
};
