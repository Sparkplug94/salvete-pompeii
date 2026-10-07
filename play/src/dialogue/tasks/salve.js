// Gradus I · The harbour: Avus's neighbour Fulvia meets you off the boat.
// Greetings, "I am …", "I come from …" (ex + ablative).

export default {
  id: 'salve',
  title: 'Salvē!',
  npc: 'fulvia',
  npcName: { la: 'Fulvia', en: 'Fulvia · Avus’s neighbour' },
  backdrop: 'harbour',
  start: 'salve',
  reward: { flag: 'arrived', toast: { icon: '⚓', text: 'Salvē, Pompēiī! You have arrived.' } },
  nodes: {
    salve: {
      say: ['Salvē! Tū es {NAME}? Ego sum Fulvia. Vīcīna sum Avī tuī.', 'Hello! Are you {NAME}? I am Fulvia. I am your grandfather’s neighbour.'],
      mood: 'happy',
      task: 'Say hello and tell her your name.',
      step: {
        type: 'choice',
        options: [
          { la: 'Salvē! {NAME} sum.', en: 'Hello! I am {NAME}.', correct: true },
          { la: 'Valē! {NAME} sum.', en: 'Goodbye! I am {NAME}.', react: ['Valē? Tū venīs, nōn abīs!', 'Goodbye? You are arriving, not leaving!'] },
          { la: 'Salvē! Fulvia sum.', en: 'Hello! I am Fulvia.', react: ['Nōn, nōn! Ego sum Fulvia!', 'No, no! I am Fulvia!'] },
        ],
      },
      next: 'unde',
    },
    unde: {
      say: ['Unde venīs?', 'Where do you come from?'],
      task: 'Say where you come from: ex + the place (ablative, ending in -ā or -ō).',
      step: {
        type: 'choice',
        options: [
          { la: 'Ex {PATRIA_ABL} veniō.', en: 'I come from {PATRIA_EN}.', correct: true },
          { la: 'Ex Lūnā veniō.', en: 'I come from the Moon.', react: ['Ex Lūnā? Longa via est!', 'From the Moon? That is a long trip!'] },
          { la: 'Ad {PATRIA_ACC} veniō.', en: 'I am coming to {PATRIA_EN}.', react: ['Ad {PATRIA_ACC}? Nōn! Nunc in Ītaliā es!', 'To {PATRIA_EN}? No! You are in Italy now!'] },
        ],
      },
      next: 'veni',
    },
    veni: {
      say: ['Bene! Avus tuus tē exspectat. Fēminam ad fontem rogā.', 'Good! Your grandfather is waiting for you. Ask the woman at the fountain.'],
      mood: 'happy',
      task: 'Answer her.',
      step: {
        type: 'choice',
        options: [
          { la: 'Grātiās, Fulvia!', en: 'Thank you, Fulvia!', correct: true },
          { la: 'Nōn veniō. Hīc habitō.', en: 'I’m not coming. I live here.', react: ['Hīc? In portū? Cum piscibus?', 'Here? In the harbour? With the fish?'] },
        ],
      },
      next: 'end',
    },
  },
};
