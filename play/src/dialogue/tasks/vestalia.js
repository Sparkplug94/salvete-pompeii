// Gradus II · Sabinus's mill on the Vestalia (9 June), when the donkeys wear
// garlands and get the day off. Prices with quantī?, and dates.

export default {
  id: 'vestalia',
  title: 'Pistrīnum',
  npc: 'sabinus',
  npcName: { la: 'Sabīnus', en: 'Sabinus · miller and baker' },
  backdrop: 'bakery',
  start: 'quanti',
  reward: { flag: 'knowsPrice', toast: { icon: '💰', text: 'Forty sesterces (160 asses). Time to earn some money.' } },
  nodes: {
    quanti: {
      say: ['Salvē! Hodiē Vestālia sunt. Asinī nōn labōrant; corōnās habent. Vidēsne?', 'Hello! Today is the Vestalia. Donkeys don’t work; they wear garlands. See?'],
      mood: 'happy',
      task: 'Ask the price of the donkey. “How much?” is quantī.',
      step: {
        type: 'choice',
        options: [
          { la: 'Quantī est hic asinus?', en: 'How much is this donkey?', correct: true },
          { la: 'Quot est hic asinus?', en: 'How many is this donkey?', react: ['Quot? Ūnus est! Ūnus asinus!', 'How many? One! One donkey!'] },
          { la: 'Quantī est haec corōna?', en: 'How much is this garland?', react: ['Corōna grātuīta est. Asinus nōn.', 'The garland is free. The donkey isn’t.'] },
        ],
      },
      next: 'pretium',
    },
    pretium: {
      say: ['Quadrāgintā sēstertiī. Sed hodiē nihil vēndō: fēstum est!', 'Forty sesterces. But today I sell nothing: it’s a holiday!'],
      listen: true,
      task: 'How much does he want?',
      step: {
        type: 'choice',
        options: [
          { la: 'Quadrāgintā sēstertiī.', en: 'Forty sesterces.', correct: true },
          { la: 'Quattuor sēstertiī.', en: 'Four sesterces.', react: ['Quattuor?! Nōn: quadrāgintā! Aurēs tuās lavā!', 'Four?! No: forty! Wash your ears!'] },
          { la: 'Quadrāgintā assēs.', en: 'Forty asses.', react: ['Assēs? Nōn! Sēstertiī! Quater plūs!', 'Asses? No! Sesterces! Four times as much!'] },
        ],
      },
      next: 'dies',
    },
    dies: {
      say: ['Redī post fēstum, cum pecūniā. Quandō venīs?', 'Come back after the holiday, with the money. When are you coming?'],
      task: 'Today is a.d. V Īd. Iūn. (9 June). Pick a day after the festival.',
      step: {
        type: 'choice',
        options: [
          { la: 'Veniam a.d. VI Kal. Iūl.', en: 'I’ll come on 26 June.', correct: true },
          { la: 'Veniam Kal. Iūn.', en: 'I’ll come on 1 June.', react: ['Kalendae Iūniae? Illae iam fuērunt!', 'The first of June? That’s already been!'] },
          { la: 'Veniam hodiē.', en: 'I’ll come today.', react: ['Hodiē? Fēstum est! Nihil vēndō!', 'Today? It’s a holiday! I’m not selling anything!'] },
        ],
      },
      next: 'end',
    },
  },
};
