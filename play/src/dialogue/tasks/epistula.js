// Gradus II · Mārcus philosophus (INVENTED), 1: Epistula Caesaris. On the
// quay, Marcus reads the new emperor's letter aloud, badly, and Sextus
// quietly gets every word right (and Marcus takes the credit). Greeting
// three people, reading a letter's opening formula, a date by the Kalends.
// New Latin, not Ørberg's: the Familia Romana children are a fond nod.

export default {
  id: 'epistula',
  title: 'Epistula Caesaris',
  npc: 'marcus',
  npcName: { la: 'Mārcus', en: 'Marcus · a famous philosopher' },
  backdrop: 'harbour',
  start: 'salvete',
  reward: { flag: 'readLetter', toast: { icon: '📜', text: 'A lecture before the emperor on 1 November, and a tutor to find: Diodorus.' } },
  nodes: {
    salvete: {
      say: ['Salvē! Ego sum Mārcus, philosophus Rōmānus clārissimus! Haec est soror mea, Iūlia. Et hic est... Sextus.', 'Hello! I am Marcus, the most famous Roman philosopher! This is my sister, Iulia. And this is… Sextus.'],
      mood: 'happy',
      task: 'Three people have just stepped off the boat. Greet them all at once.',
      step: {
        type: 'choice',
        options: [
          { la: 'Salvēte!', en: 'Hello, all of you!', correct: true },
          { la: 'Salvē!', en: 'Hello! (to one person)', react: ['Salvē? Ita, mihi, rēctē: ego clārissimus sum. Sed trēs sumus.', 'Hello, to one? Yes, to me, quite right: I am the famous one. But there are three of us.'] },
          { la: 'Valēte!', en: 'Goodbye, all of you!', react: ['Valēte? Iam? Modo vēnimus!', 'Goodbye? Already? We’ve only just arrived!'] },
        ],
      },
      adv: {
        task: 'Three people have just stepped off the boat. Greet them all, and say where they are: Pompēiī is plural, so “in Pompeii” is Pompēiīs.',
        step: {
          type: 'choice',
          options: [
            { la: 'Salvēte! Pompēiīs estis.', en: 'Hello, all of you! You are in Pompeii.', correct: true },
            { la: 'Salvē! Pompēiī estis.', en: 'Hello! You are Pompeii.', react: ['Nōs Pompēiī sumus? Nōn: nōs Rōmānī sumus. Et trēs sumus.', 'We are Pompeii? No: we are Romans. And there are three of us.'] },
            { la: 'Valēte! Rōmae estis.', en: 'Goodbye! You are in Rome.', react: ['Rōmae? Nauta noster errāvit?! ... Nōn, ecce Vesuvius. Et cūr “valēte”?', 'In Rome? Did our sailor get lost?! … No, there’s Vesuvius. And why “goodbye”?'] },
          ],
        },
      },
      next: 'epistula',
    },
    epistula: {
      narrate: 'Marcus unrolls a letter with a purple seal and reads it out, slowly, one finger under the words: “Titus… Caesar… Mārcum… philosophum… salūtat?” Behind him, Sextus murmurs: “Mārcō philosophō salūtem dīcit.”',
      say: ['Titus Caesar Mārcō philosophō salūtem dīcit! ... Ita, ita, hoc dīxī.', '“Titus Caesar sends greetings to Marcus the philosopher!” … Yes, yes, that’s what I said.'],
      listen: true,
      task: 'A Roman letter starts with who is writing (nominative) and who it is for (dative). Who wrote to whom?',
      step: {
        type: 'choice',
        options: [
          { la: 'Titus Mārcō scrīpsit.', en: 'Titus wrote to Marcus.', correct: true },
          { la: 'Mārcus Titō scrīpsit.', en: 'Marcus wrote to Titus.', react: ['Ego? Imperātōrī? Numquam! Ego epistulās tantum legō... lentē.', 'Me? To the emperor? Never! I only read letters… slowly.'] },
          { la: 'Sextus Mārcō scrīpsit.', en: 'Sextus wrote to Marcus.', react: ['Sextus? Sextus nihil scrībit! ... Sextus, tacē.', 'Sextus? Sextus doesn’t write anything! … Sextus, be quiet.'] },
        ],
      },
      next: 'kalendae',
    },
    kalendae: {
      narrate: 'Marcus reads on: “Kalendīs… Novem… nōnō diē?” Sextus, without looking up: “Kalendīs Novembribus.”',
      say: ['Kalendīs Novembribus Rōmae ōrātiōnem dē philosophiā habēbis. ... Ita! Hoc quoque dīxī.', '“On the Kalends of November you will give a lecture on philosophy in Rome.” … Yes! I said that too.'],
      listen: true,
      task: 'The Kalends are the first day of the month. When is the lecture?',
      step: {
        type: 'choice',
        options: [
          { la: 'Kalendīs Novembribus.', en: 'On the Kalends of November (1 November).', correct: true },
          { la: 'Īdibus Novembribus.', en: 'On the Ides of November (13 November).', react: ['Īdibus? Euge, plūs tempus! ... Sextus caput movet. Nōn: Kalendīs. Vae.', 'The Ides? Hooray, more time! … Sextus shakes his head. No: the Kalends. Oh dear.'] },
          { la: 'Hodiē.', en: 'Today.', react: ['Hodiē?! Ō mē miserum! ... Nōn, nōn. Kalendīs Novembribus. Bene.', 'Today?! Oh, poor me! … No, no. On the Kalends of November. Phew.'] },
        ],
      },
      next: 'magister',
    },
    magister: {
      narrate: 'Marcus goes pale under his tan. Iulia takes the letter out of his hands, rolls it up, and gives it back.',
      say: ['Ōrātiōnem dē philosophiā! Rōmae! Ego! ... Magistrum nostrum quaerimus, Diodōrum. Ōlim nōs docēbat. Nunc Pompēiīs habitat et vīnum bibit. Ille mē celeriter docēbit!', 'A lecture on philosophy! In Rome! Me! … We’re looking for our old teacher, Diodorus. He taught us long ago. Now he lives in Pompeii and drinks wine. He’ll teach me, fast!'],
      mood: 'confused',
      task: 'You know Pompeii by now. Offer to help.',
      step: {
        type: 'choice',
        options: [
          { la: 'Vōs iuvābō. Diodōrum quaerēmus!', en: 'I’ll help you. We’ll look for Diodorus!', correct: true },
          { la: 'Nōn possum. Asinum quaerō.', en: 'I can’t. I’m looking for a donkey.', react: ['Asinum? Ego magistrum quaerō, tū asinum. Nōn tam dissimilēs sunt.', 'A donkey? I’m looking for a teacher, you for a donkey. They’re not so different.'] },
          { la: 'Philosophia facilis est. Tū ipse disce!', en: 'Philosophy is easy. Learn it yourself!', react: ['Facilis?! Sextus dīcit philosophiam difficilem esse. Et Sextus omnia scit. ... Et ego quoque... fortasse.', 'Easy?! Sextus says philosophy is difficult. And Sextus knows everything. … And so do I… perhaps.'] },
        ],
      },
      next: 'gratias',
    },
    gratias: {
      say: ['Euge! Iūlia, audīsne? Ego auxilium invēnī! Ego omnia inveniō.', 'Hooray! Iulia, do you hear? I’ve found help! I find everything.'],
      mood: 'happy',
      task: 'Iulia catches your eye and very slightly rolls hers.',
      next: 'end',
    },
  },
};
