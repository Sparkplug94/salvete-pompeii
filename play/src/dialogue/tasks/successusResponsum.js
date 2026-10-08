// Gradus II side quest · Successus the weaver, part 3: Iris's answer, and the
// rival on the wall. The two wall texts are real (CIL IV 8259, the rival;
// 8258, Successus's reply; the reading of the reply is disputed). Successus
// works out that the rival is Severus, the aedile's man.

export default {
  id: 'successus_responsum',
  title: 'Scrībit rīvālis',
  npc: 'successus',
  npcName: { la: 'Successus', en: 'Successus · weaver' },
  backdrop: 'street',
  start: 'quid',
  reward: { flag: 'sqSuccessusDone', toast: { icon: '✍️', text: 'Successus has answered his rival, on the wall.' } },
  verum: {
    text: 'Vērum est: on an inn wall on Pompeii’s main street, a rival wrote that Successus the weaver loves Iris, the innkeeper’s maid, who doesn’t care about him; Successus wrote back calling him jealous.',
    source: 'CIL IV 8258–8259 (real; inn I 10, 2–3; the rival signs as Severus). That he is the aedile’s man from Stage I is the game’s joke.',
  },
  nodes: {
    quid: {
      say: ['Quid dīxit? Quid dīxit Īris?', 'What did she say? What did Iris say?'],
      task: 'Give him Iris’s answer.',
      step: {
        type: 'build',
        target: ['Īris', 'tē', 'nōn', 'cūrat'],
        distractors: ['Īridem', 'cūrō', 'amat'],
        order: 'free',
        punct: '.',
        en: 'Iris doesn’t care about you.',
        react: ['Quid? Nōn intellegō... et nōn intellegere volō.', 'What? I don’t understand… or I don’t want to.'],
      },
      next: 'quis',
    },
    quis: {
      say: ['Nōn cūrat?! Ō mē miserum! Et spectā parietem! Quis hoc scrīpsit? Quis est rīvālis meus?', 'She doesn’t care?! Oh, poor me! And look at the wall! Who wrote this? Who is my rival?'],
      narrate: 'He points at the plaster. Scratched there (a real graffito, CIL IV 8259): SVCCESSVS TEXTOR AMAT COPONIAES ANCILLA NOMINE HIREDEM QVAE QVIDEM ILLVM NON CVRAT … SCRIBIT RIVALIS. Standard reading: Successus textor amat cōpōnae ancillam nōmine Īridem, quae quidem illum nōn cūrat… Scrībit rīvālis. “Successus the weaver loves the innkeeper’s maid, Iris by name, who doesn’t care about him at all… His rival wrote this.”',
      mood: 'annoyed',
      task: 'Iris told you who writes about Successus on the walls.',
      step: {
        type: 'choice',
        options: [
          { la: 'Sevērus scrīpsit, custōs aedīlis.', en: 'Severus wrote it, the aedile’s man.', correct: true },
          { la: 'Ego scrīpsī.', en: 'I wrote it.', react: ['Tū?! Nōn: tū mē iuvās. Rīvālis mē nōn iuvat!', 'You?! No: you help me. A rival doesn’t help me!'] },
          { la: 'Īris scrīpsit.', en: 'Iris wrote it.', react: ['Īris? Illa mē nōn cūrat: cūr dē mē scrībit?', 'Iris? She doesn’t care about me: why would she write about me?'] },
        ],
      },
      next: 'responsum',
    },
    responsum: {
      say: ['Sevērus?! Ille custōs, quī fūrēs capit? Bene. Nunc ego respondeō... in pariete!', 'Severus?! That watchman, who catches thieves? Fine. Now I answer… on the wall!'],
      narrate: 'Successus takes a nail and scratches his answer under the rival’s, in big angry letters (real, CIL IV 8258): INVIDIOSE QVIA RVMPERIS SECARE NOLI FORMONSIOREM ET QVI EST HOMO PRAVISSIMVS ET BELLVS. Standard reading, roughly: Invidiōse, quia rumperis, sectārī nōlī fōrmōsiōrem… “Jealous one, you’re bursting with envy: stop going after a better-looking man, one who is badly treated and handsome.” (The reading is disputed.)',
      mood: 'happy',
      task: 'Successus admires his work. Iris, at the far end of the street, does not look up.',
      next: 'end',
    },
  },
};
