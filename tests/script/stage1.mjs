// Stage I beat script: the agreed story of Gradus I (Vēr, March AD 79), from
// the boat at the harbour to the robbers taking Lucius and the end of the
// stage. Automated playthroughs are checked against it.
//
// This is the INTENDED story: docs/design.txt (sections II, IV and XIII) plus
// the user's decisions (a separate lamp seller; the procession leaves behind
// narration and a card; Milo's house has a welcome scene and the trial is
// news only after you sleep). Where master differs, the script wins and the
// checker should flag master. Where the doc and the code differ and we
// couldn't tell which is meant, the beat carries a `question`.
//
// Reading a beat:
//   id          unique, dotted: <section>.<name>
//   where       map id (portus, via, avusDomus, miloDomus, forum, pistrinumMap)
//   after       beat ids that must come earlier. An id on a branch that this
//               run doesn't take is ignored, so a beat that rejoins after a
//               fork lists the last beat of every branch.
//   speaker     npc id whose portrait and name show; null = narration/player
//   line        optional text fragment that must be said in the beat (by the
//               speaker, or as narration when speaker is null)
//   encounter   task id (play/src/dialogue/tasks) when the beat is one
//   present     npc ids that must be visible on `where` during the beat
//   learns      fact ids the player learns here (quest `requires` uses them)
//   appear/leave npc ids that arrive on / leave `where` because of the beat
//   transition  how the arrival/leaving or the scene end is shown:
//               'fade' | 'card' | 'warp' (off screen, while you're on another
//               map) | 'walk' | 'none' (nothing arrives or leaves, or it
//               happens in plain sight with narration around it)
//   date        story-day flag reached here (DAYS in story/stageOne.js)
//   flags       flags the beat sets. Names that don't exist on master yet
//               (paidMilo, pushedIn, miloWelcome, metPhotis) are proposals.
//   branch      null = every run. Otherwise the choice that leads here:
//                 Milo's door: 'pay' | 'pushedIn'
//                 the bakery:  'buy' | 'steal', and after a theft
//                              'caught' (the --steal playthrough) |
//                              'escaped' | 'jailed'
//               The default playthrough takes pay + buy; --steal takes
//               pay + steal + caught; --push takes pushedIn + buy.
//   question    an open question for the user
//
// Npc ids are the ids in the map files (the lamp seller is 'lucernarius' in
// via.js and in his task). Followers are 'follow_donkey'.
//
// Decisions recorded here (the beats no longer carry these questions):
//   - The game opens on 4 March, a day before the procession (as coded).
//   - Fulvia leaves the quay once you have gone up to the town.
//   - The bakery theft grabs both loaves (as coded; the user will decide by
//     playtesting). Paying up later is always possible (pistrinum_solvere);
//     a night in the cell is one night only and moves no story day.
//   - Pushing past Milo: an angry welcome, and he charges double later; no chase.
//   - Photis is a short encounter of her own (task 'photis').
//   - The wineskins are set up before the trial (dramatic irony, approved
//     2026-10-06): Photis's hair errand on the 24th, then the night walk home
//     with drunk Lucius, who stabs three dark shapes at Milo's door. After
//     the trial Photis owns up in one line ("Errāvī! Capillī caprīnī…") and
//     asks you to come in the evening; an evening card comes before the owl, and
//     Milo is asleep (absent) at night.
//   - Lucius already has the box when you arrive on the 26th, and the robbers
//     take him from Avus's stable (as coded; to be decided by playtesting).
//
// Not built yet, so not scripted: Hedone's price list, the spring election
// notice, Publius's first poem, the Vērum est notes.

const PROCESSION = ['lucius', 'priest1', 'priest2', 'crowd1', 'crowd2', 'crowd3'];
const TRIAL = ['aedilis', 'lucius', 'photis', 'crowd1', 'crowd2', 'crowd3'];

const beats = [
  // ------------------------------------------------------------ Salvē (4 March)

  // The game opens: narration as the boat bumps the quay. Someone holds a tablet with your name.
  {
    id: 'salve.arrive', title: 'Arrive at the river harbour', where: 'portus', after: [],
    speaker: null, present: ['fulvia', 'nauta', 'civis'], learns: ['tablet_with_name'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['landed'], branch: null,
  },
  // Fulvia, Avus's neighbour: say who you are and where you come from. "Fēminam ad fontem rogā." She sends you up through the gate.
  {
    id: 'salve.fulvia', title: 'Tell Fulvia who you are', where: 'portus', after: ['salve.arrive'],
    speaker: 'fulvia', encounter: 'salve', present: ['fulvia'],
    learns: ['fulvia_name', 'avus_near_fountain'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['arrived'], branch: null,
  },
  // Up through the Sea Gate. Fulvia said she was going to the forum: from now on she is there, not on the quay.
  {
    id: 'salve.gate', title: 'Go up through the Sea Gate', where: 'portus', after: ['salve.fulvia'],
    speaker: null, present: [], learns: [],
    appear: [], leave: ['fulvia'], transition: 'warp', date: null, flags: [], branch: null,
  },

  // ------------------------------------------------------------ Ad Avum

  // The main street: shops, painted walls, a woman at the fountain.
  {
    id: 'avus.street', title: 'The main street', where: 'via', after: ['salve.gate'],
    speaker: null, present: ['aquaria', 'puer', 'lucernarius'], learns: [],
    appear: [], leave: [], transition: 'fade', date: null, flags: ['viaIntro'], branch: null,
  },
  // Ask the woman at the fountain (Fēmina) where Avus lives.
  {
    id: 'avus.ask_way', title: 'Ask the way to Avus\'s house', where: 'via', after: ['avus.street'],
    speaker: 'aquaria', encounter: 'via', present: ['aquaria'], learns: ['avus_house_location'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['knowsAvus'], branch: null,
  },
  // Avus: greet him (vocative), meet Cicero the magpie, drink posca. He tells you Lucius is at Milo's and tomorrow is Isis's festival.
  {
    id: 'avus.meet', title: 'Meet Avus, Cicero and the posca', where: 'avusDomus', after: ['avus.ask_way'],
    speaker: 'avus', encounter: 'avus', present: ['avus'],
    learns: ['cicero', 'lucius_at_milos', 'milo_miser', 'festival_tomorrow'],
    appear: [], leave: [], transition: 'fade', date: null, flags: ['metAvus'], branch: null,
  },

  // ------------------------------------------------------------ Pānis Modestī (optional, any time after meeting Avus)

  // Avus gives the errand: "Pānem nōn habeō. Ī ad Modestum, prope domum meam!"
  {
    id: 'panis.errand', title: 'Avus: go and get bread', where: 'avusDomus', after: ['avus.meet'],
    speaker: 'avus', present: ['avus'], learns: ['bakery_next_door'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['breadErrand'], branch: null,
  },
  // Pay branch: buy two loaves and say goodbye in the vocative.
  {
    id: 'panis.buy', title: 'Buy two loaves from Modestus', where: 'pistrinumMap', after: ['panis.errand'],
    speaker: 'baker', encounter: 'pistrinum', present: ['baker'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['boughtBread'], branch: 'buy',
  },
  // Steal branch: grab the loaves and run (Infamia +10).
  {
    id: 'panis.steal', title: 'Grab the loaves and run', where: 'pistrinumMap', after: ['panis.errand'],
    speaker: 'baker', encounter: 'pistrinum', present: ['baker'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['stoleLoaf'], branch: 'steal',
  },
  // Out in the street (Severus is there when the fade lifts): narration introduces Severus, the aedile's man; he shouts "Fūr! Siste!" and gives chase. Infamia toast for the theft.
  {
    id: 'panis.chase', title: 'Severus chases you', where: 'via', after: ['panis.steal'],
    speaker: 'vigil', line: 'Fūr! Siste!', present: ['vigil'], learns: ['watch_chasing'],
    appear: ['vigil'], leave: [], transition: 'fade', date: null, flags: [], branch: 'steal',
  },
  // Caught: "Cēpī tē!" Talk your way out (Excūsātiō) and pay 4 asses to Modestus and 2 to Severus. Narration: he goes back to his rounds, and a fade covers his exit.
  {
    id: 'panis.caught', title: 'Caught: talk your way out and pay', where: 'via', after: ['panis.chase'],
    speaker: 'vigil', encounter: 'excusatio', present: ['vigil'], learns: [],
    appear: [], leave: ['vigil'], transition: 'fade', date: null, flags: ['paidForLoaves'], branch: 'caught',
  },
  // Escaped: reach any door and he loses you. Modestus will remember your face, and lets you pay him back later (pistrinum_solvere).
  {
    id: 'panis.escaped', title: 'Lose Severus through a door', where: 'via', after: ['panis.chase'],
    speaker: null, present: [], learns: [],
    appear: [], leave: ['vigil'], transition: 'warp', date: null, flags: ['escapedWatch'], branch: 'escaped',
  },
  // Jailed: out of Patience in the Excūsātiō. A night in the cell by the Forum (Infamia +5). Severus goes under the card; in the morning he lets you out into the street. No story day passes, and you can still pay Modestus.
  {
    id: 'panis.jailed', title: 'A night in the cell', where: 'via', after: ['panis.chase'],
    speaker: 'vigil', encounter: 'excusatio', present: ['vigil'], learns: [],
    appear: [], leave: ['vigil'], transition: 'card', date: null, flags: ['nightInCell'], branch: 'jailed',
  },
  // Memory: back in the bakery, Modestus greets a known loaf thief differently for the rest of the stage (a short visit, not the whole sale again).
  {
    id: 'panis.thief_greeting', title: 'Modestus remembers the thief', where: 'pistrinumMap', after: ['panis.caught'],
    speaker: 'baker', present: ['baker'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: 'caught',
  },

  // ------------------------------------------------------------ Nāvigium Īsidis (5 March)

  // Sleep in Avus's bed. Card: a.d. III Nōn. Mārt. · the Nāvigium Īsidis.
  {
    id: 'isis.sleep', title: 'Sleep at Avus\'s', where: 'avusDomus', after: ['avus.meet'],
    speaker: null, present: ['avus'], learns: [],
    appear: [], leave: [], transition: 'card', date: 'day2', flags: ['day2'], branch: null,
  },
  // Avus wakes you: Lucius is out in the street with the priests of Isis. Go!
  {
    id: 'isis.wake', title: 'Avus: Lucius is in the procession', where: 'avusDomus', after: ['isis.sleep'],
    speaker: 'avus', present: ['avus'], learns: ['lucius_in_procession'],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: null,
  },
  // Out in the street the procession has arrived: priests in white linen, roses, rattles, a crowd.
  {
    id: 'isis.street', title: 'The procession fills the street', where: 'via', after: ['isis.wake'],
    speaker: null, present: [...PROCESSION, 'lucernarius'], learns: ['procession'],
    appear: [...PROCESSION], leave: [], transition: 'warp', date: null, flags: [], branch: null,
  },
  // Lucius greets you (vocative Lūcī): lots of roses. He has no lamp, and can't walk in the procession without one. There's a seller.
  {
    id: 'isis.meet_lucius', title: 'Find Lucius: he has no lamp', where: 'via', after: ['isis.street'],
    speaker: 'lucius', encounter: 'lucerna', present: [...PROCESSION, 'lucernarius'],
    learns: ['lucius_needs_lamp', 'lamp_seller_by_amphorae'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['needLamp'], branch: null,
  },
  // The lamp seller, in his own encounter with his own portrait: one lamp, two asses.
  {
    id: 'isis.lamp_seller', title: 'Buy a lamp from the seller', where: 'via', after: ['isis.meet_lucius'],
    speaker: 'lucernarius', encounter: 'lucerna_emere', present: ['lucernarius', 'lucius', 'priest1'],
    learns: ['have_lamp'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['haveLamp'], branch: null,
  },
  // Give Lucius the lamp ("Ecce lucerna, Lūcī!"). He thanks you.
  {
    id: 'isis.give_lamp', title: 'Give the lamp to Lucius', where: 'via', after: ['isis.lamp_seller'],
    speaker: 'lucius', encounter: 'lucerna_dare', present: [...PROCESSION], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['gaveLamp'], branch: null,
  },
  // Before he goes, Lucius: "Nunc nāvem sequor... posteā ad domum Milōnis redeō. Venī posteā!" You say goodbye, not "Eāmus!".
  {
    id: 'isis.lucius_to_milo', title: 'Lucius: see you at Milo\'s', where: 'via', after: ['isis.give_lamp'],
    speaker: 'lucius', present: [...PROCESSION], learns: ['lucius_back_at_milos'],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: null,
  },
  // Narration: Lucius lights his lamp from a priest's torch; the priests lift Isis's little ship. Card: the procession moves off toward the sea.
  {
    id: 'isis.procession_leaves', title: 'The procession moves off', where: 'via', after: ['isis.lucius_to_milo'],
    speaker: null, present: [...PROCESSION], learns: [],
    appear: [], leave: [...PROCESSION], transition: 'card', date: null, flags: ['sawProcession'], branch: null,
  },

  // ------------------------------------------------------------ Domus Milōnis

  // Later that day: a card (Posteā · 5 March · later that day) when you go to Milo's door.
  {
    id: 'milo.later', title: 'Later that day', where: 'via', after: ['isis.procession_leaves'],
    speaker: null, present: [], learns: [],
    appear: [], leave: [], transition: 'card', date: null, flags: ['laterThatDay'], branch: null,
  },
  // Milo's door (across the street from the fountain): narration, a thin man with a sour face blocks the doorway. Who are you, whom do you want (Lūcium quaerō). Lamp oil isn't free: one as.
  {
    id: 'milo.door', title: 'Milo at the door', where: 'via', after: ['milo.later'],
    speaker: 'milo', encounter: 'milo_door', present: [], learns: ['milo_charges_for_oil'],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: null,
  },
  // Pay branch: count out one as.
  {
    id: 'milo.pay', title: 'Pay Milo one as for lamp oil', where: 'via', after: ['milo.door'],
    speaker: 'milo', encounter: 'milo_door', present: [], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['metMilo', 'paidMilo'], branch: 'pay',
  },
  // Push branch: "Nōn solvō. Intrō!" Infamia +5. No chase; Milo charges you double from now on.
  {
    id: 'milo.push', title: 'Push past Milo without paying', where: 'via', after: ['milo.door'],
    speaker: 'milo', encounter: 'milo_door', present: [], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['metMilo', 'pushedIn'], branch: 'pushedIn',
  },
  // Inside: black walls, a cold atrium. Milo, Lucius and Photis are there.
  {
    id: 'milo.enter', title: 'Into Milo\'s house', where: 'miloDomus', after: ['milo.pay', 'milo.push'],
    speaker: null, present: ['milo', 'lucius', 'photis'], learns: [],
    appear: [], leave: [], transition: 'fade', date: null, flags: [], branch: null,
  },
  // Milo, arms folded, has not forgotten the door: "Nōn solvistī! Fūr es!" Lucius laughs.
  {
    id: 'milo.reaction_angry', title: 'Milo is furious', where: 'miloDomus', after: ['milo.enter', 'milo.push'],
    speaker: 'milo', present: ['milo', 'lucius'], learns: ['milo_angry'],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: 'pushedIn',
  },
  // Milo counts your coin twice and bites it: "Ūnus as... bene. Sed lucernam nōn accendō!"
  {
    id: 'milo.reaction_grudging', title: 'Milo grudgingly lets you in', where: 'miloDomus', after: ['milo.enter', 'milo.pay'],
    speaker: 'milo', present: ['milo', 'lucius'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: 'pay',
  },
  // Photis comes out of the kitchen (narration); Lucius greets you and introduces her: "Ecce Phōtis."
  {
    id: 'milo.lucius_greets', title: 'Lucius greets you', where: 'miloDomus', after: ['milo.reaction_angry', 'milo.reaction_grudging'],
    speaker: 'lucius', present: ['milo', 'lucius', 'photis'], learns: ['photis_exists'],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: null,
  },
  // Photis, Milo's maid, in her own short encounter: "Salvē! Ego Phōtis sum, ancilla Milōnis."
  {
    id: 'milo.meet_photis', title: 'Meet Photis', where: 'miloDomus', after: ['milo.lucius_greets'],
    speaker: 'photis', encounter: 'photis', present: ['lucius', 'photis'], learns: ['photis_met'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['metPhotis'], branch: null,
  },
  // Lucius sends you home: "Nunc ad Avum ī et dormī. Mox... quis scit?" He is settled here. Nothing yet about a trial.
  {
    id: 'milo.welcome', title: 'Lucius sends you home to sleep', where: 'miloDomus', after: ['milo.meet_photis'],
    speaker: 'lucius', present: ['lucius', 'photis'], learns: ['lucius_settled'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['miloWelcome'], branch: null,
  },

  // ------------------------------------------------------------ Capillus (24 March, the day before the Hilaria)

  // Sleep at Avus's. Card: a.d. IX Kal. Apr. · 24 March, nineteen days later · the day before the Hilaria.
  {
    id: 'errand.sleep', title: 'Sleep through to the 24th', where: 'avusDomus', after: ['milo.welcome'],
    speaker: null, present: ['avus'], learns: [],
    appear: [], leave: [], transition: 'card', date: 'errandDay', flags: ['errandDay'], branch: null,
  },
  // Avus wakes you: "Surge! Phōtis ad portam est. Tē quaerit!" Photis has come over from Milo's while you slept.
  {
    id: 'errand.wake', title: 'Avus: Photis is at the door', where: 'avusDomus', after: ['errand.sleep'],
    speaker: 'avus', line: 'Phōtis ad portam est', present: ['avus'], learns: ['photis_waiting'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['photisCalls'], branch: null,
  },
  // Out in the street Photis is waiting by Avus's door (she arrived while you were inside).
  {
    id: 'errand.photis_street', title: 'Photis waits in the street', where: 'via', after: ['errand.wake'],
    speaker: null, present: ['photis'], learns: [],
    appear: ['photis'], leave: [], transition: 'warp', date: null, flags: [], branch: null,
  },
  // Photis's errand, her own encounter. Pamphile wants a young man's hair for a love spell. At the barber's (tōnsor) she creeps in and scoops up the clippings ("Tacē, Phōtis!"); then "Ō! Tōnsor mē videt!": he shouts "Fūr! Abī!" (glossed), snatches the hair back, and chases her out ("Fuge, Phōtis!"). "Capillum āmīsī!" Round the corner she snips three locks off a wineskin maker's drying goatskins (uter, capillus caprīnus); only then "Ecce capillus! Pamphilē nihil videt…", and she swears you to secrecy: "Tacē! Nēminī dīc!"
  {
    id: 'errand.hair', title: 'Photis\'s errand: goat hair for Pamphile', where: 'via', after: ['errand.photis_street'],
    speaker: 'photis', encounter: 'capillus', present: ['photis'],
    learns: ['pamphile_love_spell', 'barber_chased_photis', 'goat_hair_from_wineskins', 'sworn_to_secrecy'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['hairErrand'], branch: null,
  },
  // Photis: "Hodiē vesperī Lūcius prope forum cum amīcīs est. Multum vīnum bibet! Tū eum domum dūc!" Narration: she hurries back across the street to Milo's; a fade covers her going.
  {
    id: 'errand.photis_leaves', title: 'Photis: bring Lucius home tonight', where: 'via', after: ['errand.hair'],
    speaker: 'photis', line: 'Tū eum domum dūc', present: ['photis'], learns: ['lucius_dinner_tonight'],
    appear: [], leave: ['photis'], transition: 'fade', date: null, flags: ['errandOver'], branch: null,
  },

  // ------------------------------------------------------------ Nox (the night of the 24th)

  // Head east toward the Forum: card, Nox · 24 March · the night before the Hilaria. Under it, Lucius (very drunk, as your follower) and three dark shapes at Milo's door arrive on the street. Narration: Lucius comes out of the dinner singing.
  {
    id: 'night.falls', title: 'Night: fetch Lucius from dinner', where: 'via', after: ['errand.photis_leaves'],
    speaker: null, line: 'the dinner is over', present: ['follow_lucius'], learns: ['night_before_hilaria'],
    appear: ['follow_lucius', 'umbra1', 'umbra2', 'umbra3'], leave: [], transition: 'card', date: null, flags: ['nightWalk'], branch: null,
  },
  // Lucius: "Vīnum bonum... multum vīnum! Ubi est domus Milōnis? Dūc mē!"
  {
    id: 'night.drunk', title: 'Lucius is very drunk', where: 'via', after: ['night.falls'],
    speaker: 'follow_lucius', line: 'Dūc mē', present: ['follow_lucius'], learns: ['lucius_drunk'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['luciusFetched'], branch: null,
  },
  // You walk him down the dark street toward Milo's door, Lucius one step behind you.
  {
    id: 'night.walk', title: 'Walk Lucius home', where: 'via', after: ['night.drunk'],
    speaker: null, present: ['follow_lucius'], learns: [],
    appear: [], leave: [], transition: 'walk', date: null, flags: [], branch: null,
  },
  // Near the door: three big dark shapes are banging to get in. In the dark you can't tell what they are. Lucius: "Latrōnēs! Trēs latrōnēs!"
  {
    id: 'night.shapes', title: 'Three dark shapes at Milo\'s door', where: 'via', after: ['night.walk'],
    speaker: null, line: 'three big dark shapes', present: ['follow_lucius', 'umbra1', 'umbra2', 'umbra3'], learns: ['shapes_at_door'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sawShapes'], branch: null,
  },
  // Lucius draws his sword and stabs all three; they collapse. You: "Lūcī! Quid fēcistī?!" The street smells of wine. "Trēs latrōnēs necāvī!" A fade: he is inside, the shapes are gone, the street is dark. Something drips.
  {
    id: 'night.stab', title: 'Lucius stabs all three', where: 'via', after: ['night.shapes'],
    speaker: 'follow_lucius', line: 'Trēs latrōnēs necāvī', present: ['follow_lucius', 'umbra1', 'umbra2', 'umbra3'], learns: ['lucius_stabbed_three'],
    appear: [], leave: ['follow_lucius', 'umbra1', 'umbra2', 'umbra3'], transition: 'fade', date: null, flags: ['nightDone'], branch: null,
  },

  // ------------------------------------------------------------ Hilaria (25 March)

  // Sleep at Avus's. Card: a.d. VIII Kal. Apr. · 25 March · the Hilaria.
  {
    id: 'hilaria.sleep', title: 'Sleep through to the Hilaria', where: 'avusDomus', after: ['night.stab'],
    speaker: null, present: ['avus'], learns: [],
    appear: [], leave: [], transition: 'card', date: 'hilariaDay', flags: ['hilariaDay'], branch: null,
  },
  // Avus wakes you: "Surge! Lūcius in forō est! Hodiē Hilaria sunt, et aedīlis eum accūsat!" and "Hilaria sunt: fēstum rīsūs!", with a line of narration on the festival of laughter (anyone may wear any disguise). Only now may anything mention the trial. From now until the verdict, Lucius is in the Forum and not at Milo's.
  {
    id: 'hilaria.wake', title: 'Avus: Lucius is on trial in the Forum', where: 'avusDomus', after: ['hilaria.sleep'],
    speaker: 'avus', present: ['avus'], learns: ['lucius_on_trial'],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: null,
  },
  // The Forum is packed. Three bodies under a sheet. Lucius, pale, before the aedile.
  {
    id: 'hilaria.forum', title: 'The Forum is packed', where: 'forum', after: ['hilaria.wake'],
    speaker: null, present: [...TRIAL], learns: ['three_bodies'],
    appear: [], leave: [], transition: 'fade', date: null, flags: ['trialIntro'], branch: null,
  },
  // The mock trial. Narration: the charge (last night Lucius came home drunk and stabbed three "robbers" at Milo's door; the player was there). Defend him; "Ecce corpora!"; narration: you lift the sheet, three shaggy black goatskin wineskins with stab holes, leaking wine, each missing a lock of hair (the player knows why); "Utrēs sunt!"; "Lūcius statuam habēbit!"
  {
    id: 'hilaria.trial', title: 'Defend Lucius: the robbers are wineskins', where: 'forum', after: ['hilaria.forum'],
    speaker: 'aedilis', encounter: 'iudicium', present: [...TRIAL],
    learns: ['robbers_were_wineskins', 'lucius_statue'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['hilaria'], branch: null,
  },
  // The town laughs and votes the statue. Photis owns up in one line, since the player saw the errand: "Errāvī! Capillī caprīnī..." Narration: the spell worked on the hair it was given. "Hodiē vesperī ad domum Milōnis venī, et spectā!" Then narration and a card (Hilaria · the crowd goes home laughing); everyone goes under the card, and Fulvia is back in the Forum.
  {
    id: 'hilaria.crowd_disperses', title: 'The crowd breaks up', where: 'forum', after: ['hilaria.trial'],
    speaker: 'photis', line: 'Capillī caprīnī', present: [...TRIAL], learns: ['wineskins_explained', 'owl_meeting_tonight'],
    appear: ['fulvia'], leave: [...TRIAL], transition: 'card', date: null, flags: [], branch: null,
  },

  // ------------------------------------------------------------ Noctua (the night of the 25th)

  // You knock at Milo's door after the trial: card, Vesper · 25 March · evening. The street goes dusky; inside the house is dark and Milo has gone to bed.
  {
    id: 'noctua.evening', title: 'Evening at Milo\'s door', where: 'via', after: ['hilaria.crowd_disperses'],
    speaker: null, present: [], learns: [],
    appear: [], leave: [], transition: 'card', date: null, flags: ['owlEvening'], branch: null,
  },
  // At Milo's after dark, through a crack in Pamphile's door: she rubs on an ointment and turns into an owl. You can't read the label on her box. Afterwards Lucius: "Ego quoque volāre volō!"
  {
    id: 'noctua.owl', title: 'Watch Pamphile become an owl', where: 'miloDomus', after: ['noctua.evening'],
    speaker: 'photis', encounter: 'noctua', present: ['photis', 'lucius'],
    learns: ['pamphile_is_owl', 'lucius_wants_to_fly', 'label_unreadable'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sawOwl'], branch: null,
  },

  // ------------------------------------------------------------ Asinus! (26 March)

  // Sleep at Avus's. Card: a.d. VII Kal. Apr. · 26 March · evening.
  {
    id: 'asinus.sleep', title: 'Sleep through to the next evening', where: 'avusDomus', after: ['noctua.owl'],
    speaker: null, present: ['avus'], learns: [],
    appear: [], leave: [], transition: 'card', date: 'owlNext', flags: ['owlNext'], branch: null,
  },
  // Photis sends a boy: Lucius has the box, and he is going to try it. Tonight.
  {
    id: 'asinus.message', title: 'A message: Lucius has the box', where: 'avusDomus', after: ['asinus.sleep'],
    speaker: null, present: [], learns: ['lucius_has_box'],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: null,
  },
  // At Milo's: Lucius already has the box. "Ecce pyxis! Nunc avis erō." Lucius rubs on the ointment; his ears grow; a flash; a grey donkey says "Ō!"
  {
    id: 'asinus.transformation', title: 'Lucius turns into a donkey', where: 'miloDomus', after: ['asinus.message'],
    speaker: 'lucius', present: ['lucius', 'photis'], learns: ['lucius_is_donkey'],
    appear: ['donkeyHere'], leave: ['lucius'], transition: 'none', date: null, flags: ['luciusDonkey'], branch: null,
  },
  // Photis: "Ō mē miseram! Errāvī! Pyxidem malam cēpī!" Roses will cure him, but Isis's roses went into the sea with her ship, and in March there are no others. Take him to Avus's before Milo sells him. "Venī, Lūcī!" The encounter's closing fade covers the swap from the standing donkey to the one who follows you.
  {
    id: 'asinus.cure', title: 'Photis: roses will cure him', where: 'miloDomus', after: ['asinus.transformation'],
    speaker: 'photis', encounter: 'asinus', present: ['photis', 'donkeyHere'],
    learns: ['roses_cure', 'take_donkey_to_avus'],
    appear: ['follow_donkey'], leave: ['donkeyHere'], transition: 'fade', date: null, flags: ['knowsCure'], branch: null,
  },
  // The donkey follows you one step behind, out of Milo's and across the street.
  {
    id: 'asinus.lead_home', title: 'Lead the donkey across the street', where: 'via', after: ['asinus.cure'],
    speaker: null, present: ['follow_donkey'], learns: [],
    appear: [], leave: [], transition: 'walk', date: null, flags: [], branch: null,
  },
  // At Avus's: "Asinus? Hic est Lūcius?!" The donkey goes into the stable. Tomorrow we look for roses.
  {
    id: 'asinus.stable', title: 'The donkey in Avus\'s stable', where: 'avusDomus', after: ['asinus.lead_home'],
    speaker: 'avus', present: ['avus', 'donkey'], learns: ['donkey_in_stable'],
    appear: ['donkey'], leave: ['follow_donkey'], transition: 'walk', date: null, flags: ['donkeyHome'], branch: null,
  },
  // Card: Nox. The robbers break into Avus's stable (as coded). Crashes, torches, hooves. "LATRŌNĒS! Asinum capiunt!" The street is empty; "Ō! Ō!" fades toward Vesuvius.
  {
    id: 'asinus.robbers', title: 'Robbers take Lucius', where: 'avusDomus', after: ['asinus.stable'],
    speaker: 'avus', present: ['avus'], learns: ['robbers_took_lucius', 'robbers_on_vesuvius'],
    appear: [], leave: ['donkey'], transition: 'card', date: null, flags: ['robbed'], branch: null,
  },
  // All required Stage I quests are done: the stage-complete screen.
  {
    id: 'stage.complete', title: 'Stage I complete', where: 'avusDomus', after: ['asinus.robbers'],
    speaker: null, present: [], learns: [],
    appear: [], leave: [], transition: 'card', date: null, flags: ['chapter1Shown'], branch: null,
  },
];

// One entry per quest step, in the order the steps are listed. `showAfter`:
// the beat after which the step may first appear in the quest log (and as the
// current objective). `requires`: facts the step's text assumes.
const quests = [
  // s1_salve
  { id: 's1_salve', step: 0, text: 'Find Avus’s neighbour on the quay: she is holding up a tablet with your name', showAfter: 'salve.arrive', requires: ['tablet_with_name'] },
  // s1_avus (the doc's "Meet Cicerō" and "Drink the posca" happen inside the avus encounter)
  { id: 's1_avus', step: 0, text: 'Go up through the Sea Gate and ask the woman at the fountain where Avus lives', showAfter: 'salve.fulvia', requires: ['avus_near_fountain'] },
  { id: 's1_avus', step: 1, text: 'Find Avus’s house (between the bakery and the shop) and greet him', showAfter: 'avus.ask_way', requires: ['avus_house_location'] },
  // s1_isis
  { id: 's1_isis', step: 0, text: 'Sleep at Avus’s (the bed in the back room): tomorrow is Isis’s festival', showAfter: 'avus.meet', requires: ['festival_tomorrow'] },
  { id: 's1_isis', step: 1, text: 'Find Lucius in the procession crowd on the main street', showAfter: 'isis.wake', requires: ['lucius_in_procession'] },
  { id: 's1_isis', step: 2, text: 'Buy a lamp from the lamp seller (his stall is by the amphorae)', showAfter: 'isis.meet_lucius', requires: ['lucius_needs_lamp'] },
  { id: 's1_isis', step: 3, text: 'Give the lamp to Lucius', showAfter: 'isis.lamp_seller', requires: ['have_lamp'] },
  // s1_milo (doc: get past Milo · pay for lamp oil · meet Photis). Step 1 is done by paying or by pushing in.
  { id: 's1_milo', step: 0, text: 'Get past Milo at his door (across the street from the fountain): Lucius is staying there', showAfter: 'isis.procession_leaves', requires: ['lucius_at_milos', 'lucius_back_at_milos'] },
  { id: 's1_milo', step: 1, text: 'Pay Milo for his lamp oil (or push past him)', showAfter: 'milo.door', requires: ['milo_charges_for_oil'] },
  { id: 's1_milo', step: 2, text: 'Meet Photis', showAfter: 'milo.lucius_greets', requires: ['photis_exists'] },
  // s1_hilaria: the trial is news only after Avus wakes you.
  { id: 's1_hilaria', step: 0, text: 'Go back to Avus’s and sleep', showAfter: 'milo.welcome', requires: ['lucius_settled'] },
  { id: 's1_hilaria', step: 1, text: 'Go out to the street: Photis is waiting for you', showAfter: 'errand.wake', requires: ['photis_waiting'] },
  { id: 's1_hilaria', step: 2, text: 'This evening, fetch Lucius from his dinner near the Forum (east along the main street)', showAfter: 'errand.photis_leaves', requires: ['lucius_dinner_tonight'] },
  { id: 's1_hilaria', step: 3, text: 'Walk Lucius home to Milo’s door (across the street from the fountain)', showAfter: 'night.drunk', requires: ['lucius_drunk'] },
  { id: 's1_hilaria', step: 4, text: 'Go home to Avus’s and get some sleep before the morning', showAfter: 'night.stab', requires: ['lucius_stabbed_three'] },
  { id: 's1_hilaria', step: 5, text: 'Go to the Forum: Lucius is on trial at the Hilaria', showAfter: 'hilaria.wake', requires: ['lucius_on_trial'] },
  // s1_noctua (the doc's "try to read the label" happens inside the noctua encounter)
  { id: 's1_noctua', step: 0, text: 'Meet Photis in Milo’s house after dark', showAfter: 'hilaria.crowd_disperses', requires: ['photis_met', 'owl_meeting_tonight'] },
  // s1_asinus: nothing about a donkey until there is one.
  { id: 's1_asinus', step: 0, text: 'Go home to Avus’s and sleep', showAfter: 'noctua.owl', requires: ['lucius_wants_to_fly'] },
  { id: 's1_asinus', step: 1, text: 'Hurry to Milo’s house: Lucius is going to try the ointment tonight', showAfter: 'asinus.message', requires: ['lucius_has_box'] },
  { id: 's1_asinus', step: 2, text: 'Lead the donkey to Avus’s stable', showAfter: 'asinus.cure', requires: ['lucius_is_donkey', 'take_donkey_to_avus'] },
  { id: 's1_asinus', step: 3, text: '…and keep him safe tonight', showAfter: 'asinus.stable', requires: ['donkey_in_stable'] },
  // s1_panis (optional). Done by buying, or by paying up after being caught.
  { id: 's1_panis', step: 0, text: 'Buy two loaves at Modestus’s bakery (next to Avus’s house)', showAfter: 'panis.errand', requires: ['bakery_next_door'] },
];

export default { stage: 1, beats, quests };
