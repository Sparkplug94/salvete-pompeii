// HSK 1 · Walking 小李 home: the 保安 at 长宁花园 won't let a stranger in.
// Who you're looking for, who you are, building and flat numbers.

export default {
  id: 'compound_gate',
  title: 'The compound gate',
  npc: 'guard',
  npcName: { zh: '保安', en: 'Security guard · 长宁花园' },
  backdrop: 'compound',
  start: 'who',
  reward: { flag: 'xlGate', toast: { icon: '🚪', text: 'The 保安 lifts the barrier — you’re in!' } },
  nodes: {
    who: {
      say: ['你好！你找谁？', 'nǐ hǎo! nǐ zhǎo shéi?', 'Hello! Who are you looking for?'],
      task: 'Tell the guard you’re taking your friend 小李 home.',
      step: {
        type: 'choice',
        options: [
          { zh: '我送我的朋友小李回家。', py: 'wǒ sòng wǒ de péngyou Xiǎo Lǐ huí jiā.', en: 'I’m taking my friend Xiao Li home.', correct: true },
          { zh: '我要买苹果。', py: 'wǒ yào mǎi píngguǒ.', en: 'I want to buy apples.', react: ['苹果？这儿是小区，不是水果店！', 'píngguǒ? zhèr shì xiǎoqū, bú shì shuǐguǒdiàn!', 'Apples? This is a housing compound, not a fruit shop!'] },
          { zh: '我不知道。', py: 'wǒ bù zhīdào.', en: 'I don’t know.', react: ['你不知道？那你找谁啊？', 'nǐ bù zhīdào? nà nǐ zhǎo shéi a?', 'You don’t know? Then who are you looking for?'] },
        ],
      },
      next: 'you',
    },
    you: {
      say: ['小李？我认识他。你是谁？', 'Xiǎo Lǐ? wǒ rènshi tā. nǐ shì shéi?', 'Xiao Li? I know him. And who are you?'],
      task: 'Build: “I’m Xiao Li’s friend.”',
      step: {
        type: 'build',
        target: ['wo', 'shi', 'xiaoli', 'de', 'pengyou'],
        distractors: ['ta', 'mama', 'jia'],
        punct: '。',
        en: 'I’m Xiao Li’s friend.',
        react: ['你是谁？', 'nǐ shì shéi?', 'Who are you? (I + am + Xiao Li + ’s + friend)'],
      },
      next: 'building',
    },
    building: {
      say: ['好。他住几号楼？', 'hǎo. tā zhù jǐ hào lóu?', 'OK. Which building does he live in?'],
      task: '小李 holds up one finger and points at the first block.',
      step: {
        type: 'choice',
        options: [
          { zh: '一号楼。', py: 'yī hào lóu.', en: 'Building 1.', correct: true },
          { zh: '七号楼。', py: 'qī hào lóu.', en: 'Building 7.', react: ['七号楼？我们这儿没有七号楼！', 'qī hào lóu? wǒmen zhèr méiyǒu qī hào lóu!', 'Building 7? There’s no Building 7 here!'] },
          { zh: '十号楼。', py: 'shí hào lóu.', en: 'Building 10.', react: ['十号楼？我们只有两个楼。', 'shí hào lóu? wǒmen zhǐ yǒu liǎng ge lóu.', 'Building 10? We only have two buildings.'] },
        ],
      },
      next: 'flat',
    },
    flat: {
      say: ['几零几？', 'jǐ líng jǐ?', 'Which flat? (“what-zero-what?”)'],
      task: '小李 whispers: “三零二” — flat 302.',
      step: {
        type: 'choice',
        options: [
          { zh: '三零二。', py: 'sān líng èr.', en: '302.', correct: true },
          { zh: '二零三。', py: 'èr líng sān.', en: '203.', react: ['二零三？那是王奶奶家。', 'èr líng sān? nà shì Wáng nǎinai jiā.', '203? That’s Granny Wang’s flat.'] },
          { zh: '三百二。', py: 'sān bǎi èr.', en: '320 (wrong way to read it).', react: ['房间号我们一个一个说：三、零、二。', 'fángjiān hào wǒmen yí ge yí ge shuō: sān, líng, èr.', 'Flat numbers are read digit by digit: three, zero, two.'] },
        ],
      },
      next: 'ok',
    },
    ok: {
      say: ['对，一号楼三零二。请进！小李，你的脚怎么了？', 'duì, yī hào lóu sān líng èr. qǐng jìn! Xiǎo Lǐ, nǐ de jiǎo zěnme le?', 'Right, Building 1, flat 302. Come in! Xiao Li, what happened to your foot?'],
      mood: 'happy',
      task: 'Thank the guard.',
      step: {
        type: 'choice',
        options: [
          { zh: '谢谢！', py: 'xièxie!', en: 'Thanks!', correct: true },
          { zh: '对不起！', py: 'duìbuqǐ!', en: 'Sorry!', react: ['没关系！不用说对不起。', 'méi guānxi! búyòng shuō duìbuqǐ.', 'No worries! No need to apologise.'] },
          { zh: '再见！', py: 'zàijiàn!', en: 'Goodbye!', react: ['你还没进去呢！', 'nǐ hái méi jìnqu ne!', 'You haven’t even gone in yet!'] },
        ],
      },
      next: 'end',
    },
  },
};
