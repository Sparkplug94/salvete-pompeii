// Caught after a chase: talk your way out with the town watchman.

export default {
  id: 'excusatio',
  title: 'Excūsātiō',
  npc: 'vigil',
  npcName: { la: 'Sevērus', en: 'Severus · the aedile’s man' },
  backdrop: 'street',
  start: 'fur',
  reward: { flag: 'paidForLoaves', toast: { icon: '⚖️', text: 'Paid up. Modestus forgives you. Mostly.' } },
  failLine: ['Sine pecūniā? Ad carcerem!', 'No money? To the cell!'],
  nodes: {
    fur: {
      say: ['Ecce fūr! Cūr pānēs Modestī habēs?', 'There’s the thief! Why do you have Modestus’s loaves?'],
      mood: 'annoyed',
      task: 'Talk your way out. One excuse works; the others are funnier.',
      step: {
        type: 'choice',
        options: [
          { la: 'Errāvī. Nunc solvō!', en: 'I made a mistake. I’ll pay now!', correct: true },
          { la: 'Asinus pānēs cēpit!', en: 'A donkey took the loaves!', react: ['Asinus? Ubi est asinus? Ego asinum nōn videō.', 'A donkey? Where is the donkey? I don’t see a donkey.'] },
          { la: 'Pānēs mē amant!', en: 'The loaves love me!', react: ['Pānēs tē amant? Ego tē nōn amō.', 'The loaves love you? I don’t.'] },
        ],
      },
      next: 'solve',
    },
    solve: {
      say: ['Bene. Quattuor assēs Modestō, et duo assēs mihi.', 'Fine. Four asses for Modestus, and two asses for me.'],
      listen: true,
      task: 'Pay what he asks.',
      step: { type: 'pay', price: 6, words: ['quattuor', 'duo', 'as'] },
      next: 'end',
    },
  },
};
