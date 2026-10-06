// Stage 2 · HSK 2: order lunch for two at a French Concession restaurant —
// 几位, reading a menu with measure words (碗/杯), 还要别的吗, paying.

export default {
  id: 'order_lunch',
  title: 'Order lunch',
  npc: 'waiter',
  npcName: { zh: '服务员', en: 'Waiter · Restaurant' },
  backdrop: 'restaurant',
  start: 'greet',
  reward: { flag: 'hadLunch', toast: { icon: '🍜', text: 'Lunch! 很好吃 (hěn hǎochī) — delicious.' } },
  nodes: {
    greet: {
      say: ['欢迎！几位？', 'huānyíng! jǐ wèi?', 'Welcome! How many of you?'],
      mood: 'happy',
      task: 'You and 小李 are having lunch together. How many people?',
      step: {
        type: 'choice',
        options: [
          { zh: '两位。', py: 'liǎng wèi.', en: 'Two.', correct: true },
          { zh: '二位。', py: 'èr wèi.', en: 'Two (✗ wrong form).', react: ['“二位”？是“两位”吧！', '“èr wèi”? You mean “liǎng wèi”!', '“Èr wèi”? You mean “liǎng wèi”!'] },
          { zh: '一位。', py: 'yí wèi.', en: 'One.', react: ['一位？你朋友呢？', 'yí wèi? nǐ péngyou ne?', 'One? What about your friend?'] },
        ],
      },
      next: 'menu',
    },
    menu: {
      say: ['这边请。这是菜单。你们想吃什么？', 'zhèbiān qǐng. zhè shì càidān. nǐmen xiǎng chī shénme?', 'This way, please. Here’s the menu. What would you like?'],
      task: 'Order what 小李 texted you — plus one rice (米饭) and one tea (茶) for yourself.',
      step: {
        type: 'menu',
        note: { zh: '我要一碗面条，一杯茶。', py: 'wǒ yào yì wǎn miàntiáo, yì bēi chá.', en: 'I’d like a bowl of noodles and a cup of tea.', from: '小李:' },
        items: [
          { id: 'mifan', price: 3, mw: 'wan' },
          { id: 'miantiao', price: 12, mw: 'wan' },
          { id: 'baozi', price: 6, mw: 'ge' },
          { id: 'jiaozi', price: 15, mw: 'wan' },
          { id: 'cha', price: 3, mw: 'bei' },
          { id: 'kafei', price: 18, mw: 'bei' },
        ],
        want: { mifan: 1, miantiao: 1, cha: 2 },
        en: 'One rice, one noodles, two teas.',
        react: ['嗯？你朋友要什么？再看看吧。', 'ńg? nǐ péngyou yào shénme? zài kànkan ba.', 'Hm? What did your friend want? Check again. (面条 ×1, 米饭 ×1, 茶 ×2)'],
        words: ['caidan', 'mifan', 'miantiao', 'cha', 'wan', 'bei'],
      },
      next: 'more',
    },
    more: {
      say: ['好的。还要别的吗？', 'hǎo de. hái yào biéde ma?', 'Sure. Anything else?'],
      task: 'That’s everything — say no, thank you.',
      step: {
        type: 'choice',
        options: [
          { zh: '不要了，谢谢。', py: 'bú yào le, xièxie.', en: 'No more, thanks.', correct: true },
          { zh: '是！', py: 'shì!', en: 'Yes!', react: ['“是”？你还要什么？', '“shì”? nǐ hái yào shénme?', '“Yes”? What else do you want?'] },
          { zh: '再见！', py: 'zàijiàn!', en: 'Goodbye!', react: ['再见？你们还没吃呢！', 'zàijiàn? nǐmen hái méi chī ne!', 'Goodbye? You haven’t eaten yet!'] },
        ],
      },
      next: 'food',
    },
    food: {
      say: ['菜来了！好吃吗？', 'cài lái le! hǎochī ma?', 'Here’s your food! Is it good?'],
      mood: 'happy',
      task: 'The noodles are great. Tell her!',
      step: {
        type: 'choice',
        options: [
          { zh: '很好吃！', py: 'hěn hǎochī!', en: 'Delicious!', correct: true },
          { zh: '很贵！', py: 'hěn guì!', en: 'Very expensive!', react: ['贵？不贵吧！', 'guì? bú guì ba!', 'Expensive? It’s not expensive!'] },
          { zh: '很远！', py: 'hěn yuǎn!', en: 'Very far!', react: ['远？什么远？', 'yuǎn? shénme yuǎn?', 'Far? What’s far?'] },
        ],
      },
      next: 'price',
    },
    price: {
      say: ['一共二十一块。', 'yígòng èrshíyī kuài.', 'That’s ¥21 altogether.'],
      listen: true,
      task: 'Listen to the total and pay the exact amount.',
      step: {
        type: 'pay',
        price: 21,
        words: ['yigong', 'er', 'shi_10', 'yi', 'kuai'],
        tooMuch: ['太多了！二十一块。', 'tài duō le! èrshíyī kuài.', 'Too much! Twenty-one yuan.'],
        tooLittle: ['不对，二十一块。', 'bú duì, èrshíyī kuài.', 'Not quite — twenty-one yuan.'],
      },
      next: 'bye',
    },
    bye: {
      say: ['谢谢！欢迎再来！', 'xièxie! huānyíng zài lái!', 'Thank you! Please come again!'],
      mood: 'happy',
      task: 'Say goodbye.',
      step: {
        type: 'choice',
        options: [
          { zh: '再见！', py: 'zàijiàn!', en: 'Goodbye!', correct: true },
          { zh: '你好！', py: 'nǐ hǎo!', en: 'Hello!', react: ['你好？我们说“再见”！', 'nǐ hǎo? wǒmen shuō “zàijiàn”!', 'Hello? We’re saying goodbye!'] },
          { zh: '不客气！', py: 'bú kèqi!', en: 'You’re welcome!', react: ['嗯？是我谢谢你！', 'ńg? shì wǒ xièxie nǐ!', 'Hm? I’m thanking you!'] },
        ],
      },
      next: 'end',
    },
  },
};
