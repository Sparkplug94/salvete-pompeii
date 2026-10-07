// Gradus II · You won the auction. The priests of the Syrian goddess offer to
// bless your new donkey, free. Close your eyes… and open them on a goat.
// Commands (claude, aperī, mūtā) and the perfect "mūtāvit".

export default {
  id: 'miraculum',
  title: 'Mīrāculum',
  npc: 'philebus',
  npcName: { la: 'Philēbus', en: 'priest of the Syrian goddess' },
  backdrop: 'forum',
  start: 'ora',
  reward: { flag: 'goatMiracle', toast: { icon: '🐐', text: 'A goat. The priests’ cart is rattling off with Lucius in it.' } },
  nodes: {
    ora: {
      say: ['Ō fēlīx emptor! Dea Syria asinum tuum servāre vult, grātīs! Claude oculōs et ōrā!', 'Oh lucky buyer! The Syrian goddess wants to protect your donkey, for free! Close your eyes and pray!'],
      mood: 'happy',
      task: 'Close your eyes and pray, as he says.',
      step: {
        type: 'choice',
        options: [
          { la: 'Ō dea, servā asinum meum!', en: 'O goddess, protect my donkey!', correct: true },
          { la: 'Ō dea, dā mihi pecūniam!', en: 'O goddess, give me money!', react: ['Hmm. Dea pecūniam nōn dat. Dea pecūniam accipit!', 'Hmm. The goddess doesn’t give money. The goddess takes money!'] },
          { la: 'Oculōs claudere nōlō.', en: 'I don’t want to close my eyes.', react: ['Sī tū deam vidēs, dea tē nōn videt! Claude!', 'If you can see the goddess, the goddess can’t see you! Close them!'] },
        ],
      },
      next: 'cantant',
    },
    cantant: {
      say: ['Ō dea, ō dea, asinum mūtā! Ō dea, ō dea, asinum mūtā!', 'O goddess, O goddess, change the donkey! O goddess, O goddess, change the donkey!'],
      listen: true,
      task: 'Eyes shut. Cymbals, drums, and dancing feet all round you. What are the priests chanting?',
      step: {
        type: 'choice',
        options: [
          { la: 'Asinum mūtā!', en: 'Change the donkey!', correct: true },
          { la: 'Asinum servā!', en: 'Protect the donkey!', react: ['Sacerdōtēs subitō clārē cantant. Valdē clārē.', 'The priests suddenly sing louder. Much louder.'] },
          { la: 'Asinum ede!', en: 'Eat the donkey!', react: ['Edere? Nōn! ... Nōndum.', 'Eat him? No! … Not yet.'] },
        ],
      },
      next: 'caper',
    },
    caper: {
      say: ['Aperī oculōs! Mīrāculum! Dea asinum tuum in caprum mūtāvit!', 'Open your eyes! A miracle! The goddess has changed your donkey into a goat!'],
      mood: 'happy',
      task: 'In front of you stands a goat, tied to Lucius’s rope and chewing it. Say what you think.',
      step: {
        type: 'choice',
        options: [
          { la: 'Hic nōn est asinus meus!', en: 'This is not my donkey!', correct: true },
          { la: 'Ō, caper pulcher!', en: 'Oh, what a handsome goat!', react: ['Ita! Dea tibi caprum dedit. Fēlīx es!', 'Yes! The goddess gave you a goat. You’re lucky!'] },
          { la: 'Grātiās, dea!', en: 'Thank you, goddess!', react: ['Bene! Dea grātiās amat... et pecūniam.', 'Good! The goddess loves thanks… and money.'] },
        ],
      },
      next: 'vale',
    },
    vale: {
      say: ['Nōn est? Mīrum! Dea omnia mūtat! Valē, valē!', 'It isn’t? How strange! The goddess changes everything! Bye, bye!'],
      task: 'The priests jump into their cart and rattle off down the street. From inside it: “Ō! Ō!”',
      next: 'end',
    },
  },
};
