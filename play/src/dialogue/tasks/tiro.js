// Gradus II · The robbers' lookout at the cave mouth. You vouch for
// "Haemus" (Tlepolemus in disguise) so the gang takes him on. The robbers are
// hopeless and sentimental, and argue about grammar: the vocative Haeme.

export default {
  id: 'tiro',
  title: 'Novus latrō',
  npc: 'latro',
  npcName: { la: 'Custōs', en: 'the robbers’ lookout' },
  backdrop: 'mountain',
  start: 'quis',
  reward: { flag: 'haemusJoined', toast: { icon: '🍷', text: 'The robbers want wine. The inn is down on the slope.' } },
  nodes: {
    quis: {
      say: ['Quis est hic homō? Cūr hīc est?', 'Who is this man? Why is he here?'],
      mood: 'annoyed',
      task: 'Vouch for him: say who “Haemus” is.',
      step: {
        type: 'choice',
        options: [
          { la: 'Hic est Haemus, amīcus meus.', en: 'This is Haemus, my friend.', correct: true },
          { la: 'Hic est Tlēpolemus.', en: 'This is Tlepolemus.', react: ['Tlēpolemus? Spōnsus Charitēs?! ... Haemus rīdet: “Iocōsus est!”', 'Tlepolemus? Charite’s fiancé?! … Haemus laughs: “He’s a joker!”'] },
          { la: 'Nesciō.', en: 'I don’t know.', react: ['Nescīs? Cūr eum dūcis?', 'You don’t know? Then why are you bringing him?'] },
        ],
      },
      next: 'fortis',
    },
    fortis: {
      say: ['Latrōnēs fortēs esse dēbent. Quid facit Haemus?', 'Robbers have to be brave. What does Haemus do?'],
      task: 'Make him sound like a real robber.',
      step: {
        type: 'choice',
        options: [
          { la: 'Gladium habet et nēminem timet.', en: 'He has a sword and fears nobody.', correct: true },
          { la: 'Rosās amat et cantat.', en: 'He loves roses and sings.', react: ['Rosās?! Latrō rosās nōn amat! ... Ego quoque rosās amō. Sst!', 'Roses?! A robber doesn’t love roses! … I love roses too. Shh!'] },
          { la: 'Aquam bibit.', en: 'He drinks water.', react: ['Aquam?! Latrōnēs aquam nōn bibunt!', 'Water?! Robbers don’t drink water!'] },
        ],
      },
      next: 'haeme',
    },
    haeme: {
      say: ['Bene. Sed dīc mihi: quōmodo eum vocō? Cēterī latrōnēs semper errant.', 'Fine. But tell me: how do I call him? The other robbers always get it wrong.'],
      mood: 'confused',
      task: 'Calling someone: the vocative. Names in -us end in -e.',
      step: {
        type: 'choice',
        options: [
          { la: 'Haeme!', en: 'Haemus! (vocative)', correct: true },
          { la: 'Haemus!', en: 'Haemus! (nominative)', react: ['Hahae! Sīcut cēterī latrōnēs!', 'Ha! Just like the other robbers!'] },
          { la: 'Haemī!', en: 'Of Haemus! (genitive)', react: ['Haemī? Hoc genetīvus est, nōn?', 'Haemi? That’s the genitive, isn’t it?'] },
        ],
      },
      next: 'vinum',
    },
    vinum: {
      say: ['Optimē! Haeme, nunc latrō es! Et tū, eme nōbīs vīnum, multum vīnum!', 'Excellent! Haemus, you’re a robber now! And you, buy us some wine, lots of wine!'],
      mood: 'happy',
      task: 'The lookout slaps Haemus on the back. You have an errand.',
      next: 'end',
    },
  },
};
