// Gradus I · Milo's house: meeting Photis, Milo's maid. Sum and the
// nominative, a yes/no answer, and thanks. (She is the one who knows about
// Pamphile; the noctua scene follows on the Hilaria.)

export default {
  id: 'photis',
  title: 'Phōtis',
  npc: 'photis',
  npcName: { la: 'Phōtis', en: 'Photis · Milo’s maid' },
  backdrop: 'atrium',
  start: 'quis',
  reward: { flag: 'metPhotis', toast: { icon: '👩', text: 'You have met Photis, Milo’s maid.' } },
  nodes: {
    quis: {
      say: ['Salvē! Ego Phōtis sum, ancilla Milōnis. Quis es tū?', 'Hello! I’m Photis, Milo’s maid. Who are you?'],
      mood: 'happy',
      task: 'Tell her your name.',
      step: {
        type: 'choice',
        options: [
          { la: '{NAME} sum.', en: 'I am {NAME}.', correct: true },
          { la: 'Phōtis sum.', en: 'I am Photis.', react: ['Nōn! Ego Phōtis sum! Ūna Phōtis satis est.', 'No! I’m Photis! One Photis is enough.'] },
          { la: 'Ancilla sum.', en: 'I am a maid.', react: ['Tū ancilla? Hahae! Mīlō avārus est: ūna ancilla satis est!', 'You, a maid? Ha! Milo is a miser: one maid is enough!'] },
        ],
      },
      adv: {
        say: ['Salvē! Ego Phōtis sum, ancilla Milōnis. Lūcius dīcit tē ex {PATRIA_ABL} venīre. Quis es?', 'Hello! I’m Photis, Milo’s maid. Lucius says you come from {PATRIA_EN}. Who are you?'],
        task: 'Tell her your name and where you come from.',
        step: {
          type: 'choice',
          options: [
            { la: '{NAME} sum, et ex {PATRIA_ABL} veniō.', en: 'I am {NAME}, and I come from {PATRIA_EN}.', correct: true },
            { la: 'Phōtis sum, et ex Graeciā veniō.', en: 'I am Photis, and I come from Greece.', react: ['Ex Graeciā? Ego ex Graeciā veniō! Et ego Phōtis sum!', 'From Greece? I come from Greece! And I am Photis!'] },
            { la: 'Lūcius sum, et ex Graeciā veniō.', en: 'I am Lucius, and I come from Greece.', react: ['Lūcius? Lūcius ibi est, {AMICE}. Tū Lūcius nōn es!', 'Lucius? Lucius is over there, my friend. You are not Lucius!'] },
          ],
        },
      },
      next: 'amicus',
    },
    amicus: {
      say: ['Lūcius amīcus tuus est?', 'Is Lucius your friend?'],
      task: 'Say yes: Lucius is your friend.',
      step: {
        type: 'choice',
        options: [
          { la: 'Ita, Lūcius amīcus meus est.', en: 'Yes, Lucius is my friend.', correct: true },
          { la: 'Nōn, Lūcius asinus est.', en: 'No, Lucius is a donkey.', react: ['Asinus? Hahae! Nōndum...', 'A donkey? Ha! Not yet…'] },
          { la: 'Ita, Mīlō amīcus meus est.', en: 'Yes, Milo is my friend.', react: ['Mīlō? Mīlō amīcum nūllum habet!', 'Milo? Milo hasn’t got a single friend!'] },
        ],
      },
      adv: {
        say: ['Lūcius dīcit tē amīcum bonum esse. Ita est?', 'Lucius says you are a good friend. Is that so?'],
        task: 'Say yes: you and Lucius are friends.',
        step: {
          type: 'choice',
          options: [
            { la: 'Ita est: Lūcius et ego amīcī sumus.', en: 'It is: Lucius and I are friends.', correct: true },
            { la: 'Nōn est: Lūcius asinus est.', en: 'It isn’t: Lucius is a donkey.', react: ['Asinus? Hahae! Nōndum...', 'A donkey? Ha! Not yet…'] },
            { la: 'Ita est: Mīlō et ego amīcī sumus.', en: 'It is: Milo and I are friends.', react: ['Tū et Mīlō? Mīlō amīcum nūllum habet!', 'You and Milo? Milo hasn’t got a single friend!'] },
          ],
        },
      },
      next: 'gratias',
    },
    gratias: {
      say: ['Bene! Mīlō avārus est, sed ego nōn. Salvē in domō Milōnis!', 'Good! Milo is a miser, but I’m not. Welcome to Milo’s house!'],
      mood: 'happy',
      task: 'Thank her.',
      step: {
        type: 'choice',
        options: [
          { la: 'Grātiās!', en: 'Thank you!', correct: true },
          { la: 'Ūnus as?', en: 'One as?', react: ['Ūnus as? Ego Mīlō nōn sum! Grātuītum est!', 'One as? I’m not Milo! It’s free!'] },
          { la: 'Valē!', en: 'Goodbye!', react: ['Valē? Iam abīs? Ō, mē miseram!', 'Goodbye? Leaving already? Oh, poor me!'] },
        ],
      },
      adv: {
        say: ['Bene! Mīlō avārus est, sed ego avāra nōn sum. Sī quid vīs, mē rogā!', 'Good! Milo is a miser, but I’m not. If you want anything, ask me!'],
      },
      next: 'end',
    },
  },
};
