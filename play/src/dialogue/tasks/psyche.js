// Gradus II · Psȳchē (optional, s2_psyche). With the robbers asleep, their old
// housekeeper tells Charite (and you) the story of Cupid and Psyche, short and
// in the present tense, as old women tell stories (Apuleius, Met. 4.28–6.24;
// in the novel she tells it to cheer up the kidnapped Charite). The robbers
// cry in their sleep. Ends with Venus's four tasks and a heap of grain.
// Accusatives of names (Psȳchēn, Cupīdinem, Venerem), ordinal numbers.

export default {
  id: 'psyche',
  title: 'Psȳchē',
  npc: 'anus',
  npcName: { la: 'Anus', en: 'the robbers’ old housekeeper' },
  backdrop: 'cave',
  start: 'olim',
  reward: { flag: 'psycheStory', toast: { icon: '🌾', text: 'Venus’s first task: sort a heap of grain. The robbers have a heap just like it.' } },
  leaveLine: ['Nōn audīs? Bene. Latrōnēs mē audiunt... cum dormiunt.', 'You’re not listening? Fine. The robbers listen to me… when they’re asleep.'],
  nodes: {
    olim: {
      say: ['Ōlim erat puella, Psȳchē, valdē pulchra. Venus, dea, īrāta est: “Ego pulchra sum, nōn Psȳchē!”', 'Once there was a girl, Psyche, very beautiful. Venus, the goddess, is angry: “I am the beautiful one, not Psyche!”'],
      mood: 'happy',
      narrate: 'The old woman settles down by the fire. Across the cave, Charite, who is perfectly cheerful, listens anyway.',
      task: 'Who is angry?',
      step: {
        type: 'choice',
        options: [
          { la: 'Venus īrāta est.', en: 'Venus is angry.', correct: true },
          { la: 'Psȳchē īrāta est.', en: 'Psyche is angry.', react: ['Psȳchē? Nōn! Psȳchē pulchra et laeta est. Venus īrāta est!', 'Psyche? No! Psyche is beautiful and happy. Venus is angry!'] },
          { la: 'Asinus īrātus est.', en: 'The donkey is angry.', react: ['Asinus semper īrātus est. Sed asinus in fābulā nōn est!', 'The donkey is always cross. But the donkey isn’t in the story!'] },
        ],
      },
      adv: {
        task: 'Who is angry, and why? Answer with the goddess’s name.',
        step: {
          type: 'write',
          model: 'Venus īrāta est.',
          en: 'Venus is angry.',
          react: ['Nōn! Audī iterum: quis īrāta est?', 'No! Listen again: who is angry?'],
          accept: [[
            { w: 'venus', c: 'n.nom.sg', need: 'the goddess is the subject: Venus' },
            { w: 'iratus', c: 'f.nom.sg', need: 'a goddess is feminine: īrāta' },
            { w: 'sum', c: 'v.pres.3sg', need: '“is”: est' },
          ]],
        },
      },
      next: 'cupido',
    },
    cupido: {
      say: ['Venus fīlium vocat, Cupīdinem, deum. Sed Cupīdō Psȳchēn videt... et amat!', 'Venus calls her son, Cupid, the god of love. But Cupid sees Psyche… and loves her!'],
      narrate: 'Across the cave, the robber chief sighs in his sleep: “Ō… amor…”',
      task: 'Who loves whom? The one who is loved is in the accusative.',
      step: {
        type: 'choice',
        options: [
          { la: 'Cupīdō Psȳchēn amat.', en: 'Cupid loves Psyche.', correct: true },
          { la: 'Psȳchē Venerem amat.', en: 'Psyche loves Venus.', react: ['Venerem? Venus Psȳchēn nōn amat, et Psȳchē Venerem nōn videt. Audī!', 'Venus? Venus doesn’t love Psyche, and Psyche never sees Venus. Listen!'] },
          { la: 'Venus Cupīdinem amat.', en: 'Venus loves Cupid.', react: ['Ita, Venus fīlium amat. Sed Cupīdō Psȳchēn amat: haec est fābula!', 'Yes, Venus loves her son. But Cupid loves Psyche: that’s the story!'] },
        ],
      },
      adv: {
        task: 'Who loves whom? Pick the sentence that says it. Watch the endings, not the word order.',
        step: {
          type: 'choice',
          options: [
            { la: 'Psȳchēn Cupīdō amat.', en: 'Cupid loves Psyche.', correct: true },
            { la: 'Psȳchē Cupīdinem amat.', en: 'Psyche loves Cupid.', react: ['Posteā, fortasse. Sed nunc Psȳchē Cupīdinem nōn videt!', 'Later, maybe. But right now Psyche can’t even see Cupid!'] },
            { la: 'Cupīdinem Venus amat.', en: 'Venus loves Cupid.', react: ['Ita, Venus fīlium amat. Sed Cupīdō Psȳchēn amat: haec est fābula!', 'Yes, Venus loves her son. But Cupid loves Psyche: that’s the story!'] },
          ],
        },
      },
      next: 'lucerna',
    },
    lucerna: {
      say: ['Cupīdō tantum nocte venit: “Nōlī mē spectāre!” Sed Psȳchē aliquid capit et spectat. Oleum in Cupīdinem cadit... et deus abit!', 'Cupid only comes at night: “Don’t look at me!” But Psyche picks something up and looks. Oil falls on Cupid… and the god is gone!'],
      mood: 'sad',
      narrate: 'One of the robbers is sobbing into his beard. He is still asleep.',
      task: 'What did Psyche pick up, to see him? Something with oil in it.',
      step: {
        type: 'choice',
        options: [
          { la: 'Lucernam.', en: 'A lamp.', correct: true },
          { la: 'Rosam.', en: 'A rose.', react: ['Rosam? Nōn. In fābulā nūlla rosa est. ... Cūr asinus tuus mē spectat?', 'A rose? No. There are no roses in this story. … Why is your donkey looking at me?'] },
          { la: 'Asinum.', en: 'A donkey.', react: ['Asinum?! Hahae! Asinus oleum nōn habet. ... Asinus tuus nōn rīdet.', 'A donkey?! Ha! A donkey has no oil in it. … Your donkey isn’t laughing.'] },
        ],
      },
      adv: {
        say: ['Cupīdō tantum nocte venit, et Psȳchē eum numquam videt. Ūnā nocte Psȳchē lucernam capit et spectat. Oleum in Cupīdinem cadit... et deus abit!', 'Cupid only comes at night, and Psyche never sees him. One night Psyche picks up a lamp and looks. Oil falls on Cupid… and the god is gone!'],
        task: 'Why did it go wrong? Pick what fell on Cupid.',
        step: {
          type: 'choice',
          options: [
            { la: 'Oleum ē lucernā.', en: 'Oil from the lamp.', correct: true },
            { la: 'Pluvia.', en: 'Rain.', react: ['Pluvia? In cubiculō? Nōn!', 'Rain? In a bedroom? No!'] },
            { la: 'Vīnum ē calice.', en: 'Wine from a cup.', react: ['Vīnum? Ille latrō est, nōn deus!', 'Wine? That’s a robber, not a god!'] },
          ],
        },
      },
      next: 'pensa',
    },
    pensa: {
      say: ['Psȳchē Cupīdinem quaerit et ad Venerem venit. Venus rīdet: “Quattuor pēnsa tibi dō! Prīmum: grāna. Secundum: lāna aurea. Tertium et quārtum... vidēbis!”', 'Psyche looks for Cupid and comes to Venus. Venus laughs: “I’m giving you four tasks! The first: grain. The second: golden wool. The third and the fourth… you’ll see!”'],
      mood: 'annoyed',
      narrate: 'The old woman does Venus’s voice. It is a very good Venus. A robber wakes up, says “Misera Psȳchē!”, and goes back to sleep.',
      task: 'How many tasks does Venus set?',
      step: {
        type: 'choice',
        options: [
          { la: 'Quattuor.', en: 'Four.', correct: true },
          { la: 'Centum.', en: 'A hundred.', react: ['Centum? Venus īrāta est... sed centum nōn!', 'A hundred? Venus is angry… but not a hundred!'] },
          { la: 'Nūllum.', en: 'None.', react: ['Nūllum? Tum fābula nōn longa est, et latrōnēs nōn flent!', 'None? Then the story isn’t long, and the robbers don’t cry!'] },
        ],
      },
      adv: {
        task: 'Which task comes second?',
        step: {
          type: 'choice',
          options: [
            { la: 'Secundum pēnsum: lāna aurea.', en: 'The second task: golden wool.', correct: true },
            { la: 'Secundum pēnsum: grāna.', en: 'The second task: grain.', react: ['Grāna prīma sunt! Numerā: prīmum, secundum...', 'The grain comes first! Count: first, second…'] },
            { la: 'Secundum pēnsum: vīnum.', en: 'The second task: wine.', react: ['Vīnum? Hoc est pēnsum latrōnum, nōn Psȳchēs!', 'Wine? That’s the robbers’ task, not Psyche’s!'] },
          ],
        },
      },
      next: 'acervus',
    },
    acervus: {
      say: ['Prīmum pēnsum: Venus omnia grāna miscet, magnum acervum! ... Ecce! Hīc quoque acervus est. Latrōnēs omnia miscent. Tū Psȳchē eris!', 'The first task: Venus mixes all the grain together, a big heap! … Look! There’s a heap here too. The robbers mix everything up. You’ll be Psyche!'],
      mood: 'happy',
      narrate: 'She points at a corner of the cave: a heap of grain and beans the robbers stole from a farm, all poured out together, and seven empty sacks.',
      task: 'Tell her you’ll sort it.',
      step: {
        type: 'choice',
        options: [
          { la: 'Grāna sēparābō!', en: 'I’ll sort the grain!', correct: true },
          { la: 'Grāna edam!', en: 'I’ll eat the grain!', react: ['Edēs? Tū nōn asinus es! ... Asine, nōlī!', 'You’ll eat it? You’re not a donkey! … Donkey, don’t you dare!'] },
          { la: 'Latrōnēs sēparābunt!', en: 'The robbers will sort it!', react: ['Latrōnēs? Latrōnēs dormiunt. Et latrōnēs numquam sēparant: semper miscent!', 'The robbers? The robbers are asleep. And robbers never sort: they always mix!'] },
        ],
      },
      adv: {
        task: 'Tell her, in Latin, that you’ll sort the grain.',
        step: {
          type: 'write',
          model: 'Grāna sēparābō.',
          en: 'I will sort the grain.',
          react: ['Quid? Grāna! Quid faciēs?', 'What? The grain! What will you do?'],
          accept: [[
            { w: 'granum', c: 'n.acc.pl', need: 'the grains are what you sort: grāna (accusative plural)' },
            { w: 'separo', c: 'v.fut.1sg', need: '“I will sort”: sēparābō' },
          ]],
        },
      },
      next: 'end',
    },
  },
};
