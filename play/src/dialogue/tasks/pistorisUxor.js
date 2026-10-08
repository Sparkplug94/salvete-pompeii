// Gradus II side quest · The baker's wife (design doc §XIII: Apuleius's
// baker's wife hides her lover, Met. 9.14–28; in the game the lover hides
// under the kneading trough, Lucius steps on his fingers, and the baker
// makes him turn the mill for a day). Sabinus's wife tries to get rid of
// you; the payoff is in story/sideLines.js. All lines invented.

export default {
  id: 'pistoris_uxor',
  title: 'Sub alveō',
  npc: 'uxorSabini',
  npcName: { la: 'Uxor Sabīnī', en: 'Sabinus’s wife' },
  backdrop: 'bakery',
  start: 'abi',
  reward: { flag: 'sqUxorDone' },
  verum: {
    text: 'Vērum est: Apuleius has this story. A baker’s wife hides her lover under a wooden trough when her husband comes home, and the donkey, Lucius, steps on the lover’s fingers. Apuleius’s baker takes a nastier revenge; Sabinus just finds himself a spare donkey.',
    source: 'Apuleius, Metamorphoses 9.14–28. Sabinus’s wife and her lines are invented.',
  },
  nodes: {
    abi: {
      say: ['Quid vīs? Hodiē Vestālia sunt! Nihil vēndimus! Abī!', 'What do you want? It’s the Vestalia today! We’re not selling anything! Go away!'],
      mood: 'annoyed',
      narrate: 'Sabinus’s wife stands in front of the long wooden kneading trough, smiling much too hard. Something under the trough sneezes.',
      task: 'Tell her you want to see the donkey.',
      step: {
        type: 'choice',
        options: [
          { la: 'Asinum vidēre volō.', en: 'I want to see the donkey.', correct: true },
          { la: 'Quis sub alveō est?', en: 'Who is under the trough?', react: ['Nēmō! Fēlēs! Fēlēs est! Fēlēs sternuunt!', 'Nobody! A cat! It’s a cat! Cats sneeze!'] },
          { la: 'Pānem volō.', en: 'I want bread.', react: ['Pānem? Hodiē? Nōn! Fēstum est! Abī!', 'Bread? Today? No! It’s a holiday! Go away!'] },
        ],
      },
      next: 'nihil',
    },
    nihil: {
      say: ['Asinum? Bene, bene. Spectā asinum! Sed nihil aliud vidēs. Nihil audīs. Intellegis?', 'The donkey? Fine, fine. Look at the donkey! But you see nothing else. You hear nothing. Understand?'],
      task: 'Promise her: “I see nothing. I hear nothing.” First person: -ō.',
      step: {
        type: 'build',
        target: ['Nihil', 'videō', 'nihil', 'audiō'],
        distractors: ['vidēs', 'audīs', 'videt'],
        order: 'fixed',
        punct: '.',
        en: 'I see nothing, I hear nothing.',
        react: ['Nōn! Dīc: “Nihil videō, nihil audiō.”', 'No! Say: “I see nothing, I hear nothing.”'],
      },
      next: 'bene',
    },
    bene: {
      say: ['Optimē. Asinus prope alveum stat. Spectā eum... et nihil aliud.', 'Excellent. The donkey is standing by the trough. Look at him… and nothing else.'],
      mood: 'happy',
      task: 'Lucius, in his Vestalia garland, is standing right next to the trough. He looks at you, then at the trough, then at his own front hoof.',
      next: 'end',
    },
  },
};
