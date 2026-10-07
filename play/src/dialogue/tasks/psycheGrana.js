// Gradus II · Grāna (optional, s2_psyche): Psyche's first task, on the
// robbers' own heap. Ask the ants for help (a plural command to a plural
// vocative: Formīcae, iuvāte mē!), then sort wheat, barley, millet, poppy
// seed, chickpeas, lentils and beans into their sacks before dark (the sort
// step). Venus's seven seeds are Apuleius's (Met. 6.10): trīticum, hordeum,
// milium, papāver, cicer, lēns, faba. The old woman plays Venus.

const g = (id) => ({ id, word: id });
const GROUPS = ['triticum', 'hordeum', 'milium', 'papaver', 'cicer', 'lens', 'faba'].map(g);

// What each handful looks like, and what Venus says when it goes in the wrong sack.
const ITEMS = [
  { id: 'triticum', group: 'triticum', art: { seeds: { shape: 'ear', color: '#d6a03c' } },
    react: ['Nōn! Hoc trīticum est: ex trīticō pānem facimus!', 'No! That’s wheat: we make bread from wheat!'] },
  { id: 'hordeum', group: 'hordeum', art: { seeds: { shape: 'ear', color: '#e4cf7a', awns: true } },
    react: ['Nōn! Hoc hordeum est, cum barbā longā. Hordeum asinī edunt!', 'No! That’s barley, with the long beard. Donkeys eat barley!'] },
  { id: 'milium', group: 'milium', art: { seeds: { shape: 'round', color: '#f1d460', n: 22, size: 1.9 } },
    react: ['Nōn! Hoc milium est: grāna parva et flāva.', 'No! That’s millet: small yellow grains.'] },
  { id: 'papaver', group: 'papaver', art: { seeds: { shape: 'dot', color: '#3e4258', n: 46, size: 1 } },
    react: ['Nōn! Hoc papāver est: grāna parva et nigra.', 'No! That’s poppy seed: small black grains.'] },
  { id: 'cicer', group: 'cicer', art: { seeds: { shape: 'round', color: '#e3c38a', n: 6, size: 4.6 } },
    react: ['Nōn! Hoc cicer est. Cicerō nōmen ex cicere habet!', 'No! That’s a chickpea. Cicero gets his name from the chickpea!'] },
  { id: 'lens', group: 'lens', art: { seeds: { shape: 'disc', color: '#c46f2c', n: 11, size: 3.4 } },
    react: ['Nōn! Lentēs sunt: parvae, sed nōn nigrae.', 'No! Those are lentils: small, but not black.'] },
  { id: 'faba', group: 'faba', art: { seeds: { shape: 'bean', color: '#9aa25a', n: 3, size: 6.5 } },
    react: ['Nōn! Fabae sunt: magnae! Quis fabās nōn videt?', 'No! Those are beans: big ones! Who can’t see a bean?'] },
];

const NIGHT = ['Nox est! Et grāna nōndum sēparāta sunt! ... Hmm. Ecce lūna. Celeriter!', 'It’s night! And the grain isn’t sorted yet! … Hmm. There’s the moon. Quickly!'];

export default {
  id: 'psyche_grana',
  title: 'Grāna',
  npc: 'anus',
  npcName: { la: 'Anus', en: 'the old housekeeper, as Venus' },
  backdrop: 'cave',
  start: 'venus',
  reward: { flag: 'psycheGrana', toast: { icon: '🐜', text: 'Seven sacks, sorted. The ants did the hard part.' } },
  leaveLine: ['Fessa es? Grāna tē exspectābunt. Grāna semper exspectant.', 'Tired? The grain will wait for you. Grain always waits.'],
  nodes: {
    venus: {
      say: ['Ego nunc Venus sum! “Psȳchē! Ecce acervus! Ante noctem omnia grāna in saccōs sēparā!”', 'Now I am Venus! “Psyche! Here is the heap! Sort all the grain into the sacks before nightfall!”'],
      mood: 'annoyed',
      narrate: 'Psyche (you) looks at the heap and despairs. Then a line of ants comes marching past, out of a crack in the rock.',
      task: 'Ask the ants for help. You are talking to all of them: the plural.',
      step: {
        type: 'choice',
        options: [
          { la: 'Formīcae, iuvāte mē!', en: 'Ants, help me!', correct: true },
          { la: 'Formīca, iuvā mē!', en: 'Ant, help me! (to one)', react: ['Ūna formīca venit. Ūnum grānum portat. Ūnum.', 'One ant comes. She carries one grain. One.'] },
          { la: 'Formīcae, edite!', en: 'Ants, eat!', react: ['Formīcae laetae sunt: grāna edunt! Venus rīdet.', 'The ants are delighted: they eat the grain! Venus laughs.'] },
          { la: 'Venus, iuvā mē!', en: 'Venus, help me!', react: ['Ego?! Hahae! Venus nēminem iuvat. Venus īrāta est!', 'Me?! Ha! Venus helps nobody. Venus is angry!'] },
        ],
      },
      adv: {
        task: 'Ask the ants for help, in Latin. You are talking to all of them.',
        step: {
          type: 'write',
          model: 'Formīcae, iuvāte mē!',
          en: 'Ants, help me!',
          react: ['Formīcae nōn intellegunt. Ūnam formīcam vocās? Omnēs vocā!', 'The ants don’t understand. Are you calling one ant? Call them all!'],
          accept: [[
            { w: 'formica', c: 'n.voc.pl', need: 'you are calling all the ants: formīcae (vocative plural)' },
            { w: 'iuvo', c: 'v.imp.pl', need: 'an order to many: iuvāte' },
            { w: 'ego', c: 'n.acc.sg', need: '“me”: mē' },
          ]],
        },
      },
      next: 'grana',
    },
    grana: {
      say: ['Formīcae veniunt et iuvant! Sed nox venit. Celeriter, Psȳchē!', 'The ants come and help! But night is coming. Quickly, Psyche!'],
      task: 'The ants have carried some handfuls to their sacks. Sort the rest before dark: drag each handful onto its sack, or tap it and then the sack (keys: ← → to pick, 1–7 to drop). A sack’s ? button explains its word.',
      step: {
        type: 'sort',
        groups: GROUPS,
        items: ITEMS.map((it) => ({ ...it, count: 2 })),
        groupArt: 'learn',
        helpers: { n: 4, icon: '🐜', label: 'sorted by the ants' },
        timer: { seconds: 150, cost: 8, refill: 0.4, label: ['☀️', '🌙'], react: NIGHT },
        playerLine: { zh: 'Omnia grāna sēparāta sunt!', py: '', en: 'All the grain is sorted!' },
      },
      adv: {
        task: 'The ants have done a few. Sort the rest before dark. The sacks keep their pictures to themselves this time: read the names.',
        step: {
          type: 'sort',
          groups: GROUPS,
          items: ITEMS.map((it) => ({ ...it, count: 3 })),
          groupArt: 'never',
          helpers: { n: 3, icon: '🐜', label: 'sorted by the ants' },
          timer: { seconds: 130, cost: 10, refill: 0.35, label: ['☀️', '🌙'], react: NIGHT },
          playerLine: { zh: 'Omnia grāna sēparāta sunt!', py: '', en: 'All the grain is sorted!' },
        },
      },
      next: 'opus',
    },
    opus: {
      say: ['Venus redit... “Hoc nōn tuum opus est! Quis tē iūvit?”', 'Venus comes back… “This is not your work! Who helped you?”'],
      mood: 'annoyed',
      narrate: 'The ants have vanished back into their crack. One of them is still carrying a lentil.',
      task: 'Venus knows. Tell her who your friends are.',
      step: {
        type: 'choice',
        options: [
          { la: 'Formīcae amīcae meae sunt!', en: 'The ants are my friends!', correct: true },
          { la: 'Asinus mē iūvit!', en: 'The donkey helped me!', react: ['Asinus? Asinus grāna edit, nōn sēparat!', 'The donkey? Donkeys eat grain, they don’t sort it!'] },
          { la: 'Latrōnēs mē iūvērunt!', en: 'The robbers helped me!', react: ['Latrōnēs? Latrōnēs dormiunt... et flent. Audī!', 'The robbers? The robbers are asleep… and crying. Listen!'] },
        ],
      },
      adv: {
        task: 'Venus knows. Tell her who your friends are, in Latin.',
        step: {
          type: 'write',
          model: 'Formīcae amīcae meae sunt.',
          en: 'The ants are my friends.',
          react: ['Quis? Quī amīcī tuī sunt?', 'Who? Who are your friends?'],
          accept: [[
            { w: 'formica', c: 'n.nom.pl', need: 'the ants are the subject: formīcae' },
            { w: 'amicus', c: 'f.nom.pl', need: 'ants are feminine friends: amīcae' },
            { w: 'meus', c: 'f.nom.pl', need: '“my”, agreeing with amīcae: meae' },
            { w: 'sum', c: 'v.pres.3pl', need: '“are”: sunt' },
          ]],
        },
      },
      next: 'end',
    },
  },
};
