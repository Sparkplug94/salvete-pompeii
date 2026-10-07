// Gradus II side quest · The bath thief, part 2: the big man in your small
// tunic. Imperatives (redde!), the dative (tibi). Invented.

export default {
  id: 'fur_balnearius',
  title: 'Fūr balneārius',
  npc: 'furBalnearius',
  npcName: { la: 'Fūr', en: 'a big man in a small tunic' },
  backdrop: 'atrium',
  start: 'quid',
  reward: { flag: 'sqTunicaBack', toast: { icon: '👕', text: 'Your tunic is back. It has stretched a little.' } },
  verum: {
    text: 'Vērum est: thieves at the baths were notorious. Catullus calls one man “the best of the bath thieves”, and a quadrāns (a quarter of an as) was the price of a bath.',
    source: 'Catullus 33.1 (“O furum optime balneariorum”); the quadrans: Horace, Satires 1.3.137, Juvenal 6.447. The thief and the attendant are invented.',
  },
  nodes: {
    quid: {
      say: ['Quid vīs? Ego hīc ambulō... et cantō.', 'What do you want? I’m walking here… and singing.'],
      task: 'Tell him to give your tunic back. “Give back!”: redde (imperative).',
      step: {
        type: 'build',
        target: ['Redde', 'tunicam', 'meam'],
        distractors: ['Reddō', 'tunica', 'mea'],
        order: 'free',
        punct: '!',
        en: 'Give my tunic back!',
        react: ['Quid? Nōn intellegō. Clārē dīc!', 'What? I don’t understand. Say it clearly!'],
      },
      next: 'tua',
    },
    tua: {
      say: ['Tua? Haec tunica mea est!', 'Yours? This tunic is mine!'],
      mood: 'annoyed',
      task: 'Prove it: it’s far too small for him. Too small for you: tibi nimis parva.',
      step: {
        type: 'choice',
        options: [
          { la: 'Tunica tibi nimis parva est!', en: 'The tunic is far too small for you!', correct: true },
          { la: 'Tunica tua pulchra est.', en: 'Your tunic is beautiful.', react: ['Grātiās! Ergō mea est!', 'Thank you! So it’s mine!'] },
          { la: 'Tū pulcher es.', en: 'You are handsome.', react: ['Sciō! Sed tunicam nōn reddō.', 'I know! But I’m not giving the tunic back.'] },
        ],
      },
      adv: {
        task: 'Prove it: it’s too small for him, and he can’t even breathe in it (spīrāre nōn potes).',
        step: {
          type: 'choice',
          options: [
            { la: 'Tunica tibi nimis parva est: spīrāre nōn potes!', en: 'The tunic is far too small for you: you can’t breathe!', correct: true },
            { la: 'Tunica mihi nimis magna est: spīrāre nōn possum!', en: 'The tunic is far too big for me: I can’t breathe!', react: ['Tibi magna? Ergō mea est!', 'Too big for you? So it’s mine!'] },
            { la: 'Tū nimis pulcher es: spīrāre nōn possum!', en: 'You’re too handsome: I can’t breathe!', react: ['Sciō! Sed tunicam nōn reddō.', 'I know! But I’m not giving the tunic back.'] },
          ],
        },
      },
      next: 'reddit',
    },
    reddit: {
      say: ['Nimis parva? ... Ita, vērum est. Ecce tunica tua! Ego abeō.', 'Too small? … Yes, it’s true. Here’s your tunic! I’m off.'],
      mood: 'confused',
      task: 'He peels it off, hands it over, and slinks away in a towel. The bathers applaud.',
      next: 'end',
    },
  },
};
