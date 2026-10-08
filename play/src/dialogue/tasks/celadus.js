// Gradus II side quest · Celadus the Thracian (CIL IV 4397 "suspirium
// puellarum Celadus tr(ax)", 4345 "puellarum decus Celadus tr(aex)"), in the
// exercise yard of the Stabian Baths. You tell him about Spartacus, another
// Thracian gladiator, as Avus told you; he complains that gladiators are fed
// barley. Design doc "Hordeāriī": the gladiators strike for better food and
// win a holiday on Capri (its boats come on the last day). His lines are
// invented.

export default {
  id: 'celadus',
  title: 'Hordeāriī',
  npc: 'celadus',
  npcName: { la: 'Celadus', en: 'Celadus · a Thracian gladiator' },
  backdrop: 'street',
  start: 'quis',
  reward: { flag: 'sqCeladusDone', toast: { icon: '🌾', text: 'Celadus is thinking about Spartacus, and about barley. It may come to something.' } },
  verum: {
    text: 'Vērum est: Spartacus was a Thracian gladiator who escaped from a school at Capua; trapped on Vesuvius, his men climbed down the cliffs on ladders of wild vine. Gladiators ate so much barley that people called them hordeāriī, “barley men”. And Pompeii’s walls say Celadus the Thracian made the girls sigh.',
    source: 'Plutarch, Crassus 8–9; Pliny, Natural History 18.72; CIL IV 4397, 4345 (the gladiators’ barracks, V 5, 1). Celadus’s words here are invented.',
  },
  nodes: {
    quis: {
      say: ['Salvē! Mē spectāre vīs? Omnēs mē spectant. Celadus sum, Thraex!', 'Hello! You want to look at me? Everyone looks at me. I’m Celadus, a Thracian!'],
      mood: 'happy',
      task: 'A Thracian! Avus told you about another one. Tell Celadus: Spartacus was a Thracian too.',
      step: {
        type: 'choice',
        options: [
          { la: 'Spartacus quoque Thrāx erat!', en: 'Spartacus was a Thracian too!', correct: true },
          { la: 'Spartacus quoque Thrāx est!', en: 'Spartacus is a Thracian too!', react: ['Est? Ubi est? In lūdō nostrō nōn est!', 'Is? Where is he? He’s not in our school!'] },
          { la: 'Ego quoque Thrāx sum!', en: 'I’m a Thracian too!', react: ['Tū? Thrāx? Bracchia tua parva sunt!', 'You? A Thracian? Your arms are small!'] },
        ],
      },
      next: 'fecit',
    },
    fecit: {
      say: ['Spartacus? Nōmen audīvī... Quid fēcit?', 'Spartacus? I’ve heard the name… What did he do?'],
      task: 'Tell him what Avus told you: on Vesuvius, Spartacus’s men made ladders out of vines (perfect tense: fēcērunt).',
      step: {
        type: 'choice',
        options: [
          { la: 'In Vesuviō scālās ex vītibus fēcērunt.', en: 'On Vesuvius they made ladders out of vines.', correct: true },
          { la: 'In Vesuviō scālās ex vītibus faciunt.', en: 'On Vesuvius they make ladders out of vines.', react: ['Faciunt? Nunc? Ubi? Venīte, amīcī, spectēmus!... Ō. Ōlim, nōn nunc.', 'They make them? Now? Where? Come on, friends, let’s go and watch!… Oh. Long ago, not now.'] },
          { la: 'In Vesuviō hordeum ēdērunt.', en: 'On Vesuvius they ate barley.', react: ['Hordeum? Sīcut nōs! Ēheu.', 'Barley? Like us! Alas.'] },
        ],
      },
      next: 'hordeum',
    },
    hordeum: {
      say: ['Gladiātor... Thrāx... et līber! Nōs nōn līberī sumus. Et cotīdiē hordeum edimus! Hordeāriōs nōs vocant!', 'A gladiator… a Thracian… and free! We aren’t free. And every day we eat barley! They call us “barley men”!'],
      mood: 'confused',
      task: 'Ask him what the gladiators (all of them) want: “What do you (plural) want?”',
      step: {
        type: 'choice',
        options: [
          { la: 'Quid vultis?', en: 'What do you all want?', correct: true },
          { la: 'Quid vīs?', en: 'What do you want? (one person)', react: ['Ego? Ego puellās iam habeō. Sed nōs omnēs...', 'Me? I already have the girls. But all of us…'] },
          { la: 'Quid volunt?', en: 'What do they want?', react: ['Quī? Nōs! Rogā nōs!', 'Who? Us! Ask us!'] },
        ],
      },
      next: 'feriae',
    },
    feriae: {
      say: ['Carnem volumus! Et fēriās! Spartacus fūgit... nōs nōn fugimus. Sed hordeum nōn iam edēmus!', 'We want meat! And a holiday! Spartacus ran away… we won’t run away. But we won’t eat barley any more!'],
      mood: 'happy',
      task: 'He hurries off to tell the others. Behind him, on the wall: SVSPIRIVM PVELLARVM CELADVS TR(AEX).',
      next: 'end',
    },
  },
};
