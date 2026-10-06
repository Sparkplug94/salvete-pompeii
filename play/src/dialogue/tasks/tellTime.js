// Side task · Zhongshan Park: 王爷爷's watch has stopped. Telling the time
// (点 · 半 · 一刻), working out how late he is and how long until 4:15 —
// then accepting a game of chess, modestly.

export default {
  id: 'tell_time',
  title: 'What time is it?',
  npc: 'grandpaWang',
  npcName: { zh: '王爷爷', en: 'Grandpa Wang · Zhongshan Park' },
  backdrop: 'garden',
  start: 'ask',
  reward: { flag: 'toldTime', toast: { icon: '🕒', text: 'You helped 王爷爷 with the time — 三点半!' } },
  nodes: {
    ask: {
      say: ['年轻人，请问现在几点？我的手表不走了。', 'niánqīng rén, qǐngwèn xiànzài jǐ diǎn? wǒ de shǒubiǎo bù zǒu le.', 'Young one, excuse me — what time is it? My watch has stopped.'],
      task: 'Check your phone and tell him the time.',
      step: {
        type: 'choice',
        note: { zh: '15:30', py: '', en: 'the clock on your phone', from: '📱' },
        options: [
          { zh: '现在三点半。', py: 'xiànzài sān diǎn bàn.', en: 'It’s half past three.', correct: true },
          { zh: '现在五点半。', py: 'xiànzài wǔ diǎn bàn.', en: 'It’s half past five.', react: ['五点半？天还很亮呢！你再看看。', 'wǔ diǎn bàn? tiān hái hěn liàng ne! nǐ zài kànkan.', 'Half past five? It’s still bright out! Look again (15:30 = 3:30 p.m.).'] },
          { zh: '现在三点一刻。', py: 'xiànzài sān diǎn yí kè.', en: 'It’s a quarter past three.', react: ['一刻是十五分吧？你的手机说三十分。', 'yí kè shì shíwǔ fēn ba? nǐ de shǒujī shuō sānshí fēn.', '一刻 is fifteen minutes, isn’t it? Your phone says thirty.'] },
        ],
      },
      next: 'late',
    },
    late: {
      say: ['三点半？糟糕！我跟老朋友三点在这儿见面。', 'sān diǎn bàn? zāogāo! wǒ gēn lǎo péngyou sān diǎn zài zhèr jiànmiàn.', 'Half past three?! Oh no — I was meeting an old friend here at three.'],
      mood: 'confused',
      task: 'He was supposed to meet at 3:00. How late is it now?',
      step: {
        type: 'choice',
        options: [
          { zh: '晚了半个小时。', py: 'wǎn le bàn ge xiǎoshí.', en: 'Half an hour late.', correct: true },
          { zh: '晚了一个小时。', py: 'wǎn le yí ge xiǎoshí.', en: 'An hour late.', react: ['一个小时？三点到三点半是……', 'yí ge xiǎoshí? sān diǎn dào sān diǎn bàn shì…', 'An hour? From three to half past three is…'] },
          { zh: '晚了三分钟。', py: 'wǎn le sān fēnzhōng.', en: 'Three minutes late.', react: ['三分钟？不对不对，是三十分钟！', 'sān fēnzhōng? bú duì bú duì, shì sānshí fēnzhōng!', 'Three minutes? No no — thirty!'] },
        ],
      },
      next: 'grandson',
    },
    grandson: {
      say: ['我孙子四点一刻来接我。还有多长时间？', 'wǒ sūnzi sì diǎn yí kè lái jiē wǒ. hái yǒu duō cháng shíjiān?', 'My grandson picks me up at a quarter past four. How long is that from now?'],
      listen: true,
      task: 'It’s 3:30 now. 四点一刻 = 4:15. How long until then?',
      step: {
        type: 'choice',
        options: [
          { zh: '还有四十五分钟。', py: 'hái yǒu sìshíwǔ fēnzhōng.', en: 'Forty-five minutes.', correct: true },
          { zh: '还有一刻钟。', py: 'hái yǒu yí kè zhōng.', en: 'A quarter of an hour.', react: ['一刻钟？那是三点四十五。', 'yí kè zhōng? nà shì sān diǎn sìshíwǔ.', 'A quarter of an hour? That would be 3:45.'] },
          { zh: '还有一个小时。', py: 'hái yǒu yí ge xiǎoshí.', en: 'An hour.', react: ['一个小时？那是四点半了。', 'yí ge xiǎoshí? nà shì sì diǎn bàn le.', 'An hour? That would be half past four.'] },
        ],
      },
      next: 'chess',
    },
    chess: {
      say: ['四十五分钟？那我们下一盘象棋吧！你会吗？', 'sìshíwǔ fēnzhōng? nà wǒmen xià yì pán xiàngqí ba! nǐ huì ma?', 'Forty-five minutes? Then let’s play a game of chess! Can you play?'],
      mood: 'happy',
      task: 'Build: “I can play a little.”',
      step: {
        type: 'build',
        target: ['wo', 'hui', 'yidian'],
        distractors: ['bu', 'hen', 'ma'],
        punct: '。',
        en: 'I can (play) a little.',
        react: ['你会不会？', 'nǐ huì bu huì?', 'Can you or can’t you? (我 + 会 + 一点)'],
      },
      next: 'praise',
    },
    praise: {
      say: ['好！你的中文说得真好！', 'hǎo! nǐ de Zhōngwén shuō de zhēn hǎo!', 'Great! Your Chinese is really good!'],
      mood: 'happy',
      task: 'Answer a compliment modestly.',
      step: {
        type: 'choice',
        options: [
          { zh: '哪里哪里！', py: 'nǎli nǎli!', en: 'Oh, not at all!', correct: true },
          { zh: '谢谢爷爷！还差得远呢。', py: 'xièxie yéye! hái chà de yuǎn ne.', en: 'Thanks, grandpa! I’ve still got a long way to go.', correct: true },
          { zh: '对，我说得最好！', py: 'duì, wǒ shuō de zuì hǎo!', en: 'Yes, I speak it best!', react: ['哈哈，这么有自信！', 'hāha, zhème yǒu zìxìn!', 'Haha, so confident!'] },
        ],
      },
      next: 'end',
    },
  },
};
