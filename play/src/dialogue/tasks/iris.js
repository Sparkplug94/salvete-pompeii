// Gradus II side quest · Successus the weaver, part 2: Iris, the
// innkeeper's maid (CIL IV 8259: "quae quidem illum non curat"). She gets
// Successus's message, doesn't care, and names the rival who writes on the
// walls: Severus, the aedile's man from Stage I. Her lines are invented.

import { message } from './successus.js';

export default {
  id: 'iris',
  title: 'Īris',
  npc: 'iris',
  npcName: { la: 'Īris', en: 'Iris · the innkeeper’s maid' },
  backdrop: 'street',
  start: 'quid',
  reward: { flag: 'sqIrisAnswered', toast: { icon: '💔', text: 'An answer for Successus.' } },
  nodes: {
    quid: {
      say: ['Salvē! Quid vīs? Vīnum? Pānem?', 'Hello! What do you want? Wine? Bread?'],
      task: 'Give her Successus’s message.',
      step: message,
      next: 'curat',
    },
    curat: {
      say: ['Successus? Textor ille? Hahae! Illum nōn cūrō.', 'Successus? That weaver? Ha! I don’t care about him.'],
      task: 'She doesn’t care. Ask her whom she does love: “Whom do you love?”',
      step: {
        type: 'choice',
        options: [
          { la: 'Quem amās?', en: 'Whom do you love?', correct: true },
          { la: 'Mē amās?', en: 'Do you love me?', react: ['Tē? Tē nōn cognōscō! Et nōmen tuum nōn est in pariete.', 'You? I don’t know you! And your name isn’t on the wall.'] },
          { la: 'Quis amat?', en: 'Who loves?', react: ['Quis amat? Omnēs! Successus, Sevērus... tōta via!', 'Who loves? Everyone! Successus, Severus… the whole street!'] },
        ],
      },
      next: 'severus',
    },
    severus: {
      say: ['Nēminem! Et ille Sevērus, custōs aedīlis, semper hīc stat et mē spectat... et dē Successō in parietibus scrībit! Dīc Successō: “Īris tē nōn cūrat.”', 'Nobody! And that Severus, the aedile’s man, always stands here staring at me… and writes about Successus on the walls! Tell Successus: “Iris doesn’t care about you.”'],
      task: 'Repeat her answer, so you get it right.',
      step: {
        type: 'build',
        target: ['Īris', 'tē', 'nōn', 'cūrat'],
        distractors: ['Īridem', 'cūrō', 'amat'],
        order: 'free',
        punct: '.',
        en: 'Iris doesn’t care about you.',
        react: ['Nōn! “Īris tē nōn cūrat.” Clārē!', 'No! “Iris doesn’t care about you.” Clearly!'],
      },
      adv: {
        say: ['Nēminem! Et ille Sevērus, custōs aedīlis, quī semper hīc stat et mē spectat, dē Successō in parietibus scrībit! Respondē Successō prō mē.', 'Nobody! And that Severus, the aedile’s man, who always stands here staring at me, writes about Successus on the walls! Answer Successus for me.'],
        task: 'Put her answer into words for Successus: “Iris doesn’t care about you, Successus.” (vocative Successe)',
        step: {
          type: 'build',
          target: ['Īris', 'tē', 'nōn', 'cūrat', 'Successe'],
          distractors: ['Īridem', 'cūrō', 'Successus'],
          order: 'free',
          punct: '.',
          en: 'Iris doesn’t care about you, Successus.',
          react: ['Nōn! Iterum, clārē!', 'No! Again, clearly!'],
        },
      },
      next: 'end',
    },
  },
};
