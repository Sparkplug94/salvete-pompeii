// Gradus II · Mārcus philosophus (INVENTED), 3: paying Diodorus's tab at
// Hedone's bar, and saying goodbye: the vocative of a Greek name (Hedonē).

export default {
  id: 'hedone_solutio',
  title: 'Tabula Diodōrī',
  npc: 'hedone',
  npcName: { la: 'Hedonē', en: 'Hedone · barkeeper' },
  backdrop: 'taberna',
  start: 'solvo',
  reward: { flag: 'paidHedone', toast: { icon: '🪙', text: 'Every tab is paid. Back to Salvius’s: it’s Marcus’s turn.' } },
  nodes: {
    solvo: {
      say: ['Tū iterum? Et tabulam Diodōrī habēs... et pecūniam?!', 'You again? And you’ve got Diodorus’s tab… and money?!'],
      mood: 'confused',
      task: 'Tell her what you’re doing: paying Diodorus’s tab.',
      step: {
        type: 'choice',
        options: [
          { la: 'Tabulam Diodōrī solvō.', en: 'I’m paying Diodorus’s tab.', correct: true },
          { la: 'Tabulam Hedonēs solvō.', en: 'I’m paying Hedone’s tab.', react: ['Meam tabulam? Ego mihi nihil dēbeō! Fortasse...', 'My tab? I don’t owe myself anything! I think…'] },
          { la: 'Falernum volō.', en: 'I want some Falernian.', react: ['Prīmum solve, deinde bibe! Sīcut Diodōrus numquam facit.', 'Pay first, then drink! Which is exactly what Diodorus never does.'] },
        ],
      },
      next: 'solve',
    },
    solve: {
      say: ['Mīrum! Vīgintī quattuor assēs, quaesō.', 'Amazing! Twenty-four asses, please.'],
      listen: true,
      task: 'Pay twenty-four asses out of Marcus’s purse.',
      step: { type: 'pay', price: 24, words: ['viginti', 'quattuor', 'as'], tooMuch: ['Nimis! Dā mihi quod dēbet, nōn plūs.', 'Too much! Give me what he owes, no more.'], tooLittle: ['Nōn satis! Vīgintī quattuor!', 'Not enough! Twenty-four!'] },
      next: 'vale',
    },
    vale: {
      say: ['Grātiās! Hodiē Diodōrus mihi cārus est. Crās, fortasse, iterum nōn.', 'Thank you! Today Diodorus is dear to me. Tomorrow, maybe, not again.'],
      mood: 'happy',
      task: 'Say goodbye to her. Her name is Greek, and its vocative is the same as the nominative.',
      step: {
        type: 'choice',
        options: [
          { la: 'Valē, Hedonē!', en: 'Goodbye, Hedone!', correct: true },
          { la: 'Valēte, Hedonē!', en: 'Goodbye, all of you, Hedone!', react: ['Valēte? Ūna sum! Sed fortasse duae... post Falernum.', 'Goodbye, all of you? There’s one of me! Though maybe two… after the Falernian.'] },
          { la: 'Valē, Hedonēs!', en: 'Goodbye, of Hedone!', react: ['Hedonēs? Cuius? Genetīvus est! Sīcut Diodōrus loqueris.', 'Of Hedone? Whose? That’s the genitive! You talk like Diodorus.'] },
        ],
      },
      next: 'end',
    },
  },
};
