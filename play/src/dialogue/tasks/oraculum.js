// Gradus II · The begging priests of the Syrian goddess have one oracle that
// fits every question (Apuleius 9.8). Then a temple attendant arrives with
// the aedile: a golden cup is missing, and the priests protest too much.

export default {
  id: 'oraculum',
  title: 'Dea Syria',
  npc: 'philebus',
  npcName: { la: 'Philēbus', en: 'priest of the Syrian goddess' },
  backdrop: 'street',
  start: 'roga',
  reward: { flag: 'caughtPriests', toast: { icon: '🏆', text: 'Caught with the cup! The aedile arrests the priests.' } },
  nodes: {
    roga: {
      say: ['Venī, venī! Ōrāculum habēmus! Dea Syria omnia scit. Quid rogās?', 'Come, come! We have an oracle! The Syrian goddess knows everything. What do you ask?'],
      mood: 'happy',
      task: 'Ask the oracle a question, any question.',
      step: {
        type: 'choice',
        options: [
          { la: 'Ubi est amīcus meus?', en: 'Where is my friend?', correct: true },
          { la: 'Eritne mihi pecūnia?', en: 'Will I have money?', correct: true },
          { la: 'Pluetne crās?', en: 'Will it rain tomorrow?', correct: true },
          { la: 'Ōrāculum falsum est!', en: 'The oracle is fake!', react: ['Falsum?! Dea tē audit! Cavē!', 'Fake?! The goddess can hear you! Watch out!'] },
        ],
      },
      next: 'responsum',
    },
    responsum: {
      say: ['Ideō coniūnctī terram prōscindunt bovēs, ut in futūrum laeta germinent sāta.', 'Yoked oxen plough the earth so that the seeds may sprout happily in the future.'],
      listen: true,
      task: 'The oracle answers in very grand Latin. What is it about?',
      step: {
        type: 'choice',
        options: [
          { la: 'Dē bovibus et terrā.', en: 'About oxen and earth.', correct: true },
          { la: 'Dē amīcō meō.', en: 'About my friend.', react: ['Ita! ... fortasse. Ōrāculum dē omnibus dīcit!', 'Yes! … perhaps. The oracle is about everything!'] },
          { la: 'Dē pecūniā.', en: 'About money.', react: ['Pecūnia? Ita, ita! Dā nōbīs pecūniam!', 'Money? Yes, yes! Give us money!'] },
        ],
      },
      next: 'fur',
    },
    fur: {
      say: ['Vidēs? Dea omnia scit! Nunc dā nōbīs ūnum assem!', 'You see? The goddess knows everything! Now give us one as!'],
      mood: 'happy',
      narrate: 'A temple attendant, an aedituus, comes running up the street, red in the face, with the aedile and his men behind him. He points at the priests and shouts: “Calix aureus ē templō abest! Sacerdōtēs fūrēs sunt!” (A golden cup is missing from the temple! The priests are thieves!) Everyone turns to look at Philebus.',
      task: 'Ask the priests if they have the cup.',
      step: {
        type: 'choice',
        options: [
          { la: 'Habētisne calicem?', en: 'Have you got the cup?', correct: true },
          { la: 'Ego calicem habeō.', en: 'I have the cup.', react: ['Tū? Ecce fūr! Capite illum! ... Aedīlis nōn rīdet.', 'You? There’s the thief! Seize him! … The aedile isn’t laughing.'] },
          { la: 'Ōrāculum rogā!', en: 'Ask the oracle!', react: ['Ita! Ideō coniūnctī terram... Aedituus: “Tacē!”', 'Yes! Yoked oxen plough the… The attendant: “Shut up!”'] },
        ],
      },
      adv: {
        task: 'Ask the priests, all of them, whether they have the golden cup.',
        step: {
          type: 'choice',
          options: [
            { la: 'Sacerdōtēs, habētisne calicem aureum?', en: 'Priests, have you got the golden cup?', correct: true },
            { la: 'Sacerdōtēs, habēsne calicem aureum?', en: 'Priests, have you (one of you) got the golden cup?', react: ['Habēs? Nōs multī sumus, {AMICE}! Sed... calicem nōn habēmus!', 'Have YOU? There are lots of us, my friend! But… we don’t have a cup!'] },
            { la: 'Sacerdōtēs, ubi est templum?', en: 'Priests, where is the temple?', react: ['Templum? Ibi est! ... Cūr omnēs mē spectant?', 'The temple? Over there! … Why is everyone looking at me?'] },
          ],
        },
      },
      next: 'calix',
    },
    calix: {
      say: ['Calix? Nōs calicem nōn habēmus! Nōn in carrō est! Nōn sub carrō est!', 'A cup? We don’t have a cup! It isn’t in the cart! It isn’t under the cart!'],
      mood: 'confused',
      task: 'The priest protests a little too much. You saw something gold glint under the cart. Tell the attendant where the cup is.',
      step: {
        type: 'choice',
        options: [
          { la: 'Sub carrō est!', en: 'It’s under the cart!', correct: true },
          { la: 'In carrō est!', en: 'It’s in the cart!', react: ['Aedituus in carrum spectat: nihil. “Ubi?” Sed sub carrō aliquid aureum est...', 'The attendant looks in the cart: nothing. “Where?” But under the cart there is something gold…'] },
          { la: 'In asinō est!', en: 'It’s on the donkey!', react: ['Asinus: “Ō! Ō!”', 'The donkey brays, deeply offended.'] },
          { la: 'In templō est.', en: 'It’s in the temple.', react: ['Aedituus: “Nōn in templō est! Abest!”', 'The attendant: “It’s not in the temple! It’s gone!”'] },
        ],
      },
      next: 'end',
    },
  },
};
