// Vertical-slice task: buy a single-journey Line 2 ticket (HSK 1).

export default {
  id: 'metro_ticket',
  title: 'Buy a Line 2 ticket',
  npc: 'attendant',
  npcName: { zh: '王阿姨', en: 'Auntie Wang · Metro attendant' },
  backdrop: 'metro',
  start: 'greet',
  reward: { flag: 'hasTicket', toast: { icon: '🎫', text: 'Got a Line 2 ticket — 票 (piào)!' } },
  nodes: {
    greet: {
      say: ['你好！', 'nǐ hǎo!', 'Hello!'],
      mood: 'happy',
      task: 'Auntie Wang greets you from the service counter. Greet her back.',
      step: {
        type: 'choice',
        options: [
          { zh: '你好！', py: 'nǐ hǎo!', en: 'Hello!', correct: true },
          { zh: '再见！', py: 'zàijiàn!', en: 'Goodbye!', react: ['再见？你刚来啊！', 'zàijiàn? nǐ gāng lái a!', 'Goodbye? You just got here!'] },
          { zh: '对不起！', py: 'duìbuqǐ!', en: 'Sorry!', react: ['嗯？没关系……', 'ńg? méi guānxi…', 'Huh? No need to apologise…'] },
        ],
      },
      next: 'where',
    },
    where: {
      say: ['你要去哪儿？', 'nǐ yào qù nǎr?', 'Where do you want to go?'],
      task: 'She asks where you’re going. Find the station from 小李’s message on the Line 2 map.',
      step: {
        type: 'select',
        here: 'renminguangchang',
        answer: 'lujiazui',
        stations: ['jingansi', 'nanjingxilu', 'renminguangchang', 'nanjingdonglu', 'lujiazui', 'dongchanglu'],
        note: { zh: '我在陆家嘴！', py: 'wǒ zài Lùjiāzuǐ!', en: 'I’m at Lujiazui!', from: '小李:' },
        reacts: {
          renminguangchang: ['你在人民广场呢！', 'nǐ zài Rénmín Guǎngchǎng ne!', 'You’re already at People’s Square!'],
        },
        react: ['是那儿吗？', 'shì nàr ma?', 'Is it there? (Compare the characters with 小李’s message.)'],
      },
      next: 'say_dest',
    },
    say_dest: {
      say: ['去哪儿？请说一下。', 'qù nǎr? qǐng shuō yíxià.', 'Going where? Please say it.'],
      task: 'Build the sentence: “I want to go to Lujiazui.”',
      step: {
        type: 'build',
        target: ['wo', 'yao', 'qu', 'lujiazui'],
        distractors: ['ni', 'hao', 'zhan', 'shi'],
        punct: '。',
        en: 'I want to go to Lujiazui.',
        react: ['嗯……？', 'ńg…?', 'Hmm…? (Chinese order: I + want + go + place.)'],
      },
      next: 'how_many',
    },
    how_many: {
      say: ['好的。你要几张票？', 'hǎo de. nǐ yào jǐ zhāng piào?', 'OK. How many tickets do you want?'],
      task: 'You’re travelling alone. How many tickets do you need?',
      step: {
        type: 'choice',
        options: [
          { zh: '一张。', py: 'yì zhāng.', en: 'One.', correct: true },
          { zh: '两张。', py: 'liǎng zhāng.', en: 'Two.', react: ['两张？你们两个人吗？', 'liǎng zhāng? nǐmen liǎng ge rén ma?', 'Two? Are there two of you?'] },
          { zh: '三张。', py: 'sān zhāng.', en: 'Three.', react: ['三张？你一个人啊！', 'sān zhāng? nǐ yí ge rén a!', 'Three? You’re on your own!'] },
        ],
      },
      next: 'ask_price',
    },
    ask_price: {
      say: ['好，一张去陆家嘴。', 'hǎo, yì zhāng qù Lùjiāzuǐ.', 'OK, one ticket to Lujiazui.'],
      task: 'Ask her: “How much is one ticket?”',
      step: {
        type: 'build',
        target: ['yizhang', 'piao', 'duoshaoqian'],
        distractors: ['liangzhang', 'shenme', 'nar'],
        punct: '？',
        en: 'How much is one ticket?',
        react: ['什么？', 'shénme?', 'What? (Try: one ticket + ticket + how much?)'],
      },
      next: 'price',
    },
    price: {
      say: ['三块。', 'sān kuài.', 'Three yuan.'],
      listen: true,
      task: 'Listen to the price, then pay the exact amount.',
      step: {
        type: 'pay',
        price: 3,
        words: ['san', 'kuai'],
        tooMuch: ['太多了！三块。', 'tài duō le! sān kuài.', 'Too much! Three yuan.'],
        tooLittle: ['不对，三块。', 'bú duì, sān kuài.', 'Not quite — three yuan.'],
      },
      next: 'thanks',
    },
    thanks: {
      say: ['给你票。', 'gěi nǐ piào.', 'Here’s your ticket.'],
      mood: 'happy',
      task: 'Take the ticket and thank her.',
      step: {
        type: 'choice',
        options: [
          { zh: '谢谢！', py: 'xièxie!', en: 'Thank you!', correct: true },
          { zh: '没关系！', py: 'méi guānxi!', en: 'It doesn’t matter!', react: ['没关系？……不对吧！', 'méi guānxi? … bú duì ba!', '“Never mind”? …That’s not it!'] },
          { zh: '不客气！', py: 'bú kèqi!', en: 'You’re welcome!', react: ['嗯？是我说“不客气”！', 'ńg? shì wǒ shuō “bú kèqi”!', 'Hm? I’m the one who says “you’re welcome”!'] },
        ],
      },
      next: 'bye',
    },
    bye: {
      say: ['不客气！二号线在下面。再见！', 'bú kèqi! èr hào xiàn zài xiàmiàn. zàijiàn!', 'You’re welcome! Line 2 is downstairs. Bye!'],
      mood: 'happy',
      step: { type: 'none' },
      next: 'end',
    },
  },
};
