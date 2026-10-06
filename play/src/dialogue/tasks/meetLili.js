// HSK 1 · Picking 丽丽 up at International Arrivals: welcome, are you
// tired?, a modest reply to praise, and how to get into town.

export default {
  id: 'meet_lili',
  title: 'Welcome, 丽丽!',
  npc: 'lili',
  npcName: { zh: '丽丽', en: 'Lili · your friend from France' },
  backdrop: 'arrivals',
  start: 'hello',
  reward: { flag: 'metLili', toast: { icon: '✈️', text: '丽丽 has landed! Bring her to her hotel on 南京西路.' } },
  nodes: {
    hello: {
      say: ['你好！是你吗？我是丽丽！', 'nǐ hǎo! shì nǐ ma? wǒ shì Lìli!', 'Hi! Is that you? It’s me, Lili!'],
      mood: 'happy',
      task: 'Welcome her to Shanghai!',
      step: {
        type: 'choice',
        options: [
          { zh: '欢迎你来上海！', py: 'huānyíng nǐ lái Shànghǎi!', en: 'Welcome to Shanghai!', correct: true },
          { zh: '我不认识你。', py: 'wǒ bú rènshi nǐ.', en: 'I don’t know you.', react: ['你不认识我？我们每个星期在网上说中文啊！', 'nǐ bú rènshi wǒ? wǒmen měi ge xīngqī zài wǎngshang shuō Zhōngwén a!', 'You don’t know me? We practise Chinese online every week!'] },
          { zh: '对不起！', py: 'duìbuqǐ!', en: 'Sorry!', react: ['为什么对不起？', 'wèishénme duìbuqǐ?', 'Why sorry?'] },
        ],
      },
      next: 'tired',
    },
    tired: {
      say: ['谢谢！我坐了十二个小时的飞机……', 'xièxie! wǒ zuò le shí’èr ge xiǎoshí de fēijī…', 'Thanks! I was on the plane for twelve hours…'],
      task: 'Ask her if she’s tired.',
      step: {
        type: 'build',
        target: ['ni', 'lei', 'ma'],
        distractors: ['hao', 'e_hungry', 'ta'],
        punct: '？',
        en: 'Are you tired?',
        react: ['嗯？', 'ńg?', 'Hm? (you + tired + 吗?)'],
      },
      next: 'praise',
    },
    praise: {
      say: ['很累！可是我很高兴。你的中文很好！', 'hěn lèi! kěshì wǒ hěn gāoxìng. nǐ de Zhōngwén hěn hǎo!', 'Very! But I’m so happy. Your Chinese is great!'],
      task: 'Be modest — the classic answer to a compliment.',
      step: {
        type: 'choice',
        options: [
          { zh: '哪里哪里！', py: 'nǎli nǎli!', en: 'Oh, not at all!', correct: true },
          { zh: '对，我的中文很好。', py: 'duì, wǒ de Zhōngwén hěn hǎo.', en: 'Yes, my Chinese is great.', react: ['哈哈，你一点儿也不客气！', 'hāha, nǐ yìdiǎnr yě bú kèqi!', 'Haha, you’re not modest at all!'] },
          { zh: '谢谢，再见！', py: 'xièxie, zàijiàn!', en: 'Thanks, bye!', react: ['再见？我刚到！', 'zàijiàn? wǒ gāng dào!', 'Bye? I just got here!'] },
        ],
        note: ['中国人听到夸奖，常常说“哪里哪里”。', 'Zhōngguó rén tīngdào kuājiǎng, chángcháng shuō “nǎli nǎli”.', 'When praised, people often answer 哪里哪里 (“oh, where?”).'],
      },
      next: 'hotel',
    },
    hotel: {
      say: ['我的酒店在南京西路。我们怎么去？', 'wǒ de jiǔdiàn zài Nánjīng Xī Lù. wǒmen zěnme qù?', 'My hotel is on West Nanjing Road. How do we get there?'],
      task: 'Suggest the metro — Line 2 goes all the way.',
      step: {
        type: 'choice',
        options: [
          { zh: '我们坐地铁吧！二号线。', py: 'wǒmen zuò dìtiě ba! èr hào xiàn.', en: 'Let’s take the metro! Line 2.', correct: true },
          { zh: '我们坐飞机吧！', py: 'wǒmen zuò fēijī ba!', en: 'Let’s take a plane!', react: ['坐飞机？我刚下飞机！哈哈。', 'zuò fēijī? wǒ gāng xià fēijī! hāha.', 'A plane? I just got off one! Haha.'] },
          { zh: '我们走路去吧！', py: 'wǒmen zǒulù qù ba!', en: 'Let’s walk!', react: ['走路？太远了！', 'zǒulù? tài yuǎn le!', 'Walk? That’s way too far!'] },
        ],
      },
      next: 'go',
    },
    go: {
      say: ['好！坐二号线，往徐泾东方向。走吧！', 'hǎo! zuò èr hào xiàn, wǎng Xújīng Dōng fāngxiàng. zǒu ba!', 'OK! Line 2, toward Xujing East. Let’s go!'],
      mood: 'happy',
      task: 'Off you go!',
      step: {
        type: 'choice',
        options: [
          { zh: '走吧！', py: 'zǒu ba!', en: 'Let’s go!', correct: true },
          { zh: '你走吧，我不去。', py: 'nǐ zǒu ba, wǒ bú qù.', en: 'You go, I’m not coming.', react: ['你不去？可是我不认识路！', 'nǐ bú qù? kěshì wǒ bú rènshi lù!', 'You’re not coming? But I don’t know the way!'] },
        ],
      },
      next: 'end',
    },
  },
};
