// HSK 2 · Market day with 爷爷: buying by the 斤 at the wet market (菜场) in
// 老西门 — 两斤西红柿，一斤鸡蛋 — a little haggling, and paying.

export default {
  id: 'wet_market',
  title: 'At the wet market',
  npc: 'caiAyi',
  npcName: { zh: '菜场阿姨', en: 'Vegetable seller · 老西门' },
  backdrop: 'market',
  start: 'hello',
  reward: { flag: 'boughtGroceries', toast: { icon: '🍅', text: 'Bought 两斤西红柿 and 一斤鸡蛋 for 爷爷.' } },
  nodes: {
    hello: {
      say: ['来来来，新鲜的菜！今天要什么？', 'lái lái lái, xīnxiān de cài! jīntiān yào shénme?', 'Come on, come on — fresh veg! What’ll it be today?'],
      task: 'Buy what’s on 爷爷’s list (by the 斤 — half a kilo).',
      step: {
        type: 'menu',
        title: ['菜场', 'càichǎng · today’s prices, per 斤'],
        note: { zh: '两斤西红柿，一斤鸡蛋。', py: 'liǎng jīn xīhóngshì, yì jīn jīdàn.', en: 'Two jin of tomatoes, one jin of eggs.', from: '爷爷:' },
        items: [
          { id: 'xihongshi', price: 6, mw: 'jin_weight', per: '斤' },
          { id: 'jidan', price: 8, mw: 'jin_weight', per: '斤' },
          { id: 'pingguo', price: 5, mw: 'jin_weight', per: '斤' },
          { id: 'zhurou', price: 18, mw: 'jin_weight', per: '斤' },
          { id: 'yu_fish', price: 25, mw: 'tiao', per: '条' },
          { id: 'cai', price: 4, mw: 'jin_weight', per: '斤' },
        ],
        want: { xihongshi: 2, jidan: 1 },
        en: 'Two jin of tomatoes, one jin of eggs.',
        react: ['嗯？你爷爷要什么？再看看吧。', 'ńg? nǐ yéye yào shénme? zài kànkan ba.', 'Hm? What does your grandpa want? Check again. (西红柿 ×2, 鸡蛋 ×1)'],
        words: ['caichang', 'xihongshi', 'jidan', 'jin_weight'],
      },
      next: 'haggle',
    },
    haggle: {
      say: ['两斤西红柿，一斤鸡蛋——一共二十块。', 'liǎng jīn xīhóngshì, yì jīn jīdàn — yígòng èrshí kuài.', 'Two jin of tomatoes, one jin of eggs — ¥20 altogether.'],
      listen: true,
      task: '爷爷 nudges you: “每次都要讲价！” (always haggle!) Ask for a little discount.',
      step: {
        type: 'choice',
        options: [
          { zh: '阿姨，便宜一点儿吧！', py: 'āyí, piányi yìdiǎnr ba!', en: 'Auntie, make it a little cheaper!', correct: true },
          { zh: '太便宜了！', py: 'tài piányi le!', en: 'That’s too cheap!', react: ['太便宜？那我卖你三十块，好不好？哈哈！', 'tài piányi? nà wǒ mài nǐ sānshí kuài, hǎo bu hǎo? hāha!', 'Too cheap? Then I’ll charge you ¥30, OK? Haha!'] },
          { zh: '我要二十斤。', py: 'wǒ yào èrshí jīn.', en: 'I want twenty jin.', react: ['二十斤？你们吃得完吗？', 'èrshí jīn? nǐmen chī de wán ma?', 'Twenty jin? Can you even eat that much?'] },
        ],
      },
      next: 'pay',
    },
    pay: {
      say: ['好吧，你爷爷是老客人。十八块！', 'hǎo ba, nǐ yéye shì lǎo kèrén. shíbā kuài!', 'Alright, your grandpa’s a regular. ¥18!'],
      mood: 'happy',
      listen: true,
      task: 'Pay the exact amount.',
      step: {
        type: 'pay',
        price: 18,
        words: ['shi_10', 'ba', 'kuai'],
        tooMuch: ['太多了，十八块。', 'tài duō le, shíbā kuài.', 'Too much — ¥18.'],
        tooLittle: ['不够，十八块。', 'bú gòu, shíbā kuài.', 'Not enough — ¥18.'],
      },
      next: 'bye',
    },
    bye: {
      say: ['再送你一点儿葱！慢走啊！', 'zài sòng nǐ yìdiǎnr cōng! màn zǒu a!', 'Here’s a few spring onions for free! Take care!'],
      task: 'Thank her.',
      step: {
        type: 'choice',
        options: [
          { zh: '谢谢阿姨！再见！', py: 'xièxie āyí! zàijiàn!', en: 'Thank you! Bye!', correct: true },
          { zh: '我不要葱。', py: 'wǒ bú yào cōng.', en: 'I don’t want onions.', react: ['不要？你爷爷做西红柿炒鸡蛋要放葱的！', 'bú yào? nǐ yéye zuò xīhóngshì chǎo jīdàn yào fàng cōng de!', 'No? Your grandpa puts spring onion in his tomato and egg!'] },
        ],
      },
      next: 'end',
    },
  },
};
