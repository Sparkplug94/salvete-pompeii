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
//               pay + steal + caught. No playthrough takes pushedIn yet.
//   question    an open question for the user
//
// Npc ids are the ids in the map files, except the lamp seller: the task
// says npc 'lucernarius', and the script uses that id everywhere (master's
// via.js still calls the map NPC 'mercator'). Followers are 'follow_donkey'.
//
// Not built yet, so not scripted: Hedone's price list, the spring election
// notice, Publius's first poem, the Vērum est notes.

const PROCESSION = ['lucius', 'priest1', 'priest2', 'crowd1', 'crowd2', 'crowd3'];
const TRIAL = ['aedilis', 'lucius', 'crowd1', 'crowd2', 'crowd3'];

const beats = [
  // ------------------------------------------------------------ Salvē (4 March)

  // The game opens: narration as the boat bumps the quay. Someone holds a tablet with your name.
  {
    id: 'salve.arrive', title: 'Arrive at the river harbour', where: 'portus', after: [],
    speaker: null, present: ['fulvia', 'nauta', 'civis'], learns: ['tablet_with_name'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['landed'], branch: null,
    question: 'The doc opens the game on the Nāvigium Īsidis itself (5 March: "You step off a boat into a crowd watching Isis\'s ship go out"). The code lands you on 4 March and the procession comes after a night at Avus\'s. Keep the extra day?',
  },
  // Fulvia, Avus's neighbour: say who you are and where you come from. She sends you up through the gate.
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
    question: 'Fulvia says "Ego ad forum eō" and master also puts her in the Forum, but she never leaves the quay (portus.js has no `when` on her), so she is in two places. Script: she is gone from the quay once you have left it. Or should she stay on the quay and not appear in the Forum?',
  },

  // ------------------------------------------------------------ Ad Avum

  // The main street: shops, painted walls, a woman at the fountain.
  {
    id: 'avus.street', title: 'The main street', where: 'via', after: ['salve.gate'],
    speaker: null, present: ['aquaria', 'puer', 'lucernarius'], learns: [],
    appear: [], leave: [], transition: 'fade', date: null, flags: ['viaIntro'], branch: null,
  },
  // Ask the woman at the fountain where Avus lives.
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

  // ------------------------------------------------------------ Pānis Modestī (optional, any time after arriving)

  // Pay branch: buy two loaves and say goodbye in the vocative.
  {
    id: 'panis.buy', title: 'Buy two loaves from Modestus', where: 'pistrinumMap', after: ['avus.street'],
    speaker: 'baker', encounter: 'pistrinum', present: ['baker'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['boughtBread'], branch: 'buy',
    question: 'The doc\'s bad idea is "Steal a second loaf: Alterum pānem capiō. Valē!", i.e. buy one and grab another. The code\'s alt grabs both loaves unpaid ("Pānēs capiō et fugiō!"). Which?',
  },
  // Steal branch: grab the loaves and run (Infamia +10).
  {
    id: 'panis.steal', title: 'Grab the loaves and run', where: 'pistrinumMap', after: ['avus.street'],
    speaker: 'baker', encounter: 'pistrinum', present: ['baker'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['stoleLoaf'], branch: 'steal',
  },
  // Out in the street, Severus, the aedile's man, sees you ("!") and gives chase.
  {
    id: 'panis.chase', title: 'Severus chases you', where: 'via', after: ['panis.steal'],
    speaker: null, present: ['vigil'], learns: ['watch_chasing'],
    appear: ['vigil'], leave: [], transition: 'fade', date: null, flags: [], branch: 'steal',
  },
  // Caught: "Cēpī tē!" Talk your way out (Excūsātiō) and pay 4 asses to Modestus and 2 to Severus. Severus goes back to his rounds.
  {
    id: 'panis.caught', title: 'Caught: talk your way out and pay', where: 'via', after: ['panis.chase'],
    speaker: 'vigil', encounter: 'excusatio', present: ['vigil'], learns: [],
    appear: [], leave: ['vigil'], transition: 'fade', date: null, flags: ['paidForLoaves'], branch: 'caught',
    question: 'Master removes Severus the moment the encounter closes, in plain view (worldScene.updateChase). Script: he is gone when the street fades back in, ideally with a line of narration. Is a fade enough, or should he walk off?',
  },
  // Escaped: reach any door and he loses you. Modestus will remember your face.
  {
    id: 'panis.escaped', title: 'Lose Severus through a door', where: 'via', after: ['panis.chase'],
    speaker: null, present: [], learns: [],
    appear: [], leave: ['vigil'], transition: 'warp', date: null, flags: ['escapedWatch'], branch: 'escaped',
    question: 'After escaping (or a night in the cell) the loaves are never paid: Modestus only shouts "FŪR!" and Pānis Modestī can never be finished. The doc says no failure is permanent. Should Modestus let you pay him back?',
  },
  // Jailed: out of Patience in the Excūsātiō. A night in the cell by the Forum (Infamia +5).
  {
    id: 'panis.jailed', title: 'A night in the cell', where: 'via', after: ['panis.chase'],
    speaker: 'vigil', encounter: 'excusatio', present: ['vigil'], learns: [],
    appear: [], leave: ['vigil'], transition: 'card', date: null, flags: ['nightInCell'], branch: 'jailed',
    question: 'The "Nox in carcere" card is a whole night, but it moves no story day and you wake in the street. Should it count as sleeping (advance to the next DAYS entry), and where do you wake?',
  },
  // Memory: back in the bakery, Modestus greets a known loaf thief differently for the rest of the stage.
  {
    id: 'panis.thief_greeting', title: 'Modestus remembers the thief', where: 'pistrinumMap', after: ['panis.caught'],
    speaker: 'baker', present: ['baker'], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: 'caught',
    question: 'Master restarts the whole pistrinum encounter after you have paid, so you can buy (or steal) again and he greets you as a stranger. The doc (IV, Memory) wants a different greeting. Should the shop stay open for repeat purchases?',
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
    question: 'On master Avus says this only if you talk to him; waking on day 2 says nothing, yet the quest log already says "Find Lucius in the procession crowd". Script: he says it on waking, as he does for the Hilaria. OK?',
  },
  // Out in the street the procession has arrived: priests in white linen, roses, rattles, a crowd.
  {
    id: 'isis.street', title: 'The procession fills the street', where: 'via', after: ['isis.wake'],
    speaker: null, present: [...PROCESSION, 'lucernarius'], learns: ['procession'],
    appear: [...PROCESSION], leave: [], transition: 'warp', date: null, flags: [], branch: null,
    question: 'Master shows the procession with no narration when you step out. The doc has "a priest walks past with a garland of roses". Add a line of narration here?',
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
  // Before he goes, Lucius says he'll be back at Milo's after the procession: come and find him there.
  {
    id: 'isis.lucius_to_milo', title: 'Lucius: see you at Milo\'s', where: 'via', after: ['isis.give_lamp'],
    speaker: 'lucius', present: [...PROCESSION], learns: ['lucius_back_at_milos'],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: null,
    question: 'Master has no such line: Lucius says "Eāmus!" (let\'s go) and then leaves without you, and the next quest just says "Knock at Milo\'s door". Wording of Lucius\'s line, and should "Eāmus!" change since you don\'t go with him?',
  },
  // Narration: Lucius lights his lamp from a priest's torch; the priests lift Isis's little ship. Card: the procession moves off toward the sea.
  {
    id: 'isis.procession_leaves', title: 'The procession moves off', where: 'via', after: ['isis.lucius_to_milo'],
    speaker: null, present: [...PROCESSION], learns: [],
    appear: [], leave: [...PROCESSION], transition: 'card', date: null, flags: ['sawProcession'], branch: null,
  },

  // ------------------------------------------------------------ Domus Milōnis

  // Milo's door (across the street from the fountain): who are you, whom do you want (Lūcium quaerō). Lamp oil isn't free: one as.
  {
    id: 'milo.door', title: 'Milo at the door', where: 'via', after: ['isis.procession_leaves'],
    speaker: 'milo', encounter: 'milo_door', present: [], learns: ['milo_charges_for_oil'],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: null,
  },
  // Pay branch: count out one as.
  {
    id: 'milo.pay', title: 'Pay Milo one as for lamp oil', where: 'via', after: ['milo.door'],
    speaker: 'milo', encounter: 'milo_door', present: [], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['metMilo', 'paidMilo'], branch: 'pay',
  },
  // Push branch: "Nōn solvō. Intrō!" Infamia +5.
  {
    id: 'milo.push', title: 'Push past Milo without paying', where: 'via', after: ['milo.door'],
    speaker: 'milo', encounter: 'milo_door', present: [], learns: [],
    appear: [], leave: [], transition: 'none', date: null, flags: ['metMilo', 'pushedIn'], branch: 'pushedIn',
    question: 'The doc says Milo "shouts for the watch, and charges you double ever after". Nothing in Stage I charges you again, and no watch comes. Should pushing in start a chase like the bakery, or is Milo\'s angry welcome enough for now? (The doc\'s sample code names the flag pushedPastMilo; master sets no flag at all, so the house can\'t tell how you came in.)',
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
  // Lucius greets you and introduces Photis: "Ecce Phōtis."
  {
    id: 'milo.lucius_greets', title: 'Lucius greets you', where: 'miloDomus', after: ['milo.reaction_angry', 'milo.reaction_grudging'],
    speaker: 'lucius', present: ['milo', 'lucius', 'photis'], learns: ['photis_exists'],
    appear: [], leave: [], transition: 'none', date: null, flags: [], branch: null,
  },
  // Photis, Milo's maid: "Salvē! Phōtis sum."
  {
    id: 'milo.meet_photis', title: 'Meet Photis', where: 'miloDomus', after: ['milo.lucius_greets'],
    speaker: 'photis', present: ['lucius', 'photis'], learns: ['photis_met'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['metPhotis'], branch: null,
    question: 'Should meeting Photis be a short encounter of its own (the doc\'s s1_milo has "Meet Photis" as a step, and CLAUDE.md says a real exchange with a second character is its own encounter), or are the welcome lines enough?',
  },
  // Lucius sends you home: "Nunc ad Avum ī et dormī." He is settled here. Nothing yet about a trial.
  {
    id: 'milo.welcome', title: 'Lucius sends you home to sleep', where: 'miloDomus', after: ['milo.meet_photis'],
    speaker: 'lucius', present: ['lucius', 'photis'], learns: ['lucius_settled'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['miloWelcome'], branch: null,
  },

  // ------------------------------------------------------------ Hilaria (25 March)

  // Sleep at Avus's. Card: a.d. VIII Kal. Apr. · the Hilaria. (In the night Lucius comes home drunk and "kills" three robbers at Milo's door; you don't see it.)
  {
    id: 'hilaria.sleep', title: 'Sleep through to the Hilaria', where: 'avusDomus', after: ['milo.welcome'],
    speaker: null, present: ['avus'], learns: [],
    appear: [], leave: [], transition: 'card', date: 'hilariaDay', flags: ['hilariaDay'], branch: null,
  },
  // Avus wakes you: "Surge! Lūcius in forō est! Hodiē Hilaria sunt, et aedīlis eum accūsat!" Only now may anything mention the trial. From now until the verdict, Lucius is in the Forum and not at Milo's.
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
  // The mock trial: defend Lucius, lift the sheet (they're wineskins!), tell the crowd he gets a statue.
  {
    id: 'hilaria.trial', title: 'Defend Lucius: the robbers are wineskins', where: 'forum', after: ['hilaria.forum'],
    speaker: 'aedilis', encounter: 'iudicium', present: [...TRIAL],
    learns: ['robbers_were_wineskins', 'lucius_statue'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['hilaria'], branch: null,
    question: 'The doc\'s s1_hilaria has three steps (defend Lucius · find out they are wineskins · watch the town vote him a statue). All three happen inside this one encounter, so the quest log has a single Forum step. OK? And should anyone explain WHY wineskins came to life (Photis\'s goat hair, per the doc), e.g. Photis in the noctua scene?',
  },
  // The town laughs and votes the statue; the crowd breaks up and Lucius goes home to Milo's. Lucius: come to Milo's tonight, Photis wants to show us something about Pamphile. Fulvia is back in the Forum.
  {
    id: 'hilaria.crowd_disperses', title: 'The crowd breaks up', where: 'forum', after: ['hilaria.trial'],
    speaker: 'lucius', present: [...TRIAL], learns: ['owl_meeting_tonight'],
    appear: ['fulvia'], leave: [...TRIAL], transition: 'card', date: null, flags: [], branch: null,
    question: 'Master: the aedile, Lucius and the crowd vanish in one frame when the trial ends (the same bug the procession had). Script: Lucius sets up the evening, then narration and a card. Card wording? And is "come tonight" the right hook for the owl scene?',
  },

  // ------------------------------------------------------------ Noctua (the night of the 25th)

  // At Milo's after dark, through a crack in Pamphile's door: she rubs on an ointment and turns into an owl. Lucius wants to fly too. You can't read the label on her box.
  {
    id: 'noctua.owl', title: 'Watch Pamphile become an owl', where: 'miloDomus', after: ['hilaria.crowd_disperses'],
    speaker: 'photis', encounter: 'noctua', present: ['photis', 'lucius'],
    learns: ['pamphile_is_owl', 'lucius_wants_to_fly', 'label_unreadable'],
    appear: [], leave: [], transition: 'none', date: null, flags: ['sawOwl'], branch: null,
    question: 'The doc says "that night"; the quest says "after dark"; but master goes straight from the trial (daytime) to this scene with no evening card or night lighting. Add an evening transition (a card, or the house going dark)? Also Milo stands in the atrium through this and the transformation: should he be asleep (absent) at night?',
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
  // At Milo's: "Ecce pyxis! Nunc avis erō." Lucius rubs on the ointment; his ears grow; a flash; a grey donkey says "Ō!"
  {
    id: 'asinus.transformation', title: 'Lucius turns into a donkey', where: 'miloDomus', after: ['asinus.message'],
    speaker: 'lucius', present: ['lucius', 'photis'], learns: ['lucius_is_donkey'],
    appear: ['donkeyHere'], leave: ['lucius'], transition: 'none', date: null, flags: ['luciusDonkey'], branch: null,
    question: 'The doc\'s s1_asinus starts "Photis brings the box", the wrong one. On master Lucius already has it when you arrive. Should Photis hand it over on screen?',
  },
  // Photis: "Ō mē miseram! Pyxidem errāvī!" Roses will cure him (it's March: no roses). Take him to Avus's before Milo sells him. "Venī, Lūcī!"
  {
    id: 'asinus.cure', title: 'Photis: roses will cure him', where: 'miloDomus', after: ['asinus.transformation'],
    speaker: 'photis', encounter: 'asinus', present: ['photis', 'donkeyHere'],
    learns: ['roses_cure', 'take_donkey_to_avus'],
    appear: ['follow_donkey'], leave: ['donkeyHere'], transition: 'none', date: null, flags: ['knowsCure'], branch: null,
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
  // Card: Nox. Crashes, torches, hooves. "LATRŌNĒS! Asinum capiunt!" The street is empty; "Ō! Ō!" fades toward Vesuvius.
  {
    id: 'asinus.robbers', title: 'Robbers take Lucius', where: 'avusDomus', after: ['asinus.stable'],
    speaker: 'avus', present: ['avus'], learns: ['robbers_took_lucius', 'robbers_on_vesuvius'],
    appear: [], leave: ['donkey'], transition: 'card', date: null, flags: ['robbed'], branch: null,
    question: 'The doc: "Robbers break in and drive him off with Milo\'s money" (Milo\'s house, as in the novel, and Milo\'s money is gone). Master: they take him from Avus\'s stable, and Milo\'s money isn\'t mentioned. Which? (Milo losing his money matters for Photis\'s price and Stage II.)',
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
  { id: 's1_hilaria', step: 1, text: 'Go to the Forum: Lucius is on trial at the Hilaria', showAfter: 'hilaria.wake', requires: ['lucius_on_trial'] },
  // s1_noctua (the doc's "try to read the label" happens inside the noctua encounter)
  { id: 's1_noctua', step: 0, text: 'Meet Photis in Milo’s house after dark', showAfter: 'hilaria.crowd_disperses', requires: ['photis_met', 'owl_meeting_tonight'] },
  // s1_asinus: nothing about a donkey until there is one.
  { id: 's1_asinus', step: 0, text: 'Go home to Avus’s and sleep', showAfter: 'noctua.owl', requires: ['lucius_wants_to_fly'] },
  { id: 's1_asinus', step: 1, text: 'Hurry to Milo’s house: Lucius is going to try the ointment tonight', showAfter: 'asinus.message', requires: ['lucius_has_box'] },
  { id: 's1_asinus', step: 2, text: 'Lead the donkey to Avus’s stable', showAfter: 'asinus.cure', requires: ['lucius_is_donkey', 'take_donkey_to_avus'] },
  { id: 's1_asinus', step: 3, text: '…and keep him safe tonight', showAfter: 'asinus.stable', requires: ['donkey_in_stable'] },
  // s1_panis (optional). Done by buying, or by paying up after being caught.
  { id: 's1_panis', step: 0, text: 'Buy two loaves at Modestus’s bakery (next to Avus’s house)', showAfter: 'avus.meet', requires: ['avus_house_location'] },
];

export default { stage: 1, beats, quests };
