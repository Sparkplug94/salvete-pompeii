// Gradus II · Mārcus philosophus (INVENTED), 3: Magister ēbrius. Diodorus,
// retired and drinking, sees his worst pupil and refuses: he has sworn never
// to teach again, least of all Marcus. The vocative (Diodōre), and the
// running joke: Sextus answers, and Marcus gets the praise.

export default {
  id: 'diodorus',
  title: 'Magister ēbrius',
  npc: 'diodorus',
  npcName: { la: 'Diodōrus', en: 'Diodorus · a retired schoolmaster' },
  backdrop: 'taberna',
  start: 'salve',
  reward: { flag: 'diodorusRefused', toast: { icon: '🍷', text: 'Diodorus won’t teach, least of all Marcus. And he won’t talk to the family. Iulia has a look in her eye.' } },
  nodes: {
    salve: {
      say: ['Quis mē vexat? Bibō. Abī!', 'Who’s bothering me? I’m drinking. Go away!'],
      mood: 'annoyed',
      task: 'Greet him politely, by name. Calling someone: the vocative. Diodōrus → ?',
      step: {
        type: 'choice',
        options: [
          { la: 'Salvē, Diodōre!', en: 'Hello, Diodorus! (vocative)', correct: true },
          { la: 'Salvē, Diodōrus!', en: 'Hello, Diodorus! (nominative)', react: ['Diodōrus? Nōminātīvus! Etiam in caupōnā discipulī errant. Vae!', 'Diodorus? The nominative! Even in a tavern, pupils make mistakes. Woe!'] },
          { la: 'Salvē, Diodōrī!', en: 'Hello, of Diodorus! (genitive)', react: ['Diodōrī? Cuius? Meī? Genetīvus est, asine!', 'Of Diodorus? Whose? Mine? That’s the genitive, you donkey!'] },
        ],
      },
      next: 'marce',
    },
    marce: {
      narrate: 'He looks past you, and his cup stops halfway to his mouth. Marcus has come up behind you, smiling his famous smile, with Iulia and Sextus at his shoulder.',
      say: ['Mārce?! Mārcus! Callidus puer... nunc callidus vir. Quid vīs? Prīmum respondē: quid est philosophia?', 'Marcus?! Marcus! A sly boy… now a sly man. What do you want? Answer me first: what is philosophy?'],
      mood: 'confused',
      task: 'Marcus opens his mouth. Nothing comes out. Behind him, very quietly, Sextus says: “Amor sapientiae.” Diodorus beams at Marcus: “Rēctē, Mārce!” Who really answered?',
      step: {
        type: 'choice',
        options: [
          { la: 'Sextus.', en: 'Sextus.', correct: true },
          { la: 'Mārcus.', en: 'Marcus.', react: ['Ita! Mārcus! Ō mīrum! ... Sextus nihil dīcit. Sextus semper nihil dīcit.', 'Yes! Marcus! How amazing! … Sextus says nothing. Sextus always says nothing.'] },
          { la: 'Iūlia.', en: 'Iulia.', react: ['Iūlia? Illa rosās amābat, nōn philosophiam. ... Iūlia tē spectat. Vae.', 'Iulia? She loved roses, not philosophy. … Iulia is looking at you. Uh-oh.'] },
        ],
      },
      next: 'iuravi',
    },
    iuravi: {
      say: ['Sed nōn doceō. Iūrāvī: numquam iterum doceō! Et Mārcum? Numquam! Et cum familiā illā nōn loquor. Tēcum tantum loquor.', 'But I don’t teach. I swore it: I never teach again! And Marcus? Never! And I don’t talk to that family. I talk only to you.'],
      mood: 'annoyed',
      listen: true,
      task: 'What has he sworn?',
      step: {
        type: 'choice',
        options: [
          { la: 'Numquam iterum docēre.', en: 'Never to teach again.', correct: true },
          { la: 'Numquam iterum bibere.', en: 'Never to drink again.', react: ['Bibere? Hahae! Numquam hoc iūrābō.', 'Drink? Ha! I’ll never swear that.'] },
          { la: 'Semper Mārcum docēre.', en: 'Always to teach Marcus.', react: ['Semper Mārcum?! Ō Iuppiter! Melius est Vesuvium ascendere.', 'Marcus, always?! Oh Jupiter! Better to climb Vesuvius.'] },
        ],
      },
      next: 'end',
    },
  },
};
