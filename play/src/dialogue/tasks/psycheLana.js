// Gradus II · Lāna aurea (optional, s2_psyche): Psyche's second task, by
// listening. A reed by the river whispers how to get the golden wool (wait
// for noon, when the fierce sheep sleep; take the wool caught on the bushes;
// don't go near them and don't look at them: Apuleius, Met. 6.12). The
// whisper is listen-only; then two questions check you understood. Then the
// old woman is too tired for tasks three and four: aliās.

export default {
  id: 'psyche_lana',
  title: 'Lāna aurea',
  npc: 'anus',
  npcName: { la: 'Anus', en: 'the old housekeeper, as a reed' },
  backdrop: 'cave',
  start: 'harundo',
  reward: { flag: 'psycheLana', toast: { icon: '🐑', text: 'The golden wool, from the bushes, at noon. The sheep never saw you.' } },
  leaveLine: ['Harundō tacet. Harundinēs patientēs sunt.', 'The reed falls silent. Reeds are patient.'],
  nodes: {
    harundo: {
      say: ['Psȳchē! Nunc nōlī ad ovēs īre: ferōcēs sunt! Merīdiem exspectā. Merīdiē ovēs dormiunt. Tum lānam auream ē fruticibus collige. Et ovēs nōlī spectāre!', 'Psyche! Don’t go to the sheep now: they are fierce! Wait for noon. At noon the sheep sleep. Then gather the golden wool from the bushes. And don’t look at the sheep!'],
      listen: true,
      narrate: 'The second task: Venus wants wool from the golden sheep across the river. Psyche stands on the bank. The old woman rustles her apron and whispers, in the voice of a reed.',
      task: 'The reed only whispers: listen (L hears it again). When will you go for the wool?',
      step: {
        type: 'choice',
        options: [
          { la: 'Merīdiē, ubi ovēs dormiunt.', en: 'At noon, when the sheep are asleep.', correct: true },
          { la: 'Statim! Ovēs mē amant.', en: 'Right now! Sheep love me.', react: ['Ovēs tē nōn amant. Ovēs tē spectant... et veniunt. Multae ovēs. Fuge!', 'The sheep don’t love you. The sheep look at you… and come. Lots of sheep. Run!'] },
          { la: 'Nocte, cum lucernā.', en: 'At night, with a lamp.', react: ['Lucernam?! Nōn iterum! Lucernae Psȳchēn nōn iuvant.', 'A lamp?! Not again! Lamps are no help to Psyche.'] },
        ],
      },
      adv: {
        task: 'The reed only whispers: listen (L hears it again). When does the reed say to go?',
        step: {
          type: 'choice',
          options: [
            { la: 'Merīdiē.', en: 'At noon.', correct: true },
            { la: 'Māne.', en: 'In the morning.', react: ['Māne ovēs ferōcēs sunt! Audī harundinem!', 'In the morning the sheep are fierce! Listen to the reed!'] },
            { la: 'Vesperī.', en: 'In the evening.', react: ['Vesperī? Tum nox venit, et Venus tē exspectat!', 'In the evening? Then night is coming, and Venus is waiting for you!'] },
          ],
        },
      },
      next: 'unde',
    },
    unde: {
      say: ['Bene. Et unde lānam colligis?', 'Good. And where do you gather the wool from?'],
      task: 'Where does the reed say the wool is?',
      step: {
        type: 'choice',
        options: [
          { la: 'Ē fruticibus.', en: 'From the bushes.', correct: true },
          { la: 'Ex ovibus! Eās spectō.', en: 'From the sheep! I look them in the eye.', react: ['Ovem spectās. Ovis tē spectat. Ovis mordet! Ō, crūs tuum!', 'You look at a sheep. The sheep looks at you. The sheep bites! Oh, your leg!'] },
          { la: 'Ex harundine.', en: 'From the reed.', react: ['Ex mē?! Ego lānam nōn habeō. Harundō sum!', 'From me?! I haven’t got any wool. I’m a reed!'] },
        ],
      },
      adv: {
        task: 'Where is the wool? Say it in Latin: “I gather the wool from the bushes.”',
        step: {
          type: 'write',
          model: 'Lānam ē fruticibus colligō.',
          en: 'I gather the wool from the bushes.',
          react: ['Unde? Audī harundinem iterum!', 'From where? Listen to the reed again!'],
          accept: [[
            { w: 'lana', c: 'n.acc.sg', need: 'the wool is what you gather: lānam' },
            { w: 'ex', need: '“from”: ē (or ex)' },
            { w: 'frutex', c: 'n.abl.pl', need: 'ē takes the ablative: ē fruticibus' },
            { w: 'colligo', c: 'v.pres.1sg', need: '“I gather”: colligō' },
          ]],
        },
      },
      next: 'alias',
    },
    alias: {
      say: ['Lāna aurea! Sed Venus iterum īrāta est. Tertium pēnsum: aqua Stygis! Quārtum: pyxis Prōserpinae! Sed... fessa sum. Aliās tibi nārrābō.', 'Golden wool! But Venus is angry again. The third task: water from the Styx! The fourth: Proserpina’s box! But… I’m tired. I’ll tell you another time.'],
      mood: 'happy',
      narrate: 'The old woman yawns enormously. All round the cave, sleeping robbers are sniffing.',
      task: 'Thank her for the story.',
      step: {
        type: 'choice',
        options: [
          { la: 'Grātiās, anus! Fābula optima est.', en: 'Thank you, old woman! It’s a wonderful story.', correct: true },
          { la: 'Nārrā nunc! Statim!', en: 'Tell it now! Right now!', react: ['Statim? Anus sum, nōn praecō! Dormīre volō.', 'Right now? I’m an old woman, not a town crier! I want to sleep.'] },
          { la: 'Fābula longa et mala est.', en: 'The story is long and bad.', react: ['Mala?! Audī latrōnēs: flent! Fābula optima est.', 'Bad?! Listen to the robbers: they’re crying! It’s a wonderful story.'] },
        ],
      },
      adv: {
        task: 'Thank her, and say the story is very good.',
        step: {
          type: 'choice',
          options: [
            { la: 'Grātiās! Fābula optima est.', en: 'Thank you! The story is excellent.', correct: true },
            { la: 'Grātiās! Fābula optimus est.', en: 'Thank you! The story is excellent (with a masculine ending).', react: ['Optimus? Fābula fēmina est, ut ego: optima!', 'Optimus? A story is feminine, like me: optima!'] },
            { la: 'Grātiās! Fābulam optimam est.', en: 'Thank you! (with the story in the accusative)', react: ['Fābulam? Nōn: fābula optima est!', 'Fābulam? No: fābula optima est!'] },
          ],
        },
      },
      next: 'end',
    },
  },
};
