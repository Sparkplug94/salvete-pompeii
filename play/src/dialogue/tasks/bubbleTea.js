// Side task · Xujiahui: ordering bubble tea like a local — 一杯珍珠奶茶,
// 中杯 vs 大杯 (listen for the prices), then 半糖少冰 and paying.

export default {
  id: 'bubble_tea',
  title: 'Bubble tea',
  npc: 'teaGirl',
  npcName: { zh: '奶茶店', en: 'Bubble tea stall · Xujiahui' },
  backdrop: 'teashop',
  start: 'hello',
  reward: { flag: 'gotTea', toast: { icon: '🧋', text: 'Got a 中杯珍珠奶茶，半糖少冰 — ordered just like a local!' } },
  nodes: {
    hello: {
      say: ['欢迎光临！你要喝什么？', 'huānyíng guānglín! nǐ yào hē shénme?', 'Welcome! What would you like to drink?'],
      mood: 'happy',
      task: 'Order: “I want a cup of pearl milk tea.”',
      step: {
        type: 'build',
        target: ['wo', 'yao', 'yibei', 'zhenzhu', 'naicha'],
        distractors: ['kafei', 'liangbei', 'cha'],
        punct: '。',
        en: 'I’d like a pearl milk tea.',
        react: ['你要什么？', 'nǐ yào shénme?', 'What would you like? (我 + 要 + 一杯 + 珍珠 + 奶茶)'],
      },
      next: 'size',
    },
    size: {
      say: ['大杯还是中杯？大杯十八块，中杯十五块。', 'dà bēi háishi zhōng bēi? dà bēi shíbā kuài, zhōng bēi shíwǔ kuài.', 'Large or medium? Large is ¥18, medium is ¥15.'],
      listen: true,
      task: 'You’re not that thirsty — order the cheaper size.',
      step: {
        type: 'choice',
        options: [
          { zh: '中杯。', py: 'zhōng bēi.', en: 'Medium.', correct: true },
          { zh: '大杯。', py: 'dà bēi.', en: 'Large.', react: ['大杯十八块，比中杯贵三块哦。哪个便宜？', 'dà bēi shíbā kuài, bǐ zhōng bēi guì sān kuài o. nǎge piányi?', 'Large is ¥18 — ¥3 more than medium. Which one is cheaper?'] },
        ],
      },
      next: 'sweet',
    },
    sweet: {
      say: ['甜度和冰呢？', 'tiándù hé bīng ne?', 'And the sweetness and ice?'],
      task: 'Build the local favourite: “Half sugar, less ice.”',
      step: {
        type: 'build',
        target: ['bantang', 'shaobing'],
        distractors: ['qubing', 'tang_sugar', 'duo'],
        commaBefore: ['shaobing'],
        punct: '。',
        en: 'Half sugar, less ice.',
        react: ['半糖？少冰？还是……', 'bàn táng? shǎo bīng? háishi…', 'Half sugar? Less ice? Or…? (半糖 + 少冰)'],
      },
      next: 'pay',
    },
    pay: {
      say: ['好的，中杯珍珠奶茶，半糖少冰。一共十五块。', 'hǎo de, zhōng bēi zhēnzhū nǎichá, bàn táng shǎo bīng. yígòng shíwǔ kuài.', 'OK — medium pearl milk tea, half sugar, less ice. ¥15 altogether.'],
      listen: true,
      task: 'Pay the exact amount.',
      step: {
        type: 'pay',
        price: 15,
        words: ['yigong', 'shi_10', 'wu', 'kuai'],
        tooMuch: ['太多了！十五块。', 'tài duō le! shíwǔ kuài.', 'Too much! It’s ¥15.'],
        tooLittle: ['不够，是十五块。', 'bú gòu, shì shíwǔ kuài.', 'Not enough — it’s ¥15.'],
      },
      next: 'bye',
    },
    bye: {
      say: ['请拿好，慢走！', 'qǐng ná hǎo, màn zǒu!', 'Here you go — take care!'],
      mood: 'happy',
      step: { type: 'none' },
      next: 'end',
    },
  },
};
