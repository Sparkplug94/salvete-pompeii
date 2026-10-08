// Gradus II side quest · The games notice in the Forum. Real: CIL IV 1189,
// Aulus Suettius Certus's troupe "will fight at Pompeii on the day before
// the Kalends of June" (31 May): Stage II opens on 5 June, so you've missed
// it. Real too: the sign painter Aemilius Celer, who signed one notice
// "scr(ipsit) Aemilius Celer sing(ulus) ad luna(m)", alone by moonlight
// (CIL IV 3884). His new notice and its date are invented.

export default {
  id: 'munus',
  title: 'Mūnus',
  npc: 'celer',
  npcName: { la: 'Aemilius Celer', en: 'Aemilius Celer · sign painter' },
  backdrop: 'forum',
  start: 'quando',
  reward: { flag: 'sqMunusDone', toast: { icon: '⚔️', text: 'Games on 10 July. The star Thracian trains in the yard of the Stabian Baths.' } },
  verum: {
    text: 'Vērum est: Pompeii’s walls were covered in painted notices for the games, with the date, the sponsor, and “there will be awnings”. One sign painter, Aemilius Celer, signed his work: “Aemilius Celer wrote this, alone, by the light of the moon.”',
    source: 'CIL IV 1189 (Suettius Certus’s troupe, pr. K. Iun.); CIL IV 3884 (scr. Aemilius Celer sing. ad luna). Celer’s new notice and its date are invented.',
  },
  nodes: {
    quando: {
      say: ['Salvē! Titulum lēgistī? Quandō gladiātōrēs pugnāvērunt?', 'Hello! Have you read the notice? When did the gladiators fight?'],
      task: 'The notice says prīdiē Kalendās Iūniās: the day before the Kalends (the 1st) of June.',
      step: {
        type: 'choice',
        options: [
          { la: 'Prīdiē Kalendās Iūniās. Iam pugnāvērunt!', en: 'The day before the Kalends of June. They’ve already fought!', correct: true },
          { la: 'Kalendīs Iūliīs: crās!', en: 'On the Kalends of July: tomorrow!', react: ['Iūliīs? Lege iterum: Iūniās!', 'July? Read it again: June!'] },
          { la: 'Hodiē! Ubi sunt gladiātōrēs?', en: 'Today! Where are the gladiators?', react: ['Hodiē? Nōn! Iam pugnāvērunt. Ego eōs vīdī!', 'Today? No! They’ve already fought. I saw them!'] },
        ],
      },
      next: 'novus',
    },
    novus: {
      say: ['Ita! Nunc novum titulum pingō. Lege: a.d. VI Īd. Iūl.', 'Right! Now I’m painting a new notice. Read it: a.d. VI Īd. Iūl.'],
      narrate: 'He whitewashes over the old notice and paints, fast and neat: “FAMILIA GLADIATORIA PVGNABIT POMPEIS A.D. VI ID. IVL. VELA ERVNT.” (invented)',
      task: 'Count back from the Ides of July (the 15th), counting the Ides itself: VI days before is…',
      step: {
        type: 'choice',
        options: [
          { la: 'Diēs decimus Iūlius.', en: 'The tenth of July.', correct: true },
          { la: 'Diēs sextus Iūlius.', en: 'The sixth of July.', react: ['Sextus? Nōn! Ab Īdibus retrō numerā: quīndecim, quattuordecim...', 'The sixth? No! Count back from the Ides: fifteen, fourteen…'] },
          { la: 'Diēs nōnus Iūlius.', en: 'The ninth of July.', react: ['Paene! Sed Īdūs quoque numerā!', 'Nearly! But count the Ides too!'] },
        ],
      },
      next: 'celadus',
    },
    celadus: {
      say: ['Rēctē! Et Celadus Thraex pugnābit! Puellae eum amant. Nunc in palaestrā thermārum labōrat.', 'Right! And Celadus the Thracian will fight! The girls love him. He’s training in the exercise yard of the baths now.'],
      task: 'He paints alone, at night, and signs his name. Ask him why.',
      step: {
        type: 'choice',
        options: [
          { la: 'Cūr nocte pingis?', en: 'Why do you paint at night?', correct: true },
          { la: 'Cūr nocte pingit?', en: 'Why does he paint at night?', react: ['Quis? Ego? Dīc “pingis”: tēcum loqueris!', 'Who? Me? Say “pingis”: you’re talking to me!'] },
          { la: 'Cūr nocte pingō?', en: 'Why do I paint at night?', react: ['Tū nōn pingis! Ego pingō!', 'You don’t paint! I paint!'] },
        ],
      },
      adv: {
        say: ['Rēctē! Et Celadus Thraex pugnābit, quem puellae amant. Nunc in palaestrā thermārum sē exercet.', 'Right! And Celadus the Thracian will fight, whom the girls love. He’s training in the exercise yard of the baths now.'],
        task: 'He paints alone, at night, and signs his name. Ask him why he paints at night: second person.',
        step: {
          type: 'build',
          target: ['Cūr', 'nocte', 'pingis'],
          distractors: ['pingit', 'pingō', 'diē'],
          order: 'fixed',
          punct: '?',
          en: 'Why do you paint at night?',
          react: ['Quis pingit? Ego! Rogā mē: “pingis”.', 'Who paints? I do! Ask me: “pingis”.'],
        },
      },
      next: 'luna',
    },
    luna: {
      say: ['Diē omnēs mē spectant et dīcunt: “Littera mala est! Ubi est nōmen meum?” Nocte sōlus sum, et lūna tacet.', 'By day everyone watches me and says: “That letter’s bad! Where’s my name?” At night I’m alone, and the moon keeps quiet.'],
      mood: 'happy',
      task: 'He signs the notice: SCR. AEMILIVS CELER SING. AD LVNA. “Aemilius Celer wrote this, alone, by the moon.”',
      next: 'end',
    },
  },
};
