// Gradus I · Milo's door: say who you are, ask for Lucius, pay the miser.
// Has a bad-idea button: push past without paying (outcome "pushedIn").

export default {
  id: 'milo_door',
  title: 'Domus Milōnis',
  npc: 'milo',
  npcName: { la: 'Milō', en: 'Milo · Lucius’s host' },
  backdrop: 'atrium',
  start: 'quis',
  reward: { flag: 'metMilo', toast: { icon: '🚪', text: 'You are inside Milo’s house.' } },
  outcomes: {
    pushedIn: { flag: 'metMilo', infamia: 5, toast: { icon: '😤', text: 'Milo will remember that. Infamia +5' } },
  },
  nodes: {
    quis: {
      say: ['Quis es? Quid vīs?', 'Who are you? What do you want?'],
      mood: 'annoyed',
      task: 'Tell him who you are.',
      step: {
        type: 'choice',
        options: [
          { la: '{NAME} sum.', en: 'I am {NAME}.', correct: true },
          { la: 'Asinus sum.', en: 'I am a donkey.', react: ['Nōndum.', 'Not yet.'] },
          { la: 'Milō sum.', en: 'I am Milo.', react: ['Nōn es! Ego Milō sum!', 'You are not! I am Milo!'] },
        ],
      },
      next: 'quem',
    },
    quem: {
      say: ['Quem quaeris?', 'Who are you looking for?'],
      task: 'You are looking for Lucius. He is the object, so: accusative.',
      step: {
        type: 'build',
        target: ['Lūcium', 'quaerō'],
        distractors: ['Lūcius', 'Lūciō', 'quaeris'],
        order: 'free',
        punct: '.',
        en: 'I am looking for Lucius.',
        reacts: { 'Lūcius': ['Lūcius quaerit? Lūcius dormit.', 'Lucius is looking? Lucius is asleep.'] },
        react: ['Quid? Iterum dīc.', 'What? Say it again.'],
      },
      next: 'oleum',
    },
    oleum: {
      say: ['Lūcius hīc habitat. Sed oleum nōn grātuītum est. Ūnus as!', 'Lucius lives here. But lamp oil isn’t free. One as!'],
      listen: true,
      task: 'Milo charges guests for lamp oil. Pay him, or push past.',
      step: {
        type: 'pay', price: 1, words: ['unus', 'as'],
        alt: [{ la: 'Nōn solvō. Intrō!', en: 'I’m not paying. I’m going in!', outcome: 'pushedIn' }],
      },
      next: 'end',
    },
  },
};
