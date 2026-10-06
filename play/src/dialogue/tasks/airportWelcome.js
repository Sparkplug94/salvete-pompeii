// HSK 1 · The very first conversation: your travel guide 张导游 picks you
// up at Pudong Arrivals and teaches three survival sentences — 你好, 我是…人
// and 我听不懂. Uses the player's name and country ({NAME}, {C}, {cid} …,
// filled in by story/profile.js when the encounter starts).

export default {
  id: 'airport_welcome',
  title: 'Welcome to Shanghai!',
  npc: 'tourGuide',
  npcName: { zh: '张导游', en: 'Mr Zhang · your travel guide' },
  backdrop: 'arrivals',
  start: 'hello',
  reward: { flag: 'arrived', toast: { icon: '🛬', text: 'Welcome to Shanghai! Three survival sentences learned.' } },
  nodes: {
    hello: {
      say: ['你好！你好！', 'nǐ hǎo! nǐ hǎo!', 'Hello! Hello!'],
      mood: 'happy',
      task: 'Your very first Chinese word! He says 你好 (nǐ hǎo, “hello”). Say it back.',
      step: {
        type: 'choice',
        options: [
          { zh: '你好！', py: 'nǐ hǎo!', en: 'Hello!', correct: true },
          { zh: '再见！', py: 'zàijiàn!', en: 'Goodbye!', react: ['再见？你刚到上海！', 'zàijiàn? nǐ gāng dào Shànghǎi!', 'Goodbye? You’ve only just arrived in Shanghai!'] },
          { zh: '谢谢！', py: 'xièxie!', en: 'Thank you!', react: ['不客气！可是我们先说“你好”吧。', 'bú kèqi! kěshì wǒmen xiān shuō “nǐ hǎo” ba.', 'You’re welcome! But let’s start with “hello”.'] },
        ],
        note: ['见面的时候说“你好”。', 'jiànmiàn de shíhou shuō “nǐ hǎo”.', 'When you meet someone, say 你好.'],
      },
      next: 'name',
    },
    name: {
      say: ['我是张导游。你是{NAME}吧？', 'wǒ shì Zhāng dǎoyóu. nǐ shì {NAME} ba?', 'I’m Zhang, your guide. You must be {NAME}?'],
      task: 'Yes, that’s you! Tell him your name: 我叫… (wǒ jiào …, “my name is …”).',
      step: {
        type: 'choice',
        options: [
          { zh: '对！我叫{NAME}。', py: 'duì! wǒ jiào {NAME}.', en: 'Yes! My name is {NAME}.', correct: true },
          { zh: '我叫张导游。', py: 'wǒ jiào Zhāng dǎoyóu.', en: 'My name is Zhang the guide.', react: ['不不不，我是张导游！你是{NAME}！哈哈。', 'bù bù bù, wǒ shì Zhāng dǎoyóu! nǐ shì {NAME}! hāha.', 'No, no — I’m Zhang the guide! You’re {NAME}! Haha.'] },
          { zh: '我是飞机。', py: 'wǒ shì fēijī.', en: 'I am a plane.', react: ['哈哈，你不是飞机，你坐飞机！', 'hāha, nǐ bú shì fēijī, nǐ zuò fēijī!', 'Haha, you’re not a plane — you came BY plane!'] },
        ],
      },
      next: 'flight',
    },
    flight: {
      say: ['欢迎你来上海！你从{C}来。路上好吗？', 'huānyíng nǐ lái Shànghǎi! nǐ cóng {Cpy} lái. lùshang hǎo ma?', 'Welcome to Shanghai! You flew in from {Cen}. Good trip?'],
      mood: 'happy',
      task: 'Tell him it was fine — 很好 (hěn hǎo) — and thank him.',
      step: {
        type: 'choice',
        options: [
          { zh: '很好，谢谢！', py: 'hěn hǎo, xièxie!', en: 'Very good, thanks!', correct: true },
          { zh: '我很好吃。', py: 'wǒ hěn hǎochī.', en: 'I am very tasty.', react: ['哈哈！你很“好吃”？是“很好”！', 'hāha! nǐ hěn “hǎochī”? shì “hěn hǎo”!', 'Haha! You’re “tasty”? It’s 很好, “very good”!'] },
          { zh: '不客气！', py: 'bú kèqi!', en: 'You’re welcome!', react: ['不客气？我没有说谢谢啊！', 'bú kèqi? wǒ méiyǒu shuō xièxie a!', 'You’re welcome? I didn’t say thank you!'] },
        ],
      },
      next: 'country',
    },
    country: {
      say: ['在上海，很多人会问你：“你是哪国人？”', 'zài Shànghǎi, hěn duō rén huì wèn nǐ: “nǐ shì nǎ guó rén?”', 'In Shanghai lots of people will ask you: “Which country are you from?”'],
      task: 'Survival sentence 2: say where you’re from — 我 (I) + 是 (am) + {C} ({Cen}) + 人 (person).',
      step: {
        type: 'build',
        target: ['wo', 'shi', '{cid}', 'ren'],
        distractors: ['ni', 'zhongguo', 'ma'],
        punct: '。',
        en: 'I’m {Cadj}.',
        react: ['嗯？你是哪国人？', 'ńg? nǐ shì nǎ guó rén?', 'Hm? (I + am + {Cen} + person)'],
      },
      next: 'fast',
    },
    fast: {
      say: ['太好了！上海有二十多条地铁线，每天有一千多万人坐地铁，我们现在先坐车去人民广场……', 'tài hǎo le! Shànghǎi yǒu èrshí duō tiáo dìtiě xiàn, měi tiān yǒu yì qiān duō wàn rén zuò dìtiě, wǒmen xiànzài xiān zuò chē qù Rénmín Guǎngchǎng…', '(He’s talking way too fast — something about metro lines, millions of people and People’s Square…)'],
      task: 'Way too fast! Survival sentence 3 — the most useful one of all: tell him you don’t understand.',
      step: {
        type: 'choice',
        options: [
          { zh: '对不起，我听不懂。', py: 'duìbuqǐ, wǒ tīng bu dǒng.', en: 'Sorry, I don’t understand.', correct: true },
          { zh: '好的，好的！', py: 'hǎo de, hǎo de!', en: 'Sure, sure!', react: ['好的？那我刚才说了什么？哈哈，你没听懂吧！', 'hǎo de? nà wǒ gāngcái shuō le shénme? hāha, nǐ méi tīng dǒng ba!', 'Sure? Then what did I just say? Haha — you didn’t get it, did you!'] },
          { zh: '我是上海人。', py: 'wǒ shì Shànghǎi rén.', en: 'I’m from Shanghai.', react: ['你是上海人？那你一定听得懂！哈哈。', 'nǐ shì Shànghǎi rén? nà nǐ yídìng tīng de dǒng! hāha.', 'From Shanghai? Then you’d understand me! Haha.'] },
        ],
        note: ['听不懂 = 听了，可是不懂。也可以说：“请说慢一点儿。”', 'tīng bu dǒng = tīng le, kěshì bù dǒng. yě kěyǐ shuō: “qǐng shuō màn yìdiǎnr.”', '听不懂 = I hear it but don’t understand. Also handy: 请说慢一点儿 “please speak more slowly”.'],
      },
      next: 'slow',
    },
    slow: {
      say: ['哈哈，对不起！我说得太快了。我们走吧！我送你去人民广场。', 'hāha, duìbuqǐ! wǒ shuō de tài kuài le. wǒmen zǒu ba! wǒ sòng nǐ qù Rénmín Guǎngchǎng.', 'Haha, sorry! I spoke too fast. Let’s go! I’ll drive you to People’s Square.'],
      mood: 'happy',
      task: 'Let’s go! Say “OK!” — 好的 (hǎo de).',
      step: {
        type: 'choice',
        options: [
          { zh: '好的！谢谢你！', py: 'hǎo de! xièxie nǐ!', en: 'OK! Thank you!', correct: true },
          { zh: '再见！', py: 'zàijiàn!', en: 'Goodbye!', react: ['再见？你要一个人去人民广场吗？', 'zàijiàn? nǐ yào yí ge rén qù Rénmín Guǎngchǎng ma?', 'Goodbye? You want to get to People’s Square on your own?'] },
        ],
      },
      next: 'bye',
    },
    bye: {
      say: ['不客气！你的中文很好！', 'bú kèqi! nǐ de Zhōngwén hěn hǎo!', 'You’re welcome! Your Chinese is great!'],
      mood: 'happy',
      step: { type: 'none' },
      next: 'end',
    },
  },
};
