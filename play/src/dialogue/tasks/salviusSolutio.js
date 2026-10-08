// Gradus II · Mārcus philosophus (INVENTED), 3: paying Diodorus's tab at
// Salvius's, out of Marcus's purse. Asses into sesterces (four to one), and
// counting out sixty.

export default {
  id: 'salvius_solutio',
  title: 'Tabula Diodōrī',
  npc: 'salvius',
  npcName: { la: 'Salvius', en: 'Salvius · landlord' },
  backdrop: 'taberna',
  start: 'sestertii',
  reward: { flag: 'paidSalvius', toast: { icon: '🪙', text: 'Salvius is paid. Now Hedone’s tab, next door.' } },
  nodes: {
    sestertii: {
      say: ['Tabulam Diodōrī solvis? Vērē? Ō diēs fēlīx! Sexāgintā assēs... quot sēstertiī sunt?', 'You’re paying Diodorus’s tab? Really? Oh happy day! Sixty asses… how many sesterces is that?'],
      mood: 'happy',
      task: 'A sestertius is four asses. Sixty asses is how many sesterces?',
      step: {
        type: 'choice',
        options: [
          { la: 'Quīndecim sēstertiī.', en: 'Fifteen sesterces.', correct: true },
          { la: 'Sexāgintā sēstertiī.', en: 'Sixty sesterces.', react: ['Sexāgintā sēstertiī? Optimē! Dā mihi! ... Nōn? Ō. Quater minus est.', 'Sixty sesterces? Excellent! Give them here! … No? Oh. It’s four times less.'] },
          { la: 'Vīgintī quattuor sēstertiī.', en: 'Twenty-four sesterces.', react: ['Vīgintī quattuor? Illud Hedonēs est, nōn meum!', 'Twenty-four? That’s Hedone’s number, not mine!'] },
        ],
      },
      next: 'solve',
    },
    solve: {
      say: ['Rēctē: quīndecim sēstertiī. Sexāgintā assēs, quaesō.', 'Right: fifteen sesterces. Sixty asses, please.'],
      listen: true,
      task: 'Pay sixty asses out of Marcus’s purse.',
      step: { type: 'pay', price: 60, words: ['sexaginta', 'as'], tooMuch: ['Nimis! Hodiē fēlīx sum, sed nōn fūr.', 'Too much! I’m happy today, but I’m no thief.'], tooLittle: ['Nōn satis! Sexāgintā!', 'Not enough! Sixty!'] },
      next: 'gratias',
    },
    gratias: {
      say: ['Grātiās! Hoc numquam vīdī: Diodōrus solvit! ... Nōn ipse, sed solvit.', 'Thank you! I’ve never seen this: Diodorus paid! … Not him, but he paid.'],
      mood: 'happy',
      task: 'Salvius rubs out the charcoal on the wall with great ceremony. The tavern applauds.',
      next: 'end',
    },
  },
};
