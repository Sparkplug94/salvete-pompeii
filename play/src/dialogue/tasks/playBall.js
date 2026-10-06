// Stage 2 · HSK 2: hobbies at Fuxing Park — 喜欢打篮球, a free-throw
// mini-game, and the modest Chinese reply to praise: 哪里哪里！

export default {
  id: 'play_ball',
  title: 'Play basketball',
  npc: 'captain',
  npcName: { zh: '大伟', en: 'Da Wei · Basketball player' },
  backdrop: 'park',
  start: 'hello',
  reward: { flag: 'playedBall', toast: { icon: '🏀', text: '好球！You played basketball with 大伟 in 复兴公园.' } },
  nodes: {
    hello: {
      say: ['嘿！你们也来打篮球吗？', 'hēi! nǐmen yě lái dǎ lánqiú ma?', 'Hey! Are you here to play basketball too?'],
      mood: 'happy',
      task: 'Da Wei asks if you came to play. Say yes!',
      step: {
        type: 'choice',
        options: [
          { zh: '对！', py: 'duì!', en: 'Yes!', correct: true },
          { zh: '不是，我们来吃饭。', py: 'bú shì, wǒmen lái chī fàn.', en: 'No, we came to eat.', react: ['吃饭？这儿是篮球场！', 'chī fàn? zhèr shì lánqiú chǎng!', 'Eat? This is a basketball court!'] },
          { zh: '我不知道。', py: 'wǒ bù zhīdào.', en: 'I don’t know.', react: ['你不知道？哈哈！', 'nǐ bù zhīdào? hāha!', 'You don’t know? Haha!'] },
        ],
      },
      next: 'like',
    },
    like: {
      say: ['你喜欢什么运动？', 'nǐ xǐhuan shénme yùndòng?', 'What sport do you like?'],
      task: 'Build: “I like playing basketball!”',
      step: {
        type: 'build',
        target: ['wo', 'xihuan', 'dalanqiu'],
        distractors: ['chi', 'mifan', 'qu', 'kan'],
        punct: '！',
        en: 'I like playing basketball!',
        react: ['你喜欢什么？', 'nǐ xǐhuan shénme?', 'You like what? (我 + 喜欢 + 打篮球)'],
      },
      next: 'shoot',
    },
    shoot: {
      say: ['太好了！我们一起打吧！你先投篮！', 'tài hǎo le! wǒmen yìqǐ dǎ ba! nǐ xiān tóulán!', 'Great! Let’s play together! You shoot first!'],
      mood: 'happy',
      task: 'Press Shoot (Space) while the ball is in the green zone. Make 2 baskets!',
      step: {
        type: 'shoot',
        need: 2,
        words: ['toulan', 'haoqiu'],
        missReact: ['差一点！再来！', 'chà yìdiǎn! zài lái!', 'So close! Again!'],
      },
      next: 'praise',
    },
    praise: {
      say: ['好球！你打得很好！', 'hǎo qiú! nǐ dǎ de hěn hǎo!', 'Nice shot! You play really well!'],
      mood: 'happy',
      task: 'Answer modestly, the Chinese way.',
      step: {
        type: 'choice',
        options: [
          { zh: '哪里哪里！', py: 'nǎli nǎli!', en: 'Oh, not at all! (modest)', correct: true },
          { zh: '对，我很好。', py: 'duì, wǒ hěn hǎo.', en: 'Yes, I’m great.', react: ['哈哈，你不客气啊！', 'hāha, nǐ bú kèqi a!', 'Haha, not shy, are you! (Try the modest reply: 哪里哪里)'] },
          { zh: '我是最好的！', py: 'wǒ shì zuì hǎo de!', en: 'I’m the best!', react: ['最好的？哈哈哈！', 'zuì hǎo de? hāhāhā!', 'The best? Hahaha!'] },
        ],
      },
      next: 'tomorrow',
    },
    tomorrow: {
      say: ['你们明天还来吗？', 'nǐmen míngtiān hái lái ma?', 'Will you come again tomorrow?'],
      task: 'Say yes — you’ll come.',
      step: {
        type: 'choice',
        options: [
          { zh: '来！', py: 'lái!', en: 'We’ll come!', correct: true },
          { zh: '去！', py: 'qù!', en: 'We’ll go!', react: ['“去”？是“来”吧！', '“qù”? shì “lái” ba!', '“Go”? From here it’s “come” (来)!'] },
          { zh: '不客气！', py: 'bú kèqi!', en: 'You’re welcome!', react: ['嗯？', 'ńg?', 'Hm?'] },
        ],
      },
      next: 'bye',
    },
    bye: {
      say: ['好！明天见！', 'hǎo! míngtiān jiàn!', 'Great! See you tomorrow!'],
      mood: 'happy',
      step: { type: 'none' },
      next: 'end',
    },
  },
};
