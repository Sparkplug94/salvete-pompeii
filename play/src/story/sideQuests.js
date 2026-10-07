// Gradus II town side quests (design doc §III "Town side quests", rows marked
// II): one person each, one short conversation, mostly from real wall texts
// (§VIII). Optional; none of them changes the main story.
//
//   sq_urna      Felix's bronze pot (CIL IV 64): read the notice on his shop,
//                find the pot at the harbour, claim 65 sesterces
//   sq_primus    the Arriana Polliana rental notice (CIL IV 138): ask Primus
//   sq_successus Successus, Iris and the rival on the wall (CIL IV 8258–8259)
//   sq_tunica    the bath thief at the Stabian Baths
//   sq_hora      the slave who calls the hours by the baths' sundial
//   sq_garum     Scaurus's flower of mackerel garum
//
// Economy: the pot's reward is the real 65 sesterces, more than Sabinus's 40,
// so the notice goes up only once Sabinus has named his price (knowsPrice):
// it is a third way to raise the mill money, after Avus's vine stick and the
// fullery, and it can't buy the auction (which the fullery alone pays for).
//
// After each quest a toast gives its "Vērum est" note (the task's `verum`,
// with its source in the data). The maps call these from
// world/maps/sideQuests.js.

import '../assets/sideQuestArt.js';
import { L, N } from './stageOne.js';
import { TASKS } from '../dialogue/tasks/index.js';

const SESTERTIUS = 4; // asses
const MILL_PRICE = 40 * SESTERTIUS; // as in stageTwo.js
const POT_REWARD = 65 * SESTERTIUS;
export const GARUM_PRICE = 12; // asses

const addMoney = (world, n) => {
  world.state.money += n;
  world.game.bus.emit('money:changed', { money: world.state.money });
};

// The "Vērum est" note for a finished side quest.
function verum(api, taskId) {
  const v = TASKS[taskId]?.verum;
  if (v) api.toast({ icon: '📜', text: v.text });
}

// ------------------------------------------------------------ the bronze pot
export const potNotice = (s) => Boolean(s.flags.knowsPrice);
export const potOnQuay = (s) => potNotice(s) && !s.flags.sqUrnaFound;

export async function readPotNotice(api, world) {
  if (!potNotice(world.state)) {
    await api.say([N('Wooden shutters. At night the shops close them; in the day they fold back.')]);
    return;
  }
  await api.say([
    N('A new notice, painted on the shop wall in red (a real Pompeian notice, CIL IV 64, in its own spelling): “URNA AENIA PEREIT DE TABERNA. SEIQVIS RETTVLERIT DABVNTVR HS LXV.”'),
    N('Standard reading: Urna aēnea periit dē tabernā. Sī quis rettulerit, dabuntur HS LXV. “A bronze pot has gone missing from the shop. Whoever brings it back will be given 65 sesterces.”'),
    N('Sixty-five sesterces. That is more than Sabinus wants for Lucius.'),
  ]);
  api.flag('sqUrnaRead');
}

export async function felixTalk(api, world, npc) {
  const f = world.state.flags;
  if (f.sqUrnaDone) {
    await api.say([L('Fēlīx', 'Urna mea iterum in tabernā est. Grātiās!', 'My pot is back in the shop. Thanks!')]);
    return;
  }
  if (f.sqUrnaFound) {
    const r = await api.encounter('urna', npc);
    if (!r?.success) return;
    addMoney(world, POT_REWARD);
    api.toast({ icon: '🪙', text: 'Sixty-five sesterces (260 asses)!' });
    if (f.knowsPrice && !f.hasMillMoney && world.state.money >= MILL_PRICE) {
      api.flag('hasMillMoney');
      api.toast({ icon: '💰', text: 'You have the forty sesterces for Sabinus. Sleep until the day you promised him.' });
    }
    verum(api, 'urna');
    return;
  }
  if (f.sqUrnaRead) {
    await api.say([L('Fēlīx', 'Titulum lēgistī? Urna mea abest! Fūr ad portum fūgit... sed ego tabernam relinquere nōn possum.', 'You’ve read the notice? My pot is gone! The thief ran off to the harbour… but I can’t leave the shop.')]);
    return;
  }
  await api.say([L('Fēlīx', 'Ō mē miserum! Lege titulum meum!', 'Oh, poor me! Read my notice!')]);
}

// The pot, by the boats at the harbour (an "npc", so it can go).
export async function potTalk(api, world) {
  if (!world.state.flags.sqUrnaRead) {
    await api.say([N('A bronze pot by the boats, half full of fish heads. Someone has been cooking in it. It is none of your business.')]);
    return;
  }
  await api.say([
    N('A bronze pot by the boats, half full of fish heads. Scratched on its handle: FELICIS, “Felix’s”. This is the pot from the notice!'),
    N('Nobody is watching. The sailors are arguing about the wind.'),
  ]);
  api.flag('sqUrnaFound');
  world.refreshNpcs();
  await api.say([N('You tip out the fish heads and tuck the pot under your arm. It smells terrible. Felix’s shop is next to Avus’s house.')]);
}

// ------------------------------------------------------------ Primus
export async function readRentalNotice(api, world) {
  if (!world.state.flags.stage2) {
    await api.say([N('A whitewashed board on a stand, waiting for the next notice.')]);
    return;
  }
  await api.say([
    N('A painted notice (real: CIL IV 138, painted on the Arriana Polliana block itself; the game puts a copy here): “INSVLA ARRIANA POLLIANA CN. ALLEI NIGIDI MAI. LOCANTVR EX K. IVLIS PRIMIS TABERNAE CVM PERGVLIS SVIS ET CENACVLA EQVESTRIA ET DOMVS. CONDVCTOR CONVENITO PRIMVM CN. ALLEI NIGIDI MAI SER.”'),
    N('Standard reading: Īnsula Arriāna Polliāna Cn. Alleiī Nigidiī Maiī. Locantur ex Kalendīs Iūliīs prīmīs tabernae cum pergulīs suīs et cēnācula equestria et domus. Conductor convenītō Prīmum, Cn. Alleiī Nigidiī Maiī servum.'),
    N('“The Arriana Polliana block of Gnaeus Alleius Nigidius Maius. To let from the coming 1 July: shops with their upper rooms, fine flats fit for a knight, and a house. Renters, see Primus, Maius’s slave.”'),
  ]);
  api.flag('sqPrimusRead');
}

export async function primusTalk(api, world, npc) {
  const f = world.state.flags;
  if (!f.sqPrimusRead) {
    await api.say([L('Prīmus', 'Salvē! Titulum lēge!', 'Hello! Read the notice!')]);
    return;
  }
  if (!f.sqPrimusDone) {
    const r = await api.encounter('primus', npc);
    if (r?.success) verum(api, 'primus');
    return;
  }
  await api.say([L('Prīmus', 'Ōlim lībertus erō! ... Sed nōn hodiē.', 'One day I’ll be a freedman! … But not today.')]);
}

// ------------------------------------------------------------ Successus
export async function readRivalWall(api) {
  await api.say([
    N('Scratched into the plaster by the snack bar (a real graffito, CIL IV 8259): “SVCCESSVS TEXTOR AMAT COPONIAES ANCILLA NOMINE HIREDEM QVAE QVIDEM ILLVM NON CVRAT … SCRIBIT RIVALIS. VALE.”'),
    N('Standard reading: Successus textor amat cōpōnae ancillam nōmine Īridem, quae quidem illum nōn cūrat… Scrībit rīvālis. Valē. “Successus the weaver loves the innkeeper’s maid, Iris by name, who doesn’t care about him at all… His rival wrote this. Goodbye.”'),
  ]);
}

export async function successusTalk(api, world, npc) {
  const f = world.state.flags;
  if (!f.sqSuccessusMet) {
    await api.encounter('successus', npc);
    return;
  }
  if (!f.sqIrisAnswered) {
    await api.say([L('Successus', 'Ī ad Īridem! Prope caupōnam est, trāns viam.', 'Go to Iris! She’s by the snack bar, across the street.')]);
    return;
  }
  if (!f.sqSuccessusDone) {
    const r = await api.encounter('successus_responsum', npc);
    if (r?.success) verum(api, 'successus_responsum');
    return;
  }
  await api.say([L('Successus', 'Īris mē nōn cūrat... nōndum!', 'Iris doesn’t care about me… yet!')]);
}

export async function irisTalk(api, world, npc) {
  const f = world.state.flags;
  if (f.sqSuccessusMet && !f.sqIrisAnswered) {
    await api.encounter('iris', npc);
    return;
  }
  if (f.sqIrisAnswered) {
    await api.say([L('Īris', 'Successus? Iterum? Nōn cūrō!', 'Successus? Again? I don’t care!')]);
    return;
  }
  await api.say([L('Īris', 'Salvē! Vīnum? Pānem? ... Nōn? Valē!', 'Hello! Wine? Bread? … No? Goodbye!')]);
}

// Severus, the aedile's man from Stage I, off duty by the snack bar. The
// rival on the wall signs as Severus (CIL IV 8258–8259); here it's him.
export async function severusTalk(api, world) {
  const f = world.state.flags;
  if (f.sqSuccessusDone) {
    await api.say([L('Sevērus', 'Successus in pariete respondit? Ille textor litterās nescit!', 'Successus answered on the wall? That weaver can’t even spell!')]);
    return;
  }
  if (f.stoleLoaf) {
    await api.say([L('Sevērus', 'Tē cognōscō! Fūr pānis! ... Sed hodiē nōn labōrō. Hīc stō, et Īridem spectō.', 'I know you! The bread thief! … But I’m off duty today. I stand here and look at Iris.')]);
    return;
  }
  await api.say([L('Sevērus', 'Hodiē nōn labōrō. Hīc stō... et Īridem spectō.', 'I’m off duty today. I stand here… and look at Iris.')]);
}

// ------------------------------------------------------------ the baths
export async function bathDoor(api, world) {
  if (!world.state.flags.stage2) {
    await api.say([N('The Stabian Baths. A slave at the door says the hot room is being repaired. Since the earthquake, something in Pompeii is always being repaired.')]);
    return;
  }
  await api.warp({ to: 'thermae', tx: 6, ty: 7, dir: 'up', style: 'fade' });
}

export async function capsariusTalk(api, world, npc) {
  const f = world.state.flags;
  if (f.sqTunicaBack) {
    await api.say([L('Capsārius', 'Tunica tua adest! Nunc ego eam bene cūrō... crēdō.', 'Your tunic is here! Now I look after it properly… I think.')]);
    return;
  }
  if (f.sqTunicaStolen) {
    await api.say([L('Capsārius', 'Ille vir magnus, in palaestrā! Tunicam tuam gerit!', 'That big man, in the exercise yard! He’s wearing your tunic!')]);
    return;
  }
  if (!f.sqBathed) {
    await api.say([
      L('Capsārius', 'Salvē! Lavāre vīs? Tunicam tuam mihi dā: ego eam cūrō!', 'Hello! Do you want a bath? Give me your tunic: I’ll look after it!'),
      N('You hand over your tunic, and he puts it in one of the niches in the wall. Then you go through the warm room, the hot room and the cold plunge.'),
    ]);
    await api.fade(() => api.flag('sqBathed'));
    await api.say([N('You come back to the changing room red as a boiled prawn, wrapped in a borrowed towel. Your niche is empty.')]);
  }
  await api.encounter('capsarius', npc);
}

export async function thiefTalk(api, world, npc) {
  if (!world.state.flags.sqTunicaStolen) {
    await api.say([L('Vir', 'Spectā mē! Fortis sum!', 'Look at me! I’m strong!')]);
    return;
  }
  const r = await api.encounter('fur_balnearius', npc);
  if (r?.success) verum(api, 'fur_balnearius');
}

export async function horariusTalk(api, world, npc) {
  if (!world.state.flags.sqHoraDone) {
    const r = await api.encounter('horarius', npc);
    if (r?.success) verum(api, 'horarius');
    return;
  }
  await api.say([L('Hōrārius', 'Hōra sexta! ... Iterum hōra sexta! Hodiē hōra longa est.', 'The sixth hour! … Still the sixth hour! The hours are long today.')]);
}

// ------------------------------------------------------------ Scaurus's garum
export async function institorTalk(api, world, npc) {
  const s = world.state;
  if (s.flags.sqGarumDone) {
    await api.say([L('Īnstitor', 'Garum bonum? Optimum! Redī mox!', 'Good garum? The best! Come back soon!')]);
    return;
  }
  if (s.money < GARUM_PRICE) {
    await api.say([L('Īnstitor', 'Flōs garī duodecim assēs est. Pecūniam nōn habēs? Redī!', 'The flower of garum is twelve asses. You haven’t got the money? Come back!')]);
    return;
  }
  const r = await api.encounter('garum', npc);
  if (r?.success) verum(api, 'garum');
}
