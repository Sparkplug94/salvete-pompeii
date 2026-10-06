// Stage 3 · HSK 3: problem-solving at the Bund — report a missing phone,
// recall where you last used it, make a plan (打算 / 因为), 问题解决了！

export default {
  id: 'find_phone',
  title: 'The missing phone',
  npc: 'infoLady',
  npcName: { zh: '服务台', en: 'Tourist info desk · 外滩' },
  backdrop: 'bund',
  start: 'greet',
  reward: {
    flag: 'knowsPhone',
    toast: { icon: '📞', text: 'Good news: 小李’s phone is at Master Huang’s 小笼包 shop in Yu Garden — go and get it!' },
  },
  nodes: {
    greet: {
      say: ['晚上好！有什么问题吗？', 'wǎnshang hǎo! yǒu shénme wèntí ma?', 'Good evening! Is there a problem?'],
      task: 'Tell her: “My friend’s phone is missing!”',
      step: {
        type: 'build',
        target: ['wo', 'pengyou', 'de', 'shouji', 'bujianle'],
        distractors: ['huzhao', 'ta', 'zhaopian', 'zai'],
        punct: '！',
        en: 'My friend’s phone is missing!',
        react: ['什么不见了？', 'shénme bú jiàn le?', 'What’s missing? (我 + 朋友 + 的 + 手机 + 不见了)'],
      },
      next: 'where',
    },
    where: {
      say: ['别着急。你们最后在哪儿用手机？', 'bié zháojí. nǐmen zuìhòu zài nǎr yòng shǒujī?', 'Don’t worry. Where did you last use the phone?'],
      task: 'Think back: 小李 took a photo of the 小笼包 at dinner…',
      step: {
        type: 'choice',
        options: [
          { zh: '在豫园的小笼包店。', py: 'zài Yùyuán de xiǎolóngbāo diàn.', en: 'At the dumpling shop in Yu Garden.', correct: true },
          { zh: '在地铁上。', py: 'zài dìtiě shang.', en: 'On the metro.', react: ['在地铁上？你想一下……吃饭的时候用了吗？', 'zài dìtiě shang? nǐ xiǎng yíxià… chī fàn de shíhou yòng le ma?', 'On the metro? Think… did you use it while eating?'] },
          { zh: '在银行。', py: 'zài yínháng.', en: 'At the bank.', react: ['银行？你们今天没去银行啊。', 'yínháng? nǐmen jīntiān méi qù yínháng a.', 'The bank? You didn’t go to a bank today.'] },
        ],
      },
      next: 'call',
    },
    call: {
      say: ['好，我打电话问一下……好消息！手机在小笼包店！', 'hǎo, wǒ dǎ diànhuà wèn yíxià… hǎo xiāoxi! shǒujī zài xiǎolóngbāo diàn!', 'OK, let me call and ask… Good news! The phone is at the dumpling shop!'],
      mood: 'happy',
      task: 'How will you get there? It’s close — say you plan to walk because it’s near.',
      step: {
        type: 'choice',
        options: [
          { zh: '我们打算走路去，因为很近。', py: 'wǒmen dǎsuàn zǒulù qù, yīnwèi hěn jìn.', en: 'We plan to walk there, because it’s close.', correct: true },
          { zh: '我们打算坐飞机去。', py: 'wǒmen dǎsuàn zuò fēijī qù.', en: 'We plan to fly there.', react: ['坐飞机？哈哈，太远了吧！就十分钟！', 'zuò fēijī? hāha, tài yuǎn le ba! jiù shí fēnzhōng!', 'Fly?! Haha — it’s only ten minutes away!'] },
          { zh: '我们不去。', py: 'wǒmen bú qù.', en: 'We’re not going.', react: ['不去？那手机怎么办？', 'bú qù? nà shǒujī zěnme bàn?', 'Not going? Then what about the phone?'] },
        ],
      },
      next: 'solved',
    },
    solved: {
      say: ['好主意！问题解决了！', 'hǎo zhǔyi! wèntí jiějué le!', 'Good idea! Problem solved!'],
      mood: 'happy',
      task: 'Thank her for helping.',
      step: {
        type: 'choice',
        options: [
          { zh: '太好了！谢谢你帮忙！', py: 'tài hǎo le! xièxie nǐ bāngmáng!', en: 'Great! Thanks for helping!', correct: true },
          { zh: '没关系！', py: 'méi guānxi!', en: 'Never mind!', react: ['没关系？……不对吧！', 'méi guānxi? … bú duì ba!', '“Never mind”? …Not quite!'] },
          { zh: '我很着急！', py: 'wǒ hěn zháojí!', en: 'I’m so worried!', react: ['别着急，问题解决了！', 'bié zháojí, wèntí jiějué le!', 'Don’t worry — it’s solved!'] },
        ],
      },
      next: 'bye',
    },
    bye: {
      say: ['不客气！外滩的夜景很漂亮，好好玩吧！', 'bú kèqi! Wàitān de yèjǐng hěn piàoliang, hǎohǎo wán ba!', 'You’re welcome! The Bund is beautiful at night — enjoy!'],
      mood: 'happy',
      step: { type: 'none' },
      next: 'end',
    },
  },
};
