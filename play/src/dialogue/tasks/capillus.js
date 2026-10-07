// Gradus I · 24 March, the day before the Hilaria: Photis's errand.
// Pamphile wants a lock of a young man's hair for a love spell. At the
// barber's she scoops some up, but the barber catches her, takes it back and
// chases her out, so she snips goat hair from a wineskin maker's drying
// goatskins instead, and swears you to secrecy. (Apuleius, Met. 3.15–18:
// the player sees the mix-up that the trial will pay off.)
// The barber and the wineskin maker are narrated, not encounters of their own.

export default {
  id: 'capillus',
  title: 'Capillus',
  npc: 'photis',
  npcName: { la: 'Phōtis', en: 'Photis · Milo’s maid' },
  backdrop: 'street',
  start: 'rogat',
  reward: { flag: 'hairErrand', toast: { icon: '🐐', text: 'Goat hair for Pamphile. Tacē!' } },
  nodes: {
    rogat: {
      say: ['Salvē! Venī! Pamphilē capillum iuvenis vult. Ego capillum quaerō.', 'Hello! Come on! Pamphile wants a young man’s hair. I’m looking for some.'],
      narrate: 'Photis pulls you aside, away from Milo’s door. Pamphile, Milo’s wife, wants a lock of a young man’s hair for a love spell, and Photis has to fetch it.',
      task: 'Say you are coming.',
      step: {
        type: 'choice',
        options: [
          { la: 'Veniō!', en: 'I’m coming!', correct: true },
          { la: 'Nōn veniō. Dormiō.', en: 'I’m not coming. I’m sleeping.', react: ['Dormīs? Nōn dormīs, ambulās! Venī!', 'Sleeping? You’re not sleeping, you’re walking! Come on!'] },
          { la: 'Ecce capillus meus!', en: 'Here’s my hair!', react: ['Tuus? Hahae! Tum Pamphilē tē amābit! Nōn, venī!', 'Yours? Ha! Then Pamphile would fall in love with you! No, come on!'] },
        ],
      },
      next: 'tonsor',
    },
    tonsor: {
      say: ['Ecce taberna tōnsōris! Ibi multus capillus est.', 'Here’s the barber’s shop! There’s lots of hair in there.'],
      narrate: 'At the barber’s, a young man sits under the razor, and his hair lies all over the floor. The barber, the tōnsor, has his back to the door. Photis creeps in and bends to scoop up a handful.',
      task: 'Tell Photis to be quiet.',
      step: {
        type: 'choice',
        options: [
          { la: 'Tacē, Phōtis!', en: 'Quiet, Photis!', correct: true },
          { la: 'Clāmā, Phōtis!', en: 'Shout, Photis!', react: ['Clāmāre? Nōn! Tōnsor mē audiet!', 'Shout? No! The barber will hear me!'] },
          { la: 'Ego tōnsor sum.', en: 'I am the barber.', react: ['Tū? Tū nōn tōnsor es! Tōnsor ibi est. Sst!', 'You? You’re not the barber! The barber is over there. Shh!'] },
        ],
      },
      adv: {
        say: ['Ecce taberna tōnsōris! Ibi multus capillus est, et tōnsor nōn spectat.', 'Here’s the barber’s shop! There’s lots of hair in there, and the barber isn’t looking.'],
        task: 'Tell Photis to be quiet, or the barber will turn round.',
        step: {
          type: 'choice',
          options: [
            { la: 'Tacē, Phōtis! Tōnsor tē audiet!', en: 'Quiet, Photis! The barber will hear you!', correct: true },
            { la: 'Clāmā, Phōtis! Tōnsor nōn audit!', en: 'Shout, Photis! The barber can’t hear!', react: ['Nōn audit? Aurēs habet, {AMICE}! Sst!', 'Can’t hear? He has ears, my friend! Shh!'] },
            { la: 'Exspectā, Phōtis! Tōnsor tē iuvābit!', en: 'Wait, Photis! The barber will help you!', react: ['Iuvābit? Tōnsor capillum nōn dat. Tōnsor capillum vēndit!', 'Help me? Barbers don’t give hair away. They sell it!'] },
          ],
        },
      },
      next: 'fuge',
    },
    fuge: {
      say: ['Ō! Tōnsor mē videt!', 'Oh! The barber has seen me!'],
      mood: 'confused',
      narrate: 'The barber spins round and waves his razor: “Fūr! Abī!” (Thief! Get out!) He snatches the hair out of Photis’s fist and throws it back on the floor.',
      task: 'Tell Photis to run.',
      step: {
        type: 'choice',
        options: [
          { la: 'Fuge, Phōtis!', en: 'Run, Photis!', correct: true },
          { la: 'Salvē, tōnsor!', en: 'Hello, barber!', react: ['Salvē? Tōnsor nōn salūtat, clāmat!', 'Hello? The barber isn’t greeting us, he’s shouting!'] },
          { la: 'Capillum cape!', en: 'Grab the hair!', react: ['Capere? Tōnsor capillum habet! Fuge!', 'Grab it? The barber has got the hair! Run!'] },
        ],
      },
      next: 'caper',
    },
    caper: {
      say: ['Ō mē miseram! Capillum āmīsī! Quid nunc?', 'Oh, poor me! I’ve lost the hair! What now?'],
      mood: 'confused',
      narrate: 'You run until the barber gives up. Round the corner, outside a wineskin maker’s shop, black goatskins hang drying on a rack, shaggy and already stitched into fat wineskins. Photis looks at them, and slowly smiles. She takes a little knife from her belt and snips off three locks.',
      task: 'Whose hair is it really?',
      step: {
        type: 'choice',
        options: [
          { la: 'Capillus caprīnus est!', en: 'It’s goat hair!', correct: true },
          { la: 'Capillus iuvenis est.', en: 'It’s a young man’s hair.', react: ['Iuvenis? Spectā iterum: uter est, nōn iuvenis!', 'A young man’s? Look again: that’s a wineskin, not a young man!'] },
          { la: 'Capillus tuus est.', en: 'It’s your hair.', react: ['Meus? Nōn! Ego caper nōn sum!', 'Mine? No! I’m not a goat!'] },
        ],
      },
      next: 'tace',
    },
    tace: {
      say: ['Ita. Sed ecce capillus! Pamphilē nihil videt... Sst! Tacē! Nēminī dīc!', 'Yes. But here’s some hair! Pamphile won’t notice a thing… Shh! Quiet! Tell nobody!'],
      mood: 'happy',
      task: 'Promise to keep quiet.',
      step: {
        type: 'choice',
        options: [
          { la: 'Taceō.', en: 'I’ll keep quiet.', correct: true },
          { la: 'Mīlōnī dīcō!', en: 'I’m telling Milo!', react: ['Mīlōnī? Nōn! Mīlō mē vendet!', 'Milo? No! Milo would sell me!'] },
          { la: 'Lūciō dīcō!', en: 'I’m telling Lucius!', react: ['Lūciō? Nōn! Lūcius multum bibit et multum dīcit!', 'Lucius? No! Lucius drinks a lot and talks a lot!'] },
        ],
      },
      next: 'end',
    },
  },
};
