// Gradus II side quest · The bronze pot. A real lost-and-found notice was
// painted on a Pompeian wall (CIL IV 64): "Urna aenia pereit de taberna.
// Seiquis rettulerit, dabuntur HS LXV." The shopkeeper, Felix, and where
// the pot turns up are invented. You found it at the harbour; bring it back.
// Genitive of ownership (Fēlīcis), the perfect (invēnī), numbers to 65.
// The story (story/sideQuests.js) pays the 65 sesterces after the encounter.

export default {
  id: 'urna',
  title: 'Urna aēnea',
  npc: 'tabernarius',
  npcName: { la: 'Fēlīx', en: 'Felix · shopkeeper' },
  backdrop: 'street',
  start: 'urna',
  reward: { flag: 'sqUrnaDone', toast: { icon: '🏺', text: 'Felix has his pot back.' } },
  verum: {
    text: 'Vērum est: “Urna aenia pereit de taberna. Seiquis rettulerit, dabuntur HS LXV” was painted on a wall in Pompeii: a bronze pot gone from a shop, 65 sesterces for its return.',
    source: 'CIL IV 64 (real; original spelling, standard reading: urna aēnea periit dē tabernā; sī quis rettulerit…). Felix, the harbour and the fish heads are invented.',
  },
  nodes: {
    urna: {
      say: ['Ō! Quid portās? Estne... urna mea?!', 'Oh! What are you carrying? Is that… my pot?!'],
      mood: 'surprised',
      task: 'Tell him you found his pot. “I found”: invēnī (perfect).',
      step: {
        type: 'build',
        target: ['Urnam', 'tuam', 'invēnī'],
        distractors: ['Urna', 'tua', 'inveniō'],
        order: 'free',
        punct: '.',
        en: 'I found your pot.',
        react: ['Quid? Iterum, quaesō!', 'What? Again, please!'],
      },
      adv: {
        task: 'Tell him you found his pot, and where: at the harbour (in portū, 4th declension).',
        step: {
          type: 'build',
          target: ['Urnam', 'tuam', 'in', 'portū', 'invēnī'],
          distractors: ['portum', 'portus', 'inveniō'],
          order: 'free',
          punct: '.',
          en: 'I found your pot at the harbour.',
          react: ['Ubi? In portū? Dīc iterum!', 'Where? At the harbour? Say it again!'],
        },
      },
      next: 'ansa',
    },
    ansa: {
      say: ['In portū? Fūr ad portum fūgit... Sed estne mea? Spectā ānsam: quid legis?', 'At the harbour? The thief fled to the harbour… But is it mine? Look at the handle: what do you read?'],
      narrate: 'Scratched into the bronze handle, in capitals: FELICIS. Romans marked their pots with the owner’s name, in the genitive.',
      task: 'Read the handle aloud. The name is in the genitive: “Felix’s”.',
      step: {
        type: 'choice',
        options: [
          { la: 'Fēlīcis: urna Fēlīcis est.', en: 'Felix’s: it is Felix’s pot.', correct: true },
          { la: 'Fēlīx: urna Fēlīx est.', en: 'Felix: the pot is Felix. (nominative)', react: ['Urna Fēlīx nōn est! Ego Fēlīx sum. Urna “Fēlīcis” est: genetīvus!', 'The pot isn’t Felix! I am Felix. The pot is “Felix’s”: genitive!'] },
          { la: 'Piscēs: urna piscium est.', en: 'Fish: it is the fishes’ pot.', react: ['Piscium?! Ō mē miserum! Quid in urnā meā fēcērunt?', 'The fishes’?! Oh, poor me! What have they been doing in my pot?'] },
        ],
      },
      next: 'praemium',
    },
    praemium: {
      say: ['Mea est! Fēlīx sum, et hodiē vērē fēlīx! Et praemium... in titulō scrīpsī quīndecim sēstertiōs, nōn?', 'It’s mine! I’m Felix, and today I really am lucky (fēlīx)! And the reward… on the notice I wrote fifteen sesterces, didn’t I?'],
      mood: 'happy',
      task: 'The notice said HS LXV. Correct him: sixty-five is sexāgintā quīnque.',
      step: {
        type: 'choice',
        options: [
          { la: 'Nōn: sexāgintā quīnque sēstertiōs scrīpsistī!', en: 'No: you wrote sixty-five sesterces!', correct: true },
          { la: 'Ita, quīndecim.', en: 'Yes, fifteen.', react: ['Ita? ... Nōn, nōn. Titulum meum lēgī: sexāgintā quīnque. Fēlīx sum, nōn fūr!', 'Yes? … No, no. I read my own notice: sixty-five. I’m Felix, not a thief!'] },
          { la: 'Centum sēstertiōs scrīpsistī!', en: 'You wrote a hundred sesterces!', react: ['Centum? Titulum iterum lege, {AMICE}! Ego nōn sum rēx!', 'A hundred? Read the notice again, my friend! I’m not a king!'] },
        ],
      },
      adv: {
        say: ['Mea est! Fēlīx sum, et hodiē vērē fēlīx! Et praemium... in titulō, ut crēdō, quīndecim sēstertiōs dīxī. Nōn?', 'It’s mine! I’m Felix, and today I really am lucky! And the reward… on the notice, I believe, I said fifteen sesterces. Didn’t I?'],
      },
      next: 'vale',
    },
    vale: {
      say: ['Hahae! Ita est. Ecce sexāgintā quīnque sēstertiī! Et nunc urnam lavābō: piscēs olent!', 'Ha! So it is. Here are sixty-five sesterces! And now I’ll wash the pot: fish stink!'],
      mood: 'happy',
      task: 'Sixty-five sesterces: 260 asses. Thank him, and say goodbye. Fēlīx is the same in the vocative.',
      step: {
        type: 'choice',
        options: [
          { la: 'Grātiās! Valē, Fēlīx!', en: 'Thank you! Goodbye, Felix!', correct: true },
          { la: 'Grātiās! Valē, Fēlīcis!', en: 'Thank you! Goodbye, of Felix!', react: ['“Fēlīcis”? Ego ānsa nōn sum! “Fēlīx!”', '“Of Felix”? I’m not a handle! “Felix!”'] },
          { la: 'Urnam iterum volō!', en: 'I want the pot again!', react: ['Nōn! Urna mea est. Tū pecūniam habēs!', 'No! The pot is mine. You have the money!'] },
        ],
      },
      next: 'end',
    },
  },
};
