// Gradus II · Mārcus philosophus (INVENTED), 2: Ubi est Diodōrus? at Hedone's
// bar. Ubi?, describing a man (senex, barba, virga), the genitive (tabula
// Diodōrī), and her prices: the real price list painted by her bar says an
// as buys wine, two buy better, four buy Falernian (CIL IV 1679, REAL; the
// conversation is invented).

export default {
  id: 'hedone',
  title: 'Ubi est Diodōrus?',
  npc: 'hedone',
  npcName: { la: 'Hedonē', en: 'Hedone · barkeeper' },
  backdrop: 'taberna',
  start: 'ubi',
  reward: { flag: 'tabHedone', toast: { icon: '🧾', text: 'Diodorus’s tab at Hedone’s: six cups of Falernian, 24 asses. He drinks at Salvius’s now.' } },
  nodes: {
    ubi: {
      say: ['Salvē! Hīc ūnō asse bibis. Duōbus assibus vīnum melius bibis. Quattuor assibus Falernum! Quid vīs?', 'Hello! Here you drink for one as. For two asses you drink better wine. For four asses, Falernian! What would you like?'],
      mood: 'happy',
      task: 'You’re not here to drink. Ask her where Diodorus is.',
      step: {
        type: 'choice',
        options: [
          { la: 'Ubi est Diodōrus?', en: 'Where is Diodorus?', correct: true },
          { la: 'Quis est Diodōrus?', en: 'Who is Diodorus?', react: ['Tū mē rogās? Tū eum quaeris, nōn ego!', 'You’re asking me? You’re the one looking for him!'] },
          { la: 'Ubi est vīnum?', en: 'Where is the wine?', react: ['Hīc! Ubīque! In caupōnā sumus. Sed quid vērē quaeris?', 'Here! Everywhere! We’re in a bar. But what are you really looking for?'] },
        ],
      },
      next: 'qualis',
    },
    qualis: {
      say: ['Diodōrus? Multī senēs hīc bibunt, et nōmina nōn rogō. Quālis est?', 'Diodorus? Lots of old men drink here, and I don’t ask their names. What does he look like?'],
      mood: 'confused',
      task: 'Marcus said he was an old schoolmaster. Describe him: an old man, with a long beard and a rod. (cum + ablative)',
      step: {
        type: 'choice',
        options: [
          { la: 'Senex est, cum barbā longā et virgā.', en: 'He’s an old man, with a long beard and a rod.', correct: true },
          { la: 'Iuvenis est, sine barbā.', en: 'He’s a young man, with no beard.', react: ['Iuvenis sine barbā? Ille nōn magister est. Ille fīlius meus est!', 'A young man with no beard? That’s not a schoolmaster. That’s my son!'] },
          { la: 'Senex est, cum rosā et asinō.', en: 'He’s an old man, with a rose and a donkey.', react: ['Cum asinō? Asinī hīc nōn bibunt... nōn saepe.', 'With a donkey? Donkeys don’t drink here… not often.'] },
        ],
      },
      adv: {
        task: 'Describe him: an old man, with a long beard, who always carries a rod.',
        step: {
          type: 'choice',
          options: [
            { la: 'Senex est barbā longā, quī semper virgam portat.', en: 'He’s an old man with a long beard, who always carries a rod.', correct: true },
            { la: 'Senex est barbā longā, quae semper virgam portat.', en: 'He’s an old man with a long beard, which always carries a rod.', react: ['Barba virgam portat? Mīra barba!', 'The beard carries a rod? What a beard!'] },
            { la: 'Iuvenis est sine barbā, quī numquam bibit.', en: 'He’s a young man without a beard, who never drinks.', react: ['Numquam bibit? Hīc nēmō est sine vīnō!', 'Never drinks? Nobody here is without wine!'] },
          ],
        },
      },
      next: 'tabula',
    },
    tabula: {
      say: ['Ā! “Magister”! Ille senex hīc Falernum bibēbat, et numquam solvēbat! Ecce tabula eius.', 'Ah! “The Schoolmaster”! That old man used to drink Falernian here, and he never paid! Here’s his tab.'],
      mood: 'annoyed',
      task: 'She slaps a wax tablet on the counter. Whose tab is it? The owner goes in the genitive.',
      step: {
        type: 'choice',
        options: [
          { la: 'Haec est tabula Diodōrī.', en: 'This is Diodorus’s tab.', correct: true },
          { la: 'Haec est tabula Diodōrus.', en: 'This tab is Diodorus.', react: ['Tabula Diodōrus est? Tabula nōn bibit!', 'The tab is Diodorus? A tab doesn’t drink!'] },
          { la: 'Haec est tabula Hedonēs.', en: 'This is Hedone’s tab.', react: ['Mea? Ego solvere dēbeō? Numquam!', 'Mine? I’m supposed to pay it? Never!'] },
        ],
      },
      next: 'quot',
    },
    quot: {
      say: ['Lege! Sex pōcula Falernī. Falernum quattuor assibus est. Quot assēs dēbet?', 'Read it! Six cups of Falernian. Falernian is four asses. How many asses does he owe?'],
      task: 'Six cups at four asses each.',
      step: {
        type: 'choice',
        options: [
          { la: 'Vīgintī quattuor assēs.', en: 'Twenty-four asses.', correct: true },
          { la: 'Decem assēs.', en: 'Ten asses.', react: ['Decem? Numerāre nōn potes? Sīcut Diodōrus!', 'Ten? Can’t you count? Just like Diodorus!'] },
          { la: 'Sex assēs.', en: 'Six asses.', react: ['Sex? Falernum aqua nōn est!', 'Six? Falernian isn’t water!'] },
        ],
      },
      next: 'salvius',
    },
    salvius: {
      say: ['Nunc apud Salvium bibit, in caupōnā proximā. Dīc eī: Hedonē exspectat!', 'He drinks at Salvius’s now, in the tavern next door. Tell him: Hedone is waiting!'],
      mood: 'annoyed',
      listen: true,
      task: 'Where does he drink now?',
      step: {
        type: 'choice',
        options: [
          { la: 'Apud Salvium, in caupōnā proximā.', en: 'At Salvius’s, in the tavern next door.', correct: true },
          { la: 'Apud Hedonēn, hīc.', en: 'At Hedone’s, here.', react: ['Hīc? Nōn iam! Hīc nōn bibit, quia nōn solvit.', 'Here? Not any more! He doesn’t drink here, because he doesn’t pay.'] },
          { la: 'In forō, cum praecōne.', en: 'In the Forum, with the crier.', react: ['Cum praecōne? Ille nōn bibit; ille clāmat.', 'With the crier? He doesn’t drink; he shouts.'] },
        ],
      },
      next: 'end',
    },
  },
};
