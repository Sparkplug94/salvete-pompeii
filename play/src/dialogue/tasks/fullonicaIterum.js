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

// The day after that (a "Postrīdiē" card comes first): a different count and
// a different joke, so the second paid day doesn't repeat the first.
export const fullonicaTertium = {
  id: 'fullonica_tertium',
  title: 'Postrīdiē',
  npc: 'pullus',
  npcName: { la: 'Pullus', en: 'a fuller’s apprentice' },
  backdrop: 'street',
  start: 'iterum',
  reward: { flag: 'fulleryThird' }, // the toast comes from the story (fullery in stageTwo.js)
  nodes: {
    iterum: {
      say: ['Tū iterum? Hodiē multae amphorae sunt! ... Iam vesper est. Quot amphorās habēs?', 'You again? There are lots of jars today! … It’s evening already. How many jars have you got?'],
      mood: 'happy',
      task: 'Your busiest day yet: today you carried ten jars (decem). The jars in the accusative plural, as before.',
      step: {
        type: 'build',
        target: ['Decem', 'amphorās', 'habeō'],
        distractors: ['amphorae', 'habēs', 'Septem'],
        order: 'free',
        punct: '.',
        en: 'I have ten jars.',
        react: ['Septem? Hodiē nōn septem! Numerā iterum!', 'Seven? Not seven today! Count again!'],
      },
      adv: {
        task: 'Your busiest day yet: today you carried ten jars. Tell him, in Latin.',
        step: {
          type: 'write',
          model: 'Decem amphorās habeō.',
          en: 'I have ten jars.',
          react: ['Quot? Numerā iterum!', 'How many? Count again!'],
          accept: [
            [
              { w: 'decem', need: 'the number ten: decem' },
              { w: 'amphora', c: 'n.acc.pl', need: 'the jars are what you have, so the accusative plural: amphorās' },
              { w: 'habeo', c: 'v.pres.1sg', need: '“I have”: habeō' },
            ],
          ],
        },
      },
      next: 'merces',
    },
    merces: {
      say: ['Decem! Tū mīles bonus eris, nōn ego! Ecce vīgintī sēstertiī.', 'Ten! You’ll make a good soldier, not me! Here are twenty sesterces.'],
      mood: 'happy',
      task: 'Pullus pays you, and goes off to practise his marching.',
      next: 'end',
    },
  },
};
