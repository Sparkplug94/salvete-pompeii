// Gradus II side quest · The auction-day boy (design doc §XIII: Apuleius's
// boy who torments the donkey becomes a boy who dresses Lucius in hats and
// sells rides on him, Met. 7.17–28). Before the sale he walks Lucius round
// the Forum in a hat, a ride for one as. The boy and his hats are invented;
// the pilleus, the felt cap of a freed slave, is real.

export default {
  id: 'pilleus',
  title: 'Pilleus',
  npc: 'puerPilleus',
  npcName: { la: 'Puer', en: 'a boy with a basket of hats' },
  backdrop: 'forum',
  start: 'vectura',
  reward: { flag: 'sqPilleusDone', toast: { icon: '🧢', text: 'One ride round the Forum on your best friend, in a freedman’s cap. He enjoyed the cap, at least.' } },
  verum: {
    text: 'Vērum est: the pilleus, a felt cap, was what a slave put on when freed; Roman coins even show it as the sign of liberty. In Apuleius’s novel a cruel boy torments the donkey; here he just has too many hats.',
    source: 'Apuleius, Metamorphoses 7.17–28; the pilleus: Livy 24.16 (freed slave-soldiers in caps) and Brutus’s “Ides of March” coin (RRC 508/3). The boy and his hats are invented.',
  },
  nodes: {
    vectura: {
      say: ['Vectūra! Vectūra in asinō! Ūnus as! Et asinus pilleum gerit!', 'Rides! Rides on the donkey! One as! And the donkey wears a hat!'],
      narrate: 'Lucius stands on the auction block in a straw sun hat. Until the sale starts, the auctioneer’s boy is selling rides on him: down off the block, once round the Forum and back. Lucius looks at you from under the brim.',
      task: 'Tell the boy he’s your friend: “This donkey is my friend.”',
      step: {
        type: 'choice',
        options: [
          { la: 'Hic asinus amīcus meus est.', en: 'This donkey is my friend.', correct: true },
          { la: 'Hic asinus amīcus tuus est.', en: 'This donkey is your friend.', react: ['Meus? Ita! Omnēs asinī amīcī meī sunt!', 'Mine? Yes! All donkeys are my friends!'] },
          { la: 'Hic asinus meus est.', en: 'This donkey is mine.', react: ['Tuus? Nōn! Praecōnis est. Hodiē eum vēndit.', 'Yours? No! He’s the auctioneer’s. He’s selling him today.'] },
        ],
      },
      next: 'pilleus',
    },
    pilleus: {
      say: ['Amīcus tuus? Euge! Ergo vectūra tibi placēbit! Sed prīmum: quem pilleum vīs?', 'Your friend? Hooray! Then you’ll like the ride! But first: which hat do you want?'],
      narrate: 'He holds up his basket: a straw sun hat (petasus), a soldier’s helmet (galea), and a soft felt cap (pilleus).',
      task: 'Ask for the felt cap: what you want goes in the accusative.',
      step: {
        type: 'choice',
        options: [
          { la: 'Pilleum volō.', en: 'I want the felt cap.', correct: true },
          { la: 'Pilleus volō.', en: 'The felt cap wants. (nominative)', react: ['Pilleus vult? Pilleī nihil volunt! Tū vīs: pilleum!', 'The cap wants? Caps don’t want anything! You want: pilleum!'] },
          { la: 'Galeam volō.', en: 'I want the helmet.', react: ['Galeam? Asinus caput suum quassat. Nōn vult!', 'The helmet? The donkey shakes his head. He doesn’t want it!'] },
        ],
      },
      next: 'solve',
    },
    solve: {
      say: ['Pilleus! Spectā asinum: rīdet! Ūnus as, quaesō.', 'The felt cap! Look at the donkey: he’s smiling! One as, please.'],
      listen: true,
      task: 'Pay the boy.',
      step: { type: 'pay', price: 1, tooMuch: ['Nimis! Ūnus as tantum!', 'Too much! Just one as!'], tooLittle: ['Ūnus as!', 'One as!'] },
      next: 'equitas',
    },
    equitas: {
      say: ['Ascende! ... Ecce, equitās!', 'Climb on! … There you go, you’re riding!'],
      mood: 'happy',
      task: 'Once round the Forum on Lucius, who wears his freedman’s cap like a crown. The boy runs alongside, shouting about the price of rides.',
      next: 'end',
    },
  },
};
