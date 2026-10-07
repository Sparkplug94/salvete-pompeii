// Gradus II · Earn the money at the fullery with Pullus, who wants to be a
// soldier. Fullers wash cloth with urine, which Vespasian taxed:
// "pecūnia nōn olet".

export default {
  id: 'fullonica',
  title: 'Pecūnia nōn olet',
  npc: 'pullus',
  npcName: { la: 'Pullus', en: 'a fuller’s apprentice' },
  backdrop: 'street',
  start: 'labor',
  reward: { flag: 'earnedFullery', toast: { icon: '🪙', text: 'Twenty sesterces. Pecūnia nōn olet.' } },
  nodes: {
    labor: {
      say: ['Salvē! Ego Pullus sum, fullō... nōn, discipulus fullōnis. Labōrāre vīs? Pecūniam dō.', 'Hello! I’m Pullus, a fuller… no, a fuller’s apprentice. Do you want to work? I pay.'],
      mood: 'happy',
      task: 'Say yes: you want to work.',
      step: {
        type: 'choice',
        options: [
          { la: 'Ita, labōrāre volō!', en: 'Yes, I want to work!', correct: true },
          { la: 'Ita, dormīre volō!', en: 'Yes, I want to sleep!', react: ['Dormīre? Ego quoque! Sed pecūniam nōn dō.', 'Sleep? Me too! But I don’t pay for that.'] },
          { la: 'Fullō esse nōlō.', en: 'I don’t want to be a fuller.', react: ['Nēmō vult! Sed pecūnia bona est.', 'Nobody does! But the money’s good.'] },
        ],
      },
      next: 'urina',
    },
    urina: {
      say: ['Bene! Fullōnēs tunicās ūrīnā lavant. Tū ūrīnam collige: ante tabernās sunt amphorae.', 'Good! Fullers wash tunics with urine. You collect the urine: there are jars outside the shops.'],
      listen: true,
      task: 'What do fullers wash tunics with?',
      step: {
        type: 'choice',
        options: [
          { la: 'Ūrīnā.', en: 'With urine.', correct: true },
          { la: 'Vīnō.', en: 'With wine.', react: ['Vīnō?! Nōn! Vīnum bibimus!', 'Wine?! No! We drink wine!'] },
          { la: 'Rosīs.', en: 'With roses.', react: ['Rosīs? Hahae! Nōn sumus rēgēs!', 'Roses? Ha! We’re not kings!'] },
        ],
      },
      next: 'sex',
    },
    sex: {
      say: ['Iam vesper est. Quot amphorās habēs?', 'It’s evening already. How many jars have you got?'],
      task: 'You carried six jars. Both words in the accusative plural.',
      step: {
        type: 'build',
        target: ['Sex', 'amphorās', 'habeō'],
        distractors: ['amphorae', 'habet', 'Quīnque'],
        order: 'free',
        punct: '.',
        en: 'I have six jars.',
        react: ['Quot? Numerā iterum!', 'How many? Count again!'],
      },
      next: 'olet',
    },
    olet: {
      say: ['Optimē! Ecce pecūnia tua: vīgintī sēstertiī. Olface! Olet?', 'Excellent! Here’s your money: twenty sesterces. Sniff it! Does it smell?'],
      task: 'Vespasian taxed urine. When his son complained, he held a coin to his nose and said: money doesn’t smell.',
      step: {
        type: 'choice',
        options: [
          { la: 'Pecūnia nōn olet!', en: 'Money doesn’t smell!', correct: true },
          { la: 'Pecūnia olet!', en: 'The money smells!', react: ['Olet? Nōn! Manūs tuae olent!', 'Smells? No! Your hands smell!'] },
          { la: 'Ūrīna nōn olet!', en: 'Urine doesn’t smell!', react: ['Nōn olet?! Nāsum nōn habēs?', 'Doesn’t smell?! Haven’t you got a nose?'] },
        ],
      },
      next: 'miles',
    },
    miles: {
      say: ['Hahae! Vespasiānus hoc dīxit! Sed ego nōn semper fullō erō: mox mīles erō, in classe, Mīsēnī!', 'Ha! Vespasian said that! But I won’t always be a fuller: soon I’ll be a soldier, in the fleet, at Misenum!'],
      mood: 'happy',
      task: 'Pullus has big plans.',
      next: 'end',
    },
  },
};
