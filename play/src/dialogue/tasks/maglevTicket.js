// Stage 4 · Longyang Road Maglev: 单程 vs 往返, the same-day-flight
// discount (打八折 → ¥40), adding up 40 + 50, and 300 km/h in 7 minutes.

export default {
  id: 'maglev_ticket',
  title: 'Maglev tickets',
  npc: 'maglevStaff',
  npcName: { zh: '售票员', en: 'Ticket office · Shanghai Maglev' },
  backdrop: 'maglev',
  start: 'hello',
  reward: { flag: 'maglevTicket', toast: { icon: '🚄', text: 'Two Maglev tickets to Pudong Airport — 300 km/h, here we come!' } },
  nodes: {
    hello: {
      say: ['你好！去浦东机场吗？要单程还是往返？', 'nǐ hǎo! qù Pǔdōng Jīchǎng ma? yào dānchéng háishi wǎngfǎn?', 'Hello! To Pudong Airport? One-way or return?'],
      task: 'You’re flying home tonight — you only need to go one way.',
      step: {
        type: 'choice',
        options: [
          { zh: '单程。', py: 'dānchéng.', en: 'One-way.', correct: true },
          { zh: '往返。', py: 'wǎngfǎn.', en: 'Return.', react: ['往返？你今天不是坐飞机回国吗？', 'wǎngfǎn? nǐ jīntiān bú shì zuò fēijī huí guó ma?', 'Return? Aren’t you flying home today?'] },
        ],
      },
      next: 'price',
    },
    price: {
      say: ['单程票五十块。如果有当天的机票，可以打八折，四十块。', 'dānchéng piào wǔshí kuài. rúguǒ yǒu dàngtiān de jīpiào, kěyǐ dǎ bā zhé, sìshí kuài.', 'One-way is ¥50. With a same-day plane ticket you get 20% off — ¥40.'],
      listen: true,
      task: 'You fly tonight! Say: “I have today’s plane ticket.”',
      step: {
        type: 'build',
        target: ['wo', 'you', 'jintian', 'de', 'jipiao'],
        distractors: ['mingtian', 'mei', 'huzhao'],
        punct: '。',
        en: 'I have today’s plane ticket.',
        react: ['你有什么？', 'nǐ yǒu shénme?', 'You have what? (我 + 有 + 今天 + 的 + 机票)'],
      },
      next: 'friend',
    },
    friend: {
      say: ['好，你四十块。你朋友呢？也有机票吗？', 'hǎo, nǐ sìshí kuài. nǐ péngyou ne? yě yǒu jīpiào ma?', 'OK, ¥40 for you. And your friend — a plane ticket too?'],
      task: '小李 is only seeing you off at the airport.',
      step: {
        type: 'choice',
        options: [
          { zh: '没有，我朋友只是送我。', py: 'méiyǒu, wǒ péngyou zhǐ shì sòng wǒ.', en: 'No, my friend is just seeing me off.', correct: true },
          { zh: '有，我们都坐飞机。', py: 'yǒu, wǒmen dōu zuò fēijī.', en: 'Yes, we’re both flying.', react: ['可是你朋友说今天不坐飞机呀。', 'kěshì nǐ péngyou shuō jīntiān bú zuò fēijī ya.', 'But your friend says they’re not flying today.'] },
        ],
      },
      next: 'total',
    },
    total: {
      say: ['那你朋友五十块。一共多少钱？', 'nà nǐ péngyou wǔshí kuài. yígòng duōshao qián?', 'Then ¥50 for your friend. How much altogether?'],
      task: 'Add it up (¥40 + ¥50) and pay.',
      step: {
        type: 'pay',
        price: 90,
        words: ['yigong', 'jiu', 'shi_10', 'kuai'],
        tooMuch: ['多了！四十加五十是九十。', 'duō le! sìshí jiā wǔshí shì jiǔshí.', 'Too much! 40 plus 50 is 90.'],
        tooLittle: ['不够，四十加五十是九十块。', 'bú gòu, sìshí jiā wǔshí shì jiǔshí kuài.', 'Not enough — 40 plus 50 is 90.'],
      },
      next: 'fast',
    },
    fast: {
      say: ['磁悬浮最高速度每小时三百公里，七分钟就到机场！', 'cíxuánfú zuì gāo sùdù měi xiǎoshí sānbǎi gōnglǐ, qī fēnzhōng jiù dào jīchǎng!', 'The Maglev’s top speed is 300 km/h — the airport in just seven minutes!'],
      mood: 'happy',
      listen: true,
      task: 'How long does the ride take?',
      step: {
        type: 'choice',
        options: [
          { zh: '七分钟。', py: 'qī fēnzhōng.', en: 'Seven minutes.', correct: true },
          { zh: '十七分钟。', py: 'shíqī fēnzhōng.', en: 'Seventeen minutes.', react: ['十七？没那么慢！', 'shíqī? méi nàme màn!', 'Seventeen? It’s not that slow!'] },
          { zh: '三百分钟。', py: 'sānbǎi fēnzhōng.', en: 'Three hundred minutes.', react: ['三百是速度，不是时间！', 'sānbǎi shì sùdù, bú shì shíjiān!', 'Three hundred is the speed, not the time!'] },
        ],
      },
      next: 'end',
    },
  },
};
