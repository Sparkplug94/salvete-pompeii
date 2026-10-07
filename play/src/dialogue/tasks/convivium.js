// Gradus II · The robbers' feast. Haemus brings you in as a friend; you pour
// the drugged wine. The plural command: bibite!

export default {
  id: 'convivium',
  title: 'Convīvium',
  npc: 'latroDux',
  npcName: { la: 'Dux latrōnum', en: 'the robber chief' },
  backdrop: 'cave',
  start: 'quis',
  reward: { flag: 'robbersAsleep', toast: { icon: '😴', text: 'The robbers are snoring. Find Charite and Lucius.' } },
  nodes: {
    quis: {
      say: ['Quis es tū? Novus latrō?', 'Who are you? A new robber?'],
      mood: 'annoyed',
      task: 'Say you are Haemus’s friend. “Of Haemus”: the genitive, Haemī.',
      step: {
        type: 'choice',
        options: [
          { la: 'Amīcus Haemī sum.', en: 'I am Haemus’s friend.', correct: true },
          { la: 'Amīcus asinī sum.', en: 'I am the donkey’s friend.', react: ['Asinī?! Hmm... Haemus rīdet: “Iocōsus est!”', 'The donkey’s?! Hmm… Haemus laughs: “He’s a joker!”'] },
          { la: 'Mīles Rōmānus sum!', en: 'I am a Roman soldier!', react: ['MĪLES?! ... Hahae! Mīles sine gladiō!', 'A SOLDIER?! … Ha! A soldier without a sword!'] },
        ],
      },
      next: 'amphorae',
    },
    amphorae: {
      say: ['Bene. Quid in amphorīs est?', 'Fine. What’s in the amphorae?'],
      task: 'Don’t mention the herb.',
      step: {
        type: 'choice',
        options: [
          { la: 'Vīnum optimum, ex Vesuviō.', en: 'The best wine, from Vesuvius.', correct: true },
          { la: 'Herba somnifera.', en: 'A sleeping herb.', react: ['Quid?! ... Haemus rīdet: “Iocōsus est amīcus meus!”', 'What?! … Haemus laughs: “My friend is a joker!”'] },
          { la: 'Aqua.', en: 'Water.', react: ['Aquam?! Latrōnēs aquam nōn bibunt!', 'Water?! Robbers don’t drink water!'] },
        ],
      },
      next: 'bibite',
    },
    bibite: {
      say: ['Vīnum! Euge! Tū, dā vīnum omnibus, et clāmā!', 'Wine! Hooray! You, give wine to everyone, and shout!'],
      mood: 'happy',
      task: 'Toast the robbers. You are talking to all of them: the plural command.',
      step: {
        type: 'choice',
        options: [
          { la: 'Bibite, latrōnēs!', en: 'Drink, robbers!', correct: true },
          { la: 'Bibe, latrō!', en: 'Drink, robber! (to one)', react: ['Ūnus latrō bibit. Cēterī tē spectant.', 'One robber drinks. The others stare at you.'] },
          { la: 'Nōlīte bibere!', en: 'Don’t drink!', react: ['Nōlīte?! Cūr? Venēnum est?!', 'Don’t?! Why? Is it poison?!'] },
        ],
      },
      next: 'somnus',
    },
    somnus: {
      say: ['Bonum... vīnum... valdē... bonum... ego... dormiō...', 'Good… wine… very… good… I… am sleeping…'],
      task: 'The chief’s head drops onto the table.',
      next: 'end',
    },
  },
};
