// Gradus II side lines (design doc §II Stage II "Optional", §III, §XIII):
// optional, and none of them changes the main story.
//
//   sq_munus    the games notice in the Forum (CIL IV 1189) and Aemilius
//               Celer, who paints the next one "alone, by moonlight"
//               (CIL IV 3884)
//   sq_celadus  Celadus the Thracian (CIL IV 4397, 4345), in the baths'
//               exercise yard: you tell him about Spartacus, another
//               Thracian, and the gladiators start grumbling about barley
//               (the "Hordeāriī" strike pays off on the last day)
//   sq_peculium Photis's freedom fund: count her savings; Milo raises her
//               price (he does every stage)
//   sq_passer   Publius and the sparrow (Catullus 2 and 3): find "Lesbia's"
//               sparrow, and a few days later bury it while he recites
//               Lūgēte, ō Venerēs
//   sq_cena     Publius's dinner (Catullus 13): he invites you, as long as
//               you bring the dinner
//   sq_pilleus  the auction-day boy who puts hats on Lucius and sells rides
//               (Apuleius's cruel boy, made comic: §XIII)
//   sq_uxor     the baker's wife at Sabinus's mill: the lover under the
//               kneading trough, Lucius's hoof, and a day at the millstone
//               for the lover (§XIII)
//
// The maps call these from world/maps/sideLines.js (and Photis's from
// miloDomus.js). After each one a toast gives its "Vērum est" note.

import '../assets/sideLineArt.js';
import { L, N } from './stageOne.js';
import { TASKS } from '../dialogue/tasks/index.js';

export const CENA_PRICE = 14; // asses: bread, cheese, wine and salt

function verum(api, taskId) {
  const v = TASKS[taskId]?.verum;
  if (v) api.toast({ icon: '📜', text: v.text });
}

// ------------------------------------------------------------ the games notice
export async function readMunusNotice(api, world) {
  if (!world.state.flags.stage2) {
    await api.say([N('A whitewashed stretch of wall. The sign painters keep it clean for the next notice.')]);
    return;
  }
  await api.say([
    N('A painted notice in big red letters (real: CIL IV 1189): “A. SVETTI CERTI AEDILIS FAMILIA GLADIATORIA PVGNABIT POMPEIS PR. K. IVNIAS. VENATIO ET VELA ERVNT.”'),
    N('Standard reading: Aulī Suettiī Certī aedīlis familia gladiātōria pugnābit Pompēiīs prīdiē Kalendās Iūniās. Vēnātiō et vēla erunt. “The gladiator troupe of Aulus Suettius Certus, aedile, will fight at Pompeii on the day before the Kalends of June. There will be a beast hunt, and awnings.”'),
  ]);
  api.flag('sqMunusRead');
}

export async function celerTalk(api, world, npc) {
  const f = world.state.flags;
  if (f.sqMunusDone) {
    await api.say([L('Celer', 'Hodiē lūna nōn est. Ergo diē pingō... sōlus, sīcut semper.', 'There’s no moon today. So I paint by day… alone, as always.')]);
    return;
  }
  if (!f.sqMunusRead) {
    await api.say([L('Celer', 'Salvē! Titulum lege, deinde mē rogā!', 'Hello! Read the notice, then ask me!')]);
    return;
  }
  const r = await api.encounter('munus', npc);
  if (r?.success) verum(api, 'munus');
}

// ------------------------------------------------------------ Celadus
export const celadusHere = (s) => Boolean(s.flags.stage2);

export async function readCeladusWall(api) {
  await api.say([
    N('Scratched into the plaster, more than once, in different hands (real: CIL IV 4397 and 4345, in the gladiators’ barracks; the game copies them here): “SVSPIRIVM PVELLARVM CELADVS TR(AEX)” and “PVELLARVM DECVS CELADVS TR(AEX)”.'),
    N('“Celadus the Thracian, the girls’ heartthrob.” “Celadus the Thracian, the pride of the girls.” Someone has added a heart. Someone else has crossed it out.'),
  ]);
}

export async function celadusTalk(api, world, npc) {
  const f = world.state.flags;
  if (f.sqCeladusDone) {
    await api.say([L('Celadus', 'Hordeum? Nōn iam! Gladiātōrēs cōgitant... Spartacus quoque cōgitābat.', 'Barley? Not any more! The gladiators are thinking… Spartacus was thinking too.')]);
    return;
  }
  if (!f.sqMunusDone) {
    await api.say([L('Celadus', 'Spectā mē! Celadus sum, Thraex. Puellae mē amant!', 'Look at me! I’m Celadus, a Thracian. The girls love me!')]);
    return;
  }
  const r = await api.encounter('celadus', npc);
  if (r?.success) verum(api, 'celadus');
}

// ------------------------------------------------------------ Photis's freedom fund
// Photis at Milo's house in Stage II, once she has gone home after the
// priests (photisLeft). Returns false when there's nothing for this module.
export async function peculiumTalk(api, world, npc) {
  const s = world.state;
  const f = s.flags;
  if (!f.stage2 || !f.photisLeft) return false;
  if (!f.sqPeculiumDone) {
    const r = await api.encounter('peculium', npc);
    if (!r?.success) return true;
    verum(api, 'peculium');
    if (s.money >= 4) {
      const i = await api.choose(L('Tū', 'Pecūniam dō?', 'Give her some money?'), ['Ecce, ūnus sēstertius. (Give her 4 asses.)', 'Nōn possum. (Not now.)']);
      if (i === 0) {
        s.money -= 4;
        world.game.bus.emit('money:changed', { money: s.money });
        api.flag('sqPeculiumGift');
        await api.say([L('Phōtis', 'Grātiās! Nunc quīnquāgintā sēstertiōs et ūnum habeō. Mīlō, cavē!', 'Thank you! Now I have fifty-one sesterces. Watch out, Milo!')]);
      }
    }
    return true;
  }
  await api.say([L('Phōtis', 'Ōlim lībera erō. Sed Mīlō pretium semper auget... avārus!', 'One day I’ll be free. But Milo always raises the price… the miser!')]);
  return true;
}

// ------------------------------------------------------------ Publius
export const sparrowLoose = (s) => Boolean(s.flags.sqPasserMet) && !s.flags.sqPasserFound;

export async function publiusTalk(api, world, npc) {
  const s = world.state;
  const f = s.flags;
  if (!f.sqPasserMet) {
    await api.encounter('passer', npc);
    return;
  }
  if (!f.sqPasserFound) {
    await api.say([L('Pūblius', 'Passerem quaere! Parvus et fuscus est, et “pīpī” dīcit.', 'Look for the sparrow! It’s small and brown, and it says “pip-pip”.')]);
    return;
  }
  if (!f.sqPasserReturned) {
    await api.say([
      N('You open your hands. The sparrow hops onto Publius’s finger and says “pīpī”.'),
      L('Pūblius', 'Passer! Dēliciae meae puellae! Grātiās, amīce! Hodiē poēma scrībam!', 'The sparrow! My girl’s darling! Thank you, my friend! Today I’ll write a poem!'),
      N('He runs off to take it back to “Lesbia”. You still don’t know who she is. Neither, you suspect, does her husband.'),
    ]);
    api.flag('sqPasserReturned');
    return;
  }
  if (!f.sqPasserDone) {
    // A few days pass for the poem, and for the sparrow (off screen).
    await api.card({ title: 'Paucīs post diēbus', sub: 'A few days later' }, () => api.flag('sqPasserDied'));
    await api.say([N('Publius is back in the Forum, dressed in dark grey. He holds a very small box.')]);
    const r = await api.encounter('lugete', npc);
    if (r?.success) verum(api, 'lugete');
    return;
  }
  if (!f.sqCenaInvited) {
    await api.encounter('cena', npc);
    return;
  }
  if (!f.sqCenaBought) {
    await api.say([L('Pūblius', 'Pānem, caseum, vīnum et sāl! In macellō emē!', 'Bread, cheese, wine and salt! Buy them at the market hall!')]);
    return;
  }
  if (!f.sqCenaDone) {
    await api.fade(() => api.flag('sqCenaDone'));
    await api.say([
      N('Dinner at Publius’s rented room, three floors up: your bread, your cheese, your wine, your salt. He provides the cups, and a great deal of poetry.'),
      L('Pūblius', 'Et ego tibi unguentum dō! Olface! Tōtus nāsus esse volēs!', 'And I give you perfume! Smell it! You’ll want to be all nose!'),
      N('It is, honestly, very good perfume. It is the only thing in the room that he paid for.'),
    ]);
    verum(api, 'cena');
    return;
  }
  await api.say([L('Pūblius', 'Lesbia mē nōn spectat... sed passer eam amābat, et passer mē amābat. Ergo...', 'Lesbia doesn’t look at me… but the sparrow loved her, and the sparrow loved me. So…')]);
}

export async function sparrowTalk(api, world) {
  await api.say([
    N('A small brown sparrow on the base of a statue, pecking at nothing. It has a red thread tied round one leg.'),
    L('Passer', 'Pīpī!', 'Pip-pip!'),
    N('You hold out a crust. It hops into your hands as if it does this every day, which, Publius says, it does.'),
  ]);
  api.flag('sqPasserFound');
  world.refreshNpcs();
}

export async function macellariusTalk(api, world, npc) {
  const s = world.state;
  const f = s.flags;
  if (f.sqCenaInvited && !f.sqCenaBought) {
    if (s.money < CENA_PRICE) {
      await api.say([L('Macellārius', 'Quattuordecim assēs, sī omnia vīs. Pecūniam nōn habēs? Redī!', 'Fourteen asses, if you want everything. You haven’t got the money? Come back!')]);
      return;
    }
    await api.encounter('cena_emere', npc);
    return;
  }
  await api.say([L('Macellārius', 'Piscēs, carō, pānis! Omnia hīc vēndō!', 'Fish, meat, bread! I sell everything here!')]);
}

// ------------------------------------------------------------ the boy with the hats
export const hatBoy = (s) => s.flags.auctionDay && !s.flags.auctionDone;

export async function hatBoyTalk(api, world, npc) {
  const s = world.state;
  if (s.flags.sqPilleusDone) {
    await api.say([L('Puer', 'Asinus pilleum amat! Ego quoque pilleum amō!', 'The donkey loves the cap! I love the cap too!')]);
    return;
  }
  const r = await api.encounter('pilleus', npc);
  if (r?.success) verum(api, 'pilleus');
}

// ------------------------------------------------------------ the baker's wife
// At Sabinus's mill all Vestalia day (the only day he lets you in before
// the 26th, when Lucius is sold).
export const wifeHere = (s) => s.flags.vestaliaDay && !s.flags.newsDay;

export async function wifeTalk(api, world, npc) {
  const f = world.state.flags;
  if (f.sqUxorDone) {
    await api.say([L('Uxor', 'Nihil vīdistī. Nihil audīvistī. Bene.', 'You saw nothing. You heard nothing. Good.')]);
    return;
  }
  const r = await api.encounter('pistoris_uxor', npc);
  if (!r?.success) return;
  await api.say([
    N('Lucius shifts his weight, and sets one hoof down on the edge of the kneading trough. Something under it says “AU!”'),
    L('Sabīnus', 'Quis est sub alveō?!', 'Who is under the kneading trough?!'),
    N('A young man crawls out, holding his fingers and covered in flour. The wife looks at the ceiling.'),
    L('Sabīnus', 'Tū! Crās tū molam versās, prō asinō! Tōtum diem!', 'You! Tomorrow you turn the millstone, instead of the donkey! All day!'),
    L('Asinus', 'Ō!', 'O!'),
    N('Lucius looks happier than you have seen him since March.'),
  ]);
  verum(api, 'pistoris_uxor');
}
