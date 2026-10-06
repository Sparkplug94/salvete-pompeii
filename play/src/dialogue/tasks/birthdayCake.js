// HSK 2 · The birthday cake: ordering at the bakery on 陕西南路 — how many
// people, what to write on it (祝你生日快乐), his age, and paying ¥128.

export default {
  id: 'birthday_cake',
  title: 'The birthday cake',
  npc: 'baker',
  npcName: { zh: '面包店', en: 'Baker · 陕西南路' },
  backdrop: 'bakery',
  start: 'hello',
  reward: { flag: 'gotCake', toast: { icon: '🎂', text: 'Got the cake: “祝你生日快乐”, twenty candles.' } },
  nodes: {
    hello: {
      say: ['你好！要买点儿什么？', 'nǐ hǎo! yào mǎi diǎnr shénme?', 'Hello! What can I get you?'],
      task: 'Ask for a birthday cake.',
      step: {
        type: 'build',
        target: ['wo', 'yao', 'yi', 'ge', 'shengri', 'dangao'],
        distractors: ['jian_item', 'mianbao', 'he'],
        punct: '。',
        en: 'I’d like a birthday cake.',
        react: ['要什么？', 'yào shénme?', 'You want what? (I + want + one + 个 + birthday + cake)'],
      },
      next: 'people',
    },
    people: {
      say: ['好的。几个人吃？', 'hǎo de. jǐ ge rén chī?', 'Sure. How many people will be eating?'],
      task: '小李, 李妈妈, 丽丽 and you.',
      step: {
        type: 'choice',
        options: [
          { zh: '四个人。', py: 'sì ge rén.', en: 'Four people.', correct: true },
          { zh: '一个人。', py: 'yí ge rén.', en: 'One person.', react: ['一个人吃一个生日蛋糕？太多了吧！', 'yí ge rén chī yí ge shēngrì dàngāo? tài duō le ba!', 'One person eating a whole birthday cake? That’s a lot!'] },
          { zh: '四十个人。', py: 'sìshí ge rén.', en: 'Forty people.', react: ['四十个？那要一个很大很大的蛋糕！你朋友说只有四个人。', 'sìshí ge? nà yào yí ge hěn dà hěn dà de dàngāo! nǐ péngyou shuō zhǐ yǒu sì ge rén.', 'Forty? That needs an enormous cake! Your friend says it’s only four.'] },
        ],
      },
      next: 'write',
    },
    write: {
      say: ['那这个小的就可以。上面写什么字？', 'nà zhège xiǎo de jiù kěyǐ. shàngmiàn xiě shénme zì?', 'Then this small one will do. What shall I write on it?'],
      task: 'Have them write “Happy birthday to you!”',
      step: {
        type: 'build',
        target: ['zhu_wish', 'ni', 'shengrikuaile'],
        distractors: ['xinnian', 'wo', 'kuaile'],
        punct: '！',
        en: 'Happy birthday to you!',
        react: ['写什么？', 'xiě shénme?', 'Write what? (wish + you + happy birthday)'],
      },
      next: 'age',
    },
    age: {
      say: ['好！你朋友今年多大？我放蜡烛。', 'hǎo! nǐ péngyou jīnnián duō dà? wǒ fàng làzhú.', 'Good! How old is your friend this year? I’ll add the candles.'],
      task: '小李 is turning twenty.',
      step: {
        type: 'choice',
        options: [
          { zh: '他今年二十岁。', py: 'tā jīnnián èrshí suì.', en: 'He’s twenty this year.', correct: true },
          { zh: '他今年十二岁。', py: 'tā jīnnián shí’èr suì.', en: 'He’s twelve this year.', react: ['十二岁？你朋友说不对，是二十！', 'shí’èr suì? nǐ péngyou shuō bú duì, shì èrshí!', 'Twelve? Your friend says no — twenty!'] },
          { zh: '他今年两岁。', py: 'tā jīnnián liǎng suì.', en: 'He’s two this year.', react: ['两岁？哈哈，那他还不会吃蛋糕呢！', 'liǎng suì? hāha, nà tā hái bú huì chī dàngāo ne!', 'Two? Haha, then he can’t even eat cake yet!'] },
        ],
      },
      next: 'pay',
    },
    pay: {
      say: ['二十岁生日快乐！一共一百二十八块。', 'èrshí suì shēngrì kuàilè! yígòng yìbǎi èrshíbā kuài.', 'Happy twentieth! That’s ¥128 altogether.'],
      mood: 'happy',
      listen: true,
      task: 'Pay the exact amount.',
      step: {
        type: 'pay',
        price: 128,
        words: ['yigong', 'bai_100', 'er', 'shi_10', 'ba', 'kuai'],
        tooMuch: ['太多了，一百二十八块。', 'tài duō le, yìbǎi èrshíbā kuài.', 'Too much — ¥128.'],
        tooLittle: ['不够，一百二十八块。', 'bú gòu, yìbǎi èrshíbā kuài.', 'Not enough — ¥128.'],
      },
      next: 'bye',
    },
    bye: {
      say: ['给你。蛋糕很软，路上小心！', 'gěi nǐ. dàngāo hěn ruǎn, lùshang xiǎoxīn!', 'Here you go. The cake is soft — careful on the way!'],
      task: 'Thank the baker.',
      step: {
        type: 'choice',
        options: [
          { zh: '谢谢！再见！', py: 'xièxie! zàijiàn!', en: 'Thanks! Bye!', correct: true },
          { zh: '生日快乐！', py: 'shēngrì kuàilè!', en: 'Happy birthday!', react: ['哈哈，今天不是我的生日！', 'hāha, jīntiān bú shì wǒ de shēngrì!', 'Haha, it’s not my birthday!'] },
        ],
      },
      next: 'end',
    },
  },
};
