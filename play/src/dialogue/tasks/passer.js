// Gradus II side quest · Publius and the sparrow, part 1 (design doc §III
// "Pūblius and 'Lesbia'", poems 2 and 3). Publius treats Catullus's poems as
// instructions: "Lesbia" (who she is comes in Stage III) keeps a sparrow,
// so he needs it found. Real: Catullus 2.1 "Passer, deliciae meae puellae".
// The lost sparrow and Publius's other lines are invented.

export default {
  id: 'passer',
  title: 'Passer',
  npc: 'publius',
  npcName: { la: 'Pūblius', en: 'Publius · a young poet' },
  backdrop: 'forum',
  start: 'versus',
  reward: { flag: 'sqPasserMet', toast: { icon: '🐦', text: 'Find a small brown sparrow with a red thread on its leg.' } },
  nodes: {
    versus: {
      say: ['“Passer, dēliciae meae puellae...” Ō! Salvē! Catullum legis? Catullus poēta optimus est!', '“Sparrow, my girl’s darling…” Oh! Hello! Do you read Catullus? Catullus is the best poet!'],
      narrate: 'A young man in a carefully crumpled toga, holding a scroll of Catullus and looking at the sky. (Catullus 2.1, real.)',
      task: 'He seems upset about something. Ask him what’s wrong: “What’s the matter?” (Quid est?)',
      step: {
        type: 'choice',
        options: [
          { la: 'Quid est? Cūr trīstis es?', en: 'What’s the matter? Why are you sad?', correct: true },
          { la: 'Cūr trīstis est?', en: 'Why is he sad?', react: ['Quis? Catullus? Nōn, ego! Ego trīstis sum!', 'Who? Catullus? No, me! I’m the sad one!'] },
          { la: 'Catullum nōn amō.', en: 'I don’t like Catullus.', react: ['Quid?! Tacē! Nōn audīvī. Iterum, quaesō...', 'What?! Hush! I didn’t hear that. Again, please…'] },
        ],
      },
      next: 'puella',
    },
    puella: {
      say: ['Puella mea, Lesbia, passerem habet. Sīcut Lesbia Catullī! Sed hodiē passer fūgit. Lesbia flet.', 'My girl, Lesbia, has a sparrow. Like Catullus’s Lesbia! But today the sparrow flew away. Lesbia is crying.'],
      mood: 'confused',
      task: 'Offer to find it: “I’ll look for the sparrow.” (future: quaeram)',
      step: {
        type: 'choice',
        options: [
          { la: 'Passerem quaeram!', en: 'I’ll look for the sparrow!', correct: true },
          { la: 'Passer quaeram!', en: 'The sparrow, I’ll look for! (nominative)', react: ['“Passer” quaerit? Nōn! Tū quaeris: passerem!', '“The sparrow” looks? No! You look: for the sparrow, passerem!'] },
          { la: 'Lesbiam quaeram!', en: 'I’ll look for Lesbia!', react: ['Lesbiam?! Nōn! Lesbia mea est... paene.', 'Lesbia?! No! Lesbia is mine… nearly.'] },
        ],
      },
      next: 'filum',
    },
    filum: {
      say: ['Euge! Passer parvus et fuscus est, et fīlum rubrum in pede habet. In forō volat, crēdō.', 'Hooray! The sparrow is small and brown, and has a red thread on its foot. It’s flying round the Forum, I think.'],
      mood: 'happy',
      task: 'Every sparrow in the Forum is small and brown. Look for the red thread.',
      next: 'end',
    },
  },
};
