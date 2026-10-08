// Gradus II side quest · Publius's dinner (Catullus 13, design doc §III):
// "You'll dine well at my place… if you bring the dinner." Real: Catullus
// 13.1–5 "Cenabis bene, mi Fabulle, apud me / paucis, si tibi di favent,
// diebus, / si tecum attuleris bonam atque magnam / cenam… et vino et sale"
// and 13.8 "plenus sacculus est aranearum". Publius adapts it to you; his
// other lines are invented.

export default {
  id: 'cena',
  title: 'Cēnābis bene',
  npc: 'publius',
  npcName: { la: 'Pūblius', en: 'Publius · a young poet' },
  backdrop: 'forum',
  start: 'invitat',
  reward: { flag: 'sqCenaInvited', toast: { icon: '🧺', text: 'Publius’s dinner: bread, cheese, wine and salt, from the market hall (the Macellum, at the east side of the Forum).' } },
  nodes: {
    invitat: {
      say: ['Amīce! “Cēnābis bene apud mē, sī tēcum attuleris bonam atque magnam cēnam...”', 'My friend! “You’ll dine well at my place, if you bring with you a good big dinner…”'],
      mood: 'happy',
      narrate: 'He is quoting Catullus 13 (real), where Catullus invites his friend Fabullus to a fine dinner, on condition that Fabullus brings it.',
      task: 'Who brings the dinner?',
      step: {
        type: 'choice',
        options: [
          { la: 'Ego cēnam portō.', en: 'I bring the dinner.', correct: true },
          { la: 'Tū cēnam portās.', en: 'You bring the dinner.', react: ['Ego? Nōn possum! “Plēnus sacculus est arāneārum!”', 'Me? I can’t! “My purse is full of cobwebs!”'] },
          { la: 'Catullus cēnam portat.', en: 'Catullus brings the dinner.', react: ['Catullus? Catullus quoque pecūniam nōn habēbat!', 'Catullus? Catullus didn’t have any money either!'] },
        ],
      },
      next: 'quid',
    },
    quid: {
      say: ['Ita! Tū cēnam portās. Ego versūs dō. Et... “vīnō et sale”!', 'Yes! You bring the dinner. I provide the verses. And… “with wine and salt”!'],
      task: 'Ask him what you should bring: “What shall I buy?”',
      step: {
        type: 'choice',
        options: [
          { la: 'Quid emam?', en: 'What shall I buy?', correct: true },
          { la: 'Quid emis?', en: 'What are you buying?', react: ['Ego? Nihil emō! Sacculus, arāneae... meministī?', 'Me? I’m buying nothing! The purse, the cobwebs… remember?'] },
          { la: 'Quid edit?', en: 'What is he eating?', react: ['Quis? Nēmō edit! Nōndum!', 'Who? Nobody’s eating! Not yet!'] },
        ],
      },
      next: 'index',
    },
    index: {
      say: ['Emē pānem, caseum, vīnum et sāl. In macellō omnia sunt.', 'Buy bread, cheese, wine and salt. Everything is in the market hall.'],
      task: 'Repeat the list so you remember it. Things you buy are objects: accusative.',
      step: {
        type: 'build',
        target: ['pānem', 'caseum', 'vīnum', 'sāl'],
        distractors: ['pānis', 'caseus', 'piscem'],
        order: 'free',
        punct: '.',
        en: 'Bread, cheese, wine, salt.',
        react: ['Nōn! Pānem, caseum, vīnum, sāl!', 'No! Bread, cheese, wine, salt!'],
      },
      next: 'end',
    },
  },
};
