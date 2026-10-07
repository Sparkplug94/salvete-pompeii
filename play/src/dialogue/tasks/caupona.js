// Gradus II · The inn on the slopes of Vesuvius: order from the painted price
// list, explain the sleeping herb with an infinitive, pay.

export default {
  id: 'caupona',
  title: 'Caupōna',
  npc: 'caupo',
  npcName: { la: 'Vibius', en: 'Vibius · innkeeper' },
  backdrop: 'mountain',
  start: 'salve',
  reward: { flag: 'boughtWine', item: 'vinum', toast: { icon: '🍷', text: 'Two amphorae of wine and a sleeping herb. Back to Haemus!' } },
  nodes: {
    salve: {
      say: ['Salvē, viātor! Hīc vīnum Vesuvīnum vēndō, optimum! Quid vīs?', 'Hello, traveller! I sell Vesuvian wine here, the best! What do you want?'],
      mood: 'happy',
      task: 'Order what Haemus asked for: exactly two amphorae of wine and one sleeping herb.',
      step: {
        type: 'menu',
        title: ['TABERNA VIBIĪ', 'price list · in asses'],
        note: { from: 'Haemus', zh: 'Duās amphorās vīnī et ūnam herbam somniferam!', py: '', en: 'Two amphorae of wine and one sleeping herb!' },
        items: [
          { id: 'vinum', price: 8 },
          { id: 'panis', price: 2 },
          { id: 'caseus', price: 3 },
          { id: 'herba', label: 'herba somnifera', price: 4 },
        ],
        want: { vinum: 2, herba: 1 },
        playerLine: { zh: 'Duās amphorās vīnī et ūnam herbam, quaesō.', py: '', en: 'Two amphorae of wine and one herb, please.' },
        react: ['Hoc vīs? Lege tabellam tuam iterum!', 'That’s what you want? Read your tablet again!'],
      },
      next: 'herba',
    },
    herba: {
      say: ['Herbam somniferam? Hmm. Quid facere vīs?', 'A sleeping herb? Hmm. What do you want to do?'],
      mood: 'confused',
      task: 'Give him an innocent reason. Possum + infinitive: “I can’t …”.',
      step: {
        type: 'choice',
        options: [
          { la: 'Dormīre nōn possum.', en: 'I can’t sleep.', correct: true },
          { la: 'Latrōnēs dormīre volō!', en: 'I want the robbers to sleep!', react: ['Latrōnēs?! Tacē! Latrōnēs vīnum meum emunt!', 'Robbers?! Hush! The robbers buy my wine!'] },
          { la: 'Asinum servāre volō.', en: 'I want to save a donkey.', react: ['Asinum? Asinī bene dormiunt sine herbā!', 'A donkey? Donkeys sleep fine without a herb!'] },
        ],
      },
      next: 'pretium',
    },
    pretium: {
      say: ['Ita, ita. Vīgintī assēs, quaesō.', 'Of course, of course. Twenty asses, please.'],
      listen: true,
      task: 'Pay the exact price.',
      step: { type: 'pay', price: 20, tooMuch: ['Nimis! Ego fūr nōn sum.', 'Too much! I’m not a thief.'], tooLittle: ['Nōn satis est. Vīgintī!', 'That’s not enough. Twenty!'] },
      next: 'vale',
    },
    vale: {
      say: ['Grātiās! Bene dormī!', 'Thanks! Sleep well!'],
      mood: 'happy',
      task: 'Say goodbye. There is one innkeeper: valē, not valēte.',
      step: {
        type: 'choice',
        options: [
          { la: 'Valē, caupō!', en: 'Goodbye, innkeeper!', correct: true },
          { la: 'Valēte, caupō!', en: 'Goodbye, all of you, innkeeper!', react: ['Valēte? Ūnus sum!', 'Goodbye, all of you? There’s one of me!'] },
          { la: 'Salvē, caupō!', en: 'Hello, innkeeper!', react: ['Salvē? Iam abīs!', 'Hello? You’re leaving!'] },
        ],
      },
      next: 'end',
    },
  },
};
