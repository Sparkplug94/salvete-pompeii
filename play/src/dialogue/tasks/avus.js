// Gradus I · Meeting your grandfather, a retired centurion, and his magpie.
// The vocative: Avus → "ave!" (which also means "hail!").

export default {
  id: 'avus',
  title: 'Ad Avum',
  npc: 'avus',
  npcName: { la: 'Avus', en: 'Your grandfather' },
  backdrop: 'home',
  start: 'tandem',
  reward: { flag: 'metAvus', toast: { icon: '🏛️', text: 'You are home. Avus’s house is yours too.' } },
  nodes: {
    tandem: {
      say: ['{NAME}! Tandem! Intrā, intrā! Quōmodo valēs?', '{NAME}! At last! Come in, come in! How are you?'],
      mood: 'happy',
      task: 'Say you are well, and call him “grandfather” (vocative: ave).',
      step: {
        type: 'choice',
        options: [
          { la: 'Bene valeō, ave!', en: 'I’m well, grandfather!', correct: true },
          { la: 'Bene valeō, avus!', en: 'I’m well, grandfather! (nominative)', react: ['“Avus”? Mē vocās: “ave”! Vocātīvus!', '“Avus”? You are calling me: “ave”! Vocative!'] },
          { la: 'Bene valeō, asine!', en: 'I’m well, you donkey!', react: ['Asine?! Mīles Rōmānus sum, nōn asinus!', 'Donkey?! I am a Roman soldier, not a donkey!'] },
        ],
      },
      next: 'pica',
    },
    pica: {
      say: ['Ecce Cicerō, pīca mea. Pīca verba amat!', 'This is Cicero, my magpie. The magpie loves words!'],
      mood: 'happy',
      task: 'Greet the magpie. For Cicerō the vocative is the same as the nominative.',
      step: {
        type: 'choice',
        options: [
          { la: 'Salvē, Cicerō!', en: 'Hello, Cicero!', correct: true },
          { la: 'Salvē, pīca stulta!', en: 'Hello, stupid magpie!', react: ['Cicerō: “STULTE! STULTE!”', 'Cicero: “IDIOT! IDIOT!”'] },
          { la: 'Salvē, Cicerōnem!', en: 'Hello, Cicero! (accusative)', react: ['Cicerō: “Cicerōnem! Cicerōnem!”', 'Cicero repeats the wrong ending, delighted.'] },
        ],
      },
      next: 'posca',
    },
    posca: {
      say: ['Bibisne pōscam? Aqua et acētum. Mīlitēs pōscam bibunt.', 'Will you drink posca? Water and vinegar. Soldiers drink posca.'],
      task: 'Accept a cup of posca.',
      step: {
        type: 'choice',
        options: [
          { la: 'Ita, pōscam bibō.', en: 'Yes, I’ll drink posca.', correct: true },
          { la: 'Ita, pōsca sum.', en: 'Yes, I am posca.', react: ['Tū es pōsca? Mīrum!', 'You are posca? Amazing!'] },
        ],
      },
      next: 'lucius',
    },
    lucius: {
      say: ['Lūcius, amīcus tuus, apud Milōnem habitat. Mīlō avārus est! Crās est fēstum Īsidis.', 'Lucius, your friend, is staying at Milo’s. Milo is a miser! Tomorrow is the festival of Isis.'],
      task: 'Avus has news.',
      next: 'end',
    },
  },
};
