// HSK 2 · Taxi! The cake is too big for the metro, so you take a taxi from
// 陕西南路 to 小李's compound: the destination (师傅，请到…), asking the driver
// to slow down, following 小李's directions, stopping and paying the meter.

export default {
  id: 'taxi_ride',
  title: 'Taxi to 江苏路',
  npc: 'taxiDriver',
  npcName: { zh: '师傅', en: 'Taxi driver' },
  backdrop: 'taxi',
  start: 'hello',
  reward: { flag: 'tookTaxi', toast: { icon: '🚕', text: 'Arrived at 长宁花园 by taxi — cake intact!' } },
  nodes: {
    hello: {
      say: ['你好！去哪儿？', 'nǐ hǎo! qù nǎr?', 'Hello! Where to?'],
      task: 'Tell the driver: to Jiangsu Road, please.',
      step: {
        type: 'build',
        target: ['shifu', 'qing', 'dao', 'jiangsulu'],
        distractors: ['zuo', 'nanjingdonglu', 'wo'],
        commaBefore: ['qing'],
        punct: '。',
        en: 'Driver, to Jiangsu Road, please.',
        react: ['去哪儿？', 'qù nǎr?', 'Where to? (driver + please + to + Jiangsu Road)'],
      },
      next: 'where',
    },
    where: {
      say: ['江苏路很长。去哪个小区？', 'Jiāngsū Lù hěn cháng. qù nǎge xiǎoqū?', 'Jiangsu Road is long. Which compound?'],
      task: '小李’s compound is 长宁花园, next to the metro station.',
      step: {
        type: 'choice',
        options: [
          { zh: '长宁花园，在地铁站旁边。', py: 'Chángníng Huāyuán, zài dìtiě zhàn pángbiān.', en: 'Changning Garden, next to the metro station.', correct: true },
          { zh: '梧桐酒店，在南京西路。', py: 'Wútóng Jiǔdiàn, zài Nánjīng Xī Lù.', en: 'The Plane Tree Hotel, on West Nanjing Road.', react: ['酒店？你朋友说去小李家啊！', 'jiǔdiàn? nǐ péngyou shuō qù Xiǎo Lǐ jiā a!', 'The hotel? Your friend says you’re going to Xiao Li’s!'] },
          { zh: '我不知道。', py: 'wǒ bù zhīdào.', en: 'I don’t know.', react: ['不知道？那我开到哪儿去？', 'bù zhīdào? nà wǒ kāi dào nǎr qù?', 'You don’t know? Then where am I driving to?'] },
        ],
      },
      next: 'slow',
    },
    slow: {
      say: ['好嘞！坐好了！', 'hǎo lei! zuò hǎo le!', 'Right you are! Hold on!'],
      task: 'He drives fast — the cake box is sliding across the seat! Ask him to drive slower.',
      step: {
        type: 'choice',
        options: [
          { zh: '师傅，请开慢一点儿！', py: 'shīfu, qǐng kāi màn yìdiǎnr!', en: 'Please drive a bit slower!', correct: true },
          { zh: '师傅，请开快一点儿！', py: 'shīfu, qǐng kāi kuài yìdiǎnr!', en: 'Please drive a bit faster!', react: ['快一点儿？好！……哎呀，你们的蛋糕！', 'kuài yìdiǎnr? hǎo! … āiyā, nǐmen de dàngāo!', 'Faster? Sure! …Whoa, your cake!'] },
          { zh: '师傅，我们下车！', py: 'shīfu, wǒmen xià chē!', en: 'Driver, we’re getting out!', react: ['现在？这儿是高架，不能下车！', 'xiànzài? zhèr shì gāojià, bù néng xià chē!', 'Now? We’re on the elevated road — you can’t get out here!'] },
        ],
      },
      next: 'turn',
    },
    turn: {
      say: ['好好好，慢一点儿。快到了，前面路口怎么走？', 'hǎo hǎo hǎo, màn yìdiǎnr. kuài dào le, qiánmiàn lùkǒu zěnme zǒu?', 'OK, OK, slower. Nearly there — which way at the next crossing?'],
      task: '小李 once told you: “从地铁站往前走，在路口往左拐。”',
      step: {
        type: 'choice',
        options: [
          { zh: '在路口往左拐。', py: 'zài lùkǒu wǎng zuǒ guǎi.', en: 'Turn left at the crossing.', correct: true },
          { zh: '在路口往右拐。', py: 'zài lùkǒu wǎng yòu guǎi.', en: 'Turn right at the crossing.', react: ['往右？那是去中山公园的路……你再想想？', 'wǎng yòu? nà shì qù Zhōngshān Gōngyuán de lù… nǐ zài xiǎngxiang?', 'Right? That’s the way to Zhongshan Park… think again?'] },
          { zh: '一直走，不要拐。', py: 'yìzhí zǒu, bú yào guǎi.', en: 'Straight on, don’t turn.', react: ['一直走就过了！小区在左边吧？', 'yìzhí zǒu jiù guò le! xiǎoqū zài zuǒbian ba?', 'Straight on and we’ll miss it! The compound’s on the left, right?'] },
        ],
      },
      next: 'stop',
    },
    stop: {
      say: ['左拐……长宁花园到了。在哪儿停？', 'zuǒ guǎi… Chángníng Huāyuán dào le. zài nǎr tíng?', 'Left… here’s Changning Garden. Where shall I stop?'],
      task: 'Ask him to stop right here, at the gate.',
      step: {
        type: 'build',
        target: ['qing', 'zai', 'zher', 'ting'],
        distractors: ['nar_there', 'kai', 'zou'],
        punct: '。',
        en: 'Please stop here.',
        react: ['停哪儿？', 'tíng nǎr?', 'Stop where? (please + at + here + stop)'],
      },
      next: 'pay',
    },
    pay: {
      say: ['好的。二十六块。', 'hǎo de. èrshíliù kuài.', 'There we are. ¥26.'],
      listen: true,
      task: 'Check the meter and pay the exact fare.',
      step: {
        type: 'pay',
        price: 26,
        words: ['er', 'shi_10', 'liu', 'kuai'],
        tooMuch: ['太多了，二十六块。', 'tài duō le, èrshíliù kuài.', 'Too much — ¥26.'],
        tooLittle: ['不够，二十六块。', 'bú gòu, èrshíliù kuài.', 'Not enough — ¥26.'],
      },
      next: 'bye',
    },
    bye: {
      say: ['谢谢！祝你朋友生日快乐！', 'xièxie! zhù nǐ péngyou shēngrì kuàilè!', 'Thanks! Happy birthday to your friend!'],
      mood: 'happy',
      task: 'Thank the driver.',
      step: {
        type: 'choice',
        options: [
          { zh: '谢谢师傅！再见！', py: 'xièxie shīfu! zàijiàn!', en: 'Thank you! Bye!', correct: true },
          { zh: '不客气！', py: 'bú kèqi!', en: 'You’re welcome!', react: ['哈哈，应该我说“不客气”。', 'hāha, yīnggāi wǒ shuō “bú kèqi”.', 'Haha, I’m the one who should say that.'] },
        ],
      },
      next: 'end',
    },
  },
};
