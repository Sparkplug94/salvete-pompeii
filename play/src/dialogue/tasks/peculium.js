// Gradus II side quest · Photis's freedom fund (design doc §II "Photis's
// freedom"). She is saving her pecūlium, the money an enslaved person was
// allowed to hold, to buy her freedom from Milo, and Milo raises the price
// every stage. You help her count it: first and second person, numbers.
// Her sums and Milo's prices are invented.

export default {
  id: 'peculium',
  title: 'Pecūlium',
  npc: 'photis',
  npcName: { la: 'Phōtis', en: 'Photis' },
  backdrop: 'atrium',
  start: 'numera',
  reward: { flag: 'sqPeculiumDone', toast: { icon: '👛', text: 'Fifty sesterces saved. Milo’s price: one hundred and twenty. For now.' } },
  verum: {
    text: 'Vērum est: an enslaved person could keep a pecūlium, savings that legally belonged to the owner but were theirs to use, and many bought their freedom with it. Freed slaves were everywhere in Pompeii.',
    source: 'Digest 15.1 (de peculio); freedmen’s inscriptions throughout CIL IV and X. Photis’s sums and Milo’s price are invented.',
  },
  nodes: {
    numera: {
      say: ['Salvē! Tacē... Mīlō audit. Pecūlium meum numerō. Iuvā mē: quot sēstertiōs habeō?', 'Hello! Quiet… Milo’s listening. I’m counting my savings. Help me: how many sesterces have I got?'],
      narrate: 'She tips a little leather purse onto the table: five stacks of ten sesterces each.',
      task: 'Five stacks of ten. Tell her how many she has: “You have…”',
      step: {
        type: 'choice',
        options: [
          { la: 'Quīnquāgintā sēstertiōs habēs.', en: 'You have fifty sesterces.', correct: true },
          { la: 'Quīnquāgintā sēstertiōs habeō.', en: 'I have fifty sesterces.', react: ['Tū? Tū quīnquāgintā habēs? Dā mihi! ... Iocus est. Pecūlium meum est.', 'You? You have fifty? Give them to me! … Joking. It’s my purse.'] },
          { la: 'Quīndecim sēstertiōs habēs.', en: 'You have fifteen sesterces.', react: ['Quīndecim? Numerā iterum: quīnque acervī, decem in quōque!', 'Fifteen? Count again: five stacks, ten in each!'] },
        ],
      },
      next: 'pretium',
    },
    pretium: {
      say: ['Quīnquāgintā! Et Mīlō centum vult. Mox lībera erō!', 'Fifty! And Milo wants a hundred. Soon I’ll be free!'],
      mood: 'happy',
      narrate: 'Across the atrium, Milo doesn’t look up from his accounts: “Centum? Nōn iam. Centum et vīgintī.”',
      task: 'Milo has just raised her price to a hundred and twenty. Tell her: “He wants a hundred and twenty now.”',
      step: {
        type: 'choice',
        options: [
          { la: 'Nunc centum et vīgintī vult.', en: 'Now he wants a hundred and twenty.', correct: true },
          { la: 'Nunc centum et vīgintī volō.', en: 'Now I want a hundred and twenty.', react: ['Tū? Tū quoque? Ō, mē miseram!', 'You? You too? Oh, poor me!'] },
          { la: 'Nunc centum vult.', en: 'Now he wants a hundred.', react: ['Audī Milōnem! Nōn “centum”...', 'Listen to Milo! Not “a hundred”…'] },
        ],
      },
      next: 'semper',
    },
    semper: {
      say: ['Avārus! Semper pretium auget. Sed ego quoque cōgitō... ōlim lībera erō. Vidēbis.', 'The miser! He always raises the price. But I’m thinking too… one day I’ll be free. You’ll see.'],
      task: 'She puts the purse back in its hiding place: inside a pot labelled, in Milo’s handwriting, OLEVM MILONIS.',
      next: 'end',
    },
  },
};
