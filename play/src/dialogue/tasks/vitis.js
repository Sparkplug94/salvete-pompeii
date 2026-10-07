// Gradus II · Not enough money for Sabinus? Avus sells his centurion's vine
// stick (the vītis, the badge of a centurion's rank). One of two ways to
// raise the forty sesterces; the other is working at Pullus's fullery.

export default {
  id: 'vitis',
  title: 'Vītis centuriōnis',
  npc: 'avus',
  npcName: { la: 'Avus', en: 'Your grandfather' },
  backdrop: 'home',
  start: 'quanti',
  reward: { flag: 'avusSoldVitis', toast: { icon: '🪙', text: 'Avus sold his vine stick. You have forty sesterces for Sabinus.' } },
  nodes: {
    quanti: {
      say: ['Asinum emere vīs? Quantī Sabīnus eum vēndit?', 'You want to buy the donkey? How much is Sabinus selling him for?'],
      task: 'Tell him the price. The sesterces are what Sabinus wants: accusative.',
      step: {
        type: 'choice',
        options: [
          { la: 'Quadrāgintā sēstertiōs vult.', en: 'He wants forty sesterces.', correct: true },
          { la: 'Quadrāgintā assēs vult.', en: 'He wants forty asses.', react: ['Assēs? Facile est! ... Sed nōn: Sabīnus sēstertiōs dīxit, nōn?', 'Asses? That’s easy! … But no: Sabinus said sesterces, didn’t he?'] },
          { la: 'Nihil vult.', en: 'He wants nothing.', react: ['Nihil? Sabīnus? Nōn crēdō!', 'Nothing? Sabinus? I don’t believe it!'] },
        ],
      },
      next: 'vitis',
    },
    vitis: {
      say: ['Hmm. Tantam pecūniam nōn habēmus. Sed ecce vītis mea! Centuriō eram; vītis signum centuriōnis est. Mercātor eam emere vult.', 'Hmm. We don’t have that much money. But look, my vine stick! I was a centurion; the vine stick is a centurion’s badge. A merchant wants to buy it.'],
      listen: true,
      task: 'Avus offers to sell his centurion’s vine stick. Thank him.',
      step: {
        type: 'choice',
        options: [
          { la: 'Grātiās, ave! Optimus es.', en: 'Thank you, grandfather! You’re the best.', correct: true },
          { la: 'Nōlī vēndere!', en: 'Don’t sell it!', react: ['Necesse est. Lūcius amīcus noster est.', 'I must. Lucius is our friend.'] },
          { la: 'Vītis? Ubi sunt ūvae?', en: 'A vine? Where are the grapes?', react: ['Hahae! Haec vītis ūvās nōn habet. Mīlitēs pigrōs tangit!', 'Ha! This vine has no grapes. It taps lazy soldiers!'] },
        ],
      },
      next: 'pecunia',
    },
    pecunia: {
      say: ['Ecce pecūnia. Mīlitēs amīcōs nōn relinquunt! Nunc dormī; Sabīnus tē exspectat.', 'Here’s the money. Soldiers don’t leave friends behind! Now sleep; Sabinus is expecting you.'],
      mood: 'happy',
      task: 'Avus counts the coins into your hand.',
      next: 'end',
    },
  },
};
