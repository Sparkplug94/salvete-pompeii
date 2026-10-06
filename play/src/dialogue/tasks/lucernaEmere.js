// Gradus I · The Nāvigium Īsidis, part 2: buy a lamp from the seller on the
// via. Accusative objects, ūnam agreeing with lucernam, paying in asses.

export default {
  id: 'lucerna_emere',
  title: 'Lucerna',
  npc: 'lucernarius',
  npcName: { la: 'Mercātor', en: 'Lamp seller' },
  backdrop: 'street',
  start: 'volo',
  reward: { flag: 'haveLamp', toast: { icon: '🪔', text: 'A clay lamp for two asses. Take it to Lucius.' } },
  nodes: {
    volo: {
      say: ['Salvē! Lucernās bonās vēndō. Quid vīs?', 'Hello! I sell good lamps. What would you like?'],
      task: 'Ask for one lamp. The lamp is the object, so: accusative.',
      step: {
        type: 'build',
        target: ['Ūnam', 'lucernam', 'volō'],
        distractors: ['Ūna', 'lucerna'],
        order: 'free',
        punct: '.',
        en: 'I want one lamp.',
        react: ['Quid? Lucerna vult?', 'What? The lamp wants something?'],
      },
      adv: {
        say: ['Salvē! Lucernās bonās vēndō, quās ego fēcī. Quid vīs?', 'Hello! I sell good lamps, which I made myself. What would you like?'],
        task: 'Ask for one lamp, so that your friend can follow the priests. (ut + subjunctive)',
        step: {
          type: 'write',
          model: 'Ūnam lucernam volō, ut amīcus meus sacerdōtēs sequī possit.',
          en: 'I want one lamp, so that my friend can follow the priests.',
          react: ['Quid dīcis? Nōn intellegō. Iterum dīc!', 'What are you saying? I don’t understand. Say it again!'],
          accept: [[
            { w: 'volo', c: 'v.pres.1sg' },
            { w: 'unus', c: 'f.acc.sg', note: '“One” agrees with lucernam: ūnam.' },
            { w: 'lucerna', c: 'n.acc.sg', note: 'The lamp is what you want, the object: lucernam.' },
            { w: 'ut', missing: 'Say why with ut (“so that”).' },
            { w: ['amicus', 'lucius'], c: ['m.nom.sg', 'n.nom.sg'], note: 'Your friend is the subject of the ut clause: amīcus (or Lūcius).' },
            { w: 'meus', c: 'm.nom.sg', opt: true, note: '“My” agrees with amīcus: meus.' },
            { w: 'sacerdos', c: 'n.acc.pl', note: 'The priests are the ones being followed: sacerdōtēs (accusative plural).' },
            { w: 'sequor', c: 'v.inf', note: '“Follow” depends on “can”, so it is an infinitive. Sequor is deponent: sequī.' },
            { w: 'possum', c: 'v.pres.3sg.subj', note: 'After ut (“so that”) the verb goes in the subjunctive: possit.' },
          ]],
        },
      },
      next: 'pretium',
    },
    pretium: {
      say: ['Bene! Duo assēs.', 'Good! Two asses.'],
      listen: true,
      task: 'Pay the exact price.',
      step: { type: 'pay', price: 2, words: ['duo', 'as'] },
      adv: {
        say: ['Sī duōs assēs solveris, lucerna tua erit.', 'If you pay two asses, the lamp will be yours.'],
      },
      next: 'end',
    },
  },
};
