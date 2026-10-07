// Gradus I side quest · paying Modestus back after stealing his loaves (and
// escaping Severus, or a night in the cell). No failure is permanent.

export default {
  id: 'pistrinum_solvere',
  title: 'Pānis Modestī',
  npc: 'baker',
  npcName: { la: 'Modestus', en: 'Modestus · baker' },
  backdrop: 'bakery',
  start: 'fur',
  reward: { flag: 'paidForLoaves', toast: { icon: '🍞', text: 'Paid up. Modestus forgives you. Mostly.' } },
  nodes: {
    fur: {
      say: ['FŪR! Pānēs meōs cēpistī! Ubi est pecūnia mea?', 'THIEF! You took my loaves! Where is my money?'],
      mood: 'annoyed',
      task: 'Say you made a mistake and will pay now.',
      step: {
        type: 'choice',
        options: [
          { la: 'Errāvī. Nunc solvō!', en: 'I made a mistake. I’ll pay now!', correct: true },
          { la: 'Asinus pānēs cēpit!', en: 'A donkey took the loaves!', react: ['Asinus? Asinī pecūniam nōn habent. Tū habēs!', 'A donkey? Donkeys don’t have money. You do!'] },
          { la: 'Pānēs nōn bonī erant!', en: 'The loaves weren’t good!', react: ['Nōn bonī? Ergō cūr cēpistī?', 'Not good? Then why did you take them?'] },
        ],
      },
      adv: {
        say: ['FŪR! Pānēs meōs cēpistī et fūgistī! Quid nunc dīcis?', 'THIEF! You took my loaves and ran away! What do you say now?'],
        task: 'Apologise to Modestus by name (vocative) and say you will pay him now.',
        step: {
          type: 'choice',
          options: [
            { la: 'Errāvī, Modeste. Pecūniam tibi nunc solvō.', en: 'I made a mistake, Modestus. I’ll pay you the money now.', correct: true },
            { la: 'Errāvī, Modestus. Pecūniam tibi nunc solvō.', en: 'I made a mistake, Modestus (nominative). I’ll pay you now.', react: ['“Modeste”, fūr! Vocātīvus!', '“Modeste”, thief! Vocative!'] },
            { la: 'Sevērus pānēs cēpit, nōn ego!', en: 'Severus took the loaves, not me!', react: ['Sevērus? Sevērus fūrēs capit, nōn pānēs!', 'Severus? Severus catches thieves, not loaves!'] },
          ],
        },
      },
      next: 'solve',
    },
    solve: {
      say: ['Quattuor assēs. Et nōlī iterum fugere!', 'Four asses. And don’t run off again!'],
      listen: true,
      task: 'Pay the four asses you owe.',
      step: { type: 'pay', price: 4, words: ['quattuor', 'as'] },
      adv: {
        say: ['Duo pānēs, quattuor assēs. Solve, et nōlī iterum fugere!', 'Two loaves, four asses. Pay, and don’t run off again!'],
      },
      next: 'end',
    },
  },
};
