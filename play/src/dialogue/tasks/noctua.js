// Gradus I · Night at Milo's: Photis shows you Pamphile turning into an owl.
// The label on the box is in Greek. The honest answer is "Nesciō."

export default {
  id: 'noctua',
  title: 'Noctua',
  npc: 'photis',
  npcName: { la: 'Phōtis', en: 'Milo’s maid' },
  backdrop: 'night',
  start: 'sst',
  reward: { flag: 'sawOwl', toast: { icon: '🦉', text: 'Pamphile is a witch. Lucius wants to fly.' } },
  nodes: {
    sst: {
      say: ['Sst! Pamphilē in cubiculō est. Spectā per rīmam!', 'Shh! Pamphile is in her room. Look through the crack!'],
      task: 'Whisper that you are looking.',
      step: {
        type: 'choice',
        options: [
          { la: 'Spectō.', en: 'I’m looking.', correct: true },
          { la: 'SPECTŌ!', en: 'I’M LOOKING!', react: ['Sst! Tacē! Pamphilē nōs audit!', 'Shh! Quiet! Pamphile can hear us!'] },
        ],
      },
      next: 'avis',
    },
    avis: {
      say: ['Vidēsne? Unguentum capit... et nunc avis est!', 'Do you see? She takes the ointment… and now she is a bird!'],
      mood: 'confused',
      task: 'What kind of bird is she?',
      step: {
        type: 'choice',
        options: [
          { la: 'Noctua est!', en: 'She’s an owl!', correct: true },
          { la: 'Asinus est!', en: 'She’s a donkey!', react: ['Asinus? Asinī nōn volant!', 'A donkey? Donkeys don’t fly!'] },
          { la: 'Gallīna est!', en: 'She’s a chicken!', react: ['Gallīna? Pamphilē superba est. Gallīna numquam!', 'A chicken? Pamphile is proud. Never a chicken!'] },
        ],
      },
      next: 'titulus',
    },
    titulus: {
      say: ['Lūcius quoque avis esse vult. Stultus est! Lege titulum: quid est in pyxide?', 'Lucius wants to be a bird too. He’s a fool! Read the label: what is in the box?'],
      task: 'The label is in Greek letters. Can you read it?',
      step: {
        type: 'choice',
        note: ['ΟΝΟΣ', 'The label on the box.'],
        options: [
          { la: 'Nesciō.', en: 'I don’t know.', correct: true },
          { la: 'Avis.', en: 'A bird.', react: ['Certē? Litterās Graecās legis?', 'Sure? You read Greek letters?'] },
          { la: 'Rosa.', en: 'A rose.', react: ['Rosa? Hmm. Nōn crēdō.', 'A rose? Hmm. I don’t think so.'] },
        ],
      },
      next: 'end',
    },
  },
};
