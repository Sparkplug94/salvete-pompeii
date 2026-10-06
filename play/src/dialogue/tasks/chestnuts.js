// Side task · East Nanjing Road: sugar-roasted chestnuts from 孙阿姨 —
// accepting a free taste, buying by the jin (斤), 半 and a ¥13 bill.

export default {
  id: 'chestnuts',
  title: 'Roasted chestnuts',
  npc: 'sunAyi',
  npcName: { zh: '孙阿姨', en: 'Auntie Sun · Chestnut stall' },
  backdrop: 'nanjing',
  start: 'hello',
  reward: { flag: 'boughtChestnuts', toast: { icon: '🌰', text: 'Got 半斤糖炒栗子 — half a jin of hot sugar-roasted chestnuts!' } },
  nodes: {
    hello: {
      say: ['糖炒栗子！又香又甜！要不要尝一个？', 'tángchǎo lìzi! yòu xiāng yòu tián! yào bu yào cháng yí ge?', 'Sugar-roasted chestnuts! Fragrant and sweet! Want to try one?'],
      mood: 'happy',
      task: 'She offers you a free taste. Accept politely.',
      step: {
        type: 'choice',
        options: [
          { zh: '好啊，谢谢阿姨！', py: 'hǎo a, xièxie āyí!', en: 'Sure, thank you, auntie!', correct: true },
          { zh: '多少钱？', py: 'duōshao qián?', en: 'How much?', react: ['尝一个不要钱！', 'cháng yí ge bú yào qián!', 'Tasting one is free!'] },
          { zh: '我不吃。', py: 'wǒ bù chī.', en: 'I don’t eat those.', react: ['真的吗？很好吃的！尝一下吧。', 'zhēnde ma? hěn hǎochī de! cháng yíxià ba.', 'Really? They’re delicious! Just try one.'] },
        ],
      },
      next: 'price',
    },
    price: {
      say: ['怎么样？很甜吧？二十六块一斤。', 'zěnmeyàng? hěn tián ba? èrshíliù kuài yì jīn.', 'Well? Sweet, right? ¥26 per jin (500 g).'],
      task: 'A whole jin is a lot. Ask: “How much for half a jin?”',
      step: {
        type: 'build',
        target: ['ban_half', 'jin_weight', 'duoshaoqian'],
        distractors: ['liang', 'ge', 'yi'],
        punct: '？',
        en: 'How much for half a jin?',
        react: ['半斤？……你想买多少？', 'bàn jīn? … nǐ xiǎng mǎi duōshao?', 'Half a jin? …How much do you want? (半 + 斤 + 多少钱)'],
      },
      next: 'pay',
    },
    pay: {
      say: ['半斤十三块。', 'bàn jīn shísān kuài.', 'Half a jin is ¥13.'],
      listen: true,
      task: 'Listen to the price and pay exactly.',
      step: {
        type: 'pay',
        price: 13,
        words: ['ban_half', 'jin_weight', 'shi_10', 'san', 'kuai'],
        tooMuch: ['太多了，十三块就够了！', 'tài duō le, shísān kuài jiù gòu le!', 'Too much — ¥13 is enough!'],
        tooLittle: ['不够哦，是十三块。', 'bú gòu o, shì shísān kuài.', 'Not enough — it’s ¥13.'],
      },
      next: 'hot',
    },
    hot: {
      say: ['给你！小心，很烫！', 'gěi nǐ! xiǎoxīn, hěn tàng!', 'Here you go! Careful — they’re hot!'],
      mood: 'happy',
      task: 'Thank her — and tell her they’re sweet.',
      step: {
        type: 'choice',
        options: [
          { zh: '谢谢！真甜！', py: 'xièxie! zhēn tián!', en: 'Thanks! So sweet!', correct: true },
          { zh: '太贵了！', py: 'tài guì le!', en: 'Too expensive!', react: ['十三块还贵？南京路上最便宜的！', 'shísān kuài hái guì? Nánjīng Lù shang zuì piányi de!', '¥13 is expensive? Cheapest on Nanjing Road!'] },
          { zh: '很冷。', py: 'hěn lěng.', en: 'Very cold.', react: ['冷？刚炒好的，很烫啊！', 'lěng? gāng chǎo hǎo de, hěn tàng a!', 'Cold? They’re fresh from the wok — scalding!'] },
        ],
      },
      next: 'bye',
    },
    bye: {
      say: ['欢迎再来！', 'huānyíng zài lái!', 'Come again!'],
      mood: 'happy',
      step: { type: 'none' },
      next: 'end',
    },
  },
};
