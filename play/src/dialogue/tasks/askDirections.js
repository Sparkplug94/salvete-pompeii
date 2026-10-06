// Stage 2 · HSK 2: ask a local the way to the restaurant and follow the
// directions on a street diagram (往前走, 路口, 往右拐, 旁边, 对面).

export default {
  id: 'ask_directions',
  title: 'Ask for directions',
  npc: 'grandpa',
  npcName: { zh: '陈爷爷', en: 'Grandpa Chen · Local' },
  backdrop: 'concession',
  start: 'greet',
  reward: {
    flag: 'knowsRestaurant',
    toast: { icon: '🗺️', text: 'Straight ahead, turn right at the junction — the 饭馆 is next to the 银行 (bank).' },
  },
  nodes: {
    greet: {
      say: ['年轻人，你好！', 'niánqīng rén, nǐ hǎo!', 'Hello there, young one!'],
      mood: 'happy',
      task: 'Grandpa Chen greets you. Greet him politely — with 您, the respectful “you”.',
      step: {
        type: 'choice',
        options: [
          { zh: '您好！', py: 'nín hǎo!', en: 'Hello! (polite)', correct: true },
          { zh: '再见！', py: 'zàijiàn!', en: 'Goodbye!', react: ['再见？你还没说什么呢！', 'zàijiàn? nǐ hái méi shuō shénme ne!', 'Goodbye? You haven’t said anything yet!'] },
          { zh: '你是谁？', py: 'nǐ shì shéi?', en: 'Who are you?', react: ['我？我是陈爷爷！', 'wǒ? wǒ shì Chén yéye!', 'Me? I’m Grandpa Chen!'] },
        ],
      },
      next: 'ask',
    },
    ask: {
      say: ['有什么事吗？', 'yǒu shénme shì ma?', 'What can I do for you?'],
      task: 'Ask him: “Excuse me, where is the restaurant?”',
      step: {
        type: 'build',
        target: ['qingwen', 'fanguan', 'zai', 'nar'],
        distractors: ['nihao', 'qu', 'shenme', 'mifan'],
        punct: '？',
        en: 'Excuse me, where is the restaurant?',
        react: ['嗯？你要去哪儿？', 'ńg? nǐ yào qù nǎr?', 'Hm? Where do you want to go? (请问 + place + 在哪儿)'],
      },
      next: 'directions',
    },
    directions: {
      say: ['往前走，到路口往右拐。饭馆在银行旁边。', 'wǎng qián zǒu, dào lùkǒu wǎng yòu guǎi. fànguǎn zài yínháng pángbiān.', 'Walk straight ahead and turn right at the intersection. The restaurant is next to the bank.'],
      task: 'Follow his directions: tap the building that is the restaurant.',
      step: {
        type: 'mappick',
        grid: [
          'KKa...BBd',
          '====+====',
          '...e|..g.',
          '....|.f..',
          '....Y....',
        ],
        landmarks: { K: { word: 'kafeidian', icon: '☕' }, B: { word: 'yinhang', icon: '🏦' } },
        answer: 'd',
        hintLandmarks: ['B'],
        playerLine: { zh: '饭馆在那儿！', py: 'fànguǎn zài nàr!', en: 'The restaurant is over there!' },
        reacts: {
          a: ['那是咖啡店旁边。往右拐！', 'nà shì kāfēidiàn pángbiān. wǎng yòu guǎi!', 'That’s next to the café. Turn right!'],
          e: ['不对，先往前走，到路口。', 'bú duì, xiān wǎng qián zǒu, dào lùkǒu.', 'No — first walk ahead to the intersection.'],
          f: ['不对，先往前走，到路口。', 'bú duì, xiān wǎng qián zǒu, dào lùkǒu.', 'No — first walk ahead to the intersection.'],
          g: ['那是银行对面。饭馆在银行旁边！', 'nà shì yínháng duìmiàn. fànguǎn zài yínháng pángbiān!', 'That’s across from the bank. The restaurant is next to the bank!'],
        },
        react: ['不对，再听一下。', 'bú duì, zài tīng yíxià.', 'Not quite — listen again.'],
        words: ['wang', 'zou', 'lukou', 'guai', 'pangbian', 'yinhang', 'fanguan'],
      },
      next: 'thanks',
    },
    thanks: {
      say: ['对，就在那儿！', 'duì, jiù zài nàr!', 'That’s right — it’s right there!'],
      mood: 'happy',
      task: 'Thank him politely.',
      step: {
        type: 'choice',
        options: [
          { zh: '谢谢您！', py: 'xièxie nín!', en: 'Thank you! (polite)', correct: true },
          { zh: '没关系！', py: 'méi guānxi!', en: 'Never mind!', react: ['没关系？哈哈，不对吧！', 'méi guānxi? hāha, bú duì ba!', '“Never mind”? Ha — not quite!'] },
          { zh: '对不起！', py: 'duìbuqǐ!', en: 'Sorry!', react: ['为什么对不起？', 'wèishénme duìbuqǐ?', 'Why are you apologising?'] },
        ],
      },
      next: 'bye',
    },
    bye: {
      say: ['不客气！慢走！', 'bú kèqi! màn zǒu!', 'You’re welcome! Take care!'],
      mood: 'happy',
      step: { type: 'none' },
      next: 'end',
    },
  },
};
