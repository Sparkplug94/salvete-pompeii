// HSK 2 · Cooking 西红柿炒鸡蛋 with 爷爷: putting steps in order with
// 先…然后…最后…, and the Shanghainese secret (a little sugar).

export default {
  id: 'cook_eggs',
  title: 'Tomato and egg, 爷爷’s way',
  npc: 'yeye',
  npcName: { zh: '爷爷', en: '爷爷 · in the kitchen' },
  backdrop: 'oldhome',
  start: 'first',
  reward: { flag: 'yeyeCooked', toast: { icon: '🍳', text: 'You cooked 西红柿炒鸡蛋 with 爷爷!' } },
  nodes: {
    first: {
      say: ['今天爷爷教你做西红柿炒鸡蛋！第一步，先做什么？', 'jīntiān yéye jiāo nǐ zuò xīhóngshì chǎo jīdàn! dì-yī bù, xiān zuò shénme?', 'Today Grandpa teaches you tomato and egg stir-fry! Step one — what do we do first?'],
      task: 'First, wash the tomatoes.',
      step: {
        type: 'build',
        target: ['xian_first', 'xi_wash', 'xihongshi'],
        distractors: ['ranhou', 'chi', 'jidan'],
        punct: '。',
        en: 'First wash the tomatoes.',
        react: ['先做什么？', 'xiān zuò shénme?', 'First what? (first + wash + tomatoes)'],
      },
      next: 'then',
    },
    then: {
      say: ['对！洗好了。然后呢？', 'duì! xǐ hǎo le. ránhòu ne?', 'Right! Washed. And then?'],
      task: 'Then stir-fry the eggs.',
      step: {
        type: 'build',
        target: ['ranhou', 'chao', 'jidan'],
        distractors: ['xian_first', 'he', 'yu_fish'],
        punct: '。',
        en: 'Then stir-fry the eggs.',
        react: ['然后呢？', 'ránhòu ne?', 'And then? (then + stir-fry + eggs)'],
      },
      next: 'last',
    },
    last: {
      say: ['鸡蛋炒好了，很香吧？最后呢？', 'jīdàn chǎo hǎo le, hěn xiāng ba? zuìhòu ne?', 'The eggs are done — smells good, right? And finally?'],
      task: 'Finally, put in the tomatoes.',
      step: {
        type: 'choice',
        options: [
          { zh: '最后放西红柿。', py: 'zuìhòu fàng xīhóngshì.', en: 'Finally, put in the tomatoes.', correct: true },
          { zh: '最后吃西红柿。', py: 'zuìhòu chī xīhóngshì.', en: 'Finally, eat the tomatoes.', react: ['还没做好呢，不能吃！哈哈。', 'hái méi zuò hǎo ne, bù néng chī! hāha.', 'It’s not ready yet — no eating! Haha.'] },
          { zh: '最后洗鸡蛋。', py: 'zuìhòu xǐ jīdàn.', en: 'Finally, wash the eggs.', react: ['洗鸡蛋？鸡蛋已经炒好了！', 'xǐ jīdàn? jīdàn yǐjīng chǎo hǎo le!', 'Wash the eggs? They’re already cooked!'] },
        ],
      },
      next: 'sugar',
    },
    sugar: {
      say: ['上海人做这个菜，要放一点儿糖。你说放多少？', 'Shànghǎi rén zuò zhège cài, yào fàng yìdiǎnr táng. nǐ shuō fàng duōshao?', 'Shanghainese put a little sugar in this dish. How much, do you think?'],
      task: '爷爷 said: a little (一点儿).',
      step: {
        type: 'choice',
        options: [
          { zh: '放一点儿吧。', py: 'fàng yìdiǎnr ba.', en: 'Just a little.', correct: true },
          { zh: '放很多很多！', py: 'fàng hěn duō hěn duō!', en: 'Loads and loads!', react: ['很多？那就是蛋糕了！哈哈。', 'hěn duō? nà jiù shì dàngāo le! hāha.', 'Loads? Then it’s a cake! Haha.'] },
          { zh: '不放。', py: 'bú fàng.', en: 'None.', react: ['不放？那不是上海的味道了！', 'bú fàng? nà bú shì Shànghǎi de wèidao le!', 'None? Then it won’t taste like Shanghai!'] },
        ],
      },
      next: 'taste',
    },
    taste: {
      say: ['做好了！你尝尝，好吃吗？', 'zuò hǎo le! nǐ chángchang, hǎochī ma?', 'Done! Have a taste — is it good?'],
      mood: 'happy',
      task: 'Tell 爷爷 what you think.',
      step: {
        type: 'choice',
        options: [
          { zh: '很好吃！爷爷做的菜最好吃！', py: 'hěn hǎochī! yéye zuò de cài zuì hǎochī!', en: 'Delicious! Grandpa’s cooking is the best!', correct: true },
          { zh: '很好看！', py: 'hěn hǎokàn!', en: 'It looks nice!', react: ['好看，也好吃！你尝尝啊！', 'hǎokàn, yě hǎochī! nǐ chángchang a!', 'Looks nice and tastes nice! Go on, taste it!'] },
        ],
      },
      next: 'end',
    },
  },
};
