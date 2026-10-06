// Stage 4 · Pudong Airport check-in: 出示护照, how many bags (件), an
// overweight suitcase (超重 · 公斤 · 只能), a window seat, and listening for
// the boarding time on the boarding pass.

export default {
  id: 'check_in',
  title: 'Checking in',
  npc: 'agent',
  npcName: { zh: '值机柜台', en: 'Check-in counter · Pudong Airport' },
  backdrop: 'airport',
  start: 'hello',
  reward: { flag: 'checkedIn', toast: { icon: '🎫', text: 'Checked in! Boarding pass: gate D28, boarding at 19:20.' } },
  nodes: {
    hello: {
      say: ['您好！请出示您的护照。', 'nín hǎo! qǐng chūshì nín de hùzhào.', 'Hello! Please show me your passport.'],
      task: 'Hand over the right document.',
      step: {
        type: 'choice',
        options: [
          { zh: '给您，这是我的护照。', py: 'gěi nín, zhè shì wǒ de hùzhào.', en: 'Here you are — my passport.', correct: true },
          { zh: '给您，这是我的交通卡。', py: 'gěi nín, zhè shì wǒ de jiāotōngkǎ.', en: 'Here — my transit card.', react: ['交通卡？坐飞机要护照！', 'jiāotōngkǎ? zuò fēijī yào hùzhào!', 'A transit card? You need a passport to fly!'] },
          { zh: '给您，这是我的学生证。', py: 'gěi nín, zhè shì wǒ de xuéshēngzhèng.', en: 'Here — my student ID.', react: ['学生证不行，要护照。', 'xuéshēngzhèng bù xíng, yào hùzhào.', 'A student ID won’t do — I need your passport.'] },
        ],
      },
      next: 'bags',
    },
    bags: {
      say: ['您有几件行李要托运？', 'nín yǒu jǐ jiàn xíngli yào tuōyùn?', 'How many bags are you checking in?'],
      task: 'One suitcase goes in the hold; your backpack comes on board with you.',
      step: {
        type: 'choice',
        options: [
          { zh: '一件。', py: 'yí jiàn.', en: 'One.', correct: true },
          { zh: '两件。', py: 'liǎng jiàn.', en: 'Two.', react: ['两件？我只看见一个行李箱。背包可以带上飞机。', 'liǎng jiàn? wǒ zhǐ kànjiàn yí ge xínglixiāng. bēibāo kěyǐ dài shàng fēijī.', 'Two? I only see one suitcase. The backpack can come on board.'] },
          { zh: '没有。', py: 'méiyǒu.', en: 'None.', react: ['没有？那这个行李箱呢？', 'méiyǒu? nà zhège xínglixiāng ne?', 'None? Then what about this suitcase?'] },
        ],
      },
      next: 'weight',
    },
    weight: {
      say: ['您的行李箱二十六公斤，超重了。经济舱只能托运二十三公斤。', 'nín de xínglixiāng èrshíliù gōngjīn, chāozhòng le. jīngjìcāng zhǐ néng tuōyùn èrshísān gōngjīn.', 'Your suitcase is 26 kg — it’s overweight. Economy allows only 23 kg.'],
      listen: true,
      task: 'It’s 3 kg too heavy (all those souvenirs…). What do you do?',
      step: {
        type: 'choice',
        options: [
          { zh: '我拿出来一些东西，放在背包里。', py: 'wǒ ná chūlai yìxiē dōngxi, fàng zài bēibāo lǐ.', en: 'I’ll take some things out and put them in my backpack.', correct: true },
          { zh: '没关系，我不要这个行李箱了。', py: 'méi guānxi, wǒ bú yào zhège xínglixiāng le.', en: 'Never mind — I don’t want this suitcase any more.', react: ['不要了？您的东西都在里面呢！', 'bú yào le? nín de dōngxi dōu zài lǐmiàn ne!', 'You don’t want it? All your things are in there!'] },
          { zh: '二十六公斤不重！', py: 'èrshíliù gōngjīn bú zhòng!', en: '26 kg isn’t heavy!', react: ['可是超重要多付钱哦。', 'kěshì chāozhòng yào duō fù qián o.', 'But overweight bags cost extra.'] },
        ],
      },
      next: 'seat',
    },
    seat: {
      say: ['好了，二十三公斤，没问题！您想要靠窗的还是靠过道的座位？', 'hǎo le, èrshísān gōngjīn, méi wèntí! nín xiǎng yào kào chuāng de háishi kào guòdào de zuòwèi?', 'There — 23 kg, no problem! Window seat or aisle seat?'],
      task: 'You want one last look at Shanghai from the sky. Build: “I’d like a window seat.”',
      step: {
        type: 'build',
        target: ['wo', 'xiang', 'yao', 'kaochuang', 'de', 'zuowei'],
        distractors: ['guodao', 'jipiao', 'men'],
        punct: '。',
        en: 'I’d like a window seat.',
        react: ['靠窗还是靠过道？', 'kào chuāng háishi kào guòdào?', 'Window or aisle? (我 + 想 + 要 + 靠窗 + 的 + 座位)'],
      },
      next: 'pass',
    },
    pass: {
      say: ['这是您的登机牌。登机口是D二十八，七点二十开始登机。', 'zhè shì nín de dēngjīpái. dēngjīkǒu shì D èrshíbā, qī diǎn èrshí kāishǐ dēngjī.', 'Here’s your boarding pass. Gate D28 — boarding starts at 7:20.'],
      listen: true,
      task: 'Listen carefully: when does boarding start?',
      step: {
        type: 'choice',
        options: [
          { zh: '七点二十。', py: 'qī diǎn èrshí.', en: '7:20.', correct: true },
          { zh: '七点十二。', py: 'qī diǎn shí’èr.', en: '7:12.', react: ['不是十二，是二十。', 'bú shì shí’èr, shì èrshí.', 'Not twelve — twenty.'] },
          { zh: '两点二十。', py: 'liǎng diǎn èrshí.', en: '2:20.', react: ['两点？是晚上七点！', 'liǎng diǎn? shì wǎnshang qī diǎn!', 'Two? It’s seven in the evening!'] },
        ],
      },
      next: 'bye',
    },
    bye: {
      say: ['祝您一路平安！', 'zhù nín yílù píng’ān!', 'Have a safe journey!'],
      mood: 'happy',
      step: { type: 'none' },
      next: 'end',
    },
  },
};
