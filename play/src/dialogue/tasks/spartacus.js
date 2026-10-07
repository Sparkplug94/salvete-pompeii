// Gradus II · Avus has news of Lucius: robbers on Vesuvius, where Spartacus
// once hid. The imperfect "erat" (he was), and directions to the cave.

export default {
  id: 'spartacus',
  title: 'Via Spartacī',
  npc: 'avus',
  npcName: { la: 'Avus', en: 'Your grandfather' },
  backdrop: 'home',
  start: 'latrones',
  reward: { flag: 'knowsCave', toast: { icon: '🗺️', text: 'Through the Vesuvius Gate, then left, then uphill.' } },
  nodes: {
    latrones: {
      say: ['Lūcium invēnī! Pāstor eum in Vesuviō vīdit, cum latrōnibus. Ōlim Spartacus quoque in Vesuviō erat.', 'I’ve found Lucius! A shepherd saw him on Vesuvius, with robbers. Once Spartacus was on Vesuvius too.'],
      mood: 'happy',
      task: 'Ask who Spartacus was. He lived long ago: erat, not est.',
      step: {
        type: 'choice',
        options: [
          { la: 'Quis erat Spartacus?', en: 'Who was Spartacus?', correct: true },
          { la: 'Quis est Spartacus?', en: 'Who is Spartacus?', react: ['Est? Nōn est! Mortuus est, ante annōs centum quīnquāgintā.', 'Is? He isn’t! He died a hundred and fifty years ago.'] },
          { la: 'Ego sum Spartacus!', en: 'I am Spartacus!', react: ['Et ego quoque! Hahae! Hoc omnēs dīcunt.', 'So am I! Ha! Everyone says that.'] },
        ],
      },
      next: 'scalae',
    },
    scalae: {
      say: ['Gladiātor erat, ex Thrāciā. Rōmānī montem cīnxērunt, sed gladiātōrēs scālās ex vītibus fēcērunt et per rūpēs dēscendērunt.', 'He was a gladiator from Thrace. The Romans surrounded the mountain, but the gladiators made ladders out of vines and climbed down the cliffs.'],
      listen: true,
      task: 'What did they make the ladders from?',
      step: {
        type: 'choice',
        options: [
          { la: 'Ex vītibus.', en: 'From vines.', correct: true },
          { la: 'Ex gladiīs.', en: 'From swords.', react: ['Gladiīs? Scālae ex gladiīs? Dolet!', 'Swords? Ladders made of swords? Ouch!'] },
          { la: 'Ex asinīs.', en: 'From donkeys.', react: ['Nōn. Sed bene cōgitās: asinus multa portat.', 'No. But good thinking: a donkey carries a lot.'] },
        ],
      },
      next: 'via',
    },
    via: {
      say: ['Spēlunca latrōnum prope vīneās est. Prīmum ad portam Vesuvīnam ī, deinde sinistrōrsum, deinde sursum.', 'The robbers’ cave is near the vineyards. First go to the Vesuvius Gate, then left, then uphill.'],
      listen: true,
      task: 'Tap the robbers’ cave on Avus’s map.',
      step: {
        type: 'mappick',
        grid: [
          'a..VV..b...c',
          '|..VV..|...|',
          '+======+===+',
          '.......|....',
          '.......G....',
          '.......Y....',
        ],
        landmarks: { G: { word: 'porta', icon: '🚪' }, V: { word: 'vinea', icon: '🍇' } },
        hintLandmarks: ['G', 'V'],
        turnArrow: '↰',
        answer: 'a',
        answerLabel: 'spēlunca',
        playerLine: { zh: 'Ibi est spēlunca!', py: '', en: 'The cave is there!' },
        reacts: {
          b: ['Illa? Nōn! In illā spēluncā ursus habitat!', 'That one? No! A bear lives in that cave!'],
          c: ['Nōn, sinistrōrsum! Illa spēlunca dextrōrsum est.', 'No, to the left! That cave is to the right.'],
        },
        react: ['Prīmum porta, deinde sinistrōrsum, deinde sursum.', 'First the gate, then left, then uphill.'],
      },
      next: 'cave',
    },
    cave: {
      say: ['Ego senex sum, et crūra mea dolent. Tū ī! Sed cautē: latrōnēs gladiōs habent.', 'I’m old, and my legs hurt. You go! But carefully: robbers have swords.'],
      task: 'Avus sends you up the mountain.',
      next: 'end',
    },
  },
};
