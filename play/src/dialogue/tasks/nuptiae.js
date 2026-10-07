// Gradus II · Charite and Tlepolemus marry, with you as a witness: the old
// bride's words "Ubi tū Gāius, ego Gāia" (Charite's, to Tlepolemus), and your
// wedding cheer "Fēlīciter!" (Congratulations!, as at the auction).

export default {
  id: 'nuptiae',
  title: 'Nūptiae',
  npc: 'charite',
  npcName: { la: 'Charitē', en: 'the bride' },
  backdrop: 'atrium',
  start: 'testis',
  reward: { flag: 'married', toast: { icon: '💍', text: 'Fēlīciter! “Ubi tū Gāius, ego Gāia”: where you go, I go. Charite and Tlepolemus are married, and Lucius goes to their farm.' } },
  nodes: {
    testis: {
      say: ['Tū mē servāvistī! Et asinus tuus quoque: fortis est. Hodiē Tlēpolemus et ego nūptiās facimus. Testis esse vīs?', 'You saved me! And your donkey too: he’s brave. Today Tlepolemus and I are getting married. Do you want to be a witness?'],
      mood: 'happy',
      task: 'Say yes. Volō + infinitive: “I want to be…”.',
      step: {
        type: 'choice',
        options: [
          { la: 'Testis esse volō!', en: 'I want to be a witness!', correct: true },
          { la: 'Asinus testis est.', en: 'The donkey is the witness.', react: ['Asinus testis esse nōn potest. Tabulās nōn legit!', 'A donkey can’t be a witness. He can’t read the tablets!'] },
          { la: 'Nūptiās nōn amō.', en: 'I don’t like weddings.', react: ['Ō! Cūr? Vīnum, cibus, cantus!', 'Oh! Why? Wine, food, singing!'] },
        ],
      },
      next: 'gaia',
    },
    gaia: {
      say: ['Tlēpoleme, ubi tū Gāius, ego Gāia.', 'Tlepolemus, where you are Gaius, I am Gaia.'],
      mood: 'happy',
      narrate: '“Ubi tū Gāius, ego Gāia” is the Roman wedding formula, the bride’s promise: wherever you are, there I am too; your home is my home. Gaius and Gaia stand for any husband and any wife.',
      task: 'They are married! Shout the wedding cheer: “Congratulations!”',
      step: {
        type: 'choice',
        options: [
          { la: 'Fēlīciter!', en: 'Congratulations!', correct: true },
          { la: 'Fugite!', en: 'Run!', react: ['Fugite?! Cūr? Latrōnēs?!', 'Run?! Why? Robbers?!'] },
          { la: 'Dormīte!', en: 'Sleep!', react: ['Dormīte? Hodiē nēmō dormit!', 'Sleep? Nobody sleeps today!'] },
          { la: 'Ubi est Gāius?', en: 'Where is Gaius?', react: ['Gāius nōn adest! Verba antīqua sunt: Gāius est spōnsus.', 'There’s no Gaius here! They’re old words: Gaius means the bridegroom.'] },
        ],
      },
      next: 'praemium',
    },
    praemium: {
      say: ['Et asinus tuus praemium meret! In vīllā nostrā habitābit et faenum edet, quantum vult.', 'And your donkey deserves a reward! He will live on our farm and eat as much hay as he wants.'],
      task: 'Thank her. Her name in the vocative is the same: Charitē.',
      step: {
        type: 'choice',
        options: [
          { la: 'Grātiās, Charitē!', en: 'Thank you, Charite!', correct: true },
          { la: 'Sed Lūcius homō est!', en: 'But Lucius is a person!', react: ['Homō? Hahae! Asinus est, {AMICE}. Aurēs spectā!', 'A person? Ha! He’s a donkey, my friend. Look at the ears!'] },
          { la: 'Lūcius faenum nōn amat.', en: 'Lucius doesn’t like hay.', react: ['Asinus: “Ō!” Faenum valdē amat.', 'The donkey: “O!” He likes hay very much.'] },
        ],
      },
      next: 'end',
    },
  },
};
