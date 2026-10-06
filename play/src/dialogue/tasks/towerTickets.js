// Stage 4 · Shanghai Tower lobby: tickets to the 118th-floor observation
// deck — adult vs student prices, showing a 学生证, a ¥270 bill (the red
// ¥100 notes come out) and understanding the world's-fastest-lift boast.

export default {
  id: 'tower_tickets',
  title: 'Tickets to the top',
  npc: 'towerClerk',
  npcName: { zh: '售票员', en: 'Ticket clerk · Shanghai Tower' },
  backdrop: 'towerLobby',
  start: 'hello',
  reward: { flag: 'towerTickets', toast: { icon: '🎟️', text: 'Two tickets to the 118th-floor observation deck (观光厅)!' } },
  nodes: {
    hello: {
      say: ['欢迎来到上海中心！观光厅在一百一十八层。', 'huānyíng láidào Shànghǎi Zhōngxīn! guānguāngtīng zài yìbǎi yīshíbā céng.', 'Welcome to the Shanghai Tower! The observation deck is on the 118th floor.'],
      mood: 'happy',
      task: 'Say you’d like two tickets for the observation deck.',
      step: {
        type: 'build',
        target: ['women', 'yao', 'liangzhang', 'guanguangting', 'de', 'piao'],
        distractors: ['yizhang', 'jipiao', 'ceng'],
        punct: '。',
        en: 'We’d like two observation-deck tickets.',
        react: ['几张？什么票？', 'jǐ zhāng? shénme piào?', 'How many? Which tickets? (我们 + 要 + 两张 + 观光厅 + 的 + 票)'],
      },
      next: 'prices',
    },
    prices: {
      say: ['成人票一百八十块，学生票九十块。你们是学生吗？', 'chéngrén piào yìbǎi bāshí kuài, xuésheng piào jiǔshí kuài. nǐmen shì xuésheng ma?', 'Adult tickets are ¥180, student tickets ¥90. Are you students?'],
      listen: true,
      task: 'Read 小李’s message, then answer for both of you.',
      step: {
        type: 'choice',
        note: { zh: '我是学生，我有学生证。你不是学生吧？', py: 'wǒ shì xuésheng, wǒ yǒu xuéshēngzhèng. nǐ bú shì xuésheng ba?', en: 'I’m a student — I have a student ID. You’re not a student, right?', from: '小李:' },
        options: [
          { zh: '我朋友是学生，我不是。', py: 'wǒ péngyou shì xuésheng, wǒ bú shì.', en: 'My friend is a student; I’m not.', correct: true },
          { zh: '我们都是学生。', py: 'wǒmen dōu shì xuésheng.', en: 'We’re both students.', react: ['你也是？请给我看一下你的学生证。……没有？', 'nǐ yě shì? qǐng gěi wǒ kàn yíxià nǐ de xuéshēngzhèng. … méiyǒu?', 'You too? Let me see your student ID… You don’t have one?'] },
          { zh: '我们都不是学生。', py: 'wǒmen dōu bú shì xuésheng.', en: 'Neither of us is a student.', react: ['可是你朋友说是学生呀。', 'kěshì nǐ péngyou shuō shì xuésheng ya.', 'But your friend says they’re a student.'] },
        ],
      },
      next: 'card',
    },
    card: {
      say: ['好。学生票要看一下学生证。', 'hǎo. xuésheng piào yào kàn yíxià xuéshēngzhèng.', 'OK. For a student ticket I need to see a student ID.'],
      task: 'Which card does 小李 need to show?',
      step: {
        type: 'choice',
        options: [
          { zh: '学生证', py: 'xuéshēngzhèng', en: 'Student ID', correct: true },
          { zh: '交通卡', py: 'jiāotōngkǎ', en: 'Transit card', react: ['这是交通卡，坐地铁用的！', 'zhè shì jiāotōngkǎ, zuò dìtiě yòng de!', 'That’s a transit card — it’s for the metro!'] },
          { zh: '护照', py: 'hùzhào', en: 'Passport', react: ['护照？我要看的是学生证。', 'hùzhào? wǒ yào kàn de shì xuéshēngzhèng.', 'A passport? I need the student ID.'] },
        ],
      },
      next: 'total',
    },
    total: {
      say: ['一张成人票，一张学生票，一共两百七十块。', 'yì zhāng chéngrén piào, yì zhāng xuésheng piào, yígòng liǎngbǎi qīshí kuài.', 'One adult, one student — ¥270 altogether.'],
      listen: true,
      task: 'Pay the exact amount (¥180 + ¥90).',
      step: {
        type: 'pay',
        price: 270,
        words: ['yigong', 'kuai', 'chengren', 'xuesheng'],
        tooMuch: ['多了！两百七十块就可以了。', 'duō le! liǎngbǎi qīshí kuài jiù kěyǐ le.', 'Too much! ¥270 is enough.'],
        tooLittle: ['不够，一共两百七十块。', 'bú gòu, yígòng liǎngbǎi qīshí kuài.', 'Not enough — ¥270 altogether.'],
      },
      next: 'lift',
    },
    lift: {
      say: ['谢谢！电梯在那边。我们的电梯是世界上最快的电梯之一：一秒十八米！', 'xièxie! diàntī zài nàbian. wǒmen de diàntī shì shìjiè shang zuì kuài de diàntī zhī yī: yì miǎo shíbā mǐ!', 'Thanks! The lifts are over there — among the fastest in the world: 18 metres a second!'],
      mood: 'happy',
      listen: true,
      task: 'How fast is the lift?',
      step: {
        type: 'choice',
        options: [
          { zh: '一秒十八米。', py: 'yì miǎo shíbā mǐ.', en: '18 metres a second.', correct: true },
          { zh: '一秒八米。', py: 'yì miǎo bā mǐ.', en: '8 metres a second.', react: ['八米？没那么慢！', 'bā mǐ? méi nàme màn!', 'Eight? It’s not that slow!'] },
          { zh: '一分钟十八米。', py: 'yì fēnzhōng shíbā mǐ.', en: '18 metres a minute.', react: ['一分钟十八米？那要半个小时才到！', 'yì fēnzhōng shíbā mǐ? nà yào bàn ge xiǎoshí cái dào!', '18 m a minute? It’d take half an hour to get up!'] },
        ],
      },
      next: 'end',
    },
  },
};
