// Gradus I · The Nāvigium Īsidis, part 3: give Lucius his lamp. Ecce + the
// nominative, the vocative again; then the procession moves off (via.js).

export default {
  id: 'lucerna_dare',
  title: 'Nāvigium Īsidis',
  npc: 'lucius',
  npcName: { la: 'Lūcius', en: 'Your best friend' },
  backdrop: 'street',
  start: 'ecce',
  reward: { flag: 'gaveLamp' },
  nodes: {
    ecce: {
      say: ['{NAME}! Lucernam habēs?', '{NAME}! Do you have a lamp?'],
      mood: 'happy',
      task: 'Give it to him: “Here’s a lamp, Lucius!”',
      step: {
        type: 'choice',
        options: [
          { la: 'Ecce lucerna, Lūcī!', en: 'Here’s a lamp, Lucius!', correct: true },
          { la: 'Ecce lucerna, Lūcius!', en: 'Here’s a lamp, Lucius! (nominative)', react: ['Iterum “Lūcius”? “Lūcī”, {AMICE}!', '“Lūcius” again? It’s “Lūcī”, my friend!'] },
          { la: 'Ecce rosa, Lūcī!', en: 'Here’s a rose, Lucius!', react: ['Rosa? Ubi? Rosam nōn videō...', 'A rose? Where? I don’t see a rose…'] },
        ],
      },
      adv: {
        say: ['{NAME}! Dīc mihi tē lucernam invēnisse!', '{NAME}! Tell me you found a lamp!'],
        task: 'Give it to him: “Here’s the lamp the seller sold me.” The lamp is the object of “sold”.',
        step: {
          type: 'choice',
          options: [
            { la: 'Ecce lucerna quam mercātor mihi vēndidit!', en: 'Here’s the lamp that the seller sold me!', correct: true },
            { la: 'Ecce lucerna quae mercātor mihi vēndidit!', en: 'Here’s the lamp that sold the seller to me!', react: ['Quae? Lucerna mercātōrem nōn vēndidit! Mercātor lucernam vēndidit: “quam”!', '“Quae”? The lamp didn’t sell the seller! The seller sold the lamp, so the relative is the object: “quam”.'] },
            { la: 'Ecce lucerna quem mercātor mihi vēndidit!', en: 'Here’s the lamp whom (masculine) the seller sold me!', react: ['Quem? Lucerna est “haec”, nōn “hic”: ergō “quam”!', '“Quem”? Lucerna is feminine (haec lucerna, not hic), so: “quam”!'] },
          ],
        },
      },
      next: 'gratias',
    },
    gratias: {
      say: ['Grātiās, {AMICE}! Nunc nāvem sequor. Ō, quot rosae!', 'Thanks, my friend! Now I follow the ship. Oh, so many roses!'],
      mood: 'happy',
      task: 'Answer him.',
      step: {
        type: 'choice',
        options: [
          { la: 'Nihil est. Valē, Lūcī!', en: 'It’s nothing. Goodbye, Lucius!', correct: true },
          { la: 'Nihil est. Valē, Lūcius!', en: 'It’s nothing. Goodbye, Lucius! (nominative)', react: ['Iterum “Lūcius”? “Lūcī”, {AMICE}!', '“Lūcius” again? It’s “Lūcī”, my friend!'] },
          { la: 'Rosās ede, Lūcī!', en: 'Eat the roses, Lucius!', react: ['Rosās edere? Asinus nōn sum! Hahae!', 'Eat roses? I’m not a donkey! Ha!'] },
        ],
      },
      adv: {
        say: ['Grātiās, {AMICE}! Nunc, dum sacerdōtēs nāvem ad mare dūcunt, eōs sequor. Ō, quot rosae!', 'Thanks, my friend! Now, while the priests carry the ship to the sea, I follow them. Oh, so many roses!'],
      },
      next: 'end',
    },
  },
};
