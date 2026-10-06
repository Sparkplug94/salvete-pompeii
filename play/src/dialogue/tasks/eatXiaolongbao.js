// Stage 3 · HSK 3: soup dumplings at Yu Garden — comparisons with 比 / 最,
// choosing with 虽然…但是, measure word 笼, and a ¥70 bill.

export default {
  id: 'eat_xiaolongbao',
  title: 'Soup dumplings',
  npc: 'chefHuang',
  npcName: { zh: '黄师傅', en: 'Master Huang · Dumpling shop' },
  backdrop: 'yuyuan',
  start: 'hello',
  reward: { flag: 'ateXLB', toast: { icon: '🥟', text: 'Dinner: two baskets of 虾仁小笼包 — 很好吃！' } },
  nodes: {
    hello: {
      say: ['欢迎！我们的小笼包是上海最有名的！', 'huānyíng! wǒmen de xiǎolóngbāo shì Shànghǎi zuì yǒumíng de!', 'Welcome! Our soup dumplings are the most famous in Shanghai!'],
      mood: 'happy',
      task: 'Build: “We want to eat soup dumplings.”',
      step: {
        type: 'build',
        target: ['women', 'xiang', 'chi', 'xiaolongbao'],
        distractors: ['he', 'mai', 'cha', 'zuo'],
        punct: '。',
        en: 'We’d like to eat soup dumplings.',
        react: ['想吃什么？', 'xiǎng chī shénme?', 'Want to eat what? (我们 + 想 + 吃 + 小笼包)'],
      },
      next: 'kinds',
    },
    kinds: {
      say: ['我们有三种：猪肉的二十块，虾仁的三十五块，蟹粉的四十八块。', 'wǒmen yǒu sān zhǒng: zhūròu de èrshí kuài, xiārén de sānshíwǔ kuài, xièfěn de sìshíbā kuài.', 'We have three kinds: pork ¥20, shrimp ¥35, crab ¥48.'],
      task: 'Compare the prices. Build: “The shrimp ones are more expensive than the pork ones.”',
      step: {
        type: 'build',
        target: ['xiaren', 'de', 'bi', 'zhurou', 'de', 'gui'],
        accept: [['xiaren', 'de', 'bi', 'zhurou', 'de', 'geng', 'gui']],
        distractors: ['pianyi', 'zui', 'geng'],
        punct: '。',
        en: 'The shrimp ones are more expensive than the pork ones.',
        react: ['嗯？哪个比哪个贵？', 'ńg? nǎge bǐ nǎge guì?', 'Hm? Which is pricier than which? (A 的 + 比 + B 的 + 贵)'],
      },
      next: 'which',
    },
    which: {
      say: ['你们要哪种？', 'nǐmen yào nǎ zhǒng?', 'Which kind would you like?'],
      task: 'Read 小李’s message and order the kind they want.',
      step: {
        type: 'choice',
        note: { zh: '虽然蟹粉的最好吃，但是太贵了。我们要虾仁的吧！', py: 'suīrán xièfěn de zuì hǎochī, dànshì tài guì le. wǒmen yào xiārén de ba!', en: 'Although the crab ones are the tastiest, they’re too expensive. Let’s get shrimp!', from: '小李:' },
        options: [
          { zh: '虾仁的。', py: 'xiārén de.', en: 'Shrimp.', correct: true },
          { zh: '蟹粉的。', py: 'xièfěn de.', en: 'Crab.', react: ['蟹粉的最好吃，可是最贵！你朋友说太贵了。', 'xièfěn de zuì hǎochī, kěshì zuì guì! nǐ péngyou shuō tài guì le.', 'Crab is the tastiest — but the priciest! Your friend said it’s too expensive.'] },
          { zh: '猪肉的。', py: 'zhūròu de.', en: 'Pork.', react: ['猪肉的最便宜……可是你朋友想吃虾仁的。', 'zhūròu de zuì piányi… kěshì nǐ péngyou xiǎng chī xiārén de.', 'Pork is the cheapest… but your friend wants shrimp.'] },
        ],
      },
      next: 'howmany',
    },
    howmany: {
      say: ['好！要几笼？', 'hǎo! yào jǐ lóng?', 'OK! How many baskets?'],
      task: 'One basket each — two baskets. (Remember: “two of something” is 两.)',
      step: {
        type: 'choice',
        options: [
          { zh: '两笼。', py: 'liǎng lóng.', en: 'Two baskets.', correct: true },
          { zh: '二笼。', py: 'èr lóng.', en: 'Two (✗ wrong form).', react: ['“二笼”？是“两笼”！', '“èr lóng”? shì “liǎng lóng”!', '“Èr lóng”? It’s “liǎng lóng”!'] },
          { zh: '一笼。', py: 'yì lóng.', en: 'One basket.', react: ['一笼？你们两个人呢！', 'yì lóng? nǐmen liǎng ge rén ne!', 'Just one? There are two of you!'] },
        ],
      },
      next: 'price',
    },
    price: {
      say: ['两笼虾仁的，一共七十块。', 'liǎng lóng xiārén de, yígòng qīshí kuài.', 'Two baskets of shrimp — ¥70 altogether.'],
      listen: true,
      task: 'Listen to the total and pay the exact amount.',
      step: {
        type: 'pay',
        price: 70,
        words: ['yigong', 'qi', 'shi_10', 'kuai'],
        tooMuch: ['太多了！七十块。', 'tài duō le! qīshí kuài.', 'Too much! Seventy yuan.'],
        tooLittle: ['不对，七十块。', 'bú duì, qīshí kuài.', 'Not quite — seventy yuan.'],
      },
      next: 'taste',
    },
    taste: {
      say: ['小心，很烫！好吃吗？', 'xiǎoxīn, hěn tàng! hǎochī ma?', 'Careful, they’re scalding! Tasty?'],
      mood: 'happy',
      task: 'Answer with 虽然…但是: “Although a bit expensive, they’re delicious!”',
      step: {
        type: 'build',
        target: ['suiran', 'youdian', 'gui', 'danshi', 'hen', 'haochi'],
        commaBefore: ['danshi'],
        distractors: ['bi', 'zui', 'pianyi'],
        punct: '！',
        en: 'Although they’re a bit pricey, they’re delicious!',
        react: ['嗯？虽然……但是……？', 'ńg? suīrán… dànshì…?', 'Hm? Although…, but…? (虽然 + 有点贵 + 但是 + 很好吃)'],
      },
      next: 'bye',
    },
    bye: {
      say: ['哈哈，谢谢！欢迎再来！', 'hāha, xièxie! huānyíng zài lái!', 'Haha, thank you! Come again!'],
      mood: 'happy',
      step: { type: 'none' },
      next: 'end',
    },
  },
};
