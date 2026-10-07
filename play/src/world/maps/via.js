// The main street: Avus's house, Modestus's bakery and a shop on the north
// side, Milo's house across the street from the fountain. West: down to the
// Sea Gate and the harbour. East: the Forum.

import { createGrid } from './mapBuilder.js';
import { questActive } from '../../core/gameState.js';
import { L, N } from '../../story/stageOne.js';
import { fullery, fulleryHiring, gardener, priestsCaught } from '../../story/stageTwo.js';

const W = 40;
export const DOORS = { bakery: 5, avus: 11, milo: 13, sabinus: 32 };
// Stage II: a side street north to the Vesuvius Gate.
const GATE_ST = [28, 29];

function grid() {
  const g = createGrid(W, 16, 'β');
  g.fill(0, 0, W, 2, 'Q');
  // north facades (rows 2–4): bakery · Avus · shop · more shops
  g.fill(0, 2, W, 3, 'ω');
  g.fill(9, 2, 6, 3, 'ρ');
  g.fill(20, 2, 5, 3, 'ρ');
  g.fill(30, 2, 4, 3, 'ρ');
  g.set(DOORS.bakery, 4, 'δ').set(6, 4, 'ξ').set(7, 4, 'ξ');
  g.set(DOORS.avus, 4, 'δ');
  for (const x of [16, 17, 18, 22, 23, 26, 27, 31, 32, 36, 37]) g.set(x, 4, 'ξ');
  g.fill(GATE_ST[0], 0, 2, 5, 'β');
  g.fill(0, 5, W, 1, 'π');
  g.set(13, 5, 'φ');
  // the street (rows 6–8) with stepping stones
  for (const x of [20, 33]) for (let y = 6; y <= 8; y++) g.set(x, y, 'σ');
  g.fill(0, 9, W, 1, 'π');
  // south facades (rows 10–12): Milo's house and shops
  g.fill(0, 10, W, 3, 'ω');
  g.fill(9, 10, 8, 3, 'ρ');
  g.set(DOORS.milo, 10, 'δ');
  g.set(DOORS.sabinus, 10, 'δ');
  for (const x of [3, 4, 19, 20, 24, 25, 29, 30, 35]) g.set(x, 10, 'ξ');
  g.fill(0, 13, W, 3, 'Q');
  return g.toStrings();
}

const procession = (s) => s.flags.day2 && !s.flags.sawProcession;
// Evening of the 25th (the owl) and of the 26th (the donkey), until the robbers.
const evening = (s) => s.flags.owlEvening && !s.flags.robbed;
// Stage II: the priests of the Syrian goddess at their cart, after the auction.
const priestsOut = (s) => s.flags.auctionDone && (!s.flags.wonAuction || s.flags.goatMiracle);
const priests = (s) => priestsOut(s) && !s.flags.caughtPriests;
// Photis stays after the arrest to tell you where Lucius has gone.
const photisAtCart = (s) => priestsOut(s) && !s.flags.photisLeft;
const millShut = (s) => s.flags.caughtPriests && !s.flags.vestaliaDay;
const gardenerHere = (s) => s.flags.millSold && !s.flags.gardenerLeft;

async function gateStreet(api, world) {
  if (!world.state.flags.stage2) {
    await api.say([N('A side street up to the Vesuvius Gate. Beyond it: vineyards, and the mountain. Avus says the hills are full of robbers.')]);
    return;
  }
  await api.warp({ to: 'mons', tx: 14, ty: 20, dir: 'up', style: 'fade' });
}

// Photis by the cart. If you bought Lucius at the auction, you go for the
// priests first; it gets you nowhere, and Photis has a better idea.
async function photisCart(api, world) {
  const f = world.state.flags;
  if (f.wonAuction && !f.confrontedPriests) {
    api.flag('confrontedPriests');
    await api.say([
      N('Lucius is tied to the back of the cart. You march straight past Photis to the priests.'),
      L('Tū', 'Asinum meum habētis!', 'You’ve got my donkey!'),
      L('Philēbus', 'Asinum? Quem asinum? Dea tibi caprum dedit! Mīrāculum erat!', 'A donkey? What donkey? The goddess gave you a goat! It was a miracle!'),
      N('Philebus steps in front of the donkey and smiles at you. The other priest bangs his tambourine louder.'),
      N('Photis pulls you back by the sleeve.'),
    ]);
  }
  await api.say([L('Phōtis', 'Rogā illōs aliquid! Ōrāculum illōrum rīdiculum est.', 'Ask them something! Their oracle is ridiculous.')]);
}

async function oracle(api, world, npc) {
  const f = world.state.flags;
  if (f.wonAuction && !f.confrontedPriests) {
    await photisCart(api, world);
    return;
  }
  const r = await api.encounter('oraculum', npc);
  if (r?.success) await priestsCaught(api, world);
}

// The Isis procession: Lucius needs a lamp (lucerna), you buy one from the
// seller (lucerna_emere) and give it to him (lucerna_dare). Then the
// procession moves off behind a title card, so its people don't just vanish.
async function luciusProcession(api, world, npc) {
  const f = world.state.flags;
  if (!f.needLamp) {
    await api.encounter('lucerna', npc);
    return;
  }
  if (!f.haveLamp) {
    await api.say([L('Lūcius', 'Ecce mercātor! Ibi, prope amphorās.', 'There’s the seller! Over there, by the amphorae.')]);
    return;
  }
  const r = await api.encounter('lucerna_dare', npc);
  if (!r?.success) return;
  await api.say([L('Lūcius', 'Nunc nāvem sequor... posteā ad domum Milōnis redeō. Venī posteā!', 'Now I follow the ship… afterwards I’m going back to Milo’s house. Come later!')]);
  await api.say([N('Lucius lights his lamp from a priest’s torch and takes his place in the line. The priests lift Isis’s little ship onto their shoulders.')]);
  await api.card({ title: 'Nāvigium Īsidis', sub: 'The procession moves off toward the sea.' }, () => {
    api.flag('sawProcession');
    world.refreshNpcs();
  });
  api.toast({ icon: '🪔', text: 'Lucius has his lamp. Isis’s ship sails.' });
}

// 24 March: Photis waits outside Avus's door for the hair errand (capillus),
// then tells you to fetch Lucius from dinner tonight and goes back to Milo's
// under a fade.
const errand = (s) => s.flags.errandDay && !s.flags.errandOver;

async function photisErrand(api, world, npc) {
  if (!world.state.flags.hairErrand) {
    const r = await api.encounter('capillus', npc);
    if (!r?.success) return;
  }
  await api.say([
    L('Phōtis', 'Grātiās! Nunc ad Pamphilēn eō.', 'Thanks! Now I’m going to Pamphile.'),
    L('Phōtis', 'Et hodiē vesperī Lūcius prope forum cum amīcīs est. Multum vīnum bibet! Tū eum domum dūc!', 'And this evening Lucius is at a dinner near the Forum with friends. He’ll drink a lot of wine! You bring him home!'),
    N('Photis hurries back across the street to Milo’s house, the goat hair hidden in her fist.'),
  ]);
  await api.fade(() => {
    api.flag('errandOver');
    world.refreshNpcs();
  });
}

// 24 March, night: walk drunk Lucius home from his dinner near the Forum.
// Going east toward the Forum after the errand brings the night (a card), and
// Lucius follows you (companion.js). Near Milo's door three dark shapes are
// banging to get in; Lucius stabs them, and a fade covers the rest.
const nightWalk = (s) => s.flags.nightWalk && !s.flags.nightDone;
const night = (s) => s.flags.nightWalk && !s.flags.hilariaDay;

async function nightFalls(api, world) {
  await api.card({ title: 'Nox', sub: '24 March · the night before the Hilaria' }, () => {
    api.flag('nightWalk');
    world.refreshNpcs();
  });
  await api.say([
    N('Night. At a house near the Forum the dinner is over, and Lucius comes out singing, holding on to the doorpost. He has drunk a great deal of wine.'),
    L('Lūcius', '{NAME}! Salvē, {AMICE}! Vīnum bonum... multum vīnum!', '{NAME}! Hello, my friend! Good wine… lots of wine!'),
    L('Lūcius', 'Ubi est domus Milōnis? Dūc mē!', 'Where is Milo’s house? Lead me!'),
  ]);
  api.flag('luciusFetched');
}

async function shapesAtDoor(api, world) {
  api.flag('sawShapes');
  await api.say([
    N('At Milo’s door, three big dark shapes are banging to get in. Thump. Thump. Thump. In the dark you can’t make out a face, only round, heavy bodies.'),
    L('Lūcius', 'Quid? Latrōnēs! Trēs latrōnēs!', 'What? Robbers! Three robbers!'),
    L('Lūcius', 'Abīte, latrōnēs! Ego Lūcius sum!', 'Go away, robbers! I am Lucius!'),
    N('The shapes don’t go. They lurch toward his voice. Lucius draws his sword.'),
  ]);
  api.sfx('flash');
  await api.say([
    N('He stabs the first, then the second, then the third. Each one sags with a long, wet sigh and sinks to the paving.'),
    L('Tū', 'Lūcī! Quid fēcistī?!', 'Lucius! What have you done?!'),
    N('Something dark spreads across the stones. The whole street suddenly smells of wine, but then, so does Lucius.'),
    L('Lūcius', 'Trēs latrōnēs necāvī! Nunc... dormiō.', 'I’ve killed three robbers! Now… I sleep.'),
  ]);
  await api.fade(() => {
    api.flag('nightDone');
    world.refreshNpcs();
  });
  await api.say([N('When you look again, Lucius has stumbled inside and bolted the door. The street is dark and quiet. Somewhere, something drips. Time to go home to bed.')]);
}

async function lampSeller(api, world, npc) {
  const s = world.state;
  if (procession(s) && s.flags.needLamp && !s.flags.haveLamp) {
    await api.encounter('lucerna_emere', npc);
    return;
  }
  if (procession(s) && s.flags.haveLamp) {
    await api.say([L('Mercātor', 'Lucerna tua bona est. Valē!', 'That’s a good lamp you have. Goodbye!')]);
    return;
  }
  await api.say([L('Mercātor', 'Lucernae! Lucernae bonae! Duo assēs!', 'Lamps! Good lamps! Two asses!')]);
}

async function miloDoor(api, world) {
  const f = world.state.flags;
  if (!f.sawProcession) {
    await api.say([N('A heavy door with a bronze knocker. Nobody answers.')]);
    return;
  }
  if (nightWalk(world.state)) {
    await shapesAtDoor(api, world);
    return;
  }
  if (f.nightDone && !f.hilariaDay) {
    await api.say([N('The door is bolted. Inside, someone is snoring.')]);
    return;
  }
  if (!f.metMilo) {
    if (!f.laterThatDay) {
      await api.card({ title: 'Posteā', sub: '5 March · later that day' }, () => api.flag('laterThatDay'));
    }
    // 5: Milo opens the door himself; he doesn't appear from nowhere.
    await api.say([N('You knock. The door opens a crack, and a thin man with a sour face blocks the doorway. This must be Milo.')]);
    const r = await api.encounter('milo_door', null);
    if (!r?.success && !r?.outcome) return;
    api.flag(r.outcome === 'pushedIn' ? 'pushedIn' : 'paidMilo');
  }
  // The owl scene is "that night": knock after the trial and it's evening.
  if (f.trialOver && !f.owlEvening) {
    await api.card({ title: 'Vesper', sub: '25 March · evening' }, () => api.flag('owlEvening'));
  }
  await api.warp({ to: 'miloDomus', tx: 6, ty: 8, dir: 'up', style: 'fade' });
}

export default {
  id: 'via',
  name: { zh: 'Via', py: 'the main street', en: 'Pompeii · the main street' },
  music: 'lane',
  ambient: (s) => (night(s) ? 'night' : evening(s) ? 'dusk' : 'day'),
  grid,
  spawn: { x: 1, y: 7, dir: 'right' },
  pigeons: [[8, 7], [27, 8]],
  props: [
    { type: 'planeTree', x: 2, y: 5 },
    { type: 'amphorae', x: 19, y: 5, examine: [N('The shopkeeper’s amphorae, stacked against the wall.')] },
    { type: 'lampStall', x: 22, y: 5, examine: [N('A trestle table of clay oil lamps, each with a little nozzle for the wick. One of them is burning, to show that they work.')] },
    { type: 'cart', x: 28, y: 7, examine: [N('A cart with one wheel off. Its owner is arguing with a carpenter.')] },
  ],
  labels: [
    { text: 'PISTRĪNUM', x: 4.2, y: 2.3, w: 3.6, h: 0.5, color: '#efe6d2', bg: '#7c2420' },
    { text: 'TABERNA', x: 15.6, y: 2.3, w: 3, h: 0.5, color: '#efe6d2', bg: '#7c2420' },
    { text: 'O·V·F', x: 21, y: 2.5, w: 2.6, h: 0.5, color: '#a8332b', bg: '#efe6d2' },
    { text: '↑ PORTA·VESVVINA', x: 30.1, y: 2.3, w: 4.6, h: 0.5, color: '#efe6d2', bg: '#7c2420' },
    { text: 'PISTRINVM·SABINI', x: 29.6, y: 12.3, w: 4.8, h: 0.5, color: '#efe6d2', bg: '#7c2420' },
  ],
  npcs: [
    { id: 'aquaria', char: 'aquaria', x: 14, y: 5, dir: 'down', name: 'Fēmina', talk: async (api, w, npc) => {
      if (!w.state.flags.knowsAvus) {
        await api.encounter('via', npc);
        return;
      }
      await api.say([L('Fēmina', 'Aqua bona est! Ex monte venit.', 'The water is good! It comes from the mountains.')]);
    } },
    { id: 'puer', char: 'puer', x: 24, y: 9, dir: 'down', name: 'Puer', wander: 3, lines: [
      L('Puer', 'Asinum habēs? Ego asinōs amō!', 'Do you have a donkey? I love donkeys!'),
    ], when: (s) => !s.flags.robbed },
    // the hair errand (24 March)
    { id: 'photis', char: 'photis', x: 12, y: 6, dir: 'left', name: 'Phōtis', when: errand, talk: (api, w, npc) => photisErrand(api, w, npc) },
    // the night of the 24th: three dark shapes at Milo's door
    ...[12, 13, 14].map((x, i) => ({ id: `umbra${i + 1}`, char: 'umbra', x, y: 9, dir: 'up', name: 'Umbra', when: nightWalk })),
    // the Isis procession (5 March)
    { id: 'lucius', char: 'lucius', x: 24, y: 7, dir: 'left', name: 'Lūcius', when: procession, talk: (api, w, npc) => luciusProcession(api, w, npc) },
    { id: 'lucernarius', char: 'lucernarius', x: 21, y: 5, dir: 'down', name: 'Mercātor', talk: (api, w, npc) => lampSeller(api, w, npc) },
    { id: 'priest1', char: 'priest', x: 27, y: 7, dir: 'left', name: 'Sacerdōs', when: procession, lines: [L('Sacerdōs', 'Īsis nāvēs servat! Rosās spectā!', 'Isis protects the ships! Look at the roses!')] },
    { id: 'priest2', char: 'priest', x: 29, y: 6, dir: 'left', name: 'Sacerdōs', when: procession, lines: [N('A priest of Isis in white linen, carrying a garland of roses and shaking a rattle.')] },
    { id: 'crowd1', char: 'civis1', x: 26, y: 5, dir: 'down', name: 'Cīvis', when: procession, lines: [L('Cīvis', 'Hodiē nāvis Īsidis in mare it!', 'Today Isis’s ship goes out to sea!')] },
    { id: 'crowd2', char: 'civis3', x: 22, y: 9, dir: 'up', name: 'Cīvis', when: procession, lines: [L('Cīvis', 'Quot rosae! Pulchrum est!', 'So many roses! It’s beautiful!')] },
    { id: 'crowd3', char: 'civis4', x: 30, y: 9, dir: 'up', name: 'Cīvis', when: procession, lines: [L('Cīvis', 'Spectā sacerdōtēs!', 'Look at the priests!')] },
    // ---- Stage II
    { id: 'pullus', char: 'pullus', x: 31, y: 5, dir: 'down', name: 'Pullus', when: (s) => s.flags.stage2, talk: async (api, w, npc) => {
      if (fulleryHiring(w.state.flags)) {
        await fullery(api, w, npc);
        return;
      }
      await api.say([L('Pullus', 'Mox mīles erō! Mīlitēs nōn olent... fortasse.', 'Soon I’ll be a soldier! Soldiers don’t smell… maybe.')]);
    } },
    { id: 'philebus', char: 'philebus', x: 27, y: 7, dir: 'right', name: 'Philēbus', when: priests, talk: (api, w, npc) => oracle(api, w, npc) },
    { id: 'gallus', char: 'gallus', x: 29, y: 8, dir: 'up', name: 'Sacerdōs', when: priests, lines: [N('A priest of the Syrian goddess in a saffron robe, whirling and banging a tambourine. Under the cart, something gold glints.')] },
    // Lucius, tied behind the priests' cart until Sabinus buys him at the sale.
    { id: 'donkeyCart', char: 'donkey', x: 30, y: 7, dir: 'left', name: 'Asinus', when: (s) => priestsOut(s) && !s.flags.donkeySold, lines: [N('Lucius, tied to the back of the priests’ cart. He gives you a long look.'), L('Asinus', 'Ō!', 'O!')] },
    { id: 'photis', char: 'photis', x: 25, y: 6, dir: 'right', name: 'Phōtis', when: photisAtCart, talk: (api, w) => photisCart(api, w) },
    { id: 'hortulanus', char: 'hortulanus', x: 31, y: 8, dir: 'left', name: 'Hortulānus', when: gardenerHere, talk: (api, w, npc) => gardener(api, w, npc) },
    { id: 'donkeyGarden', char: 'donkey', x: 30, y: 8, dir: 'right', name: 'Asinus', when: gardenerHere, lines: [L('Asinus', 'Ō! Ō!', 'O! O!')] },
  ],
  warps: [
    ...[6, 7, 8].map((y) => ({ x: 0, y, to: 'portus', tx: 14, ty: 2, dir: 'down', style: 'fade' })),
    // After Photis's errand, heading for the Forum brings the night and Lucius.
    ...[6, 7, 8].map((y) => ({ x: W - 1, y, script: (api, world) => nightFalls(api, world), when: (w) => w.state.flags.errandOver && !w.state.flags.nightWalk })),
    ...[6, 7, 8].map((y) => ({ x: W - 1, y, to: 'forum', tx: 1, ty: 10, dir: 'right', style: 'fade', when: (w) => !night(w.state) })),
    { x: DOORS.bakery, y: 4, to: 'pistrinumMap', tx: 4, ty: 6, dir: 'up', style: 'fade' },
    { x: DOORS.avus, y: 4, to: 'avusDomus', tx: 5, ty: 8, dir: 'up', style: 'fade', when: (w) => w.state.flags.knowsAvus || w.state.flags.metAvus },
    { x: DOORS.milo, y: 10, script: (api, world) => miloDoor(api, world) },
    ...GATE_ST.map((x) => ({ x, y: 0, script: (api, world) => gateStreet(api, world) })),
    // Sabinus lets nobody in until the Vestalia.
    { x: DOORS.sabinus, y: 10, when: (w) => millShut(w.state), script: (api) => api.say([
      N('The mill door is barred. Inside, a millstone creaks round and round, and someone says, very tiredly: “Ō…”'),
      L('Sabīnus', 'Abī! Nēminem admittō! Venī Vestālibus!', 'Go away! I let nobody in! Come at the Vestalia!'),
    ]) },
    { x: DOORS.sabinus, y: 10, to: 'sabiniPistrinum', tx: 4, ty: 6, dir: 'up', style: 'fade' },
  ],
  examine: {
    [`${DOORS.avus},4`]: [N('A plain door. Behind it, someone is whistling a marching song.')],
  },
  examineTiles: {
    φ: [N('A street fountain. The water pours from a carved head into a stone basin. Pompeii has dozens of these.')],
    σ: [N('Stepping stones, so you can cross without stepping in what the street carries. The cart wheels go between them.')],
    ξ: [N('Wooden shutters. At night the shops close them; in the day they fold back.')],
  },
  // A lamp over Milo's door and the glow of the fountain, for the night walk.
  lights: [{ x: 13.5, y: 10.2, r: 46, color: 'rgba(255,170,90,0.55)' }, { x: 14.5, y: 5.8, r: 30 }],
  onStep(world, api, x, y) {
    if (nightWalk(world.state) && !world.state.flags.sawShapes && Math.abs(x - 13) + Math.abs(y - 9) <= 2) world.run((a) => shapesAtDoor(a, world));
  },
  onEnter(world, api) {
    const f = world.state.flags;
    if (!f.leftPortus) api.flag('leftPortus'); // Fulvia has gone on to the Forum
    if (procession(world.state) && !f.processionIntro) {
      api.flag('processionIntro');
      world.run(() => api.say([N('The street is full of people. A priest of Isis in white linen walks past with a garland of roses, shaking a rattle. Further up, among the priests, is Lucius.')]));
    }
    if (questActive(world.state, 's1_avus') && !f.knowsAvus && !f.viaIntro) {
      api.flag('viaIntro');
      world.run(() => api.say([N('The main street. Shops, painted walls, election notices, and a woman filling her jug at the fountain.')]));
    }
  },
};
