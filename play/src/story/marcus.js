// Mārcus philosophus (design doc §III, INVENTED): the Stage II half of the
// side line. After the news on 26 June (Titus is emperor), a sailor in the
// Forum has seen three Romans land at the harbour: Marcus, his sister Iulia
// and her husband Sextus, from Ørberg's Familia Romana, grown up. Marcus has
// to lecture before the emperor on the Kalends of November, and wants his old
// tutor Diodorus for a crash course. The quests (core/gameState.js):
//   s2_epistula  Epistula Caesaris   the letter on the quay       (epistula)
//   s2_diodorus  Ubi est Diodōrus?   Hedone's bar, Salvius's      (hedone, salvius)
//   s2_magister  Magister ēbrius     refusal, bargain, tabs, the
//                                    public apology               (diodorus, iulia,
//                                    salvius_solutio, hedone_solutio, confessio)
// and a plant for Stage III: the two Alexandrian merchants at Diodorus's
// table (Medus and Lydia, never named here). Iulia nearly places them;
// Marcus doesn't. The bath attendant from the design doc's trail isn't in
// this chain: the baths aren't built (see docs/next.md).
//
// Who is where:
//   portus   Marcus, Iulia, Sextus   from the news (heardNews) until they go up to the town
//   forum    the sailor               newsDay until the letter; the trio while you search
//   vicus    Hedone, at her bar       always
//   caupona  Salvius, Diodorus and the two merchants always; the trio once you bring them

import '../assets/marcusCast.js';
import { L, N } from './stageOne.js';

// Marcus's purse: Hedone's tab (six cups of Falernian at four asses) and
// Salvius's (LX on his wall).
const TAB_HEDONE = 24;
const TAB_SALVIUS = 60;

const addMoney = (world, n) => {
  world.state.money += n;
  world.game.bus.emit('money:changed', { money: world.state.money });
};

// ------------------------------------------------------------ who is where

export const atHarbour = (s) => s.flags.heardNews && !s.flags.trioLeftHarbour;
export const sailorHere = (s) => s.flags.newsDay && !s.flags.readLetter;
export const inForum = (s) => s.flags.trioLeftHarbour && !s.flags.trioInTavern;
export const inTavern = (s) => s.flags.trioInTavern;

// ------------------------------------------------------------ the Forum

// The sailor who brought them from Puteoli.
export async function sailorTalk(api, world) {
  const f = world.state.flags;
  if (!f.heardNews) {
    await api.say([L('Nauta', 'Audī praecōnem! Ille clāmat, nōn ego.', 'Listen to the crier! He does the shouting, not me.')]);
    return;
  }
  if (!f.marcusRumour) {
    await api.say([
      L('Nauta', 'Audīvistī? Hodiē nāvem ē Puteolīs dūxī. In nāve erant trēs Rōmānī.', 'Have you heard? Today I brought a ship over from Puteoli. There were three Romans on board.'),
      L('Nauta', 'Ūnus epistulam Caesaris habet! Nunc in portū sunt.', 'One of them has a letter from the emperor! They’re down at the harbour now.'),
      N('He lowers his voice. “The one with the letter says he’s the most famous philosopher in Rome. He was seasick the whole way.”'),
    ]);
    api.flag('marcusRumour');
    return;
  }
  await api.say([L('Nauta', 'Trēs Rōmānī in portū sunt, sub portā. Ī et spectā!', 'The three Romans are at the harbour, below the gate. Go and have a look!')]);
}

// ------------------------------------------------------------ the harbour

export function harbourArrival(world, api) {
  const f = world.state.flags;
  if (!atHarbour(world.state) || f.trioLanded) return;
  api.flag('trioLanded');
  world.run(() => api.say([
    N('A ship from Puteoli has just tied up at the quay. Three Romans in good clothes stand among their luggage, looking up at the Sea Gate.'),
    N('One, in a fine toga, is waving a letter with a purple seal. A sharp-eyed woman beside him has a rose pinned to her stola. A quiet man is counting the bags.'),
  ]));
}

export async function marcusHarbour(api, world, npc) {
  const r = await api.encounter('epistula', npc);
  if (!r?.success) return;
  await api.say([
    L('Iūlia', 'Diodōrus vīnum semper amābat. Nauta nōbīs dīxit: optima caupōna est Hedonēs, prope forum.', 'Diodorus always loved wine. The sailor told us: the best bar in town is Hedone’s, near the Forum.'),
    L('Iūlia', 'Nunc senex est, cum barbā longā, et virgam semper portat. Ōlim Mārcum virgā verberābat!', 'He’s an old man now, with a long beard, and he always carries a rod. He used to beat Marcus with it!'),
    L('Mārcus', 'Ego in forō exspectābō, et cōgitābō. Philosophī cōgitant.', 'I shall wait in the Forum, and think. Philosophers think.'),
    L('Iūlia', 'Nōs omnēs in forō exspectāmus. Quaere Diodōrum, et redī ad nōs!', 'We’ll all wait in the Forum. Find Diodorus, and come back to us!'),
    N('The three of them set off up the ramp to the Sea Gate. Sextus carries all the bags.'),
  ]);
  await api.fade(() => {
    api.flag('trioLeftHarbour');
    world.refreshNpcs();
  });
}

// ------------------------------------------------------------ the trio in the Forum

async function fetchTrio(api) {
  await api.say([
    L('Tū', 'Diodōrum invēnī! In caupōnā Salviī est.', 'I’ve found Diodorus! He’s in Salvius’s tavern.'),
    L('Mārcus', 'Euge! Ego eum invēnī! ... Nōs eum invēnimus. Venīte!', 'Hooray! I found him! … We found him. Come on!'),
    N('You lead the three of them along the street east of the Forum, to Salvius’s door.'),
  ]);
  api.flag('trioInTavern');
  await api.warp({ to: 'cauponaSalvii', tx: 4, ty: 6, dir: 'up', style: 'fade' });
  await api.say([N('Marcus stops inside the door and straightens his toga. In the corner, the old man with the beard hasn’t seen you yet.')]);
}

export async function iuliaForum(api, world) {
  if (world.state.flags.tabSalvius) return fetchTrio(api);
  await api.say([L('Iūlia', 'Invēnistīne Diodōrum? Nōndum? Quaere caupōnam Hedonēs, prope forum.', 'Have you found Diodorus? Not yet? Look for Hedone’s bar, near the Forum.')]);
}

export async function marcusForum(api, world) {
  if (world.state.flags.tabSalvius) return fetchTrio(api);
  await api.say([L('Mārcus', 'Ego hīc cōgitō; tū quaeris. Optimē!', 'I think here; you search. Excellent!')]);
}

export const sextusLines = [N('Sextus nods to you. He doesn’t say anything. He rarely does.')];

// ------------------------------------------------------------ Hedone's bar

export async function hedoneTalk(api, world, npc) {
  const f = world.state.flags;
  if (f.readLetter && !f.tabHedone) {
    await api.encounter('hedone', npc);
    return;
  }
  if (f.dealStruck && !f.paidHedone) {
    if (!f.paidSalvius) {
      await api.say([L('Hedonē', 'Pecūniam habēs? Prīmum Salvium solve! Ille proximus est, et īrātus.', 'You’ve got money? Pay Salvius first! He’s next door, and he’s angry.')]);
      return;
    }
    await api.encounter('hedone_solutio', npc);
    return;
  }
  if (f.paidHedone) {
    await api.say([L('Hedonē', 'Diodōrus solvit! Hodiē mīrāculum vīdī.', 'Diodorus paid! Today I’ve seen a miracle.')]);
    return;
  }
  if (f.tabHedone) {
    await api.say([L('Hedonē', 'Salvium rogā, in caupōnā proximā!', 'Ask Salvius, in the tavern next door!')]);
    return;
  }
  await api.say([L('Hedonē', 'Ūnō asse vīnum, duōbus melius, quattuor Falernum!', 'Wine for one as, better for two, Falernian for four!')]);
}

// ------------------------------------------------------------ Salvius's tavern

export async function salviusTalk(api, world, npc) {
  const f = world.state.flags;
  if (f.readLetter && !f.tabSalvius) {
    if (!f.tabHedone) {
      await api.say([L('Salvius', 'Senex cum barbā? Multī senēs hīc bibunt. Prīmum Hedonēn rogā: illa omnēs nōvit.', 'An old man with a beard? Lots of old men drink here. Ask Hedone first: she knows everybody.')]);
      return;
    }
    const r = await api.encounter('salvius', npc);
    if (!r?.success) return;
    await api.say([
      N('In the corner, under the painting, sits an old man with a long beard, a cane propped against his stool. Two richly dressed strangers share his table.'),
      N('Is it Diodorus? You’ve never seen him. Better fetch Marcus and the others from the Forum: they know his face.'),
    ]);
    return;
  }
  if (f.dealStruck && !f.paidSalvius) {
    await api.encounter('salvius_solutio', npc);
    return;
  }
  if (f.paidSalvius) {
    await api.say([L('Salvius', 'Bibite, lūdite, et solvite! Sīcut Diodōrus... hodiē.', 'Drink, play, and pay! Like Diodorus… today.')]);
    return;
  }
  await api.say([L('Salvius', 'Salvē! Tālīs lūdis? Vīnum bibis? Sed nūllae rixae!', 'Hello! Playing knucklebones? Drinking wine? But no fights!')]);
}

export async function diodorusTalk(api, world, npc) {
  const f = world.state.flags;
  if (!f.trioInTavern) {
    await api.say([L('Diodōrus', 'Nōlī mē vexāre. Bibō.', 'Don’t bother me. I’m drinking.')]);
    return;
  }
  if (!f.diodorusRefused) {
    const r = await api.encounter('diodorus', npc);
    if (!r?.success) return;
    await api.say([
      N('Diodorus turns his back on the family and pours himself another cup. Iulia takes your elbow.'),
      L('Iūlia', 'Nōbīscum nōn loquitur? Bene. Tēcum loquitur. Venī hūc: cōnsilium habeō.', 'He won’t talk to us? Fine. He talks to you. Come here: I have a plan.'),
    ]);
    return;
  }
  if (!f.dealStruck) {
    await api.say([L('Diodōrus', 'Cum illā familiā nōn loquor. Iūliam rogā, sī vīs.', 'I don’t talk to that family. Ask Iulia, if you like.')]);
    return;
  }
  if (!f.diodorusAgrees) {
    await api.say([f.paidSalvius && f.paidHedone
      ? L('Diodōrus', 'Tabulae solūtae sunt? Bene. Nunc Mārcum audīre volō!', 'The tabs are paid? Good. Now I want to hear Marcus!')
      : L('Diodōrus', 'Prīmum tabulās solve! Deinde Mārcus dīcet.', 'Pay the tabs first! Then Marcus speaks.')]);
    return;
  }
  await api.say([L('Diodōrus', 'Autumnō, Mārce. Nunc bibō.', 'In the autumn, Marcus. Now I drink.')]);
}

export async function iuliaTavern(api, world, npc) {
  const f = world.state.flags;
  if (f.diodorusRefused && !f.dealStruck) {
    const r = await api.encounter('iulia', npc);
    if (!r?.success) return;
    addMoney(world, TAB_HEDONE + TAB_SALVIUS);
    api.toast({ icon: '👛', text: `Marcus’s purse: ${TAB_HEDONE + TAB_SALVIUS} asses, for Salvius (${TAB_SALVIUS}) and Hedone (${TAB_HEDONE}).` });
    return;
  }
  if (f.diodorusAgrees) {
    await api.say([L('Iūlia', 'Nunc frāter meus philosophiam discet. Vidēbimus.', 'Now my brother will learn philosophy. We shall see.')]);
    return;
  }
  if (f.dealStruck) {
    await api.say([L('Iūlia', 'Solve tabulās! Prīmum Salvium, deinde Hedonēn.', 'Pay the tabs! Salvius first, then Hedone.')]);
    return;
  }
  await api.say([L('Iūlia', 'Ecce Diodōrus. Senex est... sed virga eius nōn mūtāta est!', 'There’s Diodorus. He’s old… but his rod hasn’t changed!')]);
}

export async function marcusTavern(api, world, npc) {
  const f = world.state.flags;
  if (f.paidSalvius && f.paidHedone && !f.diodorusAgrees) {
    const r = await api.encounter('confessio', npc);
    if (r?.success) await finale(api, world);
    return;
  }
  if (f.diodorusAgrees) {
    await api.say([L('Mārcus', 'Diodōrus mē docēbit! Ego eī persuāsī.', 'Diodorus is going to teach me! I persuaded him.')]);
    return;
  }
  if (f.dealStruck) {
    await api.say([L('Mārcus', 'Pecūniam meam habēs. Cūrā eam! Et nōlī numerāre cōram mē: timeō.', 'You have my money. Take care of it! And don’t count it in front of me: I’m scared.')]);
    return;
  }
  await api.say([L('Mārcus', 'Ō Diodōre... Ille nōn mūtātus est. Ego quoque nōn mūtātus sum. Hoc malum est.', 'Oh, Diodorus… He hasn’t changed. I haven’t changed either. That’s the trouble.')]);
}

export async function sextusTavern(api, world) {
  if (world.state.flags.diodorusAgrees) {
    await api.say([L('Sextus', 'Bene dīxistī, Mārce.', 'Well said, Marcus.'), N('He wrote it, of course.')]);
    return;
  }
  await api.say(sextusLines);
}

// The two merchants at Diodorus's table: never named in Stage II.
export async function mercatorTalk(api, world) {
  const lines = [L('Mercātor', 'Salvē. Ex Alexandrīā venīmus. Linum et vitrum vēndimus.', 'Hello. We come from Alexandria. We sell linen and glass.')];
  if (inTavern(world.state)) lines.push(N('A big, sleek man in fine Egyptian linen, with a gold ring on every finger. Whenever Marcus looks his way, he finds his cup very interesting.'));
  await api.say(lines);
}

export async function mercatrixTalk(api, world) {
  const lines = [L('Mercātrīx', 'Nāvis nostra in portū est. Magna nāvis!', 'Our ship is in the harbour. A big ship!')];
  if (inTavern(world.state)) lines.push(N('A striking woman in sea-green, kohl round her eyes. She is watching Iulia over the rim of a glass cup.'));
  await api.say(lines);
}

// After Marcus's speech: Diodorus agrees, and the merchants are nearly recognised.
async function finale(api) {
  await api.say([
    L('Diodōrus', 'Bene, Mārce. Rēctē dīxistī. Tē docēbō, sed nōn hodiē: hodiē bibō.', 'Good, Marcus. You said it right. I’ll teach you, but not today: today I drink.'),
    L('Diodōrus', 'Autumnō tē docēbō, celeriter: Sōcratem, Platōnem, Diogenem!', 'In the autumn I’ll teach you, fast: Socrates, Plato, Diogenes!'),
    L('Mārcus', 'Audīvistis? Diodōrus mē docēbit! Ego eī persuāsī!', 'Did you hear? Diodorus will teach me! I persuaded him!'),
    L('Iūlia', 'Tū?', 'You?'),
    N('At the corner table, the two merchants from Alexandria have watched all of this very closely. Iulia turns, and looks at the woman in sea-green for a long moment.'),
    L('Iūlia', 'Ignōsce mihi... nōnne tē nōvī? Ōlim... Rōmae?', 'Forgive me… don’t I know you? Long ago… in Rome?'),
    L('Mercātrīx', 'Mē? Fortasse. Multae fēminae Rōmae sunt.', 'Me? Perhaps. There are a lot of women in Rome.'),
    N('Her husband has turned to the wall, and is studying the painting of the dice players with great interest.'),
    L('Mārcus', 'Mercātōrēs! Salvēte! Ego sum Mārcus, philosophus clārissimus!', 'Merchants! Hello! I am Marcus, the most famous philosopher!'),
    L('Mercātor', 'Nōvimus.', 'We know.'),
    N('Marcus beams. Iulia frowns, and goes on frowning. Sextus writes something down.'),
    N('Diodorus raises his cup to the room. The crash course will be in the autumn, here, at Salvius’s.'),
  ]);
}
