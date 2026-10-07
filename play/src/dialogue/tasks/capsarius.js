// Gradus II side quest · The bath thief, part 1. At the Stabian Baths you
// come back from the hot room to an empty niche. The attendant who minds
// the clothes (capsārius) points out the thief (furBalnearius.js).
// Bath thieves were a well-known nuisance (Catullus 33: "furum optime
// balneariorum"); the people and lines here are invented.

export default {
  id: 'capsarius',
  title: 'Tunica mea abest!',
  npc: 'capsarius',
  npcName: { la: 'Capsārius', en: 'the attendant who minds the clothes' },
  backdrop: 'atrium',
  start: 'abest',
  reward: { flag: 'sqTunicaStolen', toast: { icon: '👕', text: 'Your tunic is on a big man in the exercise yard.' } },
  nodes: {
    abest: {
      say: ['Quid est? Quid quaeris?', 'What is it? What are you looking for?'],
      task: 'Your tunic is gone. Tell him: abest (is missing).',
      step: {
        type: 'choice',
        options: [
          { la: 'Tunica mea abest!', en: 'My tunic is missing!', correct: true },
          { la: 'Tunica mea adest!', en: 'My tunic is here!', react: ['Adest? Ubi? Ego eam nōn videō... et nēmō eam videt!', 'It’s here? Where? I don’t see it… and nobody does!'] },
          { la: 'Ego absum!', en: 'I am missing!', react: ['Absum? Tē videō, {AMICE}. Nimis tē videō!', 'Missing? I can see you, my friend. Far too much of you!'] },
        ],
      },
      next: 'qualis',
    },
    qualis: {
      say: ['Ō, nōn! Iterum fūr! Tunica tua... magna est an parva?', 'Oh no! A thief again! Your tunic… is it big or small?'],
      task: 'You aren’t a big person. Your tunic is small.',
      step: {
        type: 'choice',
        options: [
          { la: 'Tunica mea parva est.', en: 'My tunic is small.', correct: true },
          { la: 'Tunica mea magna est.', en: 'My tunic is big.', react: ['Magna? Sed tū nōn magnus es!', 'Big? But you aren’t big!'] },
          { la: 'Tunica mea mea est.', en: 'My tunic is mine.', react: ['Ita... omnēs hoc dīcunt.', 'Yes… everyone says that.'] },
        ],
      },
      adv: {
        say: ['Ō, nōn! Iterum fūr! Dīc mihi: quālis est tunica tua?', 'Oh no! A thief again! Tell me: what is your tunic like?'],
        task: 'Describe it: your tunic is small and old (antīqua).',
        step: {
          type: 'build',
          target: ['Tunica', 'mea', 'parva', 'et', 'antīqua', 'est'],
          distractors: ['magna', 'tua', 'nova'],
          order: 'free',
          punct: '.',
          en: 'My tunic is small and old.',
          react: ['Quālis? Iterum!', 'What’s it like? Again!'],
        },
      },
      next: 'palaestra',
    },
    palaestra: {
      say: ['Parva? Spectā! In palaestrā vir magnus tunicam parvam gerit. Ille fūr est!', 'Small? Look! In the exercise yard a big man is wearing a small tunic. He’s the thief!'],
      mood: 'surprised',
      task: 'Through the doorway, in the exercise yard: a very large man in a very small tunic.',
      next: 'end',
    },
  },
};
