// Gradus I · Asking the way: a woman at the fountain tells you where Avus lives.

export default {
  id: 'via',
  title: 'Ubi habitat Avus?',
  npc: 'aquaria',
  npcName: { la: 'Vīcīna', en: 'A woman at the fountain' },
  backdrop: 'street',
  start: 'ubi',
  reward: { flag: 'knowsAvus', toast: { icon: '🧭', text: 'Avus lives by the fountain, between the bakery and the shop.' } },
  nodes: {
    ubi: {
      say: ['Salvē! Quid quaeris?', 'Hello! What are you looking for?'],
      task: 'Ask where your grandfather lives: Ubi habitat …?',
      step: {
        type: 'choice',
        options: [
          { la: 'Ubi habitat Avus meus?', en: 'Where does my grandfather live?', correct: true },
          { la: 'Ubi habitat asinus meus?', en: 'Where does my donkey live?', react: ['Asinus tuus? Asinum nōn habēs!', 'Your donkey? You don’t have a donkey!'] },
          { la: 'Ubi habitō?', en: 'Where do I live?', react: ['Ubi tū habitās? Hoc tū scīs, nōn ego!', 'Where do you live? You know that, not me!'] },
        ],
      },
      next: 'domus',
    },
    domus: {
      say: ['Avus? Mīles antīquus? Domus eius prope fontem est, inter pistrīnum et tabernam.', 'Avus? The old soldier? His house is near the fountain, between the bakery and the shop.'],
      listen: true,
      task: 'Where is the house?',
      step: {
        type: 'choice',
        options: [
          { la: 'Prope fontem, inter pistrīnum et tabernam.', en: 'Near the fountain, between the bakery and the shop.', correct: true },
          { la: 'In forō, prope templum.', en: 'In the forum, near the temple.', react: ['Nōn! In forō templa sunt, nōn avī.', 'No! The forum has temples, not grandfathers.'] },
          { la: 'In portū, cum piscibus.', en: 'In the harbour, with the fish.', react: ['Avus nōn est piscis!', 'Your grandfather is not a fish!'] },
        ],
      },
      next: 'gratias',
    },
    gratias: {
      say: ['Ita. Fōns ibi est. Valē!', 'Yes. The fountain is over there. Goodbye!'],
      task: 'Thank her.',
      step: {
        type: 'choice',
        options: [
          { la: 'Grātiās! Valē!', en: 'Thanks! Goodbye!', correct: true },
          { la: 'Salvē!', en: 'Hello!', react: ['Iterum salvē? Iam salūtāvimus!', 'Hello again? We already said hello!'] },
        ],
      },
      next: 'end',
    },
  },
};
