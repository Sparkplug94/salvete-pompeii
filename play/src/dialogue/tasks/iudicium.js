// Gradus I · The Hilaria (25 March): Lucius "killed three robbers" at Milo's
// door last night (you walked him home and saw it, in the dark). The town
// puts him on trial in the Forum for a joke.

export default {
  id: 'iudicium',
  title: 'Hilaria',
  npc: 'aedilis',
  npcName: { la: 'Aedīlis', en: 'The aedile, a town magistrate' },
  backdrop: 'forum',
  start: 'crimen',
  reward: { flag: 'hilaria', toast: { icon: '🎭', text: 'Lucius is free — and gets a statue.' } },
  nodes: {
    crimen: {
      say: ['Iste homō trēs cīvēs necāvit! Quid dīcis?', 'That man killed three citizens! What do you say?'],
      mood: 'annoyed',
      narrate: 'The aedile reads out the charge: last night Lucius came home to Milo’s very drunk, found three big men at the door in the dark, and stabbed all three with his sword.',
      task: 'Defend your friend.',
      step: {
        type: 'choice',
        options: [
          { la: 'Lūcius bonus est. Nēminem necat!', en: 'Lucius is good. He kills nobody!', correct: true },
          { la: 'Lūcius malus est!', en: 'Lucius is bad!', react: ['Et tū eum accūsās? Populus rīdet!', 'You accuse him too? The crowd laughs!'] },
          { la: 'Ego necāvī!', en: 'I killed them!', react: ['Tū? Ergō duo reī sunt!', 'You? Then we have two defendants!'] },
        ],
      },
      next: 'corpora',
    },
    corpora: {
      say: ['Ecce corpora! Spectā!', 'Here are the bodies! Look!'],
      narrate: 'You lift the sheet. Underneath lie three fat wineskins of shaggy black goatskin, each with a stab hole in its side, slowly leaking wine onto the paving. Each one is missing a lock of hair.',
      task: 'Look at the “bodies”. What are they really?',
      step: {
        type: 'choice',
        options: [
          { la: 'Nōn sunt hominēs. Utrēs sunt!', en: 'They’re not people. They’re wineskins!', correct: true },
          { la: 'Hominēs sunt.', en: 'They are people.', react: ['Hominēs? Spectā iterum!', 'People? Look again!'] },
          { la: 'Porcī sunt.', en: 'They are pigs.', react: ['Porcī? Paene!', 'Pigs? Close!'] },
        ],
      },
      next: 'statua',
    },
    statua: {
      say: ['Hahae! Hodiē Hilaria sunt, et tōta urbs rīdet. Lūcius statuam habēbit!', 'Ha! Today is the Hilaria, and the whole town is laughing. Lucius will get a statue!'],
      mood: 'happy',
      task: 'Tell the crowd the good news: Lucius will have a statue. (Statue = object; “will have” = habēbit.)',
      step: {
        type: 'build',
        target: ['Lūcius', 'statuam', 'habēbit'],
        distractors: ['Lūcium', 'statua', 'habet'],
        order: 'free',
        punct: '!',
        en: 'Lucius will have a statue!',
        reacts: {
          'habet': ['Habet? Nōndum! Mox habēbit!', 'Has? Not yet! Soon he will!'],
          'Lūcium': ['Statua Lūcium habet? Statuae nihil habent!', 'The statue has Lucius? Statues don’t have things!'],
          'statua': ['Quis statuam habet? Dīc clārē!', 'Who has the statue? Say it clearly!'],
        },
      },
      next: 'end',
    },
  },
};
