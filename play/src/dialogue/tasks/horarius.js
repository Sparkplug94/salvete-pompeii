// Gradus II side quest · The sundial keeper at the Stabian Baths: a slave
// whose job is to read the sundial and call out the hour (as Trimalchio's
// trumpeter does in Petronius, Satyricon 26). The sundial is real (in the
// baths' exercise yard, with an Oscan inscription); he is invented.
// Ordinals, Roman hours (hōra prīma … duodecima), summer and winter hours.

export default {
  id: 'horarius',
  title: 'Quota hōra est?',
  npc: 'horarius',
  npcName: { la: 'Hōrārius', en: 'the slave who calls the hours' },
  backdrop: 'forum',
  start: 'hora',
  reward: { flag: 'sqHoraDone', toast: { icon: '☀️', text: 'Hōra sexta: midday. Time for lunch, says your belly.' } },
  verum: {
    text: 'Vērum est: Romans cut every day into twelve hours, sunrise to sunset, so a summer hour was longer than a winter one. The Stabian Baths had a sundial, and in a lost comedy of Plautus a hungry man curses whoever invented hours: before, his belly was his clock.',
    source: 'The sundial: Stabian Baths, Pompeii, with an Oscan inscription naming the quaestor Maras Atinius. Plautus, quoted by Gellius, Attic Nights 3.3.5. The hour-caller is invented, after Petronius, Satyricon 26.',
  },
  nodes: {
    hora: {
      say: ['Salvē! Ego hōrās nūntiō. Spectā sōlārium: umbra in sextā līneā est. Quota hōra est?', 'Hello! I call the hours. Look at the sundial: the shadow is on the sixth line. What hour is it?'],
      task: 'The shadow is on the sixth line: the sixth hour, hōra sexta (midday). The hour is an ordinal: sexta, not sex.',
      step: {
        type: 'choice',
        options: [
          { la: 'Hōra sexta est.', en: 'It is the sixth hour.', correct: true },
          { la: 'Hōra sex est.', en: 'It is hour six.', react: ['“Sex”? Sex hōrae sunt multae hōrae! Hōra “sexta” est.', '“Six”? Six hours is a lot of hours! It’s the “sixth” hour.'] },
          { la: 'Hōra cēnae est!', en: 'It’s dinner time!', react: ['Cēna? Nōndum! Venter tuus sōlārium nōn est.', 'Dinner? Not yet! Your belly is not a sundial.'] },
        ],
      },
      adv: {
        say: ['Salvē! Ego hōrās nūntiō: sine mē nēmō hōram scit! Spectā sōlārium: quota hōra est?', 'Hello! I call the hours: without me nobody knows the time! Look at the sundial: what hour is it?'],
        task: 'The shadow lies on the seventh line: the seventh hour, early afternoon.',
        step: {
          type: 'choice',
          options: [
            { la: 'Hōra septima est.', en: 'It is the seventh hour.', correct: true },
            { la: 'Hōra septem est.', en: 'It is hour seven.', react: ['“Septem”? Hōra “septima” est, nōn “septem”!', '“Seven”? It’s the “seventh” hour, not “seven”!'] },
            { la: 'Hōra cēnae est!', en: 'It’s dinner time!', react: ['Cēna? Nōndum! Venter tuus sōlārium nōn est.', 'Dinner? Not yet! Your belly is not a sundial.'] },
          ],
        },
      },
      next: 'nox',
    },
    nox: {
      say: ['Bene! Diēs semper duodecim hōrās habet, ab hōrā prīmā ad hōram duodecimam. Et nox? Quot hōrās habet nox?', 'Good! The day always has twelve hours, from the first hour to the twelfth. And the night? How many hours does the night have?'],
      task: 'The night has twelve hours too.',
      step: {
        type: 'choice',
        options: [
          { la: 'Duodecim.', en: 'Twelve.', correct: true },
          { la: 'Nūllās: nocte omnēs dormiunt.', en: 'None: at night everyone sleeps.', react: ['Omnēs? Nōn Lūcius! ... Nox duodecim hōrās habet, sed nocte sōlārium nihil dīcit.', 'Everyone? Not Lucius! … The night has twelve hours, but at night the sundial says nothing.'] },
          { la: 'Vīgintī quattuor.', en: 'Twenty-four.', react: ['Vīgintī quattuor? Nōn! Nox duodecim hōrās habet, et diēs duodecim.', 'Twenty-four? No! The night has twelve hours, and the day twelve.'] },
        ],
      },
      next: 'aestas',
    },
    aestas: {
      say: ['Optimē. Sed aestāte hōrae longae sunt, hieme brevēs. Nunc Iūnius est: hōra longa est an brevis?', 'Excellent. But in summer the hours are long, in winter short. Now it’s June: is an hour long or short?'],
      task: 'June is summer: twelve hours between a long sunrise and sunset, so each hour is long (about 75 of our minutes).',
      step: {
        type: 'choice',
        options: [
          { la: 'Longa: aestās est.', en: 'Long: it’s summer.', correct: true },
          { la: 'Brevis: hiems est.', en: 'Short: it’s winter.', react: ['Hiems? Iūnius est, {AMICE}! Spectā sōlem!', 'Winter? It’s June, my friend! Look at the sun!'] },
          { la: 'Hōrae semper longae sunt.', en: 'Hours are always long.', react: ['Tibi, fortasse: tū labōrāre nōn amās!', 'To you, perhaps: you don’t like working!'] },
        ],
      },
      next: 'clamo',
    },
    clamo: {
      say: ['Bene! Nunc clāmō: hōra sexta est! Hōra sexta!', 'Good! Now I shout it: it’s the sixth hour! The sixth hour!'],
      mood: 'happy',
      task: 'He shouts it across the baths. Somewhere a bather groans: “Ō, illum deī perdant, quī prīmus hōrās invēnit!”',
      next: 'end',
    },
  },
};
