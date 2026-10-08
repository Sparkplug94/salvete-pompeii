// Stage II beat script: the agreed story of Gradus II (Aestās, June AD 79),
// from Avus's news to the Greek gardener leading Lucius away. Automated
// playthroughs are checked against it (npm run story-check splits each
// transcript at the stage2 flag and checks the Stage II part here).
//
// This is the INTENDED story: docs/design.txt (sections II, III and XIII),
// docs/stage2-script.md and the user's decisions recorded there (a winnable
// auction with the goat miracle, Haemus vouched into the gang, two ways to
// raise the mill money, Vespasian's last joke as a step, the crier on 26 June).
// Where the doc and the code differ and we couldn't tell which is meant, the
// beat carries a `question`.
//
// Beat fields are as in tests/script/stage1.mjs (where, after, speaker,
// encounter, present, learns, appear, leave, transition, date, flags, branch,
// question). Branches here:
//   the auction:  'lose' (fewer than 25 sesterces) | 'win' (outbid the
//                 priests; then the goat miracle)
//   early work:   'earlyFullery' (the fullery job before the auction, which
//                 is what pays for the win)
//   mill money:   'vitis' (Avus sells his vine stick) | 'fullery' (work more
//                 days for Pullus)
//   side line:    'marcus' (Mārcus philosophus, design doc §III: optional,
//                 any time after the news; story/marcus.js)
// The default and --steal playthroughs take lose + vitis; --rich takes
// earlyFullery + win + fullery; --marcus is the default run plus the side
// line, played as a leg of its own after the end of the stage.
//
// Npc ids are the map ids. The encounter with the robbers' lookout uses the
// map npc 'custos' (sprite 'latro'); the auctioneer and the town crier are
// both 'praeco' (never on screen together); Lucius following you after the
// auction is 'follow_donkey'.
//
// Not built yet, so not scripted: Psyche's four tasks, Photis's freedom fund,
// the baths, the games notice, Celadus, Publius's sparrow and dinner, the boy
// with the hats, the baker's wife, the Vērum est notes.

const branches = {
  normal: ['lose', 'vitis'],
  steal: ['lose', 'vitis'],
  push: ['lose', 'vitis'],
  rich: ['earlyFullery', 'win', 'fullery'],
  marcus: ['lose', 'vitis', 'marcus'], // the normal run, then the Mārcus side line
};

const ROBBERS = ['latroDux', 'latro1', 'latro2', 'latro3', 'anus'];

const beats = [
  // ------------------------------------------------------------ Nōn. Iūn. (5 June)

  // From the Stage I complete screen: a card, two months later (about ten weeks), at Avus's.
  {
    id: 'start.card', title: 'Two months later', where: 'avusDomus', after: [],
    speaker: null, present: ['avus'], learns: ['avus_has_news', 'robbers_on_vesuvius'],
    appear: [], leave: [], transition: 'card', date: 'stage2', flags: ['stage2'], branch: null,
  },
  // Avus has found Lucius: Spartacus on Vesuvius, ladders of vine, directions to the cave.
  {
    id: 'spartacus.avus', title: 'Via Spartacī', where: 'avusDomus', after: ['start.card'], encounter: 'spartacus',
    speaker: 'avus', present: ['avus'], learns: ['spartacus', 'cave_directions'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['knowsCave'], branch: null,
  },
  // (--rich) Pullus's first day at the fullery: twenty sesterces, pecūnia nōn olet.
  {
    id: 'fullery.first', title: 'Pecūnia nōn olet (before the auction)', where: 'via', after: ['spartacus.avus'], encounter: 'fullonica',
    speaker: 'pullus', present: ['pullus'], learns: ['pullus_fullery'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['earnedFullery'], branch: 'earlyFullery',
  },

  // ------------------------------------------------------------ Vesuvius
  {
    id: 'mons.arrive', title: 'Up through the Vesuvius Gate', where: 'mons', after: ['spartacus.avus'],
    speaker: null, present: ['tlepolemus', 'custos', 'caupo'], learns: ['three_caves'],
    appear: [], leave: [], transition: 'fade', date: null, flags: ['monsIntro'], branch: null,
  },
  // A "robber" by the vines is Tlepolemus: Charite is inside; he'll join as "Haemus" if you vouch for him.
  {
    id: 'haemus.meet', title: 'Haemus', where: 'mons', after: ['mons.arrive'], encounter: 'haemus',
    speaker: 'tlepolemus', present: ['tlepolemus', 'custos'], learns: ['haemus_is_tlepolemus', 'charite_in_cave', 'vouch_for_haemus'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['metHaemus'], branch: null,
  },
  // The lookout: who is he, is he brave, is it Haeme or Haemus? He takes Haemus on, and goes in to dinner.
  {
    id: 'haemus.vouch', title: 'A new robber', where: 'mons', after: ['haemus.meet'], encounter: 'tiro',
    speaker: 'custos', present: ['custos', 'tlepolemus'], learns: ['robbers_want_wine', 'sleeping_herb'],
    appear: [], leave: ['custos'], transition: 'none', date: null, flags: ['haemusJoined'], branch: null,
  },
  // Vibius's inn: two amphorae of wine and a sleeping herb, and an innocent reason for the herb.
  {
    id: 'caupona.buy', title: 'Caupōna', where: 'mons', after: ['haemus.vouch'], encounter: 'caupona',
    speaker: 'caupo', present: ['caupo'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['boughtWine'], branch: null,
  },
  // Haemus takes you in. The feast: Haemus's friend, the best wine, "Bibite, latrōnēs!"
  {
    id: 'cave.feast', title: 'Convīvium', where: 'spelunca', after: ['caupona.buy'], encounter: 'convivium',
    speaker: 'latroDux', present: [...ROBBERS, 'charite', 'donkey'], learns: ['robbers_asleep'],
    appear: ['tlepolemus'], leave: [], transition: 'none', date: null, flags: ['robbersAsleep'], branch: null,
  },
  // Charite on Lucius's back, out of the cave, and a card: night, down the mountain.
  {
    id: 'cave.rescue', title: 'Out of the cave', where: 'spelunca', after: ['cave.feast'],
    speaker: 'charite', present: ['charite', 'tlepolemus', 'donkey'], learns: ['charite_wants_wedding'],
    appear: [], leave: [], transition: 'card', date: null, flags: ['rescued'], branch: null,
  },

  // ------------------------------------------------------------ Avus's house: the wedding
  // Avus hugs everyone. Photis is there too (she saw you from Milo's door; she arrives with the map, under the card).
  {
    id: 'home.return', title: 'Back at Avus’s', where: 'avusDomus', after: ['cave.rescue'],
    speaker: 'avus', present: ['avus', 'charite', 'tlepolemus', 'donkey', 'photis'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: null,
  },
  // June is rose season. Avus brings an armful; Photis stops Lucius: "Nōn hīc! Tē necābunt!" Cicero the magpie repeats everything ("Pīca omnia dīcit!"; he tries out "MAGUS!"), so the street would know by morning: "Sī asinus hīc homō fiet, vīcīnī 'Magus!' clāmābunt et eum cremābunt." He needs a sacred place and Isis's help. Avus eats a rose.
  {
    id: 'home.roses', title: 'Nōn hīc!', where: 'avusDomus', after: ['home.return'], line: 'Nōn hīc! Tē necābunt!',
    speaker: 'photis', present: ['avus', 'photis', 'donkey', 'charite', 'tlepolemus'], learns: ['roses_not_in_public'],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: null,
  },
  // Witness, Charite's "Ubi tū Gāius, ego Gāia" to Tlepolemus (narration: the Roman wedding formula), your "Fēlīciter!" (Congratulations!), and Lucius's reward: the farm.
  {
    id: 'wedding', title: 'Nūptiae', where: 'avusDomus', after: ['home.roses'], encounter: 'nuptiae',
    speaker: 'charite', present: ['charite', 'tlepolemus', 'avus', 'donkey', 'photis'], learns: ['lucius_to_farm'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['married'], branch: null,
  },
  // Tlepolemus leads the donkey out; Photis whispers "Bene: in vīllā tūtus est, dum locum sacrum quaerimus." and goes home across the street; a card; next morning Lucius has eaten the farm's garden and is for sale. Avus gives you fifteen sesterces.
  {
    id: 'wedding.after', title: 'The next morning', where: 'avusDomus', after: ['wedding'],
    speaker: 'avus', present: ['avus'], learns: ['farm_selling_lucius'],
    appear: [], leave: ['charite', 'tlepolemus', 'donkey', 'photis'], transition: 'card', date: 'auctionDay', flags: ['auctionDay'], branch: null,
  },

  // ------------------------------------------------------------ The auction (6 June)
  // Without 25 sesterces: lose to the priests of the Syrian goddess, who lead Lucius away.
  {
    id: 'auction.lose', title: 'Quis emit asinum? (lost)', where: 'forum', after: ['wedding.after'], encounter: 'auctio',
    speaker: 'praeco', present: ['praeco', 'donkeyAuction', 'philebus', 'gallusForum'], learns: ['priests_have_lucius'],
    appear: [], leave: ['praeco', 'donkeyAuction', 'philebus', 'gallusForum', 'puerPilleus'], transition: 'none', date: null, flags: ['auctionDone'], branch: 'lose',
  },
  // With the fullery money: outbid the priests, pay a hundred asses, get the bill of sale, and Lucius follows you.
  {
    id: 'auction.win', title: 'Quis emit asinum? (won)', where: 'forum', after: ['wedding.after'], encounter: 'auctio_dives',
    speaker: 'praeco', present: ['praeco', 'donkeyAuction', 'philebus', 'gallusForum'], learns: [],
    appear: ['follow_donkey'], leave: ['donkeyAuction', 'puerPilleus'], transition: 'none', date: null, flags: ['auctionDone'], branch: 'win',
  },
  // A priest hurries over (no second "Ō fēlīx emptor!": the encounter opens with it). The priests' free blessing: eyes shut, "asinum mūtā!", and a goat (sprite) on Lucius's rope, in plain sight with narration. The cart rattles off.
  {
    id: 'auction.miracle', title: 'Mīrāculum', where: 'forum', after: ['auction.win'], encounter: 'miraculum',
    speaker: 'philebus', present: ['philebus', 'gallusForum', 'praeco', 'follow_donkey'], learns: ['priests_have_lucius'],
    appear: ['caper'], leave: ['philebus', 'gallusForum', 'praeco', 'follow_donkey'], transition: 'none', date: null, flags: ['goatMiracle'], branch: 'win',
  },
  // The goat eats the rope and the middle of the bill of sale, then wanders off between the columns (narrated as it goes).
  {
    id: 'auction.goat', title: 'The goat wanders off', where: 'forum', after: ['auction.miracle'], line: 'wanders off',
    speaker: null, present: ['caper'], learns: [],
    appear: [], leave: ['caper'], transition: 'none', date: null, flags: ['goatGone'], branch: 'win',
  },
  // Photis grabs your arm: the priests are thieves, their cart is on the main street. She runs off.
  {
    id: 'photis.arrives', title: 'Photis', where: 'forum', after: ['auction.lose', 'auction.goat'],
    speaker: 'photis', present: [], learns: ['priests_are_thieves', 'cart_on_main_street'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['photisCart'], branch: null,
  },

  // ------------------------------------------------------------ Dea Syria
  // (won the auction) You go for the priests first: “Asinum meum habētis!” Philebus: “Quem asinum? Dea tibi caprum dedit!” Photis pulls you back: “Rogā illōs aliquid!”
  {
    id: 'dea.confront', title: 'Asinum meum habētis!', where: 'via', after: ['photis.arrives'], line: 'Quem asinum',
    speaker: 'philebus', present: ['philebus', 'gallus', 'photis', 'donkeyCart'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['confrontedPriests'], branch: 'win',
  },
  // Lucius is tied behind the priests' cart (sprite donkeyCart). One oracle for every question. Then a temple attendant (aedituus) runs up with the aedile's men behind him and accuses first: “Calix aureus ē templō abest!” You ask “Habētisne calicem?”; only then Philebus denies it: the cup is “not under the cart”, and you echo “Sub carrō est!”.
  // The aedile's men march the priests off (under the encounter's fade) and he sells their goods on the spot: Sabinus buys the donkey tied behind the cart and leads him away (he leaves in plain sight, with the narration).
  // Photis: the sale is done, Sabinus lets nobody into his mill, but at the Vestalia (9 June) you'll see him. She runs home.
  {
    id: 'dea.oracle', title: 'Dea Syria', where: 'via', after: ['photis.arrives', 'dea.confront'], encounter: 'oraculum',
    speaker: 'philebus', present: ['philebus', 'gallus', 'photis', 'donkeyCart'], learns: ['sabinus_bought_lucius', 'vestalia', 'mill_shut'],
    appear: [], leave: ['philebus', 'gallus', 'photis', 'donkeyCart'], transition: 'none', date: null, flags: ['caughtPriests'], branch: null,
  },
  // (won the auction) “But he's mine!” The aedile: “Ostende tabulam!” You: “Caper tabulam ēdit!” The aedile: “Caper tabulam ēdit? Nōn crēdō.” The twenty-five sesterces are gone.
  {
    id: 'dea.aedile', title: 'Ostende tabulam!', where: 'via', after: ['dea.oracle'], line: 'Ostende tabulam',
    speaker: 'aedilis', present: ['photis'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: 'win',
  },

  // ------------------------------------------------------------ The Vestalia (9 June)
  {
    id: 'vestalia.wake', title: 'The Vestalia', where: 'avusDomus', after: ['dea.oracle'],
    speaker: 'avus', present: ['avus'], learns: [],
    appear: [], leave: [], transition: 'card', date: 'vestaliaDay', flags: ['vestaliaDay'], branch: null,
  },
  // Sabinus lets you in today: Lucius by the millstone in a garland of violets. “Ō!”
  {
    id: 'vestalia.reunion', title: 'Lucius in a garland', where: 'sabiniPistrinum', after: ['vestalia.wake'],
    speaker: 'donkey', present: ['sabinus', 'donkey'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['millReunion'], branch: null,
  },
  // Quantī?; forty sesterces; come back on a.d. VI Kal. Iūl. A toast says how much more you need.
  {
    id: 'vestalia.price', title: 'Pistrīnum', where: 'sabiniPistrinum', after: ['vestalia.reunion'], encounter: 'vestalia',
    speaker: 'sabinus', present: ['sabinus', 'donkey'], learns: ['price_forty', 'come_back_26'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['knowsPrice'], branch: null,
  },
  // Forty sesterces, one way: Avus sells his centurion's vine stick.
  {
    id: 'money.vitis', title: 'Vītis centuriōnis', where: 'avusDomus', after: ['vestalia.price'], encounter: 'vitis',
    speaker: 'avus', present: ['avus'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['hasMillMoney'], branch: 'vitis',
  },
  // ...or the other: more days at Pullus's fullery (after the first day, the short fullonica_iterum: seven jars, “Iterum? Optimē!”; a second paid day comes after a “Postrīdiē” card, as fullonica_tertium: ten jars and a different joke).
  {
    id: 'money.fullery', title: 'More days at the fullery', where: 'via', after: ['vestalia.price'], encounter: 'fullonica_iterum',
    speaker: 'pullus', present: ['pullus'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['fulleryAgain'], branch: 'fullery',
  },
  // The auction emptied the purse, so one day isn't enough: a “Postrīdiē” card, then ten jars and a new joke (fullonica_tertium) fill it.
  {
    id: 'money.fullery_next', title: 'Postrīdiē: the busiest day', where: 'via', after: ['money.fullery'], encounter: 'fullonica_tertium',
    speaker: 'pullus', present: ['pullus'], learns: [],
    appear: [], leave: [], transition: 'card', date: null, flags: ['hasMillMoney'], branch: 'fullery',
  },

  // ------------------------------------------------------------ 26 June
  {
    id: 'news.wake', title: 'The day you promised Sabinus', where: 'avusDomus', after: ['money.vitis', 'money.fullery_next'],
    speaker: 'avus', present: ['avus'], learns: ['crier_in_forum'],
    appear: [], leave: [], transition: 'card', date: 'newsDay', flags: ['newsDay'], branch: null,
  },
  // Vespasian died on the 23rd; Titus is emperor; "Vīvat Titus!"
  {
    id: 'news.crier', title: 'Imperātor mortuus est', where: 'forum', after: ['news.wake'], encounter: 'praeco',
    speaker: 'praeco', present: ['praeco', 'crowdNews1', 'crowdNews2'], learns: ['vespasian_dead'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['heardNews'], branch: null,
  },
  // Avus served under Vespasian: "Vae, putō deus fīō."
  {
    id: 'news.avus', title: 'Vae, putō deus fīō', where: 'avusDomus', after: ['news.crier'], encounter: 'vespasianus',
    speaker: 'avus', present: ['avus'], learns: ['vespasian_joke'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['heardJoke'], branch: null,
  },
  // Sabinus sold the donkey this morning, to a Greek gardener who paid more. He's in the street.
  {
    id: 'mill.sold', title: 'Sold', where: 'sabiniPistrinum', after: ['news.avus'],
    speaker: 'sabinus', present: ['sabinus'], learns: ['gardener_has_lucius'],
    appear: [], leave: [], transition: 'fade', date: null, flags: ['millSold'], branch: null,
  },
  // Χαῖρε! Simple Latin; he understands, and says no. He leads Lucius away up the road.
  {
    id: 'gardener', title: 'Hortulānus', where: 'via', after: ['mill.sold'], encounter: 'hortulanus',
    speaker: 'hortulanus', present: ['hortulanus', 'donkeyGarden'], learns: [],
    appear: [], leave: ['hortulanus', 'donkeyGarden'], transition: 'none', date: null, flags: ['gardenerLeft'], branch: null,
  },
  // All required Stage II quests are done: the stage-complete screen.
  {
    id: 'stage.complete', title: 'Stage II complete', where: 'via', after: ['gardener'],
    speaker: null, present: [], learns: [],
    appear: [], leave: [], transition: 'card', date: null, flags: ['chapter2Shown'], branch: null,
  },
  // ------------------------------------------------------------ Mārcus philosophus (side line, after the news)
  // A sailor in the Forum crowd: he brought three Romans over from Puteoli today; one has a letter from the emperor. They're at the harbour.
  {
    id: 'marcus.rumour', title: 'Three Romans at the harbour', where: 'forum', after: ['news.crier'],
    speaker: 'nautaForum', present: ['nautaForum'], learns: ['three_romans_at_harbour', 'emperor_letter'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['marcusRumour'], branch: 'marcus',
  },
  // On the quay: a ship from Puteoli, three Romans among their luggage (a toga and a letter, a rose, a quiet man counting bags). They are there from the news on.
  // Passive: anyone who walks onto the quay after the news sees it (the --side run does), without taking up the side line.
  {
    id: 'marcus.landing', title: 'Off the boat', where: 'portus', after: ['marcus.rumour'], line: 'A ship from Puteoli', passive: true,
    speaker: null, present: ['marcus', 'iulia', 'sextus'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['trioLanded'], branch: 'marcus',
  },
  // Epistula Caesaris: Marcus reads Titus's letter badly, Sextus corrects every word, Marcus takes the credit. The lecture is on the Kalends of November; he wants his old tutor Diodorus. You offer to help.
  {
    id: 'marcus.letter', title: 'Epistula Caesaris', where: 'portus', after: ['marcus.landing'], encounter: 'epistula',
    speaker: 'marcus', present: ['marcus', 'iulia', 'sextus'], learns: ['lecture_kalends_november', 'diodorus_tutor'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['readLetter'], branch: 'marcus',
  },
  // Iulia: Diodorus loves wine; the sailor says Hedone's bar near the Forum is the best; an old man now, long beard, always a rod. They'll wait in the Forum, and go up under a fade.
  {
    id: 'marcus.toForum', title: 'We’ll wait in the Forum', where: 'portus', after: ['marcus.letter'], line: 'Nōs omnēs in forō exspectāmus',
    speaker: 'iulia', present: ['marcus', 'iulia', 'sextus'], learns: ['hedone_bar', 'diodorus_looks', 'trio_wait_forum'],
    appear: [], leave: ['marcus', 'iulia', 'sextus'], transition: 'fade', date: null, flags: ['trioLeftHarbour'], branch: 'marcus',
  },
  // Hedone's bar, east of the Forum (her real price list): ubi?, the description, tabula Diodōrī (six cups of Falernian, 24 asses). He drinks at Salvius's now, next door.
  {
    id: 'marcus.hedone', title: 'Ubi est Diodōrus? (Hedone)', where: 'vicus', after: ['marcus.toForum'], encounter: 'hedone',
    speaker: 'hedone', present: ['hedone'], learns: ['hedone_tab', 'drinks_at_salvius'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['tabHedone'], branch: 'marcus',
  },
  // Salvius's tavern (the real dice-fight painting): senem quaerō, LX on the wall, two tabs now. An old man with a beard in the corner with two rich strangers; better fetch the family, who know his face.
  {
    id: 'marcus.salvius', title: 'Ubi est Diodōrus? (Salvius)', where: 'cauponaSalvii', after: ['marcus.hedone'], encounter: 'salvius',
    speaker: 'salvius', present: ['salvius', 'diodorus', 'mercator', 'mercatrix'], learns: ['salvius_tab', 'old_man_in_corner'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['tabSalvius'], branch: 'marcus',
  },
  // In the Forum: "I've found him!" Marcus: "I found him! … We found him." You lead them to the tavern (a warp).
  {
    id: 'marcus.fetch', title: 'Fetch the family', where: 'forum', after: ['marcus.salvius'], line: 'Nōs eum invēnimus',
    speaker: 'marcus', present: ['marcus', 'iulia', 'sextus'], learns: [],
    appear: [], leave: [], transition: 'warp', date: null, flags: ['trioInTavern'], branch: 'marcus',
  },
  // They arrive with you; Marcus straightens his toga. The old man hasn't seen you yet.
  {
    id: 'marcus.tavern', title: 'At Salvius’s', where: 'cauponaSalvii', after: ['marcus.fetch'], line: 'Marcus stops inside the door',
    speaker: null, present: [...['marcus', 'iulia', 'sextus'], ...['salvius', 'diodorus', 'mercator', 'mercatrix']], learns: [],
    appear: ['marcus', 'iulia', 'sextus'], leave: [], transition: 'warp', date: null, flags: [], branch: 'marcus',
  },
  // Magister ēbrius: Salvē, Diodōre! "What is philosophy?" Sextus answers, Diodorus praises Marcus. He has sworn never to teach again, least of all Marcus, and talks only to you. Iulia has a plan.
  {
    id: 'marcus.refuse', title: 'Magister ēbrius', where: 'cauponaSalvii', after: ['marcus.tavern'], encounter: 'diodorus',
    speaker: 'diodorus', present: [...['marcus', 'iulia', 'sextus'], ...['salvius', 'diodorus', 'mercator', 'mercatrix']], learns: ['diodorus_refuses', 'talks_only_to_you'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['diodorusRefused'], branch: 'marcus',
  },
  // Iulia bargains through you: money (no: wine), all his tabs, and Marcus must say before everyone that Diodorus was right. Marcus hands you his purse (84 asses).
  {
    id: 'marcus.bargain', title: 'Pactum', where: 'cauponaSalvii', after: ['marcus.refuse'], encounter: 'iulia',
    speaker: 'iulia', present: [...['marcus', 'iulia', 'sextus'], ...['salvius', 'diodorus', 'mercator', 'mercatrix']], learns: ['the_price', 'marcus_purse'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['dealStruck'], branch: 'marcus',
  },
  // Sixty asses is fifteen sesterces; pay Salvius.
  {
    id: 'marcus.paySalvius', title: 'Paying Salvius', where: 'cauponaSalvii', after: ['marcus.bargain'], encounter: 'salvius_solutio',
    speaker: 'salvius', present: ['salvius', 'diodorus', 'mercator', 'mercatrix'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['paidSalvius'], branch: 'marcus',
  },
  // Next door: tabulam Diodōrī solvō, twenty-four asses, Valē, Hedonē!
  {
    id: 'marcus.payHedone', title: 'Paying Hedone', where: 'vicus', after: ['marcus.paySalvius'], encounter: 'hedone_solutio',
    speaker: 'hedone', present: ['hedone'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['paidHedone'], branch: 'marcus',
  },
  // Cōram omnibus: you coach Marcus (Ō Diodōre, magister optime! … piger eram et nihil sciēbam). The tavern cheers.
  {
    id: 'marcus.confessio', title: 'Cōram omnibus', where: 'cauponaSalvii', after: ['marcus.payHedone'], encounter: 'confessio',
    speaker: 'marcus', present: [...['marcus', 'iulia', 'sextus'], ...['salvius', 'diodorus', 'mercator', 'mercatrix']], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['diodorusAgrees'], branch: 'marcus',
  },
  // Diodorus agrees: a crash course in the autumn. Marcus takes the credit. Iulia nearly places the woman merchant ("nōnne tē nōvī?"); her husband studies the wall; Marcus introduces himself: "Nōvimus." (Medus and Lydia, unnamed until Stage III.)
  {
    id: 'marcus.merchants', title: 'Nōnne tē nōvī?', where: 'cauponaSalvii', after: ['marcus.confessio'], line: 'nōnne tē nōvī',
    speaker: 'iulia', present: [...['marcus', 'iulia', 'sextus'], ...['salvius', 'diodorus', 'mercator', 'mercatrix']], learns: ['crash_course_autumn', 'merchants_familiar'],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: 'marcus',
  },
];

// One entry per quest step, in the order the steps are listed. A quest's
// steps are all listed in the tablet the moment it opens, so `showAfter` is
// the beat that opens the quest and `requires` lists every fact its text
// assumes.
const quests = [
  // s2_vesuvius
  { id: 's2_vesuvius', step: 0, text: 'Talk to Avus: he has news of Lucius', showAfter: 'start.card', requires: ['avus_has_news'] },
  { id: 's2_vesuvius', step: 1, text: 'Find the robbers’ cave on Vesuvius (Avus knows the way)', showAfter: 'start.card', requires: ['robbers_on_vesuvius'] },
  // s2_haemus
  { id: 's2_haemus', step: 0, text: 'Vouch for “Haemus” to the robbers’ lookout at the cave mouth', showAfter: 'haemus.meet', requires: ['haemus_is_tlepolemus', 'vouch_for_haemus'] },
  // s2_convivium
  { id: 's2_convivium', step: 0, text: 'Buy wine and a sleeping herb at Vibius’s inn, on the slope', showAfter: 'haemus.vouch', requires: ['robbers_want_wine', 'sleeping_herb'] },
  { id: 's2_convivium', step: 1, text: 'Bring them to Haemus at the cave', showAfter: 'haemus.vouch', requires: ['robbers_want_wine'] },
  { id: 's2_convivium', step: 2, text: 'Get Charite and Lucius out while the robbers sleep', showAfter: 'haemus.vouch', requires: ['charite_in_cave', 'sleeping_herb'] },
  // s2_nuptiae
  { id: 's2_nuptiae', step: 0, text: 'Charite wants to marry Tlepolemus at once: talk to Charite at Avus’s house', showAfter: 'cave.rescue', requires: ['charite_wants_wedding'] },
  // s2_auctio
  { id: 's2_auctio', step: 0, text: 'Go to the auction in the Forum: the farm is selling Lucius', showAfter: 'wedding.after', requires: ['farm_selling_lucius'] },
  // s2_dea
  { id: 's2_dea', step: 0, text: 'Find Photis by the priests’ cart on the main street, and catch the priests out', showAfter: 'photis.arrives', requires: ['priests_have_lucius', 'priests_are_thieves', 'cart_on_main_street'] },
  // s2_pistrinum
  { id: 's2_pistrinum', step: 0, text: 'Sleep at Avus’s until the Vestalia (9 June)', showAfter: 'dea.oracle', requires: ['vestalia'] },
  { id: 's2_pistrinum', step: 1, text: 'Find Sabinus’s mill (east end of the main street, south side) and ask the price', showAfter: 'dea.oracle', requires: ['sabinus_bought_lucius'] },
  // s2_pecunia
  { id: 's2_pecunia', step: 0, text: 'Fill your purse to forty sesterces (160 asses; the 🪙 counter shows what you have): ask Avus, or work at the fullery by the side street', showAfter: 'vestalia.price', requires: ['price_forty'] },
  { id: 's2_pecunia', step: 1, text: 'Sleep at Avus’s until the day you promised Sabinus', showAfter: 'vestalia.price', requires: ['come_back_26'] },
  // s2_imperator (opens on the news day, so its title gives nothing away)
  { id: 's2_imperator', step: 0, text: 'The town crier is shouting in the Forum', showAfter: 'news.wake', requires: ['crier_in_forum'] },
  { id: 's2_imperator', step: 1, text: 'Tell Avus the news', showAfter: 'news.wake', requires: [] },
  { id: 's2_imperator', step: 2, text: 'Take the money to Sabinus’s mill', showAfter: 'news.wake', requires: ['price_forty'] },
  // s2_hortulanus (opens only once Sabinus admits the sale)
  { id: 's2_hortulanus', step: 0, text: 'Talk to the Greek gardener outside the mill: he has Lucius', showAfter: 'mill.sold', requires: ['gardener_has_lucius'] },
  // s2_fullonica (optional; open from the start of the stage)
  { id: 's2_fullonica', step: 0, text: 'A fuller’s apprentice by the side street to the Vesuvius Gate is hiring', showAfter: 'start.card', requires: [] },
  // ---- Mārcus philosophus (branch marcus; each later step appears when the one before is done)
  { id: 's2_epistula', step: 0, text: 'Go down to the harbour: three Romans off a ship from Puteoli have a letter from the emperor', showAfter: 'marcus.rumour', requires: ['three_romans_at_harbour', 'emperor_letter'] },
  { id: 's2_diodorus', step: 0, text: 'Ask at Hedone’s bar, on the street east of the Forum, about an old man with a beard and a rod', showAfter: 'marcus.toForum', requires: ['diodorus_tutor', 'hedone_bar', 'diodorus_looks'] },
  { id: 's2_diodorus', step: 1, text: 'Follow the trail: Hedone says he drinks at Salvius’s tavern now, next door', showAfter: 'marcus.hedone', requires: ['drinks_at_salvius'] },
  { id: 's2_diodorus', step: 2, text: 'Fetch Marcus, Iulia and Sextus from the Forum: they know his face', showAfter: 'marcus.salvius', requires: ['trio_wait_forum', 'old_man_in_corner'] },
  { id: 's2_magister', step: 0, text: 'Talk to Diodorus, at the corner table in Salvius’s tavern', showAfter: 'marcus.fetch', requires: ['old_man_in_corner'] },
  { id: 's2_magister', step: 1, text: 'He will only talk to you: let Iulia bargain through you', showAfter: 'marcus.refuse', requires: ['talks_only_to_you'] },
  { id: 's2_magister', step: 2, text: 'Pay Diodorus’s tab to Salvius, out of Marcus’s purse', showAfter: 'marcus.bargain', requires: ['the_price', 'marcus_purse', 'salvius_tab'] },
  { id: 's2_magister', step: 3, text: 'Pay his tab at Hedone’s bar, next door', showAfter: 'marcus.paySalvius', requires: ['hedone_tab'] },
  { id: 's2_magister', step: 4, text: 'Back to Salvius’s: Marcus has to say it, in front of everyone', showAfter: 'marcus.payHedone', requires: ['the_price'] },
];

// ---- side quests: the Gradus II town side quests (story/sideQuests.js).
// Optional, so on branch 'side' only; the --side playthrough plays them as
// one leg after the Stage II complete screen (Stage I is checked as normal).
// In real play they can come any time after `after`: the bronze pot's notice
// goes up only once Sabinus has named his price.
branches.side = ['lose', 'vitis', 'side'];
const SIDE = 'side';
beats.push(
  // Felix's notice (real, CIL IV 64, in its own spelling and a standard reading): a bronze pot gone, 65 sesterces.
  {
    id: 'side.urna.notice', title: 'Urna aēnea: the notice', where: 'via', after: ['vestalia.price'], line: 'URNA AENIA PEREIT',
    speaker: null, present: ['tabernarius'], learns: ['pot_missing'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sqUrnaRead'], branch: SIDE,
  },
  // Felix: the thief ran off to the harbour, and he can't leave the shop.
  {
    id: 'side.urna.felix', title: 'Felix', where: 'via', after: ['side.urna.notice'], line: 'Fūr ad portum fūgit',
    speaker: 'tabernarius', present: ['tabernarius'], learns: ['pot_at_harbour'],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: SIDE,
  },
  // By the boats: FELICIS on the handle. You take it (it goes, with a line).
  {
    id: 'side.urna.find', title: 'The pot by the boats', where: 'portus', after: ['side.urna.felix'],
    speaker: null, present: ['urna'], learns: ['pot_found'],
    appear: [], leave: ['urna'], transition: 'none', date: null, flags: ['sqUrnaFound'], branch: SIDE,
  },
  // Scaurus's shop on the quay: ask for the flower of mackerel garum, read the real label (genitive), pay twelve asses.
  {
    id: 'side.garum', title: 'Flōs garī', where: 'portus', after: ['start.card'], encounter: 'garum',
    speaker: 'institor', present: ['institor'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sqGarumDone'], branch: SIDE,
  },
  // Back to Felix: invēnī, FELICIS (genitive), he "remembers" fifteen and you correct him; 65 sesterces.
  {
    id: 'side.urna.return', title: 'Urna aēnea', where: 'via', after: ['side.urna.find'], encounter: 'urna',
    speaker: 'tabernarius', present: ['tabernarius'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sqUrnaDone'], branch: SIDE,
  },
  // Successus the weaver, across from the snack bar: he loves Iris; take her “Successus tē amat”.
  {
    id: 'side.successus', title: 'Successus textor', where: 'via', after: ['start.card'], encounter: 'successus',
    speaker: 'successus', present: ['successus', 'iris', 'severus'], learns: ['successus_loves_iris'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sqSuccessusMet'], branch: SIDE,
  },
  // Iris: “Illum nōn cūrō.” She loves nobody, and Severus, the aedile's man, stares at her and writes on the walls.
  {
    id: 'side.iris', title: 'Īris', where: 'via', after: ['side.successus'], encounter: 'iris',
    speaker: 'iris', present: ['iris', 'severus', 'successus'], learns: ['iris_answer', 'severus_writes'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sqIrisAnswered'], branch: SIDE,
  },
  // Successus gets the answer, reads the rival's graffito (real, CIL IV 8259), names Severus, and scratches his reply (8258).
  {
    id: 'side.successus.answer', title: 'Scrībit rīvālis', where: 'via', after: ['side.iris'], encounter: 'successus_responsum',
    speaker: 'successus', present: ['successus', 'iris', 'severus'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sqSuccessusDone'], branch: SIDE,
  },
  // Severus, off duty by the snack bar: “That weaver can't even spell!”
  {
    id: 'side.severus', title: 'Sevērus', where: 'via', after: ['side.successus.answer'], line: 'textor litterās nescit',
    speaker: 'severus', present: ['severus'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: SIDE,
  },
  // The Stabian Baths (a door on the main street's south side): the exercise yard, the sundial, the changing room.
  {
    id: 'side.thermae', title: 'The Stabian Baths', where: 'thermae', after: ['start.card'],
    speaker: null, present: ['capsarius', 'furBalnearius', 'horarius'], learns: [],
    appear: [], leave: [], transition: 'fade', date: null, flags: ['sqThermaeIntro'], branch: SIDE,
  },
  // You bathe (a fade); your niche is empty. The attendant: a big man in the exercise yard is wearing a small tunic.
  {
    id: 'side.tunica.stolen', title: 'Tunica mea abest!', where: 'thermae', after: ['side.thermae'], encounter: 'capsarius',
    speaker: 'capsarius', present: ['capsarius', 'furBalnearius'], learns: ['tunic_thief'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sqTunicaStolen'], branch: SIDE,
  },
  // “Redde tunicam meam!” It's far too small for him; he hands it over and slinks off (under the encounter's fade).
  {
    id: 'side.tunica.back', title: 'Fūr balneārius', where: 'thermae', after: ['side.tunica.stolen'], encounter: 'fur_balnearius',
    speaker: 'furBalnearius', present: ['furBalnearius'], learns: [],
    appear: [], leave: ['furBalnearius'], transition: 'none', date: null, flags: ['sqTunicaBack'], branch: SIDE,
  },
  // The slave who calls the hours: hōra sexta, twelve hours a day and a night, long summer hours.
  {
    id: 'side.hora', title: 'Quota hōra est?', where: 'thermae', after: ['side.thermae'], encounter: 'horarius',
    speaker: 'horarius', present: ['horarius'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sqHoraDone'], branch: SIDE,
  },
  // The rental notice on a board in the Forum (real, CIL IV 138): renters, see Primus.
  {
    id: 'side.primus.notice', title: 'Cēnācula: the notice', where: 'forum', after: ['start.card'], line: 'INSVLA ARRIANA POLLIANA',
    speaker: null, present: ['primus'], learns: ['primus_lets_rooms'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sqPrimusRead'], branch: SIDE,
  },
  // Primus: a flat from the Kalends of July, a thousand sesterces a year; he is saving for his freedom. “Fēlīciter, Prīme!”
  {
    id: 'side.primus', title: 'Insula Arriāna Polliāna', where: 'forum', after: ['side.primus.notice'], encounter: 'primus',
    speaker: 'primus', present: ['primus'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sqPrimusDone'], branch: SIDE,
  },
);
quests.push(
  { id: 'sq_urna', step: 0, text: 'A new notice is painted on the shop next to Avus’s house', showAfter: 'vestalia.price', requires: [] },
  { id: 'sq_urna', step: 1, text: 'Find the bronze pot from the notice (ask at the shop)', showAfter: 'side.urna.notice', requires: ['pot_missing'] },
  { id: 'sq_urna', step: 2, text: 'Take the pot back to the shop', showAfter: 'side.urna.find', requires: ['pot_found'] },
  { id: 'sq_primus', step: 0, text: 'A board in the Forum has a notice of rooms to let', showAfter: 'start.card', requires: [] },
  { id: 'sq_primus', step: 1, text: 'Find Primus, the slave named on the notice, and ask about a flat', showAfter: 'side.primus.notice', requires: ['primus_lets_rooms'] },
  { id: 'sq_successus', step: 0, text: 'A weaver at the east end of the main street is sighing', showAfter: 'start.card', requires: [] },
  { id: 'sq_successus', step: 1, text: 'Take Successus’s message to Iris at the snack bar', showAfter: 'side.successus', requires: ['successus_loves_iris'] },
  { id: 'sq_successus', step: 2, text: 'Bring Iris’s answer back to Successus', showAfter: 'side.iris', requires: ['iris_answer'] },
  { id: 'sq_tunica', step: 0, text: 'Have a bath at the Stabian Baths (main street, south side): the attendant is in the changing room', showAfter: 'start.card', requires: [] },
  { id: 'sq_tunica', step: 1, text: 'Get your tunic back from the big man in the exercise yard', showAfter: 'side.tunica.stolen', requires: ['tunic_thief'] },
  { id: 'sq_hora', step: 0, text: 'A slave calls the hours by the sundial in the Stabian Baths', showAfter: 'start.card', requires: [] },
  { id: 'sq_garum', step: 0, text: 'Buy the finest garum at Scaurus’s shop, on the quay below the Sea Gate', showAfter: 'start.card', requires: [] },
);
// ---- end side quests

// ---- side lines (story/sideLines.js; design doc §II Stage II "Optional",
// §III, §XIII). Branch 'side' too: the hat boy on auction morning and the
// baker's wife on the Vestalia are played in their days; the rest in the
// leg after the end of the stage, after the side quests.
beats.push(
  // Auction morning: the auctioneer's boy has put a hat on Lucius and sells rides on him (Apuleius's cruel boy, made comic). "Hic asinus amīcus meus est", pilleum volō (accusative), one as, once round the Forum.
  {
    id: 'side.pilleus', title: 'Pilleus', where: 'forum', after: ['wedding.after'], encounter: 'pilleus',
    speaker: 'puerPilleus', present: ['puerPilleus', 'donkeyAuction', 'praeco'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sqPilleusDone'], branch: SIDE,
  },
  // The Vestalia: Sabinus's wife in front of the kneading trough, which sneezes. Asinum vidēre volō; "Nihil videō, nihil audiō."
  {
    id: 'side.uxor', title: 'Sub alveō', where: 'sabiniPistrinum', after: ['vestalia.price'], encounter: 'pistoris_uxor',
    speaker: 'uxorSabini', present: ['sabinus', 'donkey', 'uxorSabini'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sqUxorDone'], branch: SIDE,
  },
  // Lucius treads on the trough: "AU!" Sabinus: "Quis est sub alveō?!" The lover crawls out (no sprite: narrated) and will turn the mill tomorrow instead of the donkey.
  {
    id: 'side.uxor.lover', title: 'Crās tū molam versās', where: 'sabiniPistrinum', after: ['side.uxor'], line: 'Quis est sub alveō',
    speaker: 'sabinus', present: ['sabinus', 'donkey', 'uxorSabini'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: SIDE,
  },
  // The games notice in the Forum (real, CIL IV 1189): Suettius Certus's gladiators fought on 31 May.
  {
    id: 'side.munus.notice', title: 'Mūnus: the notice', where: 'forum', after: ['start.card'], line: 'SVETTI CERTI',
    speaker: null, present: ['celer'], learns: ['games_notice'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sqMunusRead'], branch: SIDE,
  },
  // Aemilius Celer, sign painter: prīdiē Kalendās Iūniās (already fought), the new notice a.d. VI Īd. Iūl. (10 July), Celadus trains at the baths, and why he paints alone by moonlight (CIL IV 3884).
  {
    id: 'side.munus', title: 'Aemilius Celer', where: 'forum', after: ['side.munus.notice'], encounter: 'munus',
    speaker: 'celer', present: ['celer'], learns: ['celadus_at_baths'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sqMunusDone'], branch: SIDE,
  },
  // Publius quotes Catullus 2: "Lesbia's" sparrow has flown; you promise to find it (passerem quaeram). It appears on a statue base.
  {
    id: 'side.passer.meet', title: 'Passer', where: 'forum', after: ['start.card'], encounter: 'passer',
    speaker: 'publius', present: ['publius'], learns: ['lost_sparrow'],
    appear: ['passer'], leave: [], transition: 'none', date: null, flags: ['sqPasserMet'], branch: SIDE,
  },
  // The sparrow with the red thread hops into your hands (it goes, with the line).
  {
    id: 'side.passer.find', title: 'The red thread', where: 'forum', after: ['side.passer.meet'], line: 'red thread tied round one leg',
    speaker: null, present: ['passer', 'publius'], learns: [],
    appear: [], leave: ['passer'], transition: 'none', date: null, flags: ['sqPasserFound'], branch: SIDE,
  },
  // Back to Publius: "Dēliciae meae puellae!" He'll write a poem.
  {
    id: 'side.passer.return', title: 'Dēliciae meae puellae', where: 'forum', after: ['side.passer.find'], line: 'Dēliciae meae puellae',
    speaker: 'publius', present: ['publius'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sqPasserReturned'], branch: SIDE,
  },
  // A few days later (a card): Publius in grey with a small box. Catullus 3: "Passer mortuus est meae puellae", "Lūgēte, omnēs!" (plural imperative). He'll write ten poems.
  {
    id: 'side.passer.funus', title: 'Lūgēte', where: 'forum', after: ['side.passer.return'], encounter: 'lugete',
    speaker: 'publius', present: ['publius'], learns: [],
    appear: [], leave: [], transition: 'card', date: null, flags: ['sqPasserDone'], branch: SIDE,
  },
  // Catullus 13: you'll dine well, if you bring the dinner. Ego cēnam portō; Quid emam?; pānem, caseum, vīnum, sāl.
  {
    id: 'side.cena', title: 'Cēnābis bene', where: 'forum', after: ['side.passer.funus'], encounter: 'cena',
    speaker: 'publius', present: ['publius'], learns: ['dinner_list'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sqCenaInvited'], branch: SIDE,
  },
  // The Macellum stall: order from the price list (one of each), pay fourteen asses, "Pūbliī" (genitive).
  {
    id: 'side.cena.emere', title: 'In macellō', where: 'forum', after: ['side.cena'], encounter: 'cena_emere',
    speaker: 'macellarius', present: ['macellarius'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sqCenaBought'], branch: SIDE,
  },
  // Dinner (a fade): he gives you perfume. "Olface! Tōtus nāsus esse volēs!"
  {
    id: 'side.cena.done', title: 'Unguentum', where: 'forum', after: ['side.cena.emere'], line: 'Tōtus nāsus',
    speaker: 'publius', present: ['publius'], learns: [],
    appear: [], leave: [], transition: 'fade', date: null, flags: ['sqCenaDone'], branch: SIDE,
  },
  // Celadus in the baths' yard (real graffiti CIL IV 4397, 4345 on the wall): Spartacus quoque Thrāx erat; scālās ex vītibus fēcērunt; Quid vultis? Meat and a holiday: no more barley.
  {
    id: 'side.celadus', title: 'Hordeāriī', where: 'thermae', after: ['side.munus'], encounter: 'celadus',
    speaker: 'celadus', present: ['celadus'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sqCeladusDone'], branch: SIDE,
  },
  // Photis at Milo's house: count her pecūlium (fifty sesterces); Milo, across the atrium, raises her price to a hundred and twenty. You give her a sestertius.
  {
    id: 'side.peculium', title: 'Pecūlium', where: 'miloDomus', after: ['dea.oracle'], encounter: 'peculium',
    speaker: 'photis', present: ['milo', 'photis'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sqPeculiumDone'], branch: SIDE,
  },
  {
    id: 'side.peculium.gift', title: 'Mīlō, cavē!', where: 'miloDomus', after: ['side.peculium'], line: 'Mīlō, cavē',
    speaker: 'photis', present: ['milo', 'photis'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sqPeculiumGift'], branch: SIDE,
  },
);
quests.push(
  { id: 'sq_munus', step: 0, text: 'Ask Aemilius Celer, the sign painter by the notice in the Forum, about the games', showAfter: 'side.munus.notice', requires: ['games_notice'] },
  { id: 'sq_celadus', step: 0, text: 'Find Celadus the Thracian in the exercise yard of the Stabian Baths', showAfter: 'side.munus', requires: ['celadus_at_baths'] },
  { id: 'sq_peculium', step: 0, text: 'Photis has gone home to Milo’s house: visit her there', showAfter: 'dea.oracle', requires: [] },
  { id: 'sq_passer', step: 0, text: 'Find Lesbia’s sparrow in the Forum: small, brown, with a red thread on its foot', showAfter: 'side.passer.meet', requires: ['lost_sparrow'] },
  { id: 'sq_passer', step: 1, text: 'Take the sparrow back to Publius', showAfter: 'side.passer.find', requires: [] },
  { id: 'sq_passer', step: 2, text: 'Visit Publius in the Forum again', showAfter: 'side.passer.return', requires: [] },
  { id: 'sq_cena', step: 0, text: 'Buy bread, cheese, wine and salt at the Macellum, the market hall on the east side of the Forum', showAfter: 'side.cena', requires: ['dinner_list'] },
  { id: 'sq_cena', step: 1, text: 'Take the dinner to Publius', showAfter: 'side.cena.emere', requires: [] },
);
// ---- end side lines

// The lookout's encounter reports its sprite id (task npc 'latro'); on the map he is 'custos'.
const aliases = { custos: 'latro' };

// ------------------------------------------------------------ Psyche (optional)
// The robbers' old housekeeper and the story of Cupid and Psyche (design doc
// §III "Psyche's tasks"; story/psyche.js). Branch 'psyche': after the feast,
// before you wake Charite, talk to the old woman. She tells Charite (and you)
// the story while the robbers cry in their sleep, then you do Venus's first
// two tasks on the spot: the robbers' grain heap (the sort step) and the
// reed's advice about the golden wool (listening). Tasks three and four
// (Lake Avernus, Proserpina's box) need travel: she'll tell them "aliās".
// `--psyche` plays the normal run plus this chain. (If you rescue Charite
// halfway, the old woman waits in the empty cave until the story is done; no
// playthrough takes that path.)
branches.psyche = ['lose', 'vitis', 'psyche'];
const PSYCHE_BEATS = [
  // She doesn't drink wine, so she is awake. "Nōlī flēre!" to Charite (who isn't crying); Venus is jealous, Cupid falls for Psyche, the lamp, the oil, Venus's four tasks (grain, golden wool, and two more), and a real heap of stolen grain in the corner.
  {
    id: 'psyche.story', title: 'Psȳchē', where: 'spelunca', after: ['cave.feast'], encounter: 'psyche',
    speaker: 'anus', present: [...ROBBERS, 'charite', 'donkey', 'tlepolemus'], learns: ['psyche_story', 'venus_tasks', 'golden_wool', 'grain_heap'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['psycheStory'], branch: 'psyche',
  },
  // Venus (the old woman): "Ante noctem sēparā!" "Formīcae, iuvāte mē!"; the ants sort a few handfuls; you sort the rest before dark; "Hoc nōn tuum opus est!"
  {
    id: 'psyche.grana', title: 'Grāna', where: 'spelunca', after: ['psyche.story'], encounter: 'psyche_grana',
    speaker: 'anus', present: [...ROBBERS, 'charite', 'donkey', 'tlepolemus'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['psycheGrana'], branch: 'psyche',
  },
  // The reed's whisper (listen only): wait for noon, take the wool from the bushes, don't look at the sheep. Then "Aliās tibi nārrābō": the Styx and Proserpina's box another time.
  {
    id: 'psyche.lana', title: 'Lāna aurea', where: 'spelunca', after: ['psyche.grana'], encounter: 'psyche_lana',
    speaker: 'anus', present: [...ROBBERS, 'charite', 'donkey', 'tlepolemus'], learns: ['psyche_to_be_continued'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['psycheLana'], branch: 'psyche',
  },
  // The robber chief sobs in his sleep ("Misera Psȳchē!"); the old woman gives you two sesterces from the loot (and Fāma).
  {
    id: 'psyche.tears', title: 'Misera Psȳchē!', where: 'spelunca', after: ['psyche.lana'], line: 'Misera Psȳchē',
    speaker: 'latroDux', present: [...ROBBERS, 'charite', 'donkey', 'tlepolemus'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: 'psyche',
  },
];
beats.splice(beats.findIndex((b) => b.id === 'cave.rescue'), 0, ...PSYCHE_BEATS);
quests.push(
  // s2_psyche (optional; opens when the old woman has told the story, which names the tasks)
  { id: 's2_psyche', step: 0, text: 'Sort the robbers’ grain heap for the old housekeeper in the cave, as Psyche did', showAfter: 'psyche.story', requires: ['venus_tasks', 'grain_heap'] },
  { id: 's2_psyche', step: 1, text: 'Hear how Psyche got the golden wool (the old housekeeper in the cave)', showAfter: 'psyche.story', requires: ['golden_wool'] },
);
const psycheNote = ' **psyche** = the old housekeeper’s story of Cupid and Psyche and its first two tasks, in the cave after the feast (`--psyche`: the normal run plus this chain).';

const branchNotes = '**lose** / **win** = the auction (with 25 sesterces you outbid the priests, and they take Lucius back with the goat miracle). **earlyFullery** = a day at the fullery before the auction (what pays for the win). **vitis** / **fullery** = the forty sesterces for the mill, from Avus’s vine stick or more days at the fullery. The default and `--steal` playthroughs take lose + vitis; `--rich` takes earlyFullery + win + fullery. **side** = the optional town side quests (`--side`: the default run, then the side quests as one leg after the Stage II complete screen). **marcus** = the Mārcus philosophus side line (optional, after the news); `--marcus` is the default run plus the side line, after the end of the stage.';

export default { stage: 2, branches, branchNotes: branchNotes + psycheNote, aliases, beats, quests };
