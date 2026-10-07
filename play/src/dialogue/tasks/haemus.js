// Gradus II · Charite's fiancé, outside the robbers' cave, plans to join the
// gang as "Haemus" and needs you to vouch for him (tiro.js).
// The future "I will…" (iuvābō, erō).

export default {
  id: 'haemus',
  title: 'Haemus',
  npc: 'tlepolemus',
  npcName: { la: 'Haemus', en: 'a “robber”' },
  backdrop: 'mountain',
  start: 'sst',
  reward: { flag: 'metHaemus', toast: { icon: '🗡️', text: 'Vouch for “Haemus” to the robbers’ lookout at the cave.' } },
  nodes: {
    sst: {
      say: ['Sst! Nōmen mihi est Haemus. Latrō sum... nōn vērē. Tlēpolemus sum. Charitē, spōnsa mea, in spēluncā est.', 'Shh! My name is Haemus. I’m a robber… not really. I’m Tlepolemus. Charite, my fiancée, is in the cave.'],
      mood: 'confused',
      task: 'Promise to help. The future of iuvō: iuvābō.',
      step: {
        type: 'choice',
        options: [
          { la: 'Tē iuvābō!', en: 'I will help you!', correct: true },
          { la: 'Latrōnēs vocābō!', en: 'I will call the robbers!', react: ['Nōlī! Nōs ambōs necābunt!', 'Don’t! They’ll kill us both!'] },
          { la: 'Ego quoque latrō sum.', en: 'I’m a robber too.', react: ['Vērē? Tunicam bonam nōn habēs. Latrōnēs tunicās bonās habent.', 'Really? Your tunic’s not good enough. Robbers have good tunics.'] },
        ],
      },
      next: 'asinus',
    },
    asinus: {
      say: ['Latrōnēs quoque asinum habent, asinum mīrum. Semper “Ō!” clāmat.', 'The robbers also have a donkey, a strange donkey. He’s always shouting “O!”'],
      task: 'Tell him the donkey is your friend.',
      step: {
        type: 'choice',
        options: [
          { la: 'Ille asinus amīcus meus est!', en: 'That donkey is my friend!', correct: true },
          { la: 'Ille asinus pater meus est!', en: 'That donkey is my father!', react: ['Pater tuus?! Hmm... similis est, fortasse.', 'Your father?! Hmm… there is a likeness, maybe.'] },
          { la: 'Asinōs nōn amō.', en: 'I don’t like donkeys.', react: ['Nec ego. Ille asinus mē mordet.', 'Nor do I. That donkey bites me.'] },
        ],
      },
      next: 'nomen',
    },
    nomen: {
      say: ['Latrōnēs novum latrōnem quaerunt. Ego “Haemus” erō, latrō ferōx ex Thrāciā! Sed custōs mē nōn cognōscit. Tū dīc eī: Haemus amīcus meus est.', 'The robbers are looking for a new robber. I’ll be “Haemus”, a fierce robber from Thrace! But their lookout doesn’t know me. You tell him: Haemus is my friend.'],
      listen: true,
      task: 'What will you tell the robbers’ lookout?',
      step: {
        type: 'choice',
        options: [
          { la: 'Haemus amīcus meus est.', en: 'Haemus is my friend.', correct: true },
          { la: 'Tlēpolemus amīcus meus est.', en: 'Tlepolemus is my friend.', react: ['Sst! Nōn Tlēpolemus: Haemus!', 'Shh! Not Tlepolemus: Haemus!'] },
          { la: 'Haemus latrō nōn est.', en: 'Haemus isn’t a robber.', react: ['Vērum est... sed nōlī hoc dīcere!', 'That’s true… but don’t say that!'] },
        ],
      },
      next: 'end',
    },
  },
};
