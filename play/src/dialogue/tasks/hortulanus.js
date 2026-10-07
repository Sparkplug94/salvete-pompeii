// Gradus II finale · A Greek gardener has just bought Lucius and speaks no
// Latin. The clean answer is the simplest Latin you can manage.

export default {
  id: 'hortulanus',
  title: 'Hortulānus',
  npc: 'hortulanus',
  npcName: { la: 'Hortulānus', en: 'a Greek gardener' },
  backdrop: 'street',
  start: 'chaire',
  reward: { flag: 'gardenerLeft', toast: { icon: '🥬', text: 'The gardener leads Lucius away, toward the hills.' } },
  nodes: {
    chaire: {
      say: ['Χαῖρε! ... Λατινιστὶ οὐ λαλῶ.', '(Greek) Hello! … I don’t speak Latin.'],
      mood: 'confused',
      task: 'He only speaks Greek. Say it so simply that a foreigner understands.',
      step: {
        type: 'choice',
        options: [
          { la: 'Asinus... meus... amīcus.', en: 'Donkey… my… friend.', correct: true },
          { la: 'Asinum, quem nūper ēmistī, emere velim.', en: 'I would like to buy the donkey that you recently bought.', react: ['Χαῖρε! ...', 'He smiles politely. He did not understand a word.'] },
          { la: 'Dā mihi asinum, Graece!', en: 'Give me the donkey, Greek!', react: ['Ὦ βάρβαρε!', '(Greek) Oh, you barbarian!'] },
        ],
      },
      next: 'pecunia',
    },
    pecunia: {
      say: ['Ναί, ναί... ὄνος.', '(Greek) Yes, yes… donkey.'],
      task: 'Show him the money. Keep it simple.',
      step: {
        type: 'choice',
        options: [
          { la: 'Pecūnia... tibi. Asinus... mihi.', en: 'Money… for you. Donkey… for me.', correct: true },
          { la: 'Quadrāgintā sēstertiōs tibi dare volō, sī asinum mihi vēndis.', en: 'I want to give you forty sesterces if you sell me the donkey.', react: ['Ὦ...', 'He frowns at the long sentence, then shrugs.'] },
          { la: 'Asinus meus est!', en: 'The donkey is mine!', react: ['Σός; Οὔ!', '(Greek) Yours? No! He grips the rope tighter.'] },
        ],
      },
      next: 'ou',
    },
    ou: {
      say: ['Οὔ, φίλε. Ὄνου χρῄζω. Χαῖρε!', '(Greek) No, friend. I need a donkey. Goodbye!'],
      mood: 'happy',
      task: 'He understood you perfectly. He is still taking the donkey.',
      next: 'end',
    },
  },
};
