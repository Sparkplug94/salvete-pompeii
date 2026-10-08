// Gradus II side quest · Primus and the rental notice. Real: CIL IV 138, the
// notice for the Arriana Polliana block of Gnaeus Alleius Nigidius Maius:
// shops with their upper rooms, fine flats and a house, "ex k. Iulis
// primis" (from the next 1 July); renters, see Primus, his slave. Primus's
// lines, the rent and his savings are invented.
// Dates by Kalends, the vocative, mīlle.

export default {
  id: 'primus',
  title: 'Insula Arriāna Polliāna',
  npc: 'primus',
  npcName: { la: 'Prīmus', en: 'Primus · Maius’s slave, the letting agent' },
  backdrop: 'forum',
  start: 'quaeris',
  reward: { flag: 'sqPrimusDone', toast: { icon: '🏠', text: 'No flat for you: a thousand sesterces a year. But Primus is saving up.' } },
  verum: {
    text: 'Vērum est: a painted notice offered “cenacula equestria” in the Arriana Polliana block from 1 July, and told renters to see Primus, the owner’s slave.',
    source: 'CIL IV 138 (real; on the House of Pansa, VI 6). The rent of 1,000 sesterces and Primus’s savings are invented.',
  },
  nodes: {
    quaeris: {
      say: ['Salvē! Ego Prīmus sum, servus Maiī. Titulum lēgistī? Quid quaeris?', 'Hello! I’m Primus, Maius’s slave. You’ve read the notice? What are you looking for?'],
      task: 'You want a flat upstairs: a cēnāculum. Say you are looking for one.',
      step: {
        type: 'choice',
        options: [
          { la: 'Cēnāculum quaerō.', en: 'I’m looking for a flat.', correct: true },
          { la: 'Dominum tuum quaerō.', en: 'I’m looking for your master.', react: ['Maium? Ille cum servīs et cum hominibus parvīs nōn dīcit. Ego Prīmus sum: mēcum dīc!', 'Maius? He doesn’t talk to slaves and little people. I’m Primus: talk to me!'] },
          { la: 'Thermās quaerō.', en: 'I’m looking for the baths.', react: ['Thermae in viā sunt! Hīc tabernae et cēnācula sunt, nōn aqua.', 'The baths are on the main street! Here there are shops and flats, not water.'] },
        ],
      },
      adv: {
        task: 'You want a flat upstairs (cēnāculum). Ask whether one is free (vacuum).',
        step: {
          type: 'choice',
          options: [
            { la: 'Estne cēnāculum vacuum?', en: 'Is there a flat free?', correct: true },
            { la: 'Estne dominus tuus vacuus?', en: 'Is your master free?', react: ['Dominus meus numquam vacuus est: semper pecūniam numerat!', 'My master is never free: he’s always counting his money!'] },
            { la: 'Suntne thermae vacuae?', en: 'Are the baths empty?', react: ['Thermae? In viā sunt, nōn hīc! Et numquam vacuae sunt.', 'The baths? They’re on the main street, not here! And they’re never empty.'] },
          ],
        },
      },
      next: 'quando',
    },
    quando: {
      say: ['Cēnācula nunc nōn vacua sunt. Titulum lēge: ex quō diē?', 'The flats aren’t free yet. Read the notice: from which day?'],
      task: 'The notice says EX K. IVLIS: from the Kalends (the 1st) of July.',
      step: {
        type: 'choice',
        options: [
          { la: 'Ex Kalendīs Iūliīs.', en: 'From the Kalends of July.', correct: true },
          { la: 'Ex Īdibus Iūliīs.', en: 'From the Ides of July.', react: ['Īdūs? Nōn! Titulum iterum lēge: Kalendae, nōn Īdūs!', 'The Ides? No! Read the notice again: Kalends, not Ides!'] },
          { la: 'Ex Kalendīs Iūniīs.', en: 'From the Kalends of June.', react: ['Iūniīs? Iam Iūnius est, {AMICE}! Iūliīs, Iūliīs!', 'June? It’s June already, my friend! July, July!'] },
        ],
      },
      next: 'pretium',
    },
    pretium: {
      say: ['Bene. Cēnāculum equestre est, pulchrum: mīlle sēstertiī in annum.', 'Good. It’s a flat fit for a knight, a beautiful one: a thousand sesterces a year.'],
      listen: true,
      task: 'A thousand sesterces! Your purse holds nothing like it. Tell him.',
      step: {
        type: 'choice',
        options: [
          { la: 'Nimis! Pauper sum.', en: 'Too much! I’m poor.', correct: true },
          { la: 'Mīlle dō!', en: 'I give a thousand!', react: ['Mīlle? Ostende pecūniam! ... Hahae. Nōn habēs.', 'A thousand? Show me the money! … Ha. You haven’t got it.'] },
          { la: 'Cēnāculum emō!', en: 'I’ll buy the flat!', react: ['Emis? Nōn vēndimus! Et mīlle nōn habēs.', 'Buy it? We don’t sell! And you haven’t got a thousand.'] },
        ],
      },
      next: 'libertas',
    },
    libertas: {
      say: ['Ita. Et ego pauper sum: servus sum. Sed pecūniam meam colligō. Ōlim lībertus erō, et cēnāculum meum habēbō!', 'Yes. And I’m poor too: I’m a slave. But I’m collecting my own money. One day I’ll be a freedman, and I’ll have a flat of my own!'],
      mood: 'happy',
      task: 'Primus is saving his own money (his pecūlium) to buy his freedom. Wish him luck. Names in -us have the vocative -e.',
      step: {
        type: 'choice',
        options: [
          { la: 'Fēlīciter, Prīme!', en: 'Good luck, Primus!', correct: true },
          { la: 'Fēlīciter, Prīmus!', en: 'Good luck, Primus! (nominative)', react: ['“Prīme!” Vocātīvus, {AMICE}! Sed grātiās.', '“Prīme!” Vocative, my friend! But thank you.'] },
          { la: 'Ego tē emō!', en: 'I’ll buy you!', react: ['Mē? Nōn! Ego mē emam, cum pecūniā meā!', 'Me? No! I’ll buy myself, with my own money!'] },
        ],
      },
      next: 'end',
    },
  },
};
