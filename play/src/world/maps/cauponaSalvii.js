// Mārcus philosophus (design doc §III): Salvius's tavern. A counter, a table
// in the corner where Diodorus drinks with two merchants from Alexandria, and
// on the wall the painted strip of dice players fighting and the landlord
// throwing them out (CIL IV 3494, REAL; the people in this room are INVENTED).

import { N } from '../../story/stageOne.js';
import { salviusTalk, diodorusTalk, iuliaTavern, marcusTavern, sextusTavern, mercatorTalk, mercatrixTalk, inTavern } from '../../story/marcus.js';

const W = 12;

export default {
  id: 'cauponaSalvii',
  name: { zh: 'Caupōna Salviī', py: 'Salvius’s tavern', en: 'Salvius’s tavern' },
  music: 'home',
  ambient: 'indoor',
  edge: 'void',
  grid: [
    'ω'.repeat(W),
    'Π'.repeat(W),
    'ε'.repeat(W),
    `εκκκ${'ε'.repeat(W - 4)}`,
    'ε'.repeat(W),
    'ε'.repeat(W),
    'ε'.repeat(W),
    'ε'.repeat(W),
    `${' '.repeat(4)}ε${' '.repeat(W - 5)}`,
  ],
  spawn: { x: 4, y: 7, dir: 'up' },
  props: [
    { type: 'diningTable', x: 8, y: 4, examine: [N('A table of cups, a jug, and a game of knucklebones nobody is playing. Diodorus’s side of it is very sticky.')] },
    { type: 'amphorae', x: 11, y: 2, examine: [N('Amphorae from all over: Vesuvian, Spanish, and one marked FALERNVM that Salvius keeps an eye on.')] },
    { type: 'bench', x: 1, y: 6, examine: [N('A bench for the dice players. The wood is scored with tallies of who owes whom.')] },
  ],
  npcs: [
    { id: 'salvius', char: 'salvius', x: 2, y: 2, dir: 'down', name: 'Salvius', keepFacing: true, talk: (api, w, npc) => salviusTalk(api, w, npc) },
    { id: 'diodorus', char: 'diodorus', x: 8, y: 3, dir: 'down', name: 'Diodōrus', keepFacing: true, talk: (api, w, npc) => diodorusTalk(api, w, npc) },
    { id: 'mercator', char: 'mercator', x: 10, y: 4, dir: 'left', name: 'Mercātor', keepFacing: true, talk: (api, w) => mercatorTalk(api, w) },
    { id: 'mercatrix', char: 'mercatrix', x: 7, y: 4, dir: 'right', name: 'Mercātrīx', keepFacing: true, talk: (api, w) => mercatrixTalk(api, w) },
    { id: 'marcus', char: 'marcus', x: 6, y: 6, dir: 'up', name: 'Mārcus', when: inTavern, talk: (api, w, npc) => marcusTavern(api, w, npc) },
    { id: 'iulia', char: 'iulia', x: 5, y: 5, dir: 'right', name: 'Iūlia', when: inTavern, talk: (api, w, npc) => iuliaTavern(api, w, npc) },
    { id: 'sextus', char: 'sextus', x: 8, y: 7, dir: 'up', name: 'Sextus', when: inTavern, talk: (api, w) => sextusTavern(api, w) },
  ],
  warps: [{ x: 4, y: 8, to: 'vicus', tx: 16, ty: 9, dir: 'down', style: 'fade' }],
  examineTiles: {
    Π: [
      N('A painted strip along the wall, like a comic. Two men at a table, playing dice. One shouts “Exsi!” (I’m out!). The other: “Non tria, duas est!” (Not three, it’s two!). In the last picture they are fighting, and the landlord pushes them out: “Itis foras rixsatis!” (Get out if you’re going to fight!)'),
      N('(These paintings are real, in the tavern of Salvius at Pompeii: CIL IV 3494.)'),
    ],
  },
};
