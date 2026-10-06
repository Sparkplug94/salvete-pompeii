// Gradus I · The Nāvigium Īsidis, part 1: find Lucius in the crowd. He has
// no lamp, and the procession needs one. Vocative of -ius names (Lūcius → Lūcī).
// Then: lucernaEmere.js (buy it from the seller), lucernaDare.js (give it to him).

export default {
  id: 'lucerna',
  title: 'Nāvigium Īsidis',
  npc: 'lucius',
  npcName: { la: 'Lūcius', en: 'Your best friend' },
  backdrop: 'street',
  start: 'specta',
  reward: { flag: 'needLamp', toast: { icon: '🪔', text: 'Lucius needs a lamp. The lamp seller’s stall is by the amphorae.' } },
  nodes: {
    specta: {
      say: ['{NAME}! Spectā: nāvis Īsidis! Et rosae, multae rosae!', '{NAME}! Look: Isis’s ship! And roses, lots of roses!'],
      mood: 'happy',
      task: 'Say hello to Lucius. Names in -ius have the vocative -ī.',
      step: {
        type: 'choice',
        options: [
          { la: 'Salvē, Lūcī!', en: 'Hello, Lucius!', correct: true },
          { la: 'Salvē, Lūcius!', en: 'Hello, Lucius! (nominative)', react: ['“Lūcī”, nōn “Lūcius”! Vocātīvus, {AMICE}!', '“Lūcī”, not “Lūcius”! Vocative, my friend!'] },
          { la: 'Salvē, rosa!', en: 'Hello, rose!', react: ['Rosa? Ego nōn sum rosa! Rosās nōn edō... nōndum.', 'Rose? I’m not a rose! I don’t eat roses… yet.'] },
        ],
      },
      adv: {
        say: ['{NAME}! Spectā: nāvis Īsidis, quam sacerdōtēs ad mare dūcunt! Et quot rosae!', '{NAME}! Look: Isis’s ship, which the priests are taking to the sea! And so many roses!'],
      },
      next: 'lucerna',
    },
    lucerna: {
      say: ['Sed lucernam nōn habeō! Sine lucernā nōn ambulāmus. Ecce mercātor: lucernās vēndit.', 'But I don’t have a lamp! We can’t walk in the procession without a lamp. Look, a seller: he sells lamps.'],
      mood: 'confused',
      task: 'Tell Lucius to wait: you’ll go and look for a lamp.',
      step: {
        type: 'choice',
        options: [
          { la: 'Exspectā, Lūcī! Ego lucernam quaerō.', en: 'Wait, Lucius! I’ll look for a lamp.', correct: true },
          { la: 'Ego quoque lucernam nōn habeō.', en: 'I don’t have a lamp either.', react: ['Ita, nēmō lucernam habet! Ergō... mercātor?', 'Right, nobody has a lamp! So… the seller?'] },
          { la: 'Lucerna, venī!', en: 'Lamp, come here!', react: ['Lucerna nōn venit, {AMICE}. Lucernae nōn ambulant!', 'The lamp won’t come, my friend. Lamps don’t walk!'] },
        ],
      },
      adv: {
        say: ['Sed lucernam nōn habeō! Sine lucernā sacerdōtēs sequī nōn possum. Ecce mercātor quī lucernās vēndit.', 'But I don’t have a lamp! Without a lamp I can’t follow the priests. Look, there’s a man who sells lamps.'],
        task: 'Tell Lucius to wait here while you look for a lamp. (dum + present)',
        step: {
          type: 'write',
          model: 'Exspectā hīc, Lūcī, dum lucernam quaerō!',
          en: 'Wait here, Lucius, while I look for a lamp!',
          allow: ['ego'],
          react: ['Quid dīcis? Nōn intellegō.', 'What are you saying? I don’t understand.'],
          accept: [[
            { w: 'exspecto', c: 'v.imp.sg', note: 'A command to one person: exspectā.' },
            { w: 'hic_adv', opt: true },
            { w: 'lucius', c: 'n.voc.sg', opt: true, note: 'Calling to someone takes the vocative: Lūcī.' },
            { w: 'dum', missing: 'Join the two parts with dum (“while”).' },
            { w: 'lucerna', c: 'n.acc.sg', note: 'The lamp is what you look for, the object: lucernam.' },
            { w: 'quaero', c: 'v.pres.1sg', note: 'You are the one looking, and dum (“while”) takes the present: quaerō.' },
          ]],
        },
      },
      next: 'end',
    },
  },
};
