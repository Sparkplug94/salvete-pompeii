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

  // From the Stage I complete screen: a card, three months later, at Avus's.
  {
    id: 'start.card', title: 'Three months later', where: 'avusDomus', after: [],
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
  // June is rose season. Avus brings an armful; Photis stops Lucius: "Nōn hīc! Tē necābunt!" The neighbours would burn a donkey who turns into a man as a sorcerer: he needs a sacred place and Isis's help. Avus eats a rose.
  {
    id: 'home.roses', title: 'Nōn hīc!', where: 'avusDomus', after: ['home.return'], line: 'Nōn hīc! Tē necābunt!',
    speaker: 'photis', present: ['avus', 'photis', 'donkey', 'charite', 'tlepolemus'], learns: ['roses_not_in_public'],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: null,
  },
  // Witness, Charite's "Ubi tū Gāius, ego Gāia" to Tlepolemus, your "Fēlīciter!", and Lucius's reward: the farm.
  {
    id: 'wedding', title: 'Nūptiae', where: 'avusDomus', after: ['home.roses'], encounter: 'nuptiae',
    speaker: 'charite', present: ['charite', 'tlepolemus', 'avus', 'donkey', 'photis'], learns: ['lucius_to_farm'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['married'], branch: null,
  },
  // Tlepolemus leads the donkey out, Photis goes home across the street; a card; next morning Lucius has eaten the farm's garden and is for sale. Avus gives you fifteen sesterces.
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
    appear: [], leave: ['praeco', 'donkeyAuction', 'philebus', 'gallusForum'], transition: 'none', date: null, flags: ['auctionDone'], branch: 'lose',
  },
  // With the fullery money: outbid the priests, pay a hundred asses, get the bill of sale, and Lucius follows you.
  {
    id: 'auction.win', title: 'Quis emit asinum? (won)', where: 'forum', after: ['wedding.after'], encounter: 'auctio_dives',
    speaker: 'praeco', present: ['praeco', 'donkeyAuction', 'philebus', 'gallusForum'], learns: [],
    appear: ['follow_donkey'], leave: ['donkeyAuction'], transition: 'none', date: null, flags: ['auctionDone'], branch: 'win',
  },
  // The priests' free blessing: eyes shut, "asinum mūtā!", and a goat on Lucius's rope. The cart rattles off; the goat eats the rope and the bill of sale.
  {
    id: 'auction.miracle', title: 'Mīrāculum', where: 'forum', after: ['auction.win'], encounter: 'miraculum',
    speaker: 'philebus', present: ['philebus', 'gallusForum', 'praeco', 'follow_donkey'], learns: ['priests_have_lucius'],
    appear: [], leave: ['philebus', 'gallusForum', 'praeco', 'follow_donkey'], transition: 'none', date: null, flags: ['goatMiracle'], branch: 'win',
  },
  // Photis grabs your arm: the priests are thieves, their cart is on the main street. She runs off.
  {
    id: 'photis.arrives', title: 'Photis', where: 'forum', after: ['auction.lose', 'auction.miracle'],
    speaker: 'photis', present: [], learns: ['priests_are_thieves', 'cart_on_main_street'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['photisCart'], branch: null,
  },

  // ------------------------------------------------------------ Dea Syria
  // One oracle for every question. A farmer runs up with the aedile's men behind him: “Calix aureus ē templō abest!” The cup is “not under the cart”.
  // The aedile's men march the priests off (under the encounter's fade) and he sells their goods on the spot: Sabinus buys Lucius and leads him away.
  // Photis: the sale is done, Sabinus lets nobody into his mill, but at the Vestalia (9 June) you'll see him. She runs home.
  {
    id: 'dea.oracle', title: 'Dea Syria', where: 'via', after: ['photis.arrives'], encounter: 'oraculum',
    speaker: 'philebus', present: ['philebus', 'gallus', 'photis'], learns: ['sabinus_bought_lucius', 'vestalia', 'mill_shut'],
    appear: [], leave: ['philebus', 'gallus', 'photis'], transition: 'none', date: null, flags: ['caughtPriests'], branch: null,
  },
  // (won the auction) “But he's mine!” The aedile: “Ostende tabulam!” The goat ate the bill of sale; he doesn't believe you, and the twenty-five sesterces are gone.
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
  // ...or the other: more days at Pullus's fullery (after the first day, the short fullonica_iterum: “Iterum? Optimē!”).
  {
    id: 'money.fullery', title: 'More days at the fullery', where: 'via', after: ['vestalia.price'], encounter: 'fullonica_iterum',
    speaker: 'pullus', present: ['pullus'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['hasMillMoney'], branch: 'fullery',
  },

  // ------------------------------------------------------------ 26 June
  {
    id: 'news.wake', title: 'The day you promised Sabinus', where: 'avusDomus', after: ['money.vitis', 'money.fullery'],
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
  {
    id: 'marcus.landing', title: 'Off the boat', where: 'portus', after: ['marcus.rumour'], line: 'A ship from Puteoli',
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

// The lookout's encounter reports its sprite id (task npc 'latro'); on the map he is 'custos'.
const aliases = { custos: 'latro' };

const branchNotes = '**lose** / **win** = the auction (with 25 sesterces you outbid the priests, and they take Lucius back with the goat miracle). **earlyFullery** = a day at the fullery before the auction (what pays for the win). **vitis** / **fullery** = the forty sesterces for the mill, from Avus’s vine stick or more days at the fullery. The default and `--steal` playthroughs take lose + vitis; `--rich` takes earlyFullery + win + fullery. **marcus** = the Mārcus philosophus side line (optional, after the news); `--marcus` is the default run plus the side line, after the end of the stage.';

export default { stage: 2, branches, branchNotes, aliases, beats, quests };
