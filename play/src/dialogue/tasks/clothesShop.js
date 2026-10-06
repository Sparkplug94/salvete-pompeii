// HSK 2 · A birthday present for 小李: shopping for clothes with 丽丽 —
// colours, sizes (大号), trying on (试一下), haggling (便宜一点儿) and paying.

export default {
  id: 'clothes_shop',
  title: 'A present for 小李',
  npc: 'shopGirl',
  npcName: { zh: '店员', en: 'Shop assistant · 南京东路' },
  backdrop: 'clothes',
  start: 'hello',
  reward: { flag: 'boughtGift', toast: { icon: '🎁', text: 'Bought 小李’s present: a blue hoodie, size 大号.' } },
  nodes: {
    hello: {
      say: ['欢迎光临！你们想买什么？', 'huānyíng guānglín! nǐmen xiǎng mǎi shénme?', 'Welcome! What would you like?'],
      task: '丽丽 whispers: “We want clothes for 小李!” Say you’d like to buy a piece of clothing.',
      step: {
        type: 'build',
        target: ['wo', 'xiang', 'mai', 'yi', 'jian_item', 'yifu'],
        distractors: ['tiao', 'ge', 'chi'],
        punct: '。',
        en: 'I’d like to buy a piece of clothing.',
        react: ['买什么？', 'mǎi shénme?', 'Buy what? (I + want + buy + one + 件 + clothes)'],
      },
      next: 'who',
    },
    who: {
      say: ['好的！是你自己穿吗？', 'hǎo de! shì nǐ zìjǐ chuān ma?', 'Sure! Is it for you to wear?'],
      task: 'It’s a present — tomorrow is your friend’s birthday.',
      step: {
        type: 'choice',
        options: [
          { zh: '不是，是送朋友的。明天是他的生日。', py: 'bú shì, shì sòng péngyou de. míngtiān shì tā de shēngrì.', en: 'No, it’s a present for a friend. Tomorrow is his birthday.', correct: true },
          { zh: '是，我穿大号。', py: 'shì, wǒ chuān dàhào.', en: 'Yes, I wear a large.', react: ['你穿？那你试一下吧！……嗯？你朋友说不是你？', 'nǐ chuān? nà nǐ shì yíxià ba! … ńg? nǐ péngyou shuō bú shì nǐ?', 'For you? Then try it on! …Hm? Your friend says it’s not for you?'] },
          { zh: '我不喜欢衣服。', py: 'wǒ bù xǐhuan yīfu.', en: 'I don’t like clothes.', react: ['那你来服装店做什么？哈哈。', 'nà nǐ lái fúzhuāngdiàn zuò shénme? hāha.', 'Then what are you doing in a clothes shop? Haha.'] },
        ],
      },
      next: 'colour',
    },
    colour: {
      say: ['生日礼物，太好了！他喜欢什么颜色？', 'shēngrì lǐwù, tài hǎo le! tā xǐhuan shénme yánsè?', 'A birthday present, lovely! What colour does he like?'],
      task: '丽丽 reminds you: 小李’s basketball team plays in blue (蓝色).',
      step: {
        type: 'choice',
        options: [
          { zh: '他喜欢蓝色。', py: 'tā xǐhuan lánsè.', en: 'He likes blue.', correct: true },
          { zh: '他喜欢红色。', py: 'tā xǐhuan hóngsè.', en: 'He likes red.', react: ['红色的？你朋友在摇头呢。', 'hóngsè de? nǐ péngyou zài yáotóu ne.', 'Red? Your friend is shaking her head.'] },
          { zh: '他喜欢黑色。', py: 'tā xǐhuan hēisè.', en: 'He likes black.', react: ['黑色的？你朋友说不对哦。', 'hēisè de? nǐ péngyou shuō bú duì o.', 'Black? Your friend says that’s not right.'] },
        ],
      },
      next: 'size',
    },
    size: {
      say: ['这件蓝色的很好看。他穿大号还是小号？', 'zhè jiàn lánsè de hěn hǎokàn. tā chuān dàhào háishi xiǎohào?', 'This blue one is lovely. Does he wear a large or a small?'],
      task: '小李 is tall — almost 1.85 m.',
      step: {
        type: 'choice',
        options: [
          { zh: '大号。他很高。', py: 'dàhào. tā hěn gāo.', en: 'Large. He’s tall.', correct: true },
          { zh: '小号。他很高。', py: 'xiǎohào. tā hěn gāo.', en: 'Small. He’s tall.', react: ['很高……还要小号？那他穿不了！', 'hěn gāo… hái yào xiǎohào? nà tā chuān bu liǎo!', 'Tall… and a small? He won’t fit into it!'] },
          { zh: '我不知道。', py: 'wǒ bù zhīdào.', en: 'I don’t know.', react: ['没关系，你朋友多高？高的话要大号。', 'méi guānxi, nǐ péngyou duō gāo? gāo de huà yào dàhào.', 'No problem — how tall is he? If he’s tall, a large.'] },
        ],
      },
      next: 'price',
    },
    price: {
      say: ['大号的，三百九十九块。', 'dàhào de, sānbǎi jiǔshíjiǔ kuài.', 'The large one is ¥399.'],
      listen: true,
      task: 'That’s more than you two planned (¥300). Ask for a better price.',
      step: {
        type: 'choice',
        options: [
          { zh: '太贵了！可以便宜一点儿吗？', py: 'tài guì le! kěyǐ piányi yìdiǎnr ma?', en: 'Too expensive! Could it be a bit cheaper?', correct: true },
          { zh: '太便宜了！', py: 'tài piányi le!', en: 'That’s so cheap!', react: ['便宜？那你买两件吧！哈哈。', 'piányi? nà nǐ mǎi liǎng jiàn ba! hāha.', 'Cheap? Then buy two! Haha.'] },
          { zh: '三百九十九块很好。', py: 'sānbǎi jiǔshíjiǔ kuài hěn hǎo.', en: '¥399 is fine.', react: ['你朋友说你们只有三百块哦。', 'nǐ péngyou shuō nǐmen zhǐ yǒu sānbǎi kuài o.', 'Your friend says you only have ¥300.'] },
        ],
      },
      next: 'pay',
    },
    pay: {
      say: ['好吧，生日礼物嘛——三百块！', 'hǎo ba, shēngrì lǐwù ma — sānbǎi kuài!', 'Alright, it’s a birthday present — ¥300!'],
      mood: 'happy',
      listen: true,
      task: 'Pay the exact amount.',
      step: {
        type: 'pay',
        price: 300,
        words: ['san', 'bai_100', 'kuai'],
        tooMuch: ['太多了，三百块。', 'tài duō le, sānbǎi kuài.', 'Too much — ¥300.'],
        tooLittle: ['不够，三百块。', 'bú gòu, sānbǎi kuài.', 'Not enough — ¥300.'],
      },
      next: 'wrap',
    },
    wrap: {
      say: ['要不要帮你们包一下？', 'yào bu yào bāng nǐmen bāo yíxià?', 'Shall I gift-wrap it for you?'],
      task: 'Yes please — it’s a present!',
      step: {
        type: 'choice',
        options: [
          { zh: '要，谢谢！这是生日礼物。', py: 'yào, xièxie! zhè shì shēngrì lǐwù.', en: 'Yes, thanks! It’s a birthday present.', correct: true },
          { zh: '不要，我现在穿。', py: 'bú yào, wǒ xiànzài chuān.', en: 'No, I’ll wear it now.', react: ['你穿？这是你朋友的礼物啊！', 'nǐ chuān? zhè shì nǐ péngyou de lǐwù a!', 'You’ll wear it? It’s your friend’s present!'] },
        ],
      },
      next: 'end',
    },
  },
};
