// Gradus I side quest · Modestus's bakery: bread, numbers, the vocative.
// Bad-idea button on the payment: take the loaves and run ("stoleLoaf").

export default {
  id: 'pistrinum',
  title: 'Pānis Modestī',
  npc: 'baker',
  npcName: { la: 'Modestus', en: 'Modestus · baker' },
  backdrop: 'bakery',
  start: 'quid',
  reward: { flag: 'boughtBread', item: 'panis', toast: { icon: '🍞', text: 'Two loaves of Modestus’s bread.' } },
  outcomes: {
    stoleLoaf: { flag: 'stoleLoaf', item: 'panis', infamia: 10, toast: { icon: '🏃', text: 'FŪR! Modestus shouts for the watch! Infamia +10' } },
  },
  nodes: {
    quid: {
      say: ['Salvē! Pānem bonum habeō. Quid vīs?', 'Hello! I have good bread. What do you want?'],
      mood: 'happy',
      task: 'Ask for bread. The bread is the object: pānem.',
      step: {
        type: 'choice',
        options: [
          { la: 'Pānem volō.', en: 'I want bread.', correct: true },
          { la: 'Pānis sum.', en: 'I am bread.', react: ['Ita? Tē edam!', 'Really? Then I’ll eat you!'] },
          { la: 'Pistor sum.', en: 'I am a baker.', react: ['Tū? Ubi est furnus tuus?', 'You? Where is your oven?'] },
        ],
      },
      next: 'quot',
    },
    quot: {
      say: ['Quot pānēs vīs?', 'How many loaves do you want?'],
      task: 'Two loaves. Both words are accusative plural: duōs pānēs.',
      step: {
        type: 'build',
        target: ['Duōs', 'pānēs', 'volō'],
        distractors: ['Duo', 'pānem', 'pānis'],
        order: 'free',
        punct: '.',
        en: 'I want two loaves.',
        react: ['Quot? Iterum, clārē!', 'How many? Again, clearly!'],
      },
      next: 'pretium',
    },
    pretium: {
      say: ['Duo pānēs: quattuor assēs.', 'Two loaves: four asses.'],
      listen: true,
      task: 'Pay the exact price, or grab the loaves and run.',
      step: {
        type: 'pay', price: 4, words: ['quattuor', 'as'],
        alt: [{ la: 'Pānēs capiō et fugiō!', en: 'I grab the loaves and run!', outcome: 'stoleLoaf' }],
      },
      next: 'vale',
    },
    vale: {
      say: ['Grātiās! Valē!', 'Thank you! Goodbye!'],
      mood: 'happy',
      task: 'Say goodbye to Modestus. Names in -us have the vocative -e.',
      step: {
        type: 'choice',
        options: [
          { la: 'Valē, Modeste!', en: 'Goodbye, Modestus!', correct: true },
          { la: 'Valē, Modestus!', en: 'Goodbye, Modestus! (nominative)', react: ['“Modeste!” Vocātīvus, {AMICE}.', '“Modeste!” Vocative, my friend.'] },
          { la: 'Salvē, Modeste!', en: 'Hello, Modestus!', react: ['Salvē? Iam abīs!', 'Hello? You’re leaving!'] },
        ],
      },
      next: 'end',
    },
  },
};
