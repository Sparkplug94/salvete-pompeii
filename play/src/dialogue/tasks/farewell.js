// Stage 4 finale · saying goodbye to 小李 at airport security: thanks for
// 照顾, 我也会想你的, 一定会再来, an invitation — and who says 一路平安.

export default {
  id: 'farewell',
  title: 'Goodbye, 小李',
  npc: 'friend',
  npcName: { zh: '小李', en: 'Xiao Li · your friend' },
  backdrop: 'airport',
  start: 'fast',
  failLine: ['没关系，慢慢说。', 'méi guānxi, mànmàn shuō.', 'It’s OK — take your time.'],
  reward: { flag: 'saidGoodbye', toast: { icon: '👋', text: '小李: “一路平安！到了给我发消息！”' } },
  nodes: {
    fast: {
      say: ['时间过得真快！这几天你学了很多中文。', 'shíjiān guò de zhēn kuài! zhè jǐ tiān nǐ xué le hěn duō Zhōngwén.', 'Time flies! You’ve learned so much Chinese these past few days.'],
      mood: 'happy',
      task: 'Thank 小李: “Thank you for looking after me these days!”',
      step: {
        type: 'build',
        target: ['xiexie', 'ni', 'zhe', 'ji', 'tian', 'de', 'zhaogu'],
        distractors: ['na', 'hen', 'ren'],
        punct: '！',
        en: 'Thanks for looking after me these past few days!',
        react: ['谢谢我什么？', 'xièxie wǒ shénme?', 'Thank me for what? (谢谢 + 你 + 这 + 几 + 天 + 的 + 照顾)'],
      },
      next: 'miss',
    },
    miss: {
      say: ['不客气！我会想你的！', 'bú kèqi! wǒ huì xiǎng nǐ de!', 'You’re welcome! I’ll miss you!'],
      task: 'Answer from the heart.',
      step: {
        type: 'choice',
        options: [
          { zh: '我也会想你的！', py: 'wǒ yě huì xiǎng nǐ de!', en: 'I’ll miss you too!', correct: true },
          { zh: '我不想你。', py: 'wǒ bù xiǎng nǐ.', en: 'I won’t miss you.', react: ['啊？……哈哈，你开玩笑吧！', 'á? … hāha, nǐ kāi wánxiào ba!', 'What?! …Haha, you’re joking, right?'] },
          { zh: '你好！', py: 'nǐ hǎo!', en: 'Hello!', react: ['“你好”？我们要说再见了！', '“nǐ hǎo”? wǒmen yào shuō zàijiàn le!', '“Hello”? We’re saying goodbye!'] },
        ],
      },
      next: 'again',
    },
    again: {
      say: ['以后你还来上海吗？', 'yǐhòu nǐ hái lái Shànghǎi ma?', 'Will you come back to Shanghai one day?'],
      task: 'Promise: “I’ll definitely come again!”',
      step: {
        type: 'build',
        target: ['wo', 'yiding', 'hui', 'zai_again', 'lai', 'de'],
        distractors: ['bu', 'qu', 'le'],
        punct: '！',
        en: 'I’ll definitely come again!',
        react: ['你会不会再来？', 'nǐ huì bu huì zài lái?', 'Will you come again? (我 + 一定 + 会 + 再 + 来 + 的)'],
      },
      next: 'visit',
    },
    visit: {
      say: ['太好了！我也想去{C}看看。', 'tài hǎo le! wǒ yě xiǎng qù {Cpy} kànkan.', 'Great! I’d love to visit {Cen} too.'],
      mood: 'happy',
      task: 'Invite 小李 warmly.',
      step: {
        type: 'choice',
        options: [
          { zh: '欢迎你来我的国家玩！', py: 'huānyíng nǐ lái wǒ de guójiā wán!', en: 'You’re welcome to come and visit my country!', correct: true },
          { zh: '我的国家很远，别来了。', py: 'wǒ de guójiā hěn yuǎn, bié lái le.', en: 'My country is far — don’t bother.', react: ['远也没关系！坐飞机就到了！', 'yuǎn yě méi guānxi! zuò fēijī jiù dào le!', 'Far doesn’t matter — there are planes!'] },
          { zh: '上海比我的国家好。', py: 'Shànghǎi bǐ wǒ de guójiā hǎo.', en: 'Shanghai is better than my country.', react: ['哈哈，每个国家都有好的地方！', 'hāha, měi ge guójiā dōu yǒu hǎo de dìfang!', 'Haha, every country has its good sides!'] },
        ],
      },
      next: 'bye',
    },
    bye: {
      say: ['一路平安！到了给我发消息！', 'yílù píng’ān! dào le gěi wǒ fā xiāoxi!', 'Have a safe trip! Message me when you land!'],
      mood: 'happy',
      task: 'Say goodbye — and keep in touch.',
      step: {
        type: 'choice',
        options: [
          { zh: '再见！我们保持联系！', py: 'zàijiàn! wǒmen bǎochí liánxì!', en: 'Bye! Let’s keep in touch!', correct: true },
          { zh: '一路平安！', py: 'yílù píng’ān!', en: 'Have a safe trip!', react: ['哈哈，是你坐飞机，不是我！', 'hāha, shì nǐ zuò fēijī, bú shì wǒ!', 'Haha — you’re the one flying, not me! (一路平安 is said to the traveller.)'] },
          { zh: '明天见！', py: 'míngtiān jiàn!', en: 'See you tomorrow!', react: ['明天？明天你就在很远的地方了！', 'míngtiān? míngtiān nǐ jiù zài hěn yuǎn de dìfang le!', 'Tomorrow? Tomorrow you’ll be far away!'] },
        ],
      },
      next: 'end',
    },
  },
};
