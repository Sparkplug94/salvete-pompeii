// Gradus II side quest · Scaurus's shop by the harbour: buy the "flower of
// mackerel garum". Real: Aulus Umbricius Scaurus made garum at Pompeii, and
// the floor of his atrium shows his jars with their labels, e.g.
// G·F·SCOM / SCAVRI / EX OFFI/CINA SCAVRI. Pliny says few liquids cost more,
// except perfumes. The shop manager and the price are invented.
// (The mackerel contracts are Stage III.)

export default {
  id: 'garum',
  title: 'Flōs garī',
  npc: 'institor',
  npcName: { la: 'Īnstitor', en: 'Scaurus’s shop manager' },
  backdrop: 'harbour',
  start: 'salve',
  reward: { flag: 'sqGarumDone', toast: { icon: '🐟', text: 'A jar of Scaurus’s finest garum. It smells… expensive.' } },
  verum: {
    text: 'Vērum est: Aulus Umbricius Scaurus sold garum in Pompeii, and his atrium floor shows his jars, labelled “G·F·SCOM SCAVRI”: Scaurus’s flower of mackerel garum. Pliny says almost no liquid cost more, except perfume.',
    source: 'Mosaic jars in the House of A. Umbricius Scaurus (VII 16, 15); Pliny, Natural History 31.93. The manager and the price are invented.',
  },
  nodes: {
    salve: {
      say: ['Salvē! Haec est taberna Scaurī. Garum optimum in tōtā Italiā! Quid vīs?', 'Hello! This is Scaurus’s shop. The best garum in all Italy! What would you like?'],
      mood: 'happy',
      task: 'Ask for the best: the flower of mackerel garum (flōs garī scombrī). The flower is the object: flōrem.',
      step: {
        type: 'choice',
        options: [
          { la: 'Flōrem garī scombrī volō.', en: 'I want the flower of mackerel garum.', correct: true },
          { la: 'Flōrem volō.', en: 'I want a flower.', react: ['Flōrem? Rosās nōn vēndō! Hīc piscēs sunt.', 'A flower? I don’t sell roses! There’s fish here.'] },
          { la: 'Piscem malum volō.', en: 'I want some bad fish.', react: ['Malum?! Nōn! Piscēs Scaurī omnēs optimī sunt!', 'Bad?! No! Scaurus’s fish are all excellent!'] },
        ],
      },
      next: 'titulus',
    },
    titulus: {
      say: ['Ecce urceus! Lege titulum: cuius garum est?', 'Here’s a jar! Read the label: whose garum is it?'],
      narrate: 'The painted label on the jar (real: the same label is on the mosaic jars in Scaurus’s own atrium): G·F·SCOM / SCAVRI / EX OFFI/CINA SCAVRI. Standard reading: g(arī) f(lōs) scom(brī) Scaurī, ex officīnā Scaurī: “Scaurus’s flower of mackerel garum, from Scaurus’s workshop.”',
      task: 'The label names the owner in the genitive.',
      step: {
        type: 'choice',
        options: [
          { la: 'Scaurī.', en: 'Scaurus’s.', correct: true },
          { la: 'Scaurus.', en: 'Scaurus. (nominative)', react: ['“Scaurus” homō est! Garum “Scaurī” est: genetīvus!', '“Scaurus” is a man! The garum is “Scaurus’s”: genitive!'] },
          { la: 'Meum!', en: 'Mine!', react: ['Nōndum! Prīmum solve!', 'Not yet! Pay first!'] },
        ],
      },
      next: 'pretium',
    },
    pretium: {
      say: ['Flōs garī cārus est: duodecim assēs.', 'The flower of garum is dear: twelve asses.'],
      listen: true,
      task: 'Pay the exact price.',
      step: { type: 'pay', price: 12, words: ['duodecim', 'as'] },
      next: 'vale',
    },
    vale: {
      say: ['Grātiās! Garum Scaurī in tōtā Italiā edunt... et Rōmae! Valē!', 'Thank you! They eat Scaurus’s garum all over Italy… and in Rome! Goodbye!'],
      mood: 'happy',
      task: 'He wraps the jar in straw. It smells strongly of the sea, and of money.',
      next: 'end',
    },
  },
};
