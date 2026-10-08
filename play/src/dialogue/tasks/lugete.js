// Gradus II side quest · Publius and the sparrow, part 2 (Catullus 3). A few
// days after you found it, the sparrow has died (off screen), and Publius
// holds its funeral with Catullus's lament. Real: Catullus 3.1 "Lugete, o
// Veneres Cupidinesque" and 3.3 "passer mortuus est meae puellae". The
// funeral and Publius's other lines are invented.

export default {
  id: 'lugete',
  title: 'Lūgēte',
  npc: 'publius',
  npcName: { la: 'Pūblius', en: 'Publius · a young poet' },
  backdrop: 'forum',
  start: 'mortuus',
  reward: { flag: 'sqPasserDone', toast: { icon: '🪦', text: 'The sparrow is buried under the plane tree by the Temple of Jupiter. Publius is already writing.' } },
  verum: {
    text: 'Vērum est: Catullus wrote two poems about his girlfriend’s sparrow, one while it lived (“Passer, dēliciae meae puellae”) and one when it died (“Lūgēte, ō Venerēs Cupīdinēsque”). Romans read them for centuries; Martial still jokes about that sparrow a hundred years later.',
    source: 'Catullus 2 and 3; Martial 1.7, 7.14. Publius and the funeral are invented.',
  },
  nodes: {
    mortuus: {
      say: ['“Passer mortuus est meae puellae...” Hodiē Catullus nōn poēta est. Hodiē Catullus vērum dīcit.', '“My girl’s sparrow is dead…” Today Catullus isn’t a poet. Today Catullus is telling the truth.'],
      mood: 'sad',
      task: 'Who has died? (Catullus 3.3: passer mortuus est meae puellae.)',
      step: {
        type: 'choice',
        options: [
          { la: 'Passer puellae tuae.', en: 'Your girl’s sparrow.', correct: true },
          { la: 'Puella tua.', en: 'Your girl.', react: ['Puella? Nōn! Puella vīvit... et flet.', 'The girl? No! The girl is alive… and crying.'] },
          { la: 'Catullus.', en: 'Catullus.', react: ['Catullus ante annōs centum et trīgintā mortuus est. Sed hodiē dē passere loquimur!', 'Catullus died a hundred and thirty years ago. But today we’re talking about the sparrow!'] },
        ],
      },
      next: 'lugete',
    },
    lugete: {
      say: ['Venīte, omnēs! “Lūgēte, ō Venerēs Cupīdinēsque!” ... Dīc tū quoque, ad omnēs.', 'Come, everyone! “Mourn, O Venuses and Cupids!” … You say it too, to everyone.'],
      narrate: 'A small crowd has gathered: two fishwives, a bored slave and the sparrow’s cousins on the temple roof. (Catullus 3.1, real.)',
      task: 'Tell them all to mourn: plural imperative, as when you toasted the robbers.',
      step: {
        type: 'choice',
        options: [
          { la: 'Lūgēte, omnēs!', en: 'Mourn, everyone!', correct: true },
          { la: 'Lūgē, omnēs!', en: 'Mourn (you, one person), everyone!', react: ['Lūgē? Ūnus tantum lūget? Omnēs lūgent!', 'Mourn, one of you? Only one mourns? Everyone mourns!'] },
          { la: 'Rīdēte, omnēs!', en: 'Laugh, everyone!', react: ['Rīdēte?! In fūnere? Ō, hominem dūrum!', 'Laugh?! At a funeral? Oh, you hard-hearted person!'] },
        ],
      },
      next: 'versus',
    },
    versus: {
      say: ['Bene! Nunc ego poēma meum scrībam. Catullus duo poēmata dē passere scrīpsit... ego decem scrībam!', 'Good! Now I’ll write my own poem. Catullus wrote two poems about the sparrow… I’ll write ten!'],
      mood: 'happy',
      task: 'The fishwives wipe their eyes. The bored slave asks if there will be food.',
      next: 'end',
    },
  },
};
