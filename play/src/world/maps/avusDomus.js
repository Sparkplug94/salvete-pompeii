// Avus's house: a small atrium house with a pool for rainwater, the household
// shrine, his magpie Cicero, a bed in the back, and a straw-floored stable.

import { L, N, robbers } from '../../story/stageOne.js';
import { sleep, avusTalk, afterWedding } from '../../story/stageTwo.js';
import { companionOf } from '../companion.js';

const W = 12;
// Stage II: back from the cave, before the wedding.
const guests = (s) => s.flags.rescued && !s.flags.married;

async function talk(api, world, npc) {
  const s = world.state;
  const f = s.flags;
  if (await avusTalk(api, world, npc)) return;
  if (!f.metAvus) {
    const r = await api.encounter('avus', npc);
    if (r?.success) {
      await api.say([L('Avus', 'Pānem nōn habeō. Ī ad Modestum, prope domum meam!', 'I have no bread. Go to Modestus, next door!')]);
      api.flag('breadErrand');
    }
    return;
  }
  if (f.robbed) {
    await api.say([L('Avus', 'Latrōnēs in Vesuviō habitant. Mox eōs quaerimus. Mīles sum; nōn timeō!', 'The robbers live on Vesuvius. Soon we go looking for them. I’m a soldier; I’m not afraid!')]);
    return;
  }
  if (!f.day2) {
    await api.say([L('Avus', 'Fessus es? Lectus tuus ibi est. Crās est fēstum Īsidis!', 'Tired? Your bed is over there. Tomorrow is the festival of Isis!')]);
    return;
  }
  if (!f.sawProcession) {
    await api.say([L('Avus', 'Lūcius in viā est, cum sacerdōtibus Īsidis. Ī!', 'Lucius is out in the street with the priests of Isis. Go!')]);
    return;
  }
  if (!f.metMilo) {
    await api.say([L('Avus', 'Domus Milōnis trāns viam est, prope fontem.', 'Milo’s house is across the street, by the fountain.')]);
    return;
  }
  await api.say([L('Avus', 'In Britanniā cum Vespasiānō pugnāvī. Tum erat lēgātus, nōn imperātor!', 'I fought in Britain with Vespasian. Back then he was a general, not the emperor!')]);
}

export default {
  id: 'avusDomus',
  name: { zh: 'Domus Avī', py: 'Avus’s house', en: 'Avus’s house' },
  music: 'home',
  ambient: 'indoor',
  edge: 'void',
  grid: [
    'Π'.repeat(W),
    `ΠϒΠΠΠΠΠΠΠΠΠΠ`,
    'εεεεεεεεεενε',
    'εεεεεεεεεεεε',
    'εεεειιεεεεεε',
    'εεεειιεεεεεε',
    'εεεεεεεεεεεε',
    'εεεεεεεεττττ',
    'εεεεεεεεττττ',
    `${' '.repeat(5)}ε${' '.repeat(6)}`,
  ],
  spawn: { x: 5, y: 8, dir: 'up' },
  props: [
    { type: 'birdcage', x: 8, y: 2, examine: (api, w) => api.say([L('Cicerō', w.state.flags.metAvus ? 'SALVĒ! SALVĒ! STULTE!' : 'QUIS ES? QUIS ES?', w.state.flags.metAvus ? 'HELLO! HELLO! IDIOT!' : 'WHO ARE YOU? WHO ARE YOU?')]) },
    { type: 'amphorae', x: 1, y: 7 },
  ],
  npcs: [
    { id: 'avus', char: 'avus', x: 3, y: 3, dir: 'down', name: 'Avus', talk },
    { id: 'donkey', char: 'donkey', x: 9, y: 7, dir: 'left', name: 'Asinus', when: (s) => (s.flags.donkeyHome && !s.flags.robbed) || guests(s), lines: [L('Asinus', 'Ō!', 'O!')] },
    { id: 'charite', char: 'charite', x: 6, y: 3, dir: 'down', name: 'Charitē', when: guests, talk: async (api, w, npc) => {
      const r = await api.encounter('nuptiae', npc);
      if (r?.success) await afterWedding(api, w);
    } },
    // Photis, come over from Milo's for the homecoming (and to stop the roses)
    { id: 'photis', char: 'photis', x: 2, y: 5, dir: 'right', name: 'Phōtis', when: guests, lines: [
      L('Phōtis', 'Rosae? Nōn hīc! Locum sacrum quaerimus, et auxilium Īsidis.', 'Roses? Not here! We’re looking for a sacred place, and the help of Isis.'),
    ] },
    { id: 'tlepolemus', char: 'tlepolemus', x: 7, y: 3, dir: 'down', name: 'Tlēpolemus', when: guests, lines: [
      L('Tlēpolemus', 'Nōmen meum vērum est Tlēpolemus. Haemus nōmen latrōnis erat!', 'My real name is Tlepolemus. Haemus was a robber’s name!'),
    ] },
  ],
  warps: [{ x: 5, y: 9, to: 'via', tx: 11, ty: 5, dir: 'down', style: 'fade' }],
  examine: {
    '10,2': (api, w) => sleep(api, w),
    '1,1': [N('The household shrine: the Lares, painted dancing with wine cups, and a snake to guard the house. A little bread lies on the altar.')],
  },
  examineTiles: {
    ι: [N('The impluvium: rain from the open roof collects here. Today a fallen fig leaf is sailing across it.')],
    Π: [N('Red painted walls, a bit faded. A crack runs up from the floor: the earthquake of 62.')],
    τ: [N('Straw for a stable. Avus had a mule once.')],
  },
  onEnter(world, api) {
    const f = world.state.flags;
    if (companionOf(world.state) === 'donkey' && !f.donkeyHome) {
      api.flag('donkeyHome');
      world.refreshNpcs();
      world.run((a) => robbers(a, world));
    }
  },
};
