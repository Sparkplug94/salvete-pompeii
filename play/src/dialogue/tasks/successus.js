// Gradus II side quest · Successus the weaver, part 1. Real: CIL IV
// 8258–8259, scratched on the wall of an inn on the main street (I 10, 2–3):
// Successus the weaver loves Iris, the innkeeper's maid, who doesn't care
// about him; his rival, Severus, says so on the wall, and Successus answers.
// Here he sends you to Iris with a message (iris.js), and you bring her
// answer back (successusResponsum.js). His lines are invented.

const message = {
  type: 'build',
  target: ['Successus', 'tē', 'amat'],
  distractors: ['Successum', 'tū', 'amō'],
  order: 'free',
  punct: '.',
  en: 'Successus loves you.',
  react: ['Nōn! “Successus tē amat!” Iterum!', 'No! “Successus loves you!” Again!'],
};
export { message };

export default {
  id: 'successus',
  title: 'Successus textor',
  npc: 'successus',
  npcName: { la: 'Successus', en: 'Successus · weaver' },
  backdrop: 'street',
  start: 'amo',
  reward: { flag: 'sqSuccessusMet', toast: { icon: '💌', text: 'A message for Iris, at the snack bar at the east end of the street.' } },
  nodes: {
    amo: {
      say: ['Ō mē miserum! Ego Successus sum, textor. Īridem amō, ancillam caupōnae. Sed illa mē nōn cūrat!', 'Oh, poor me! I’m Successus, a weaver. I love Iris, the innkeeper’s maid. But she doesn’t care about me!'],
      mood: 'confused',
      task: 'Ask him what you can do: “What can I do?” (possum + infinitive).',
      step: {
        type: 'choice',
        options: [
          { la: 'Quid facere possum?', en: 'What can I do?', correct: true },
          { la: 'Ego quoque Īridem amō.', en: 'I love Iris too.', react: ['Tū quoque?! Nōn! Ūnus rīvālis satis est!', 'You too?! No! One rival is enough!'] },
          { la: 'Textor esse volō.', en: 'I want to be a weaver.', react: ['Textor? Textor multum labōrat... et puellae textōrēs nōn amant.', 'A weaver? A weaver works hard… and girls don’t love weavers.'] },
        ],
      },
      adv: {
        task: 'Ask him how you can help him (iuvāre + the accusative tē).',
        step: {
          type: 'choice',
          options: [
            { la: 'Quōmodo tē iuvāre possum?', en: 'How can I help you?', correct: true },
            { la: 'Quōmodo Īridem amāre possum?', en: 'How can I love Iris?', react: ['Nōlī eam amāre! Ūnus rīvālis satis est!', 'Don’t love her! One rival is enough!'] },
            { la: 'Quōmodo textor esse possum?', en: 'How can I be a weaver?', react: ['Textor? Textor multum labōrat... et puellae textōrēs nōn amant.', 'A weaver? A weaver works hard… and girls don’t love weavers.'] },
          ],
        },
      },
      next: 'nuntius',
    },
    nuntius: {
      say: ['Tū Īridem vidēre potes! Illa prope caupōnam labōrat, in fīne viae. Dīc eī: “Successus tē amat!”', 'You can see Iris! She works by the snack bar, at the end of the street. Tell her: “Successus loves you!”'],
      task: 'Say the message back to him, so you remember it.',
      step: message,
      next: 'i',
    },
    i: {
      say: ['Optimē! Ī, celeriter! Et dīc “amat”, nōn “amāvit”!', 'Excellent! Go, quickly! And say “loves”, not “loved”!'],
      mood: 'happy',
      task: 'Iris works at the snack bar at the east end of the main street.',
      next: 'end',
    },
  },
};
