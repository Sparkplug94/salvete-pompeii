// Stage II · Aestās (June AD 79): story beats that span several maps.
// Rescue from the robbers' cave, the wedding, the auction (won or lost), the
// priests of the Syrian goddess, Sabinus's mill, Vespasian's death, and the
// Greek gardener. Map files call these from their scripts.

import '../assets/stageTwoCast.js';
import '../assets/mountainArt.js';
import '../dialogue/stageTwoBackdrops.js';
import { L, N, sleep as sleepStageOne } from './stageOne.js';

export { L, N };

const SESTERTIUS = 4; // asses
const AUCTION_WIN = 25 * SESTERTIUS; // outbid the priests' twenty
const MILL_PRICE = 40 * SESTERTIUS;

const addMoney = (world, n) => {
  world.state.money += n;
  world.game.bus.emit('money:changed', { money: world.state.money });
};

// Once Sabinus has named his price, the money step is done as soon as the
// purse holds it (from the fullery, Avus's vine stick, or both).
export function checkMillMoney(api, world) { // (also used by story/psyche.js)
  const f = world.state.flags;
  if (!f.knowsPrice || f.hasMillMoney || world.state.money < MILL_PRICE) return;
  api.flag('hasMillMoney');
  api.toast({ icon: '💰', text: 'You have the forty sesterces for Sabinus. Sleep until the day you promised him.' });
}

// From the Stage I complete screen (or the tablet): two months later (26
// March to 5 June, about ten weeks).
export async function startStageTwo(api, world) {
  await api.card({ title: 'Nōn. Iūn.', sub: '5 June AD 79 · two months later', stage: 'Gradus II · Aestās' }, () => {
    api.flag('stage2');
    api.loadMap('avusDomus', 5, 6, 'up');
  });
  await api.say([
    N('Two months. You have searched every street, every stable and every market in Pompeii. No donkey has said “Ō!” to you.'),
    N('Then, one morning in June, Avus comes home early. He is grinning.'),
  ]);
}

// Avus's bed in Stage II.
const DAYS = [
  { flag: 'vestaliaDay', after: (f) => f.caughtPriests, title: 'a.d. V Īd. Iūn.', sub: '9 June · the Vestālia' },
  { flag: 'newsDay', after: (f) => f.hasMillMoney, title: 'a.d. VI Kal. Iūl.', sub: '26 June · the day you promised Sabinus' },
];

export async function sleep(api, world) {
  const f = world.state.flags;
  if (!f.stage2) return sleepStageOne(api, world);
  const next = DAYS.find((d) => d.after(f) && !f[d.flag]);
  if (!next) {
    await api.say([N(f.knowsPrice && !f.hasMillMoney ? `You can’t sleep: Sabinus wants 160 asses, and you need ${MILL_PRICE - world.state.money} more. Ask Avus, or work at Pullus’s fullery.` : 'You are not tired yet. There is still something to do.')]);
    return;
  }
  const i = await api.choose(L(null, 'Dormīre vīs?', 'Do you want to sleep?'), ['Dormiō. (Sleep until the next day that matters.)', 'Nōndum. (Not yet.)']);
  if (i !== 0) return;
  await api.card({ title: next.title, sub: next.sub }, () => {
    api.flag(next.flag);
    world.refreshNpcs();
  });
  if (next.flag === 'vestaliaDay') {
    await api.say([L('Avus', 'Hodiē Vestālia sunt! Asinī corōnās habent et dormiunt. Ī ad Sabīnum!', 'Today is the Vestalia! The donkeys wear garlands and sleep. Go to Sabinus!')]);
  }
  if (next.flag === 'newsDay') {
    await api.say([L('Avus', 'Audī! In forō praecō clāmat!', 'Listen! The town crier is shouting in the Forum!')]);
  }
}

// What Avus says in Stage II. Returns false before Stage II starts.
export async function avusTalk(api, world, npc) {
  const f = world.state.flags;
  if (!f.stage2) return false;
  if (!f.knowsCave) {
    await api.encounter('spartacus', npc);
    return true;
  }
  let line;
  if (!f.rescued) line = L('Avus', 'Spēlunca prope vīneās est: prīmum porta, deinde sinistrōrsum, deinde sursum.', 'The cave is near the vineyards: first the gate, then left, then uphill.');
  else if (!f.married) line = L('Avus', 'Nūptiae! Hīc, in domō meā! Cicerō, tacē!', 'A wedding! Here, in my house! Cicero, be quiet!');
  else if (!f.auctionDone) line = L('Avus', 'Ī ad forum! Praecō asinum vēndit!', 'Go to the Forum! The auctioneer is selling the donkey!');
  else if (!f.caughtPriests) line = L('Avus', 'Sacerdōtēs Deae Syriae? In Britanniā nūllōs sacerdōtēs vīdī. Tantum pluviam.', 'Priests of the Syrian goddess? In Britain I saw no priests. Only rain.');
  else if (f.knowsPrice && !f.hasMillMoney) {
    // one way to raise the money for Sabinus (the other is the fullery)
    const r = await api.encounter('vitis', npc);
    if (r?.success) {
      if (world.state.money < MILL_PRICE) addMoney(world, MILL_PRICE - world.state.money);
      checkMillMoney(api, world);
    }
    return true;
  } else if (!f.heardNews) line = L('Avus', 'Sabīnus? Pistor bonus, sed avārus. Sīcut Mīlō, sed cum farīnā.', 'Sabinus? A good baker, but greedy. Like Milo, but with flour.');
  else if (!f.heardJoke) {
    await api.encounter('vespasianus', npc);
    return true;
  } else line = L('Avus', 'Vespasiānus nunc deus est. Et Titus imperātor... Titus iuvenis est. Vidēbimus.', 'Vespasian is a god now. And Titus is emperor… Titus is young. We’ll see.');
  await api.say([line]);
  return true;
}

// In the cave, with the robbers snoring: out with Charite on Lucius's back.
export async function rescue(api, world) {
  await api.say([
    L('Charitē', 'Quis es? ... Amīcus Haemī? Euge!', 'Who are you? … Haemus’s friend? Hooray!'),
    N('Haemus (Tlepolemus, really) lifts Charite onto the donkey’s back. The donkey looks at you. You look at the donkey.'),
    L('Asinus', 'Ō!', 'O!'),
    L('Tlēpolemus', 'Celeriter! Latrōnēs mox surgent!', 'Quickly! The robbers will wake up soon!'),
    L('Charitē', 'Tlēpoleme, cārissime! Mox nūptiās faciēmus!', 'Tlepolemus, my darling! We’ll be married soon!'),
  ]);
  await api.card({ title: 'Nox', sub: 'Night · down the mountain' }, () => {
    api.flag('rescued');
    api.loadMap('avusDomus', 5, 6, 'up');
  });
  await api.say([
    L('Avus', 'Lūcī! Mī amīce! ... Asine!', 'Lucius! My friend! … You donkey!'),
    N('Avus hugs the donkey. Then he hugs Charite, who is surprised. Then he hugs Tlepolemus, who is more surprised.'),
    N('Photis is there too, out of breath: she saw you coming down the street from Milo’s door, and ran.'),
    // June is rose season: why not cure him tonight? (design doc §VIII)
    L('Avus', 'Rosae! Iūnius est: rosae ubīque sunt! Exspectā, Lūcī!', 'Roses! It’s June: there are roses everywhere! Wait, Lucius!'),
    N('Avus runs out to the neighbour’s garden and comes back with an armful of red roses. Lucius’s ears go straight up.'),
    L('Asinus', 'Ō!', 'O!'),
    N('Lucius lunges for the roses. Photis jumps between them.'),
    L('Phōtis', 'Nōn hīc! Tē necābunt!', 'Not here! They’ll kill you!'),
    N('She points at the birdcage. Cicero the magpie has his head on one side, listening hard.'),
    L('Phōtis', 'Pīca omnia dīcit! Crās “Magus!” clāmābit, et tōta via audiet.', 'The magpie repeats everything! Tomorrow he’ll shout “Sorcerer!”, and the whole street will hear.'),
    N('From the cage, Cicero tries the new word out: “MAGUS! MAGUS!” Avus throws a cloth over him.'),
    L('Phōtis', 'Sī asinus hīc homō fiet, vīcīnī “Magus!” clāmābunt et eum cremābunt.', 'If a donkey turns into a man here, the neighbours will shout “Sorcerer!” and burn him.'),
    L('Phōtis', 'Locum sacrum quaerere dēbēmus, et auxilium Īsidis.', 'We have to find a sacred place, and the help of Isis.'),
    N('Photis is right. By breakfast the whole street would know that a donkey turned into a naked man in Avus’s house, and people who do magic get burned. Lucius must change in a sacred place, with the goddess Isis’s help, where it will look like a miracle and not a spell.'),
    N('Avus looks at the roses, sighs, and eats one himself.'),
    L('Asinus', 'Ō...', 'O…'),
    L('Charitē', 'Tlēpolemus et ego nūptiās facere volumus. Statim!', 'Tlepolemus and I want to get married. Right away!'),
  ]);
}

// After the wedding: Lucius goes to the farm, and eats it.
export async function afterWedding(api, world) {
  await api.say([
    N('Tlepolemus leads the donkey out to the farm cart. At the door Lucius looks back at you, with the face of a donkey who knows exactly how much hay there is on a farm.'),
    L('Asinus', 'Ō!', 'O!'),
    N('Photis leans over and whispers to you:'),
    L('Phōtis', 'Bene: in vīllā tūtus est, dum locum sacrum quaerimus.', 'Good: he’s safe on the farm while we look for a sacred place.'),
    N('Photis hugs Charite and hurries back across the street, before Pamphile misses her.'),
  ]);
  await api.card({ title: 'a.d. VIII Īd. Iūn.', sub: '6 June · the next morning' }, () => {
    api.flag('auctionDay');
    addMoney(world, 15 * SESTERTIUS);
    world.refreshNpcs();
  });
  await api.say([
    L('Avus', 'Surge! Lūcius tōtum hortum vīllae ūnā nocte ēdit!', 'Get up! Lucius ate the farm’s whole vegetable garden in one night!'),
    L('Avus', 'Vīlicus īrātus est. Hodiē asinum in forō vēndit!', 'The farm manager is furious. He is selling the donkey in the Forum today!'),
    L('Avus', 'Ecce quīndecim sēstertiī: omnis pecūnia mea. Ī!', 'Here are fifteen sesterces: all my money. Go!'),
  ]);
  api.toast({ icon: '🪙', text: 'Avus gave you fifteen sesterces (60 asses).' });
}

// The auctioneer in the Forum. With 25 sesterces you can win; then the
// priests want to "bless" your donkey.
export async function auction(api, world, npc) {
  const f = world.state.flags;
  if (f.wonAuction && !f.goatMiracle) {
    await api.say([L('Praecō', 'Asinus tuus est! Cūr mē spectās?', 'The donkey is yours! Why are you looking at me?')]);
    return;
  }
  const rich = world.state.money >= AUCTION_WIN;
  const r = await api.encounter(rich ? 'auctio_dives' : 'auctio', npc);
  if (!r?.success) return;
  if (!rich) {
    world.refreshNpcs(); // the sale is over: the priests, the crier and Lucius go
    await api.say([N('The priests in their saffron robes lead Lucius away, dancing and banging their drums. He looks back at you over his shoulder: “Ō!” The auctioneer packs up his table.')]);
    await photisArrives(api, world);
    return;
  }
  api.flag('auctionDone'); // after wonAuction (the reward), so the crier and the priests never blink out
  world.refreshNpcs();
  await api.say([
    N('Lucius trots over and stands behind you, looking very pleased with himself.'),
    N('A priest in a saffron robe hurries over to you, all smiles.'),
  ]);
  await miracle(api, world);
}

// The priests' "blessing". Also started by talking to Philebus, if the first
// try went wrong.
export async function miracle(api, world) {
  const npc = world.npcs.find((n) => n.id === 'philebus');
  const r = await api.encounter('miraculum', npc);
  if (!r?.success) return;
  world.refreshNpcs(); // the priests, the crier and Lucius are gone; the goat is here
  await api.say([
    N('Where Lucius stood, a goat is chewing the end of his rope. The priests are gone.'),
    N('Far down the main street, a cart rattles off with a cloud of saffron robes on top. From inside it: “Ō! Ō! Ō!”'),
    N('The goat finishes Lucius’s rope and starts on your bill of sale. You snatch it back, but the middle is gone.'),
  ]);
  api.flag('goatGone');
  world.refreshNpcs();
  await api.say([N('The goat wanders off between the columns, looking for something else to eat.')]);
  await photisArrives(api, world);
}

async function photisArrives(api) {
  await api.say([
    N('Someone grabs your arm. It is Photis, out of breath.'),
    L('Phōtis', 'Illī sacerdōtēs fūrēs sunt! Eōs in patriā meā, Thessaliā, vīdī. Carrus illōrum in viā est. Venī!', 'Those priests are thieves! I saw them in my homeland, Thessaly. Their cart is on the main street. Come on!'),
    N('She runs off toward the main street.'),
  ]);
  api.flag('photisCart');
}

// After the oracle and the cup: the priests are arrested, and their goods
// sold, Lucius with them (the priests go under the encounter's fade; Photis
// stays to tell you, then leaves in plain sight).
export async function priestsCaught(api, world) {
  const f = world.state.flags;
  await api.say([
    N('The temple attendant pulls a golden cup out from under the priests’ cart. Then another. Then a silver plate. Then a small statue of Jupiter.'),
    N('The aedile’s men march the priests away. They are still dancing. The aedile stays, and starts counting what is in the cart.'),
    ...(f.wonAuction ? [
      // You paid for him: but can you prove it?
      L('Tū', 'Sed asinus meus est! Eum ēmī!', 'But the donkey is mine! I bought him!'),
      L('Aedīlis', 'Tuus? Ostende tabulam!', 'Yours? Show me the bill of sale!'),
      N('You hold out the bill of sale. Or what is left of it: the goat ate the middle, where it said who bought the donkey.'),
      L('Tū', 'Caper tabulam ēdit!', 'A goat ate it!'),
      L('Aedīlis', 'Hahae! Caper tabulam ēdit? Nōn crēdō. Asinus cum bonīs sacerdōtum vēnditur!', 'Ha! A goat ate it? I don’t believe you. The donkey is sold with the priests’ goods!'),
      N('Twenty-five sesterces, gone. You paid for a donkey and you own a goat, and the goat has wandered off.'),
    ] : []),
    N('The aedile sells the priests’ goods on the spot, to the crowd. A man covered in flour pushes to the front and buys the donkey tied behind the cart.'),
  ]);
  api.flag('donkeySold');
  world.refreshNpcs();
  await api.say([
    N('He unties Lucius and leads him off down the street before you can push through. From far away: “Ō!”'),
    L('Phōtis', 'Ille erat Sabīnus pistor! Asinum ēmit!', 'That was Sabinus the baker! He bought the donkey!'),
    L('Phōtis', 'Vēnditus est: nunc asinus Sabīnī est. Et Sabīnus nēminem in pistrīnum admittit.', 'The sale is done: now he is Sabinus’s donkey. And Sabinus lets nobody into his mill.'),
    L('Phōtis', 'Pistrīnum Sabīnī in fīne viae est. Sed Vestālibus asinī nōn labōrant, et Sabīnus omnēs admittit: tum eum vidēbis.', 'Sabinus’s mill is at the end of the street. But at the Vestalia the donkeys don’t work, and Sabinus lets everyone in: you’ll see him then.'),
  ]);
  api.flag('photisLeft');
  world.refreshNpcs();
  await api.say([N('Photis squeezes your hand and runs back toward Milo’s house.')]);
}

// Pullus pays twenty sesterces for the first day's work, and again for each
// day while you are saving for Sabinus (so the fullery alone can raise the
// forty sesterces). Other replays are practice.
export const fulleryHiring = (f) => !f.earnedFullery || (f.knowsPrice && !f.hasMillMoney);

export async function fullery(api, world, npc) {
  const f = world.state.flags;
  const paid = fulleryHiring(f);
  // Pullus's intro and Vespasian's joke once; after that, a short day's work.
  const again = f.earnedFullery && paid;
  // A second paid day while saving for Sabinus: the next day, and a
  // different count (fullonica_tertium).
  const nextDay = again && f.fulleryAgain;
  if (nextDay) await api.card({ title: 'Postrīdiē', sub: 'The next day · back to the fullery' });
  const r = await api.encounter(!again ? 'fullonica' : nextDay ? 'fullonica_tertium' : 'fullonica_iterum', npc);
  if (!r?.success || !paid) return;
  addMoney(world, 20 * SESTERTIUS);
  if (again) api.toast({ icon: '🪙', text: nextDay ? 'Your busiest day at the fullery: twenty sesterces.' : 'Another day at the fullery: twenty sesterces.' });
  api.flag('fulleryPaid');
  checkMillMoney(api, world);
}

// Sabinus at his mill.
export async function sabinusTalk(api, world, npc) {
  const f = world.state.flags;
  if (!f.vestaliaDay) {
    await api.say([L('Sabīnus', 'Hodiē labōrāmus! Asinī labōrant, ego labōrō. Nēminem admittō! Venī Vestālibus!', 'We’re working today! The donkeys work, I work. I let nobody in! Come at the Vestalia!')]);
    return;
  }
  if (!f.knowsPrice) {
    const r = await api.encounter('vestalia', npc);
    if (!r?.success) return;
    const m = world.state.money;
    if (m < MILL_PRICE) api.toast({ icon: '👛', text: `Your purse holds ${m} asses. You need ${MILL_PRICE - m} more.` });
    checkMillMoney(api, world);
    return;
  }
  if (!f.heardNews) {
    await api.say([L('Sabīnus', 'Quadrāgintā sēstertiī. Redī cum pecūniā!', 'Forty sesterces. Come back with the money!')]);
    return;
  }
  if (!f.millSold) {
    await api.say([
      L('Sabīnus', 'Ō... salvē. Asinus? Ille asinus... hodiē māne eum vēndidī.', 'Oh… hello. The donkey? That donkey… I sold him this morning.'),
      L('Sabīnus', 'Hortulānus Graecus plūs dedit! Ecce, in viā est, cum asinō!', 'A Greek gardener paid more! Look, he’s out in the street, with the donkey!'),
    ]);
    api.flag('millSold');
    await api.warp({ to: 'via', tx: 32, ty: 9, dir: 'right', style: 'fade' });
    return;
  }
  await api.say([L('Sabīnus', 'Nōn mea culpa est! Graecus plūs dedit!', 'It’s not my fault! The Greek paid more!')]);
}

// The gardener, outside the mill: the end of Stage II.
export async function gardener(api, world, npc) {
  const r = await api.encounter('hortulanus', npc);
  if (!r?.success) return;
  world.refreshNpcs();
  await api.say([
    N('The gardener tugs the rope. Lucius plants his hooves, looks back at you, and says the only thing he can.'),
    L('Asinus', 'Ō...', 'O…'),
    N('Then they are gone, up the road toward the hills. You still have the money. Somewhere out there is a gardener with a donkey who understands every word you say.'),
  ]);
}
