// Milo's house: black painted walls, a mosaic floor, a cold atrium (Milo
// won't pay for a fire), and Pamphile's locked door upstairs.

import { L, N, transformation } from '../../story/stageOne.js';
import { peculiumTalk } from '../../story/sideLines.js';

const W = 12;
const F = (s) => s.flags;
// Lucius lives here from the procession until the ointment, but on the trial
// morning he is in the Forum.
const trialMorning = (f) => f.hilariaDay && !f.trialOver;
// On the night of the 24th he is out at dinner, then walking home with you.
const nightOut = (f) => f.errandOver && !f.nightDone;
const lucius = (s) => F(s).sawProcession && !F(s).luciusDonkey && !trialMorning(F(s)) && !nightOut(F(s));
// Milo goes to bed early (lamp oil costs money): from the evening of the 25th
// until the robbers he is asleep, not in the atrium.
const miloAwake = (s) => !(F(s).owlEvening && !F(s).robbed);
// Photis is at the trial too (forum.js).
// On the morning of the 24th she is out in the street (via.js) for the errand.
const photis = (s) => F(s).metMilo && !trialMorning(F(s)) && !(F(s).errandDay && !F(s).errandOver);

// The first time inside: Milo remembers how you came in, Lucius greets you,
// you meet Photis (her own encounter), and Lucius sends you home to sleep.
// Nothing yet about a trial: that is news only in the morning.
async function welcome(api, world) {
  const f = world.state.flags;
  if (!f.luciusGreeted) {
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
      N('A young woman comes out of the kitchen, wiping her hands on her apron, and looks you up and down.'),
      L('Lūcius', '{NAME}! Salvē! Ecce Phōtis.', '{NAME}! Hello! This is Photis.'),
    ]);
    api.flag('luciusGreeted');
  }
  if (!f.metPhotis) {
    const p = world.npcs.find((n) => n.id === 'photis');
    const r = await api.encounter('photis', p);
    if (!r?.success) return;
  }
  await api.say([L('Lūcius', 'Nunc ad Avum ī et dormī. Mox... quis scit?', 'Now go to Avus and get some sleep. Soon… who knows?')]);
  api.flag('miloWelcome');
}

// Milo remembers the door: if you pushed in, everything costs you double.
async function miloTalk(api, world) {
  const s = world.state;
  const f = s.flags;
  if (f.pushedIn && !f.paidMiloDouble) {
    await api.say([L('Milō', 'Fūr! Ūnum assem nōn solvistī. Nunc duōs assēs dēbēs!', 'Thief! You didn’t pay one as. Now you owe two!')]);
    const i = await api.choose(L('Tū', 'Solvō?', 'Pay him?'), ['Ecce duo assēs. (Pay 2 asses.)', 'Nōn solvō! (Don’t pay.)']);
    if (i === 0 && s.money >= 2) {
      s.money -= 2;
      api.flag('paidMiloDouble');
      await api.say([L('Milō', 'Duo assēs... bene. Nunc fūr nōn es. Paene.', 'Two asses… fine. Now you’re not a thief. Nearly.')]);
    } else {
      await api.say([L('Milō', 'Hmm! Tē spectō, fūr!', 'Hmph! I’m watching you, thief!')]);
    }
    return;
  }
  if (f.hilaria) {
    await api.say([L('Milō', 'Lūcius statuam habēbit? Ego statuam nōn habeō...', 'Lucius will have a statue? I don’t have a statue…')]);
    return;
  }
  if (f.pushedIn) {
    await api.say([L('Milō', 'Oleum meum vīs? Tū duōs assēs dēbēs, nōn ūnum!', 'You want my oil? You pay two asses, not one!')]);
    return;
  }
  await api.say([L('Milō', 'Nōlī oleum meum cōnsūmere!', 'Don’t use up my oil!')]);
}

async function photisTalk(api, world, npc) {
  const f = world.state.flags;
  // Stage II, once she is home from the priests' cart: her freedom fund
  if (await peculiumTalk(api, world, npc)) return;
  if (!f.metPhotis) {
    await api.encounter('photis', npc);
    return;
  }
  if (f.trialOver && !f.sawOwl) {
    const r = await api.encounter('noctua', npc);
    if (r?.success) await api.say([L('Lūcius', 'Ego quoque volāre volō!', 'I want to fly too!')]);
    return;
  }
  if (f.sawOwl && !f.owlNext) {
    await api.say([L('Phōtis', 'Lūcius pyxidem vult. Ō, mē miseram! Nunc ad Avum ī et dormī.', 'Lucius wants the box. Oh, poor me! Now go to Avus and sleep.')]);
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
  ambient: (s) => (F(s).owlEvening && !F(s).robbed ? 'night' : 'indoor'),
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
    { id: 'milo', char: 'milo', x: 2, y: 3, dir: 'right', name: 'Milō', when: miloAwake, talk: (api, w) => miloTalk(api, w) },
    { id: 'photis', char: 'photis', x: 9, y: 3, dir: 'down', name: 'Phōtis', talk: photisTalk, when: photis },
    { id: 'lucius', char: 'lucius', x: 8, y: 6, dir: 'left', name: 'Lūcius', when: lucius, talk: (api, w) => {
      const f = w.state.flags;
      if (f.owlNext) return transformation(api, w);
      if (f.sawOwl) return api.say([L('Lūcius', 'Crās avis erō! Volābō super Vesuvium!', 'Tomorrow I’ll be a bird! I’ll fly over Vesuvius!')]);
      if (f.hilaria) return api.say([L('Lūcius', 'Statuam habeō! Sed Pamphilē... quid in cubiculō facit?', 'I have a statue! But Pamphile… what does she do in her room?')]);
      if (!f.miloWelcome) return welcome(api, w);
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
    else if (f.owlEvening && !f.sawOwl && !f.owlIntro) {
      api.flag('owlIntro');
      world.run(() => api.say([N('The house is dark. Milo has gone to bed to save oil. Somewhere upstairs, a door creaks.')]));
    }
  },
};
