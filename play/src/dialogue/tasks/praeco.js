// Gradus II · The town crier: Vespasian died on 23 June AD 79 and Titus is
// emperor. Listening, and a date counted back from the Kalends.

export default {
  id: 'praeco',
  title: 'Imperātor mortuus est',
  npc: 'praeco',
  npcName: { la: 'Praecō', en: 'the town crier' },
  backdrop: 'forum',
  start: 'audite',
  reward: { flag: 'heardNews', toast: { icon: '📣', text: 'Vespasian is dead. Titus is emperor.' } },
  nodes: {
    audite: {
      say: ['Audīte, cīvēs! Imperātor Vespasiānus mortuus est, a.d. IX Kal. Iūl. Titus, fīlius eius, nunc imperātor est.', 'Hear, citizens! The emperor Vespasian died on 23 June. Titus, his son, is now emperor.'],
      listen: true,
      task: 'Who is emperor now?',
      step: {
        type: 'choice',
        options: [
          { la: 'Titus.', en: 'Titus.', correct: true },
          { la: 'Vespasiānus.', en: 'Vespasian.', react: ['Nōn audīvistī? Mortuus est!', 'Didn’t you hear? He’s dead!'] },
          { la: 'Lūcius.', en: 'Lucius.', react: ['Cīvēs rīdent: “Asinus imperātor!”', 'The citizens laugh: “A donkey for emperor!”'] },
        ],
      },
      next: 'vivat',
    },
    vivat: {
      say: ['Clāmāte omnēs, prō imperātōre novō!', 'Everybody shout, for the new emperor!'],
      task: 'Cheer for the new emperor: “Long live Titus!”',
      step: {
        type: 'choice',
        options: [
          { la: 'Vīvat Titus!', en: 'Long live Titus!', correct: true },
          { la: 'Vīvat Vespasiānus!', en: 'Long live Vespasian!', react: ['Vespasiānus?! Mortuus est, {AMICE}!', 'Vespasian?! He’s dead, my friend!'] },
          { la: 'Vīvat asinus!', en: 'Long live the donkey!', react: ['Hmm... cīvēs tē spectant.', 'Hmm… the citizens stare at you.'] },
        ],
      },
      next: 'end',
    },
  },
};
