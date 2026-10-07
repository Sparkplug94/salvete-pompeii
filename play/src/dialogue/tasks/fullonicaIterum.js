// Gradus II · Another paid day at Pullus's fullery, while you save for
// Sabinus: a short version, without the introductions and Vespasian's joke
// (fullonica.js tells those on the first day).

export default {
  id: 'fullonica_iterum',
  title: 'Iterum fullō',
  npc: 'pullus',
  npcName: { la: 'Pullus', en: 'a fuller’s apprentice' },
  backdrop: 'street',
  start: 'iterum',
  reward: { flag: 'fulleryAgain' }, // the toast comes from the story (fullery in stageTwo.js)
  nodes: {
    iterum: {
      say: ['Iterum? Optimē! Amphorae tē exspectant. ... Iam vesper est. Quot amphorās hodiē habēs?', 'Again? Excellent! The jars are waiting for you. … It’s evening already. How many jars have you got today?'],
      mood: 'happy',
      task: 'Another long day with the jars. Today you carried seven (septem). Both words as before: the jars in the accusative plural.',
      step: {
        type: 'build',
        target: ['Septem', 'amphorās', 'habeō'],
        distractors: ['amphorae', 'habēs', 'Sex'],
        order: 'free',
        punct: '.',
        en: 'I have seven jars.',
        react: ['Quot? Hodiē nōn sex! Numerā iterum!', 'How many? Not six today! Count again!'],
      },
      adv: {
        task: 'Another long day with the jars. Today you carried seven. Tell him, in Latin.',
        step: {
          type: 'write',
          model: 'Septem amphorās habeō.',
          en: 'I have seven jars.',
          react: ['Quot? Numerā iterum!', 'How many? Count again!'],
          accept: [
            [
              { w: 'septem', need: 'the number seven: septem' },
              { w: 'amphora', c: 'n.acc.pl', need: 'the jars are what you have, so the accusative plural: amphorās' },
              { w: 'habeo', c: 'v.pres.1sg', need: '“I have”: habeō' },
            ],
          ],
        },
      },
      next: 'merces',
    },
    merces: {
      say: ['Septem! Ecce vīgintī sēstertiī. Pecūnia nōn olet... sed tū olēs! Hahae!', 'Seven! Here are twenty sesterces. Money doesn’t smell… but you do! Ha!'],
      mood: 'happy',
      task: 'Pullus pays you, holding his nose.',
      next: 'end',
    },
  },
};
