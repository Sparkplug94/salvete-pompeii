// Side task: buy two apples from Uncle Li's fruit stall (HSK 1 numbers,
// measure words and the 两 vs 二 trap).

export default {
  id: 'fruit_stall',
  title: 'Buy two apples',
  npc: 'vendor',
  npcName: { zh: '李叔叔', en: 'Uncle Li · Fruit seller' },
  backdrop: 'street',
  start: 'hello',
  reward: { flag: 'boughtApples', toast: { icon: '🍎', text: 'Got 两个苹果 (liǎng ge píngguǒ) — two apples!' } },
  nodes: {
    hello: {
      say: ['你好！要水果吗？', 'nǐ hǎo! yào shuǐguǒ ma?', 'Hello! Want some fruit?'],
      mood: 'happy',
      task: 'Uncle Li waves you over. Say yes — you want some!',
      step: {
        type: 'choice',
        options: [
          { zh: '要！', py: 'yào!', en: 'Yes, I want some!', correct: true },
          { zh: '不要。', py: 'bú yào.', en: 'No thanks.', react: ['不要？苹果很好吃！', 'bú yào? píngguǒ hěn hǎochī!', 'No? The apples are really tasty!'] },
          { zh: '再见！', py: 'zàijiàn!', en: 'Goodbye!', react: ['别走！看看吧！', 'bié zǒu! kànkan ba!', 'Don’t go! Have a look!'] },
        ],
      },
      next: 'what',
    },
    what: {
      say: ['你要什么？', 'nǐ yào shénme?', 'What would you like?'],
      task: 'Build the sentence: “I want apples.”',
      step: {
        type: 'build',
        target: ['wo', 'yao', 'pingguo'],
        distractors: ['shui', 'ta', 'qu', 'cha'],
        punct: '。',
        en: 'I want apples.',
        react: ['你要什么？', 'nǐ yào shénme?', 'What do you want? (I + want + apples)'],
      },
      next: 'how_many',
    },
    how_many: {
      say: ['要几个？', 'yào jǐ ge?', 'How many?'],
      task: 'You want two — one for you, one for 小李. Careful: “two of something” uses 两!',
      step: {
        type: 'choice',
        options: [
          { zh: '两个。', py: 'liǎng ge.', en: 'Two.', correct: true },
          { zh: '二个。', py: 'èr ge.', en: 'Two (✗ wrong form).', react: ['“二个”？我们说“两个”！', '“èr ge”? wǒmen shuō “liǎng ge”!', '“Èr ge”? We say “liǎng ge”!'] },
          { zh: '一个。', py: 'yí ge.', en: 'One.', react: ['一个？小李呢？', 'yí ge? Xiǎo Lǐ ne?', 'Just one? What about Xiao Li?'] },
        ],
      },
      next: 'ask_price',
    },
    ask_price: {
      say: ['好，两个苹果。', 'hǎo, liǎng ge píngguǒ.', 'OK, two apples.'],
      task: 'Ask how much it costs.',
      step: {
        type: 'choice',
        options: [
          { zh: '多少钱？', py: 'duōshao qián?', en: 'How much is it?', correct: true },
          { zh: '你好吗？', py: 'nǐ hǎo ma?', en: 'How are you?', react: ['我很好！……你要付钱！', 'wǒ hěn hǎo! … nǐ yào fù qián!', 'I’m fine! …but you still have to pay!'] },
          { zh: '这是什么？', py: 'zhè shì shénme?', en: 'What is this?', react: ['这是苹果！', 'zhè shì píngguǒ!', 'These are apples!'] },
        ],
      },
      next: 'price',
    },
    price: {
      say: ['四块。', 'sì kuài.', 'Four yuan.'],
      listen: true,
      task: 'Listen to the price and pay the exact amount.',
      step: {
        type: 'pay',
        price: 4,
        words: ['si', 'kuai'],
        tooMuch: ['太多了！四块。', 'tài duō le! sì kuài.', 'Too much! Four yuan.'],
        tooLittle: ['不对，四块。', 'bú duì, sì kuài.', 'Not quite — four yuan.'],
      },
      next: 'bye',
    },
    bye: {
      say: ['谢谢！再见！', 'xièxie! zàijiàn!', 'Thanks! Bye!'],
      mood: 'happy',
      task: 'Say goodbye.',
      step: {
        type: 'choice',
        options: [
          { zh: '再见！', py: 'zàijiàn!', en: 'Goodbye!', correct: true },
          { zh: '你好！', py: 'nǐ hǎo!', en: 'Hello!', react: ['你好？我们说“再见”！', 'nǐ hǎo? wǒmen shuō “zàijiàn”!', 'Hello? We’re saying goodbye!'] },
          { zh: '对不起！', py: 'duìbuqǐ!', en: 'Sorry!', react: ['没关系！', 'méi guānxi!', 'No worries!'] },
        ],
      },
      next: 'end',
    },
  },
};
