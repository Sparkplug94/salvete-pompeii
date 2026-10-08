// Gradus II side quest · Publius's dinner, part 2: buy it at the Macellum,
// the Forum's market hall. The stallholder and his prices are invented.
// (14 asses: CENA_PRICE in story/sideLines.js.)

export default {
  id: 'cena_emere',
  title: 'In macellō',
  npc: 'macellarius',
  npcName: { la: 'Macellārius', en: 'a stallholder in the market hall' },
  backdrop: 'forum',
  start: 'emere',
  reward: { flag: 'sqCenaBought', toast: { icon: '🧺', text: 'Dinner for two. Take it to Publius.' } },
  nodes: {
    emere: {
      say: ['Salvē! Piscēs, carō, pānis, vīnum! Quid vīs?', 'Hello! Fish, meat, bread, wine! What do you want?'],
      task: 'Buy what Publius asked for: one of each, bread, cheese, wine and salt. Nothing else.',
      step: {
        type: 'menu',
        title: ['MACELLVM', 'price list · in asses'],
        note: { from: 'Pūblius', zh: 'Pānem, caseum, vīnum et sāl!', py: '', en: 'Bread, cheese, wine and salt!' },
        items: [
          { id: 'panis', price: 2 },
          { id: 'caseus', price: 3 },
          { id: 'vinum', price: 8 },
          { id: 'sal', price: 1 },
          { id: 'piscis', price: 5 },
        ],
        want: { panis: 1, caseus: 1, vinum: 1, sal: 1 },
        playerLine: { zh: 'Pānem, caseum, vīnum et sāl, quaesō.', py: '', en: 'Bread, cheese, wine and salt, please.' },
        react: ['Hoc vīs? Lege tabellam tuam iterum!', 'That’s what you want? Read your tablet again!'],
      },
      next: 'pretium',
    },
    pretium: {
      say: ['Bene. Quattuordecim assēs, quaesō.', 'Good. Fourteen asses, please.'],
      listen: true,
      task: 'Pay the exact price.',
      step: { type: 'pay', price: 14, tooMuch: ['Nimis! Ego fūr nōn sum.', 'Too much! I’m not a thief.'], tooLittle: ['Nōn satis est. Quattuordecim!', 'That’s not enough. Fourteen!'] },
      next: 'vale',
    },
    vale: {
      say: ['Grātiās! Cēna bona erit. Cuius cēna est?', 'Thanks! It’ll be a good dinner. Whose dinner is it?'],
      task: 'You paid, but it’s Publius’s party. Answer with the genitive: “Publius’s.”',
      step: {
        type: 'choice',
        options: [
          { la: 'Pūbliī.', en: 'Publius’s.', correct: true },
          { la: 'Pūblius.', en: 'Publius. (nominative)', react: ['“Pūblius” homō est. Cēna “Pūbliī” est!', '“Publius” is a man. The dinner is “Publius’s”!'] },
          { la: 'Mea! Ego solvī!', en: 'Mine! I paid!', react: ['Hahae! Vērum est. Sed tū cēnam portās, nōn?', 'Ha! True. But you’re carrying the dinner, aren’t you?'] },
        ],
      },
      next: 'end',
    },
  },
};
