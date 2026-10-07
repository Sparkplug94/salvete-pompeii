// Gradus II · Mārcus philosophus (INVENTED), 3: Magister ēbrius, the price.
// Marcus has to stand up in Salvius's tavern and say that his old teacher was
// right about him. You coach him: the vocative (Ō Diodōre, magister optime),
// and "you were right, I was lazy" in the imperfect.

export default {
  id: 'confessio',
  title: 'Cōram omnibus',
  npc: 'marcus',
  npcName: { la: 'Mārcus', en: 'Marcus · a famous philosopher' },
  backdrop: 'taberna',
  start: 'voca',
  reward: { flag: 'diodorusAgrees', toast: { icon: '🏛️', text: 'Diodorus will teach Marcus: a crash course in philosophy, this autumn.' } },
  nodes: {
    voca: {
      say: ['Hoc dīcere dēbeō? Cōram omnibus? Ō mē miserum! Iuvā mē. Prīmum: quōmodo eum vocō?', 'I have to say it? In front of everyone? Oh, poor me! Help me. First: how do I address him?'],
      mood: 'confused',
      task: 'Calling someone: the vocative. Nouns and adjectives in -us end in -e; magister stays magister.',
      step: {
        type: 'choice',
        options: [
          { la: 'Ō Diodōre, magister optime!', en: 'O Diodorus, best of teachers!', correct: true },
          { la: 'Ō Diodōrus, magister optimus!', en: 'O Diodorus, the best teacher! (nominative)', react: ['Nōminātīvus? Etiam ego hoc sciō... ut crēdō. Sextus?', 'The nominative? Even I know that… I think. Sextus?'] },
          { la: 'Ō Diodōrī, magistrī optimī!', en: 'O of Diodorus, of the best teacher!', react: ['Genetīvus?! Diodōrus mē virgā verberābit!', 'The genitive?! Diodorus will beat me with his rod!'] },
        ],
      },
      next: 'recte',
    },
    recte: {
      say: ['Bene, bene. Deinde? Quid dīcō?', 'Good, good. Then what? What do I say?'],
      mood: 'confused',
      task: 'He has to say: “You were right: I was lazy and knew nothing.” Things that went on for a long time in the past take the imperfect.',
      step: {
        type: 'choice',
        options: [
          { la: 'Rēctē dīcēbās: piger eram et nihil sciēbam.', en: 'You were right: I was lazy and knew nothing.', correct: true },
          { la: 'Rēctē dīcēbam: piger erās et nihil sciēbās.', en: 'I was right: you were lazy and knew nothing.', react: ['Hoc vērum est! ... Sed Diodōrus mē necābit.', 'That’s true! … But Diodorus will kill me.'] },
          { la: 'Rēctē dīcēbās: Sextus piger erat.', en: 'You were right: Sextus was lazy.', react: ['Sextus? Sextus numquam piger erat. Sextus omnia faciēbat. ... Omnia. Hmm.', 'Sextus? Sextus was never lazy. Sextus did everything. … Everything. Hmm.'] },
        ],
      },
      adv: {
        task: 'He has to say: “You were right when you used to say I was lazy.” Indirect statement: mē pigrum esse.',
        step: {
          type: 'choice',
          options: [
            { la: 'Rēctē dīcēbās mē pigrum esse.', en: 'You were right when you said I was lazy.', correct: true },
            { la: 'Rēctē dīcēbās ego piger sum.', en: 'You were right when you said I am lazy.', react: ['Ego piger sum? Hodiē? Hodiē nōn piger sum: hodiē perterritus sum!', 'I am lazy? Today? Today I’m not lazy: today I’m terrified!'] },
            { la: 'Rēctē dīcēbās tē pigrum esse.', en: 'You were right when you said you were lazy.', react: ['Diodōrus piger? Ille mē virgā excitābat cotīdiē!', 'Diodorus lazy? He woke me up with his rod every day!'] },
          ],
        },
      },
      next: 'dicit',
    },
    dicit: {
      narrate: 'Marcus climbs onto a bench. The tavern goes quiet. Two dice players stop mid-throw.',
      say: ['Ō Diodōre, magister optime! Rēctē dīcēbās: piger eram et nihil sciēbam!', 'O Diodorus, best of teachers! You were right: I was lazy and knew nothing!'],
      mood: 'happy',
      task: 'Silence. Then the whole tavern cheers. Diodorus wipes his eyes on his beard. Sextus, who wrote Marcus’s last three books, claps politely.',
      next: 'end',
    },
  },
};
