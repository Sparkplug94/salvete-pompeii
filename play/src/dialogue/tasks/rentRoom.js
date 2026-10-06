// HSK 3 · Renting a room for 丽丽 near 交通大学: budget, comparing two
// flats (离…近/远, 有/没有厨房), 比 and closing the deal.

export default {
  id: 'rent_room',
  title: 'A room for 丽丽',
  npc: 'estateAgent',
  npcName: { zh: '王经理', en: 'Mr Wang · estate agent' },
  backdrop: 'agency',
  start: 'hello',
  reward: { flag: 'liliRoom', toast: { icon: '🔑', text: '丽丽 has a room: flat B — kitchen, quiet, ¥3,200 a month!' } },
  nodes: {
    hello: {
      say: ['你好！欢迎！你们要租房子吗？', 'nǐ hǎo! huānyíng! nǐmen yào zū fángzi ma?', 'Hello, welcome! Looking to rent a place?'],
      task: 'Tell him your friend wants to rent a flat.',
      step: {
        type: 'build',
        target: ['wo', 'pengyou', 'xiang', 'zu', 'fangzi'],
        distractors: ['mai', 'yao_med', 'kan'],
        punct: '。',
        en: 'My friend wants to rent a flat.',
        react: ['什么？', 'shénme?', 'Sorry? (my + friend + wants + rent + flat)'],
      },
      next: 'budget',
    },
    budget: {
      say: ['好的。一个月的房租，你们想要多少钱的？', 'hǎo de. yí ge yuè de fángzū, nǐmen xiǎng yào duōshao qián de?', 'Sure. What’s your monthly budget?'],
      task: '丽丽 told you: no more than ¥3,500 a month.',
      step: {
        type: 'choice',
        options: [
          { zh: '三千多，不要太贵。', py: 'sānqiān duō, bú yào tài guì.', en: 'A bit over three thousand — not too expensive.', correct: true },
          { zh: '一万块！', py: 'yí wàn kuài!', en: 'Ten thousand!', react: ['一万？你朋友很有钱啊！', 'yí wàn? nǐ péngyou hěn yǒu qián a!', 'Ten thousand? Your friend must be rich!'] },
          { zh: '不要钱的。', py: 'bú yào qián de.', en: 'A free one.', react: ['哈哈，上海没有不要钱的房子。', 'hāha, Shànghǎi méiyǒu bú yào qián de fángzi.', 'Haha, there’s no such thing as a free flat in Shanghai.'] },
        ],
      },
      next: 'options',
    },
    options: {
      say: ['我有两个房子。A离学校很近，但是没有厨房，三千八。B有厨房，离学校远一点儿，走路二十分钟，三千二。', 'wǒ yǒu liǎng ge fángzi. A lí xuéxiào hěn jìn, dànshì méiyǒu chúfáng, sānqiān bā. B yǒu chúfáng, lí xuéxiào yuǎn yìdiǎnr, zǒulù èrshí fēnzhōng, sānqiān èr.', 'I have two. A is close to the university but has no kitchen — ¥3,800. B has a kitchen, a bit further away — a twenty-minute walk — ¥3,200.'],
      listen: true,
      task: '丽丽 loves cooking and doesn’t mind walking. Which one?',
      step: {
        type: 'choice',
        options: [
          { zh: 'B，因为她喜欢做饭。', py: 'B, yīnwèi tā xǐhuan zuò fàn.', en: 'B — she loves cooking.', correct: true },
          { zh: 'A，因为离学校近。', py: 'A, yīnwèi lí xuéxiào jìn.', en: 'A — it’s near the university.', react: ['可是A没有厨房，你朋友不是喜欢做饭吗？', 'kěshì A méiyǒu chúfáng, nǐ péngyou bú shì xǐhuan zuò fàn ma?', 'But A has no kitchen — didn’t you say she loves cooking?'] },
          { zh: '都不要。', py: 'dōu bú yào.', en: 'Neither.', react: ['都不要？你们再想想。', 'dōu bú yào? nǐmen zài xiǎngxiang.', 'Neither? Think it over.'] },
        ],
      },
      next: 'ask',
    },
    ask: {
      say: ['B很好！很安静，有空调，洗手间也很干净。', 'B hěn hǎo! hěn ānjìng, yǒu kōngtiáo, xǐshǒujiān yě hěn gānjìng.', 'B’s lovely — quiet, air-conditioned, and the bathroom is very clean.'],
      task: 'Compare the prices with 比 — and decide.',
      step: {
        type: 'choice',
        options: [
          { zh: 'B比A便宜，我们租B吧！', py: 'B bǐ A piányi, wǒmen zū B ba!', en: 'B is cheaper than A — we’ll take B!', correct: true },
          { zh: 'B比A贵，我们租A吧。', py: 'B bǐ A guì, wǒmen zū A ba.', en: 'B is pricier than A — let’s take A.', react: ['不对，B比A便宜六百块！', 'bú duì, B bǐ A piányi liùbǎi kuài!', 'No — B is ¥600 cheaper than A!'] },
          { zh: '我们再看看别的吧。', py: 'wǒmen zài kànkan biéde ba.', en: 'Let’s look at others.', react: ['好吧……可是这么好的房子，明天就没有了！', 'hǎo ba… kěshì zhème hǎo de fángzi, míngtiān jiù méiyǒu le!', 'Fine… but a flat this good will be gone tomorrow!'] },
        ],
      },
      next: 'deal',
    },
    deal: {
      say: ['好！那明天下午来签合同，带上护照。', 'hǎo! nà míngtiān xiàwǔ lái qiān hétong, dài shàng hùzhào.', 'Great! Come tomorrow afternoon to sign — bring her passport.'],
      mood: 'happy',
      task: 'Wrap it up politely.',
      step: {
        type: 'choice',
        options: [
          { zh: '好的，谢谢您！明天见。', py: 'hǎo de, xièxie nín! míngtiān jiàn.', en: 'Great, thank you! See you tomorrow.', correct: true },
          { zh: '护照？我们没有护照。', py: 'hùzhào? wǒmen méiyǒu hùzhào.', en: 'Passport? We don’t have one.', react: ['没有护照？那她是怎么来中国的？', 'méiyǒu hùzhào? nà tā shì zěnme lái Zhōngguó de?', 'No passport? Then how did she get to China?'] },
        ],
      },
      next: 'end',
    },
  },
};
