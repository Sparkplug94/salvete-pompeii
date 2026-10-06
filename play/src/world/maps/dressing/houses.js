// Furniture and small lives indoors: Avus's old army kit and kitchen,
// Milo's strongbox and his cold brazier, and the bakery's cat and slave.

import { L, N } from '../../../story/stageOne.js';
import { rotating } from './util.js';

const avus = {
  map: 'avusDomus',
  restyle: {
    '1,7': { examine: [N('Avus’s wine, from the slopes of Vesuvius. He says it is the best in Campania. He says that about everything from Pompeii.')] },
  },
  props: [
    { type: 'arma', x: 1, y: 3, examine: [N('Avus’s old army kit: a dented bronze helmet, a faded shield, and a short sword, oiled as if he might need it tomorrow.')] },
    { type: 'hearth', x: 11, y: 5, examine: [N('The kitchen corner: a cooking bench with a bronze pot of lentils on the grill. Avus cooks like a soldier: a lot, and the same thing every day.')] },
  ],
};

const milo = {
  map: 'miloDomus',
  props: [
    { type: 'arca', x: 1, y: 2, examine: [N('Milo’s strongbox, bound with iron and bolted to the floor. The lock is bigger than your hand. Milo looks at you, then at the box, then at you.')] },
    { type: 'brazier', x: 4, y: 7, examine: [N('A bronze brazier, cold. The ash in it is so old it has gone grey and soft as wool. The atrium is chilly.')] },
    { type: 'couch', x: 9, y: 8, examine: [N('A dining couch with room for three. Milo dines alone, on bread and yesterday’s cheese.')] },
  ],
};

const bakery = {
  map: 'pistrinumMap',
  props: [
    { type: 'sacks', x: 9, y: 6, examine: [N('Sacks of flour from the mill. One has a hole in it; a trail of small white paw prints leads from it to the oven.')] },
  ],
  npcs: [
    { id: 'servus', char: 'servus', x: 9, y: 4, dir: 'left', name: 'Servus', talk: rotating(
      [L('Servus', 'Pānem faciō. Multōs pānēs!', 'I’m making bread. Lots of loaves!')],
      [N('He kneads dough on a board, floury to the elbows, and scores each loaf into eight wedges before it goes into the oven.')],
    ) },
    { id: 'feles', char: 'feles', x: 8, y: 2, dir: 'down', name: 'Fēlēs', emote: '…', lines: [N('A cat asleep by the warm oven. The baker says she keeps the mice away. Nobody has told the mice.')] },
  ],
  examineTiles: {
    κ: [N('Round loaves cooling on the counter, each scored into eight wedges and stamped with the baker’s name, so nobody can pass off a bad loaf as his.')],
  },
};

export default [avus, milo, bakery];
