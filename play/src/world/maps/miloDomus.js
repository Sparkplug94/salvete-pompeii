// Milo's house: black painted walls, a mosaic floor, a cold atrium (Milo
// won't pay for a fire), and Pamphile's locked door upstairs.

import { L, N, transformation } from '../../story/stageOne.js';

const W = 12;
const lucius = (s) => s.flags.sawProcession && !s.flags.luciusDonkey;

// The first time inside: Milo remembers how you came in, Lucius introduces
// Photis, and sends you home to sleep (the trial is the next morning).
async function welcome(api, world) {
  const f = world.state.flags;
  api.flag('miloWelcome');
  if (f.pushedIn) {
    await api.say([
      N('Milo is waiting in the atrium with his arms folded. He has not forgotten the door.'),
      L('Milō', 'Nōn solvistī! Fūr es!', 'You didn’t pay! You’re a thief!'),
      L('Milō', 'Oleum meum nōlī spectāre! Spectāre quoque nōn grātuītum est!', 'Don’t look at my oil! Looking isn’t free either!'),
      L('Lūcius', 'Hahae! Mīlō tē nōn amat, {AMICE}.', 'Ha! Milo doesn’t like you, my friend.'),
    ]);
  } else {
    await api.say([
      N('Milo counts your coin twice, then bites it.'),
      L('Milō', 'Ūnus as... bene. Sed lucernam nōn accendō!', 'One as… fine. But I’m not lighting a lamp!'),
    ]);
  }
  await api.say([
    L('Lūcius', '{NAME}! Salvē! Ecce Phōtis.', '{NAME}! Hello! This is Photis.'),
    L('Phōtis', 'Salvē, {AMICE}! Phōtis sum.', 'Hello, friend! I’m Photis.'),
    L('Lūcius', 'Nunc ad Avum ī et dormī. Crās... nesciō quid crās erit!', 'Now go to Avus and get some sleep. Tomorrow… who knows what tomorrow will bring!'),
  ]);
}

async function miloTalk(api, world) {
  const f = world.state.flags;
  if (f.hilaria) {
    await api.say([L('Milō', 'Lūcius statuam habet? Ego statuam nōn habeō...', 'Lucius has a statue? I don’t have a statue…')]);
    return;
  }
  if (f.pushedIn) {
    await api.say([L('Milō', 'Fūr! Nōlī oleum meum cōnsūmere!', 'Thief! Don’t use up my oil!')]);
    return;
  }
  await api.say([L('Milō', 'Nōlī oleum meum cōnsūmere!', 'Don’t use up my oil!')]);
}

async function photisTalk(api, world, npc) {
  const f = world.state.flags;
  if (f.hilaria && !f.sawOwl) {
    await api.encounter('noctua', npc);
    return;
  }
  if (f.sawOwl && !f.owlNext) {
    await api.say([L('Phōtis', 'Lūcius pyxidem vult. Crās vesperī... Ō, mē miseram!', 'Lucius wants the box. Tomorrow evening… oh, poor me!')]);
    return;
  }
  if (f.luciusDonkey && !f.knowsCure) {
    await api.encounter('asinus', npc);
    return;
  }
  await api.say([L('Phōtis', 'Mīlō avārus est. Lucernam nūllam accendit!', 'Milo is a miser. He won’t light a single lamp!')]);
}

export default {
  id: 'miloDomus',
  name: { zh: 'Domus Milōnis', py: 'Milo’s house', en: 'Milo’s house' },
  music: 'home',
  ambient: 'indoor',
  edge: 'void',
  grid: [
    'Λ'.repeat(W),
    'ΛΛΛΛΛΛΛΛΔΛΛΛ',
    'μμμμμμμμμμμμ',
    'μμμμμμμμμμμμ',
    'μμμμμιιμμμμμ',
    'μμμμμιιμμμμμ',
    'μμμμμμμμμμμμ',
    'μμμμμμμμμμμμ',
    'μμμμμμμμμμμμ',
    `${' '.repeat(6)}μ${' '.repeat(5)}`,
  ],
  spawn: { x: 6, y: 8, dir: 'up' },
  props: [{ type: 'amphorae', x: 10, y: 7, examine: [N('Milo’s wine. Each amphora has his name on it, twice.')] }],
  npcs: [
    { id: 'milo', char: 'milo', x: 2, y: 3, dir: 'right', name: 'Milō', talk: (api, w) => miloTalk(api, w) },
    { id: 'photis', char: 'photis', x: 9, y: 3, dir: 'down', name: 'Phōtis', talk: photisTalk, when: (s) => s.flags.metMilo },
    { id: 'lucius', char: 'lucius', x: 8, y: 6, dir: 'left', name: 'Lūcius', when: lucius, talk: (api, w) => {
      const f = w.state.flags;
      if (f.owlNext) return transformation(api, w);
      if (f.sawOwl) return api.say([L('Lūcius', 'Crās avis erō! Volābō super Vesuvium!', 'Tomorrow I’ll be a bird! I’ll fly over Vesuvius!')]);
      if (f.hilaria) return api.say([L('Lūcius', 'Statuam habeō! Sed Pamphilē... quid in cubiculō facit?', 'I have a statue! But Pamphile… what does she do in her room?')]);
      if (f.metMilo && !f.hilaria) return api.say([L('Lūcius', 'Hīc habitō. Mīlō avārus est, sed Phōtis... Phōtis pulchra est.', 'I live here. Milo is a miser, but Photis… Photis is lovely.')]);
      return api.say([L('Lūcius', 'Salvē!', 'Hello!')]);
    } },
    { id: 'donkeyHere', char: 'donkey', x: 8, y: 6, dir: 'left', name: 'Asinus', when: (s) => s.flags.luciusDonkey && !s.flags.knowsCure, lines: [L('Asinus', 'Ō! Ō!', 'O! O!')] },
  ],
  warps: [{ x: 6, y: 9, to: 'via', tx: 13, ty: 9, dir: 'down', style: 'fade' }],
  examine: {
    '8,1': [N('Pamphile’s door. Locked. A smell of herbs and something burnt.')],
  },
  examineTiles: {
    Λ: [N('Black walls with thin red lines. Fashionable, and cheap to keep clean.')],
    ι: [N('The rainwater pool. Milo has put a sign in it: NŌLĪ BIBERE.')],
  },
  onEnter(world, api) {
    const f = world.state.flags;
    if (f.owlNext && !f.luciusDonkey) world.run((a) => transformation(a, world));
    else if (f.metMilo && !f.miloWelcome) world.run((a) => welcome(a, world));
  },
};
