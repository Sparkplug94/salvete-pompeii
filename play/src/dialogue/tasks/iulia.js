// Gradus II · Mārcus philosophus (INVENTED), 3: Magister ēbrius. Diodorus
// will only talk to you, so Iulia bargains through you: you carry her offers
// to his table and bring back his answers. Persuasion with sī, "your" and
// "his" tabs, and the price: every tab paid, and Marcus says it, in front of
// everyone: his old teacher was right about him.

export default {
  id: 'iulia',
  title: 'Pactum',
  npc: 'iulia',
  npcName: { la: 'Iūlia', en: 'Iulia · Marcus’s sister' },
  backdrop: 'taberna',
  start: 'offer',
  reward: { flag: 'dealStruck', toast: { icon: '🤝', text: 'The deal: Marcus pays every tab, then says it in front of everyone. Marcus gives you his purse.' } },
  nodes: {
    offer: {
      say: ['Nōbīscum nōn loquitur? Bene. Tū loquere prō nōbīs. Prīmum pecūniam offer: Mārcus dīves est.', 'He won’t talk to us? Fine. You speak for us. First offer money: Marcus is rich.'],
      task: 'Carry Iulia’s offer to Diodorus: if he teaches Marcus, Marcus will give him money. (sī + present)',
      step: {
        type: 'choice',
        options: [
          { la: 'Sī Mārcum docēs, Mārcus tibi pecūniam dat.', en: 'If you teach Marcus, Marcus gives you money.', correct: true },
          { la: 'Sī Mārcum docēs, tū Mārcō pecūniam dās.', en: 'If you teach Marcus, you give Marcus money.', react: ['Diodōrus rīdet: “Ego eī pecūniam dō? Nōn!” ... Cavē verba tua!', 'Diodorus laughs: “I give HIM money? No!” … Mind your words!'] },
          { la: 'Docē Mārcum, aut Mārcus tē necat!', en: 'Teach Marcus, or Marcus kills you!', react: ['Mārcus? Mārcus nēminem necat! Diodōrus rīdet. Et Mārcus quoque rīdet, sed timet.', 'Marcus? Marcus never killed anybody! Diodorus laughs. Marcus laughs too, but he’s scared.'] },
        ],
      },
      next: 'vinum',
    },
    vinum: {
      narrate: 'You carry it to his table. Diodorus, into his cup: “Pecūniam nōn volō. Vīnum volō. Et vīnum meum... nōndum solūtum est.” You come back. Iulia has heard every word.',
      say: ['Nōn pecūniam, sed vīnum? Ergō tabulās eius solvimus! Dīc eī: Mārcus omnēs tabulās tuās solvit.', 'Not money, but wine? Then we pay his tabs! Tell him: Marcus pays all your tabs.'],
      mood: 'happy',
      task: 'Tell Diodorus: Marcus pays all YOUR tabs. You’re talking to him, so: tuās.',
      step: {
        type: 'choice',
        options: [
          { la: 'Mārcus omnēs tabulās tuās solvit.', en: 'Marcus pays all your tabs.', correct: true },
          { la: 'Mārcus omnēs tabulās suās solvit.', en: 'Marcus pays all his own tabs.', react: ['Diodōrus: “Suās? Mārcus tabulās nōn habet. Mārcus nihil bibit; tantum loquitur.”', 'Diodorus: “His own? Marcus has no tabs. Marcus drinks nothing; he only talks.”'] },
          { la: 'Mārcus omnēs tabulās meās solvit.', en: 'Marcus pays all my tabs.', react: ['Tuās? Tū nōn bibis; Diodōrus bibit! ... Iterum.', 'Yours? You’re not the one drinking; Diodorus is! … Again.'] },
        ],
      },
      next: 'pretium',
    },
    pretium: {
      narrate: 'Diodorus listens, and smiles a slow, dreadful smile. “Bene. Et ūnum aliud. Ōlim Mārcō semper dīcēbam: ‘Piger es et nihil scīs!’ Nunc Mārcus hoc dīcet, cōram omnibus: ‘Diodōrus rēctē dīcēbat.’ Tum eum docēbō.”',
      say: ['Hoc dīxit? Ō, optimē. Mārce, audīsne? ... Mārcus pallidus est. Bene! Quid facere dēbet?', 'He said that? Oh, excellent. Marcus, do you hear? … Marcus has gone pale. Good! What does he have to do?'],
      mood: 'happy',
      listen: true,
      task: 'Sum up Diodorus’s price for Iulia.',
      step: {
        type: 'choice',
        options: [
          { la: 'Tabulās solvere et cōram omnibus dīcere: “Diodōrus rēctē dīcēbat.”', en: 'Pay the tabs and say in front of everyone: “Diodorus was right.”', correct: true },
          { la: 'Tabulās solvere et Diodōrum docēre.', en: 'Pay the tabs and teach Diodorus.', react: ['Mārcus Diodōrum docet? Quid? Quōmodo? Mārcus nihil scit!', 'Marcus teaches Diodorus? What? How? Marcus knows nothing!'] },
          { la: 'Tabulās nōn solvere et fugere.', en: 'Not pay the tabs, and run away.', react: ['Hoc Mārcus vult, nōn Diodōrus! Mārce, manē!', 'That’s what Marcus wants, not Diodorus! Marcus, stay put!'] },
        ],
      },
      next: 'crumena',
    },
    crumena: {
      say: ['Mārce, dā pecūniam tuam. Nōn tibi: amīcō nostrō. Tū numerāre nōn potes.', 'Marcus, hand over your money. Not to you: to our friend. You can’t count.'],
      mood: 'happy',
      task: 'Marcus, with a sigh, puts his purse in your hand: eighty-four asses, exactly. Sextus counted it on the boat.',
      next: 'end',
    },
  },
};
