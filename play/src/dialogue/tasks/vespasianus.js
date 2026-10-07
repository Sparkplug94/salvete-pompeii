// Gradus II · You bring Avus the news from the Forum. He served under
// Vespasian in Britain, and tells you the emperor's last joke (Suetonius,
// Vespasian 23): "Vae, putō deus fīō."

export default {
  id: 'vespasianus',
  title: 'Vae, putō deus fīō',
  npc: 'avus',
  npcName: { la: 'Avus', en: 'Your grandfather' },
  backdrop: 'home',
  start: 'novi',
  reward: { flag: 'heardJoke', toast: { icon: '🏛️', text: 'Emperors become gods when they die. Vespasian saw the joke coming.' } },
  nodes: {
    novi: {
      say: ['Quid novī in forō? Praecō clāmābat, sed verba nōn audīvī. Senex sum!', 'What’s new in the Forum? The crier was shouting, but I couldn’t hear the words. I’m old!'],
      task: 'Tell him the news.',
      step: {
        type: 'choice',
        options: [
          { la: 'Vespasiānus mortuus est.', en: 'Vespasian is dead.', correct: true },
          { la: 'Titus mortuus est.', en: 'Titus is dead.', react: ['Titus? Nōn! Titus iuvenis est. Quid vērē audīvistī?', 'Titus? No! Titus is young. What did you really hear?'] },
          { la: 'Asinus imperātor est.', en: 'The donkey is emperor.', react: ['Hahae! Fortasse melior esset. Sed quid vērē audīvistī?', 'Ha! He might be better at it. But what did you really hear?'] },
        ],
      },
      next: 'iocus',
    },
    iocus: {
      say: ['Vae... In Britanniā cum eō pugnāvī. Semper iocōsus erat. Prope mortem dīxit: “Vae, putō deus fīō.”', 'Oh dear… I fought with him in Britain. He always liked a joke. Near the end he said: “Oh dear, I think I’m becoming a god.”'],
      listen: true,
      task: 'Dead emperors were declared gods. What did Vespasian say when he was dying?',
      step: {
        type: 'choice',
        options: [
          { la: 'Vae, putō deus fīō.', en: 'Oh dear, I think I’m becoming a god.', correct: true },
          { la: 'Pecūnia nōn olet.', en: 'Money doesn’t smell.', react: ['Hoc quoque dīxit! Sed nōn prope mortem.', 'He said that too! But not when he was dying.'] },
          { la: 'Fēlīciter!', en: 'Congratulations!', react: ['Fēlīciter? Mortuus est, nōn fēlīx!', 'Congratulations? He’s dead, not lucky!'] },
        ],
      },
      next: 'deus',
    },
    deus: {
      say: ['Nunc deus est. Deus bonus, crēdō. Et iocōsus.', 'Now he is a god. A good god, I think. And a funny one.'],
      task: 'Avus pours a little wine on the household altar, for Vespasian.',
      next: 'end',
    },
  },
};
