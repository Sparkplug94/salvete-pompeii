// Gradus I · The Nāvigium Īsidis: find Lucius in the crowd and buy him a lamp.
// Vocative of -ius names (Lūcius → Lūcī), accusative objects, paying in asses.

export default {
  id: 'lucerna',
  title: 'Nāvigium Īsidis',
  npc: 'lucius',
  npcName: { la: 'Lūcius', en: 'Your best friend' },
  backdrop: 'street',
  start: 'specta',
  reward: { flag: 'sawProcession', toast: { icon: '🪔', text: 'Lucius has his lamp. Isis’s ship sails.' } },
  nodes: {
    specta: {
      say: ['{NAME}! Spectā: nāvis Īsidis! Et rosae, multae rosae!', '{NAME}! Look: Isis’s ship! And roses, lots of roses!'],
      mood: 'happy',
      task: 'Say hello to Lucius. Names in -ius have the vocative -ī.',
      step: {
        type: 'choice',
        options: [
          { la: 'Salvē, Lūcī!', en: 'Hello, Lucius!', correct: true },
          { la: 'Salvē, Lūcius!', en: 'Hello, Lucius! (nominative)', react: ['“Lūcī”, nōn “Lūcius”! Vocātīvus, {AMICE}!', '“Lūcī”, not “Lūcius”! Vocative, my friend!'] },
          { la: 'Salvē, rosa!', en: 'Hello, rose!', react: ['Rosa? Ego nōn sum rosa! Rosās nōn edō... nōndum.', 'Rose? I’m not a rose! I don’t eat roses… yet.'] },
        ],
      },
      next: 'lucerna',
    },
    lucerna: {
      say: ['Lucernam nōn habeō! Sine lucernā nōn ambulāmus. Ecce mercātor.', 'I don’t have a lamp! We can’t walk without a lamp. There’s a seller.'],
      task: 'Ask the seller for one lamp. The lamp is the object, so: accusative.',
      step: {
        type: 'build',
        target: ['Ūnam', 'lucernam', 'volō'],
        distractors: ['Ūna', 'lucerna'],
        order: 'free',
        punct: '.',
        en: 'I want one lamp.',
        react: ['Mercātor: “Quid? Lucerna vult?”', 'Seller: “What? The lamp wants something?”'],
      },
      next: 'pretium',
    },
    pretium: {
      say: ['Mercātor dīcit: “Duo assēs.”', 'The seller says: “Two asses.”'],
      listen: true,
      task: 'Pay the exact price.',
      step: { type: 'pay', price: 2, words: ['duo', 'as'] },
      next: 'gratias',
    },
    gratias: {
      say: ['Grātiās, {AMICE}! Nunc nāvem sequimur. Ō, quot rosae!', 'Thanks, my friend! Now we follow the ship. Oh, so many roses!'],
      mood: 'happy',
      task: 'Answer him.',
      step: {
        type: 'choice',
        options: [
          { la: 'Nihil est. Eāmus!', en: 'It’s nothing. Let’s go!', correct: true },
          { la: 'Rosās ede, Lūcī!', en: 'Eat the roses, Lucius!', react: ['Rosās edere? Asinus nōn sum! Hahae!', 'Eat roses? I’m not a donkey! Ha!'] },
        ],
      },
      next: 'end',
    },
  },
};
