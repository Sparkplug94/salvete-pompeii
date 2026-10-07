// Gradus I · The wrong box: Lucius is a donkey. Photis explains the cure.

export default {
  id: 'asinus',
  title: 'Asinus!',
  npc: 'photis',
  npcName: { la: 'Phōtis', en: 'Milo’s maid' },
  backdrop: 'night',
  start: 'miseram',
  reward: { flag: 'knowsCure', toast: { icon: '🌹', text: 'Roses will cure him. But Isis’s roses went into the sea with her ship, and in March there are no others.' } },
  nodes: {
    miseram: {
      say: ['Ō mē miseram! Errāvī! Pyxidem malam cēpī! Lūcius asinus est!', 'Oh, poor me! I made a mistake! I took the wrong box! Lucius is a donkey!'],
      mood: 'confused',
      task: 'Say something useful.',
      step: {
        type: 'choice',
        options: [
          { la: 'Quid nunc facimus?', en: 'What do we do now?', correct: true },
          { la: 'Bene! Asinus pulcher est.', en: 'Great! He’s a handsome donkey.', react: ['Pulcher? Aurēs magnās habet!', 'Handsome? He has huge ears!'] },
          { la: 'Ego quoque asinus esse volō.', en: 'I want to be a donkey too.', react: ['Nōn! Ūnus asinus satis est!', 'No! One donkey is enough!'] },
        ],
      },
      adv: {
        say: ['Ō mē miseram! Dum dominam imitārī cupiō, pyxidem malam cēpī, et Lūcius, quem servāre volēbam, in asinum mūtātus est!', 'Oh, poor me! While I was trying to copy my mistress, I took the wrong box, and Lucius, whom I wanted to save, has been turned into a donkey!'],
        task: 'Ask her to tell you exactly what happened.',
        step: {
          type: 'choice',
          options: [
            { la: 'Dīc mihi quid factum sit!', en: 'Tell me what happened!', correct: true },
            { la: 'Dīc mihi quid factum est!', en: 'Tell me what happened! (indicative)', react: ['“Quid factum est?” rogās? Bene. Sed “dīc mihi quid factum sit”!', 'A question inside a request is an indirect question, and its verb goes into the subjunctive: “quid factum sit”.'] },
            { la: 'Dīc mihi quid Lūcius faciat!', en: 'Tell me what Lucius is doing!', react: ['Quid faciat? Fēnum edit! Asinus est!', 'What is he doing? Eating hay! He’s a donkey!'] },
          ],
        },
      },
      next: 'rosae',
    },
    rosae: {
      say: ['Rosās edere dēbet. Rosae eum servant. Sed rosae Īsidis cum nāve in marī sunt, et nunc Mārtius est: rosae nūllae sunt!', 'He must eat roses. Roses will save him. But Isis’s roses are in the sea with her ship, and it is March: there are no others!'],
      listen: true,
      task: 'What will cure Lucius?',
      step: {
        type: 'choice',
        options: [
          { la: 'Rosae.', en: 'Roses.', correct: true },
          { la: 'Vīnum.', en: 'Wine.', react: ['Vīnum? Vīnum eum stultum facit, nōn hominem.', 'Wine? Wine makes him stupid, not human.'] },
          { la: 'Pānis.', en: 'Bread.', react: ['Asinus pānem amat, sed pānis eum nōn servat.', 'The donkey loves bread, but bread won’t save him.'] },
        ],
      },
      adv: {
        say: ['Sī rosās ēderit, statim in hominem redībit. Sed rosae Īsidis cum nāve in marī sunt, et cum Mārtius sit, rosae nusquam inveniuntur.', 'If he eats roses, he will turn back into a man at once. But Isis’s roses are in the sea with her ship, and since it is March, there are no others anywhere.'],
        task: 'Lucius brays in panic and didn’t catch a word. Tell him what Photis says: that he must eat roses. (Phōtis dīcit…)',
        step: {
          type: 'write',
          model: 'Phōtis dīcit tē rosās edere dēbēre.',
          en: 'Photis says that you must eat roses.',
          react: ['Lūcius tē spectat, sed nōn intellegit.', 'Lucius stares at you, but doesn’t understand.'],
          accept: [
            [
              { w: 'dico', c: ['v.pres.3sg', 'v.perf.3sg'], need: '“says”: dīcit' },
              { w: 'photis', opt: true },
              { w: 'tu', c: 'n.acc.sg', note: 'Lucius (“you”) is the subject of the reported sentence, and in reported speech that subject goes in the accusative: tē.' },
              { w: 'rosa', c: 'n.acc.pl', need: 'the accusative plural (roses are what he eats): rosās' },
              { w: 'edo', c: 'v.inf', note: '“Eat” depends on “must”, so it stays an infinitive: edere.' },
              { w: 'debeo', c: 'v.inf', note: 'In reported speech the main verb becomes an infinitive: not “dēbēs” but “dēbēre”.' },
            ],
            // with the gerundive: Phōtis dīcit tibi rosās edendās esse.
            [
              { w: 'dico', c: ['v.pres.3sg', 'v.perf.3sg'], need: '“says”: dīcit' },
              { w: 'photis', opt: true },
              { w: 'tu', c: 'n.dat.sg', note: 'With the gerundive, the person who must do it goes in the dative: tibi.' },
              { w: 'rosa', c: 'n.acc.pl' },
              { w: 'edo', c: 'ptc.ger.f.acc.pl', note: 'The gerundive agrees with rosās: edendās.' },
              { w: 'sum', c: 'v.inf' },
            ],
          ],
        },
      },
      next: 'duc',
    },
    duc: {
      say: ['Dūc eum ad Avum tuum! Hīc Mīlō eum vēndet.', 'Take him to your grandfather! Here Milo will sell him.'],
      task: 'Tell Lucius to come.',
      step: {
        type: 'choice',
        options: [
          { la: 'Venī, Lūcī!', en: 'Come, Lucius!', correct: true },
          { la: 'Venī, asinus!', en: 'Come, donkey! (nominative)', react: ['Asinus: “Ō!” (Vocātīvus est “asine”.)', 'The donkey: “O!” (The vocative is “asine”.)'] },
          { la: 'Venīte, Lūcī!', en: 'Come, all of you, Lucius!', react: ['“Venīte” est plūrālis. Ūnus asinus est!', '“Venīte” is plural. There is one donkey!'] },
        ],
      },
      adv: {
        say: ['Dūc eum ad avum tuum, priusquam Milō eum vēndat!', 'Take him to your grandfather, before Milo sells him!'],
        task: 'Lucius won’t budge. Tell him to come with you, so that Milo doesn’t sell him.',
        step: {
          type: 'write',
          model: 'Venī mēcum, Lūcī, nē Milō tē vēndat!',
          en: 'Come with me, Lucius, so that Milo doesn’t sell you!',
          react: ['Lūcius tē spectat, sed nōn intellegit.', 'Lucius stares at you, but doesn’t understand.'],
          accept: [
            [
              { w: 'venio', c: 'v.imp.sg', note: 'A command to one person: venī.' },
              { w: 'ego', c: 'n.abl.sg', opt: true, note: '“With me” is mēcum.' },
              { w: 'lucius', c: 'n.voc.sg', opt: true, note: 'Calling to someone takes the vocative: Lūcī.' },
              { w: 'ne_conj', missing: 'To say “so that… not”, use nē.' },
              { w: 'milo', c: 'n.nom.sg', note: 'Milo is the one selling, so he is the subject: Milō.' },
              { w: 'tu', c: 'n.acc.sg', note: 'Lucius is the one being sold (the object): tē.' },
              { w: 'vendo', c: 'v.pres.3sg.subj', note: 'After nē (“so that… not”) the verb goes in the subjunctive: vēndat.' },
            ],
            // nē Milō tē vēndere possit
            [
              { w: 'venio', c: 'v.imp.sg', note: 'A command to one person: venī.' },
              { w: 'ego', c: 'n.abl.sg', opt: true },
              { w: 'lucius', c: 'n.voc.sg', opt: true, note: 'Calling to someone takes the vocative: Lūcī.' },
              { w: 'ne_conj' },
              { w: 'milo', c: 'n.nom.sg' },
              { w: 'tu', c: 'n.acc.sg' },
              { w: 'vendo', c: 'v.inf' },
              { w: 'possum', c: 'v.pres.3sg.subj', note: 'After nē the verb goes in the subjunctive: possit.' },
            ],
          ],
        },
      },
      next: 'end',
    },
  },
};
