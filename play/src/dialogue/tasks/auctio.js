// Gradus II · The auction in the Forum: bid in sesterces against the begging
// priests of the Syrian goddess. Numbers to forty.
// Two versions, picked by the Forum script from your purse: with less than
// 25 sesterces you lose (auctio); with more you win (auctio_dives), and the
// priests get him anyway (miraculum.js). Both end with flag auctionDone.

const decem = {
  say: ['Asinus validus! Aurēs magnās habet! Quis emit? Decem sēstertiī!', 'A strong donkey! He has big ears! Who will buy? Ten sesterces!'],
  mood: 'happy',
  task: 'Bid more: “I give twelve.” Dō + the number.',
  step: {
    type: 'choice',
    options: [
      { la: 'Duodecim dō!', en: 'I give twelve!', correct: true },
      { la: 'Decem dō!', en: 'I give ten!', react: ['Decem iam dīxī! Plūs, plūs!', 'I already said ten! More, more!'] },
      { la: 'Asinum emō!', en: 'I buy the donkey!', react: ['Bene! Sed quantī?', 'Good! But for how much?'] },
    ],
  },
  next: 'viginti',
};
const sacerdos = ['Duodecim! ... Quid? Sacerdōs dīcit: vīgintī! Dea Syria asinum vult! Et tū?', 'Twelve! … What? The priest says twenty! The Syrian goddess wants the donkey! And you?'];

export default {
  id: 'auctio',
  title: 'Quis emit asinum?',
  npc: 'praeco',
  npcName: { la: 'Praecō', en: 'the auctioneer' },
  backdrop: 'forum',
  start: 'decem',
  reward: { flag: 'auctionDone', toast: { icon: '🔨', text: 'Sold for twenty sesterces, to the priests of the Syrian goddess.' } },
  nodes: {
    decem,
    viginti: {
      say: sacerdos,
      task: 'You don’t have more than twenty sesterces. Say so.',
      step: {
        type: 'choice',
        options: [
          { la: 'Nōn possum. Quīndecim tantum habeō.', en: 'I can’t. I only have fifteen.', correct: true },
          { la: 'Trīgintā dō!', en: 'I give thirty!', react: ['Trīgintā? Ostende pecūniam!', 'Thirty? Show me the money!'] },
          { la: 'Dea Syria asinum nōn vult!', en: 'The Syrian goddess doesn’t want the donkey!', react: ['Dea tibi dīxit? Hahae!', 'The goddess told you, did she? Ha!'] },
        ],
      },
      next: 'venditus',
    },
    venditus: {
      say: ['Vīgintī... semel, bis, ter... Vēnditus! Asinus sacerdōtibus Deae Syriae!', 'Twenty… going once, twice, three times… Sold! The donkey to the priests of the Syrian goddess!'],
      task: 'The hammer comes down.',
      next: 'end',
    },
  },
};

export const auctioDives = {
  id: 'auctio_dives',
  title: 'Quis emit asinum?',
  npc: 'praeco',
  npcName: { la: 'Praecō', en: 'the auctioneer' },
  backdrop: 'forum',
  start: 'decem',
  reward: { flag: 'wonAuction', toast: { icon: '🔨', text: 'Sold, to you! Lucius is yours again.' } },
  nodes: {
    decem,
    viginti: {
      say: sacerdos,
      task: 'Your purse is heavy (the fullery paid well). Outbid him: twenty-five is vīgintī quīnque.',
      step: {
        type: 'choice',
        options: [
          { la: 'Vīgintī quīnque dō!', en: 'I give twenty-five!', correct: true },
          { la: 'Vīgintī dō!', en: 'I give twenty!', react: ['Vīgintī iam dīxit sacerdōs! Plūs!', 'The priest already said twenty! More!'] },
          { la: 'Quīndecim dō!', en: 'I give fifteen!', react: ['Quīndecim? Retrō ambulās, {AMICE}!', 'Fifteen? You’re walking backwards, my friend!'] },
        ],
      },
      next: 'solve',
    },
    solve: {
      say: ['Vīgintī quīnque... semel, bis, ter... Vēnditus! Tibi! Centum assēs, quaesō.', 'Twenty-five… going once, twice, three times… Sold! To you! A hundred asses, please.'],
      listen: true,
      task: 'Pay: twenty-five sesterces is a hundred asses.',
      step: { type: 'pay', price: 100, tooMuch: ['Nimis! Hodiē fēlīx sum, sed nōn stultus.', 'Too much! I’m happy today, but not stupid.'], tooLittle: ['Nōn satis! Centum!', 'Not enough! A hundred!'] },
      next: 'tuus',
    },
    tuus: {
      say: ['Asinus tuus est! Ecce tabula. Fēlīciter!', 'The donkey is yours! Here’s the bill of sale. Congratulations!'],
      mood: 'happy',
      task: 'He hands you a little wax tablet, the bill of sale, and Lucius’s rope. Behind him, the priests of the Syrian goddess are whispering to each other.',
      next: 'end',
    },
  },
};
