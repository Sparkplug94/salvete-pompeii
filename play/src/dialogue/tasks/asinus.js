// Gradus I · The wrong box: Lucius is a donkey. Photis explains the cure.

export default {
  id: 'asinus',
  title: 'Asinus!',
  npc: 'photis',
  npcName: { la: 'Phōtis', en: 'Milo’s maid' },
  backdrop: 'night',
  start: 'miseram',
  reward: { flag: 'knowsCure', toast: { icon: '🌹', text: 'Roses will cure him. It is March. There are no roses.' } },
  nodes: {
    miseram: {
      say: ['Ō mē miseram! Pyxidem errāvī! Lūcius asinus est!', 'Oh, poor me! I took the wrong box! Lucius is a donkey!'],
      mood: 'confused',
      task: 'Say something useful.',
      step: {
        type: 'choice',
        options: [
          { la: 'Quid nunc facimus?', en: 'What do we do now?', correct: true },
          { la: 'Bene! Asinus pulcher est.', en: 'Great! He’s a handsome donkey.', react: ['Pulcher? Aurēs magnās habet!', 'Handsome? He has huge ears!'] },
          { la: 'Ego quoque asinus esse volō.', en: 'I want to be a donkey too.', react: ['Nōn! Ūnus asinus satis est!', 'No! One donkey is enough!'] },
        ],
      },
      next: 'rosae',
    },
    rosae: {
      say: ['Rosās edere dēbet. Rosae eum servant. Sed nunc Mārtius est: rosae nōn sunt!', 'He must eat roses. Roses will save him. But it is March: there are no roses!'],
      listen: true,
      task: 'What will cure Lucius?',
      step: {
        type: 'choice',
        options: [
          { la: 'Rosae.', en: 'Roses.', correct: true },
          { la: 'Vīnum.', en: 'Wine.', react: ['Vīnum? Vīnum eum stultum facit, nōn hominem.', 'Wine? Wine makes him stupid, not human.'] },
          { la: 'Pānis.', en: 'Bread.', react: ['Asinus pānem amat, sed pānis eum nōn servat.', 'The donkey loves bread, but bread won’t save him.'] },
        ],
      },
      next: 'duc',
    },
    duc: {
      say: ['Dūc eum ad Avum tuum! Hīc Mīlō eum vēndet.', 'Take him to your grandfather! Here Milo will sell him.'],
      task: 'Tell Lucius to come.',
      step: {
        type: 'choice',
        options: [
          { la: 'Venī, Lūcī!', en: 'Come, Lucius!', correct: true },
          { la: 'Venī, asinus!', en: 'Come, donkey! (nominative)', react: ['Asinus: “Ō!” (Vocātīvus est “asine”.)', 'The donkey: “O!” (The vocative is “asine”.)'] },
          { la: 'Venīte, Lūcī!', en: 'Come, all of you, Lucius!', react: ['“Venīte” est plūrālis. Ūnus asinus est!', '“Venīte” is plural. There is one donkey!'] },
        ],
      },
      next: 'end',
    },
  },
};
