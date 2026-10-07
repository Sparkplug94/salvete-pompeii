// The Forum: the Temple of Jupiter (still under repair since the earthquake
// of 62) on the north side, the basilica to the west. On the Hilaria
// (25 March) the aedile holds a mock trial here.

import { createGrid } from './mapBuilder.js';
import { L, N } from '../../story/stageOne.js';

const W = 30;

function grid() {
  const g = createGrid(W, 20, 'ϕ');
  g.fill(0, 0, W, 2, 'Q');
  g.fill(0, 2, 3, 16, 'ω');
  g.fill(W - 3, 2, 3, 16, 'ω');
  g.fill(0, 9, 3, 3, 'ϕ'); // the street from the main road comes in here
  g.fill(9, 2, 12, 2, 'ω');
  for (let x = 9; x <= 20; x += 2) g.set(x, 4, 'χ');
  // colonnades down both long sides and along the south end
  for (let y = 5; y <= 16; y += 2) {
    if (y < 8 || y > 12) g.set(3, y, 'χ'); // (gap where the street comes in)
    g.set(W - 4, y, 'χ');
  }
  for (let x = 5; x <= W - 6; x += 2) g.set(x, 16, 'χ');
  g.fill(0, 18, W, 2, 'ω');
  return g.toStrings();
}

// The trial morning lasts until the crowd goes home (trialOver, under a card).
const trial = (s) => s.flags.hilariaDay && !s.flags.trialOver;

// After the verdict: the town laughs, Photis owns up (the "robbers" were
// wineskins brought to life by her mistake) and asks you to come tonight.
// The crowd goes home under a card, so nobody vanishes in plain view.
async function afterTrial(api, world) {
  await api.say([
    N('The whole forum is laughing. The aedile wipes his eyes and announces that the town will put up a statue of Lucius, the slayer of wineskins.'),
    L('Lūcius', 'Statuam habeō? Hahae!', 'I get a statue? Ha!'),
    N('Photis pushes through the crowd to you, red in the face.'),
    L('Phōtis', 'Ō mē miseram! Errāvī!', 'Oh, poor me! I made a mistake!'),
    N('Pamphile, Milo’s wife, wanted a lock of a young man’s hair for a spell. Photis couldn’t get one, so she brought her some goat hair, cut from three wineskins. In the night the spell worked on the wineskins: they came knocking at Milo’s door, and Lucius fought them.'),
    L('Phōtis', 'Pamphilē mīra est. Hodiē vesperī ad domum Milōnis venī, et spectā!', 'Pamphile is strange. Come to Milo’s house this evening, and watch!'),
  ]);
  await api.card({ title: 'Hilaria', sub: 'The crowd goes home laughing.' }, () => {
    api.flag('trialOver');
    world.refreshNpcs();
  });
}

export default {
  id: 'forum',
  name: { zh: 'Forum', py: 'the town square', en: 'Pompeii · the Forum' },
  music: 'lane',
  ambient: 'day',
  grid,
  spawn: { x: 1, y: 10, dir: 'right' },
  pigeons: [[12, 12], [18, 15], [7, 8]],
  props: [
    { type: 'shrine', x: 9, y: 14, seed: 2, examine: [N('A magistrate in a toga, on a plinth. Someone has hung a garland round his neck for the Hilaria.')] },
    { type: 'shrine', x: 20, y: 14, seed: 3, examine: [N('The base says this man paid for the games. He would like you to remember that.')] },
    { type: 'amphorae', x: 25, y: 13, examine: [N('A wine seller has set up in the colonnade. The aediles will move him on by noon.')] },
    { type: 'shrine', x: 6, y: 6, examine: [N('A bronze statue of a local worthy. The inscription lists every office he ever held.')] },
    { type: 'shrine', x: 23, y: 6, seed: 1, examine: [N('An emperor in marble. Somebody has drawn a moustache on him in charcoal.')] },
  ],
  labels: [
    { text: 'BASILICA', x: 0.2, y: 4.4, w: 2.6, h: 0.5, color: '#efe6d2', bg: '#7c2420' },
    { text: 'MACELLUM', x: 27.2, y: 4.4, w: 2.6, h: 0.5, color: '#efe6d2', bg: '#7c2420' },
    { text: 'IOVI·OPTIMO·MAXIMO', x: 10.4, y: 2.4, w: 9.2, h: 0.55, color: '#7c2420', bg: '#efe6d2' },
  ],
  npcs: [
    { id: 'aedilis', char: 'aedilis', x: 15, y: 8, dir: 'down', name: 'Aedīlis', when: trial, talk: async (api, w, npc) => {
      if (w.state.flags.hilaria) return api.say([L('Aedīlis', 'Iūdicium nōn est. Hodiē Hilaria sunt!', 'There is no trial. Today is the Hilaria!')]);
      const r = await api.encounter('iudicium', npc);
      if (r?.success) await afterTrial(api, w);
    } },
    { id: 'lucius', char: 'lucius', x: 13, y: 9, dir: 'down', name: 'Lūcius', when: trial, lines: [L('Lūcius', 'Iuvā mē! Trēs latrōnēs necāvī... crēdō.', 'Help me! I killed three robbers… I think.')] },
    // Photis has come to watch, at the back of the crowd.
    { id: 'photis', char: 'photis', x: 19, y: 13, dir: 'up', name: 'Phōtis', when: trial, lines: [L('Phōtis', 'Ō mē miseram...', 'Oh, poor me…')] },
    { id: 'crowd1', char: 'civis1', x: 11, y: 12, dir: 'up', name: 'Cīvis', when: trial, lines: [L('Cīvis', 'Hahae! Iūdicium!', 'Ha! A trial!')] },
    { id: 'crowd2', char: 'civis3', x: 18, y: 12, dir: 'up', name: 'Cīvis', when: trial, lines: [L('Cīvis', 'Spectā! Corpora sub linteō!', 'Look! Bodies under a sheet!')] },
    { id: 'crowd3', char: 'civis2', x: 15, y: 13, dir: 'up', name: 'Cīvis', when: trial, lines: [N('He is trying very hard not to laugh.')] },
    { id: 'fulvia', char: 'fulvia', x: 20, y: 10, dir: 'left', name: 'Fulvia', when: (s) => !trial(s), lines: [L('Fulvia', 'Forum magnum est, nōn? Templum Iovis nōndum refectum est.', 'The forum is big, isn’t it? The Temple of Jupiter still isn’t repaired.')] },
  ],
  warps: [9, 10, 11].map((y) => ({ x: 0, y, to: 'via', tx: 38, ty: 7, dir: 'left', style: 'fade' })),
  examineTiles: {
    χ: [N('Columns of the Temple of Jupiter. Scaffolding still leans against them: the earthquake of 62 cracked the whole temple.')],
    ω: [N('Painted plaster, covered in notices: elections, games, a lost mule.')],
  },
  onEnter(world, api) {
    if (trial(world.state) && !world.state.flags.trialIntro) {
      api.flag('trialIntro');
      world.run(() => api.say([N('The forum is packed. Three bodies lie under a sheet. Lucius stands in front of the aedile, looking very pale.')]));
    }
  },
};
