// Stage 2 side task · HSK 2: a coffee on 太仓路 — 一杯, …还是…？, 热/冰.

export default {
  id: 'buy_coffee',
  title: 'Buy a coffee',
  npc: 'barista',
  npcName: { zh: '咖啡师', en: 'Barista · Café' },
  backdrop: 'concession',
  start: 'hello',
  reward: { flag: 'gotCoffee', toast: { icon: '☕', text: 'Got 一杯小杯冰咖啡 — a small iced coffee!' } },
  nodes: {
    hello: {
      say: ['你好！要喝什么？', 'nǐ hǎo! yào hē shénme?', 'Hi! What would you like to drink?'],
      mood: 'happy',
      task: 'Order: “I’d like a cup of coffee.”',
      step: {
        type: 'build',
        target: ['wo', 'yao', 'yibei', 'kafei'],
        distractors: ['cha', 'liangbei', 'chi', 'ta'],
        punct: '。',
        en: 'I’d like a cup of coffee.',
        react: ['一杯什么？', 'yì bēi shénme?', 'A cup of what? (我 + 要 + 一杯 + 咖啡)'],
      },
      next: 'size',
    },
    size: {
      say: ['大杯还是小杯？', 'dà bēi háishi xiǎo bēi?', 'Large or small?'],
      task: 'Large is pricey — ask for a small one.',
      step: {
        type: 'choice',
        options: [
          { zh: '小杯。', py: 'xiǎo bēi.', en: 'Small.', correct: true },
          { zh: '大杯。', py: 'dà bēi.', en: 'Large.', react: ['大杯三十块，很贵哦！', 'dà bēi sānshí kuài, hěn guì o!', 'A large is ¥30 — pricey! (You wanted a small one.)'] },
          { zh: '中杯。', py: 'zhōng bēi.', en: 'Medium.', react: ['我们没有中杯！', 'wǒmen méiyǒu zhōng bēi!', 'We don’t have medium!'] },
        ],
      },
      next: 'temp',
    },
    temp: {
      say: ['热的还是冰的？', 'rè de háishi bīng de?', 'Hot or iced?'],
      task: 'It’s a warm day — get it iced (冰).',
      step: {
        type: 'choice',
        options: [
          { zh: '冰的。', py: 'bīng de.', en: 'Iced.', correct: true },
          { zh: '热的。', py: 'rè de.', en: 'Hot.', react: ['热的？今天很热啊！', 'rè de? jīntiān hěn rè a!', 'Hot? It’s so warm today! (You wanted iced.)'] },
          { zh: '好吃的。', py: 'hǎochī de.', en: 'A tasty one (to eat).', react: ['好吃？咖啡是喝的！', 'hǎochī? kāfēi shì hē de!', '“Tasty to eat”? Coffee is for drinking!'] },
        ],
      },
      next: 'price',
    },
    price: {
      say: ['一共二十五块。', 'yígòng èrshíwǔ kuài.', 'That’s ¥25 in total.'],
      listen: true,
      task: 'Listen to the price and pay the exact amount.',
      step: {
        type: 'pay',
        price: 25,
        words: ['yigong', 'er', 'shi_10', 'wu', 'kuai'],
        tooMuch: ['太多了！二十五块。', 'tài duō le! èrshíwǔ kuài.', 'Too much! Twenty-five yuan.'],
        tooLittle: ['不对，二十五块。', 'bú duì, èrshíwǔ kuài.', 'Not quite — twenty-five yuan.'],
      },
      next: 'bye',
    },
    bye: {
      say: ['给你！慢走！', 'gěi nǐ! màn zǒu!', 'Here you go! Take care!'],
      mood: 'happy',
      task: 'Thank the barista.',
      step: {
        type: 'choice',
        options: [
          { zh: '谢谢！', py: 'xièxie!', en: 'Thanks!', correct: true },
          { zh: '不客气！', py: 'bú kèqi!', en: 'You’re welcome!', react: ['嗯？是我说“不客气”！', 'ńg? shì wǒ shuō “bú kèqi”!', 'Hm? I say “you’re welcome”!'] },
          { zh: '没关系！', py: 'méi guānxi!', en: 'Never mind!', react: ['没关系？', 'méi guānxi?', '“Never mind”?'] },
        ],
      },
      next: 'end',
    },
  },
};
