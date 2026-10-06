// HSK 4 · The last morning: breakfast with 爷爷 — 豆浆 and 油条, missing
// each other (想念), wishing an elder good health, keeping in touch.

export default {
  id: 'grandpa_breakfast',
  title: 'Breakfast with 爷爷',
  npc: 'yeye',
  npcName: { zh: '爷爷', en: 'Grandpa · the last morning' },
  backdrop: 'oldhome',
  start: 'hello',
  reward: { flag: 'yeyeBreakfast', toast: { icon: '🥢', text: 'A last breakfast with 爷爷 — 豆浆、油条 and a promise to call.' } },
  nodes: {
    hello: {
      say: ['今天你就要回{C}了……来，吃早饭吧。我一早去买了豆浆和油条。', 'jīntiān nǐ jiù yào huí {Cpy} le… lái, chī zǎofàn ba. wǒ yì zǎo qù mǎi le dòujiāng hé yóutiáo.', 'Today you fly home to {Cen}… Come, have breakfast. I went out early for soy milk and dough sticks.'],
      task: 'Thank him — he went out early just for you.',
      step: {
        type: 'choice',
        options: [
          { zh: '谢谢爷爷，您辛苦了！', py: 'xièxie yéye, nín xīnkǔ le!', en: 'Thank you, Grandpa — that was so kind of you!', correct: true },
          { zh: '我不吃早饭。', py: 'wǒ bù chī zǎofàn.', en: 'I don’t eat breakfast.', react: ['不吃早饭怎么行？你要坐很长时间的飞机！', 'bù chī zǎofàn zěnme xíng? nǐ yào zuò hěn cháng shíjiān de fēijī!', 'No breakfast? You’ve got a long flight ahead!'] },
          { zh: '好吃吗？', py: 'hǎochī ma?', en: 'Is it tasty?', react: ['你吃一口就知道了！', 'nǐ chī yì kǒu jiù zhīdào le!', 'Take a bite and you’ll know!'] },
        ],
      },
      next: 'sweet',
    },
    sweet: {
      say: ['你喜欢甜豆浆，还是咸豆浆？', 'nǐ xǐhuan tián dòujiāng, háishi xián dòujiāng?', 'Sweet soy milk or savoury?'],
      task: 'Either is fine — just answer the question.',
      step: {
        type: 'choice',
        options: [
          { zh: '甜的！', py: 'tián de!', en: 'Sweet!', correct: true },
          { zh: '咸的！', py: 'xián de!', en: 'Savoury!', correct: true },
          { zh: '我喜欢咖啡。', py: 'wǒ xǐhuan kāfēi.', en: 'I like coffee.', react: ['咖啡？我问你豆浆！哈哈。', 'kāfēi? wǒ wèn nǐ dòujiāng! hāha.', 'Coffee? I asked about soy milk! Haha.'] },
        ],
      },
      next: 'miss',
    },
    miss: {
      say: ['爷爷会想念你的……', 'yéye huì xiǎngniàn nǐ de…', 'Grandpa is going to miss you…'],
      mood: 'confused',
      task: 'Tell him you’ll miss him too (use 您).',
      step: {
        type: 'build',
        target: ['wo', 'ye', 'hui', 'xiangnian', 'nin'],
        distractors: ['ni', 'xihuan', 'kan'],
        punct: '。',
        en: 'I’ll miss you too.',
        react: ['嗯？', 'ńg?', 'Hm? (I + also + will + miss + you (polite))'],
      },
      next: 'wish',
    },
    wish: {
      say: ['在国外要好好照顾自己。', 'zài guówài yào hǎohǎo zhàogù zìjǐ.', 'Take good care of yourself abroad.'],
      task: 'Wish him good health — the right phrase for an elder.',
      step: {
        type: 'choice',
        options: [
          { zh: '您也是！祝您身体健康！', py: 'nín yě shì! zhù nín shēntǐ jiànkāng!', en: 'You too! Stay healthy!', correct: true },
          { zh: '祝您生日快乐！', py: 'zhù nín shēngrì kuàilè!', en: 'Happy birthday!', react: ['生日？今天不是我的生日！哈哈。', 'shēngrì? jīntiān bú shì wǒ de shēngrì! hāha.', 'Birthday? It’s not my birthday! Haha.'] },
          { zh: '一路平安！', py: 'yílù píng’ān!', en: 'Have a safe trip!', react: ['“一路平安”是我对你说的！坐飞机的是你。', '“yílù píng’ān” shì wǒ duì nǐ shuō de! zuò fēijī de shì nǐ.', 'That’s what I should say to you! You’re the one flying.'] },
        ],
      },
      next: 'call',
    },
    call: {
      say: ['好孩子。回去以后，常常给爷爷打电话。', 'hǎo háizi. huíqu yǐhòu, chángcháng gěi yéye dǎ diànhuà.', 'Good kid. Once you’re home, call your grandpa often.'],
      mood: 'happy',
      task: 'Promise to keep in touch.',
      step: {
        type: 'choice',
        options: [
          { zh: '一定！我每个星期给您打电话。', py: 'yídìng! wǒ měi ge xīngqī gěi nín dǎ diànhuà.', en: 'Definitely! I’ll call you every week.', correct: true },
          { zh: '我没有手机。', py: 'wǒ méiyǒu shǒujī.', en: 'I don’t have a phone.', react: ['没有手机？那你每天在看什么？哈哈。', 'méiyǒu shǒujī? nà nǐ měitiān zài kàn shénme? hāha.', 'No phone? Then what are you staring at all day? Haha.'] },
        ],
      },
      next: 'end',
    },
  },
};
