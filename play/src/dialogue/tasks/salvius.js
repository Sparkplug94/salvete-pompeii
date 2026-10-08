// Gradus II · Mārcus philosophus (INVENTED), 2: Ubi est Diodōrus? at
// Salvius's tavern. The accusative of what you look for (senem), a tab
// chalked in Roman numerals, and the genitive (tabulae Diodōrī). The painted
// dice fight on his wall is real (CIL IV 3494, REAL; the talk is invented).

export default {
  id: 'salvius',
  title: 'Caupōna Salviī',
  npc: 'salvius',
  npcName: { la: 'Salvius', en: 'Salvius · landlord' },
  backdrop: 'taberna',
  start: 'quaero',
  reward: { flag: 'tabSalvius', toast: { icon: '🧾', text: 'Two tabs now: 24 asses at Hedone’s, 60 at Salvius’s. And an old man in the corner.' } },
  nodes: {
    quaero: {
      say: ['Salvē! Tālīs lūdis? Vīnum bibis? Quid vīs?', 'Hello! Playing knucklebones? Drinking wine? What do you want?'],
      mood: 'happy',
      task: 'Say who you’re looking for: an old man with a beard and a rod. He is what you look for, so: accusative (senem).',
      step: {
        type: 'choice',
        options: [
          { la: 'Quaerō senem cum barbā et virgā.', en: 'I’m looking for an old man with a beard and a rod.', correct: true },
          { la: 'Quaerō senex cum barbā et virgā.', en: 'I look for, an old man, with a beard and a rod.', react: ['Senex? Ego senex sum! Mē quaeris? ... Nōn? Ō.', 'An old man? I’m an old man! Are you looking for me? … No? Oh.'] },
          { la: 'Quaerō tālōs.', en: 'I’m looking for knucklebones.', react: ['Ecce tālī! ... Nōn? Cūr ergō rīdēs?', 'Here are the knucklebones! … No? Then why are you laughing?'] },
        ],
      },
      next: 'murus',
    },
    murus: {
      say: ['Diodōrus? Ille in angulō sedet, cum duōbus mercātōribus Alexandrīnīs. Bibit, bibit, et semper dīcit: “Crās solvam!” Spectā mūrum!', 'Diodorus? He sits in the corner, with two merchants from Alexandria. He drinks and drinks, and always says: “I’ll pay tomorrow!” Look at the wall!'],
      mood: 'annoyed',
      task: 'On the wall by the counter, in charcoal: DIODORVS · LX. How many asses is LX?',
      step: {
        type: 'choice',
        options: [
          { la: 'Sexāgintā assēs.', en: 'Sixty asses.', correct: true },
          { la: 'Quadrāgintā assēs.', en: 'Forty asses.', react: ['Quadrāgintā? Nōn! Quīnquāgintā et decem. Iterum numerā!', 'Forty? No! Fifty and ten. Count again!'] },
          { la: 'Centum assēs.', en: 'A hundred asses.', react: ['Centum? Nōndum! ... Sed crās, fortasse.', 'A hundred? Not yet! … But tomorrow, maybe.'] },
        ],
      },
      next: 'tabulae',
    },
    tabulae: {
      say: ['Tū amīcus eius es? Ecce, cape tabulam eius! Quid nunc habēs?', 'You’re his friend? Here, take his tab! What have you got now?'],
      mood: 'happy',
      task: 'You hold two tabs now, Hedone’s and Salvius’s. Say “I have two of Diodorus’s tabs.” Whose? Genitive.',
      step: {
        type: 'build',
        target: ['Duās', 'tabulās', 'Diodōrī', 'habeō'],
        distractors: ['Diodōrus', 'tabulae', 'habet'],
        order: 'free',
        punct: '.',
        en: 'I have two of Diodorus’s tabs.',
        react: ['Quid? Nōn intellegō. Cuius tabulae sunt?', 'What? I don’t understand. Whose tabs are they?'],
      },
      adv: {
        task: 'You hold two tabs now. Tell him, in Latin: “I have two of Diodorus’s tabs.”',
        step: {
          type: 'write',
          model: 'Duās tabulās Diodōrī habeō.',
          en: 'I have two of Diodorus’s tabs.',
          react: ['Quid? Cuius tabulae sunt?', 'What? Whose tabs are they?'],
          accept: [[
            { w: 'duo', c: 'f.acc.pl', note: '“Two” agrees with tabulās: duās.' },
            { w: 'tabula', c: 'n.acc.pl', note: 'The tabs are what you have: tabulās (accusative plural).' },
            { w: 'diodorus', c: 'n.gen.sg', note: 'Whose tabs? Diodorus’s: the genitive, Diodōrī.' },
            { w: 'habeo', c: 'v.pres.1sg', note: '“I have”: habeō.' },
          ]],
        },
      },
      next: 'pictura',
    },
    pictura: {
      narrate: 'Salvius points his rag at the painting over the counter: two dice players at a table, shouting, and the landlord pushing them out of the door. Written over the landlord’s head: “Itis foras rixsatis!” (Get out if you’re going to fight!)',
      say: ['Lēx mea est. Bibite, lūdite, sed nūllae rixae! Et solvite!', 'That’s my rule. Drink, play, but no fights! And pay!'],
      task: 'The real painting is still on Salvius’s wall in Pompeii. In the corner, under it, an old man with a beard is nodding over his cup.',
      next: 'end',
    },
  },
};
