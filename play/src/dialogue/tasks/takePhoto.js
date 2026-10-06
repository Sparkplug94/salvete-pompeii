// Stage 3 side task · HSK 3: do tourists a favour (帮忙) — take their photo
// in front of Jing'an Temple, then answer praise modestly again.

export default {
  id: 'take_photo',
  title: 'Take a photo',
  npc: 'tourist2',
  npcName: { zh: '游客', en: 'Tourists · 静安寺' },
  backdrop: 'jingan',
  start: 'ask',
  reward: { flag: 'tookPhoto', toast: { icon: '📸', text: '拍好了！You helped two tourists — 帮忙 done.' } },
  nodes: {
    ask: {
      say: ['你好！你可以帮我们照一张相吗？', 'nǐ hǎo! nǐ kěyǐ bāng wǒmen zhào yì zhāng xiàng ma?', 'Hi! Could you take a photo of us?'],
      mood: 'happy',
      task: 'Say: “Sure, no problem!”',
      step: {
        type: 'choice',
        options: [
          { zh: '可以，没问题！', py: 'kěyǐ, méi wèntí!', en: 'Sure, no problem!', correct: true },
          { zh: '不客气！', py: 'bú kèqi!', en: 'You’re welcome!', react: ['嗯？我们还没说谢谢呢！', 'ńg? wǒmen hái méi shuō xièxie ne!', 'Hm? We haven’t said thanks yet!'] },
          { zh: '对不起，我很饿。', py: 'duìbuqǐ, wǒ hěn è.', en: 'Sorry, I’m hungry.', react: ['哈哈，就一分钟！', 'hāha, jiù yì fēnzhōng!', 'Haha, it’ll only take a minute!'] },
        ],
      },
      next: 'shoot',
    },
    shoot: {
      say: ['我们想在静安寺前面照。一、二、三！', 'wǒmen xiǎng zài Jìng’ān Sì qiánmian zhào. yī, èr, sān!', 'We’d like it in front of Jing’an Temple. One, two, three!'],
      task: 'Press “Take photo” (Space) when the camera is over the two of them.',
      step: {
        type: 'shoot',
        mode: 'photo',
        need: 1,
        words: ['zhaoxiang', 'zhaopian'],
        missReact: ['哎呀，我们不在照片里！再来一张吧。', 'āiyā, wǒmen bú zài zhàopiàn lǐ! zài lái yì zhāng ba.', 'Oops, we’re not in the picture! One more, please.'],
      },
      next: 'check',
    },
    check: {
      say: ['我看看……很好！你照得非常好！', 'wǒ kànkan… hěn hǎo! nǐ zhào de fēicháng hǎo!', 'Let me see… great! You take really good photos!'],
      mood: 'happy',
      task: 'Answer the praise modestly.',
      step: {
        type: 'choice',
        options: [
          { zh: '哪里哪里！', py: 'nǎli nǎli!', en: 'Oh, not at all!', correct: true },
          { zh: '对，我是最好的！', py: 'duì, wǒ shì zuì hǎo de!', en: 'Yes, I’m the best!', react: ['哈哈，你不客气！', 'hāha, nǐ bú kèqi!', 'Ha, not shy at all! (Try 哪里哪里)'] },
          { zh: '再见！', py: 'zàijiàn!', en: 'Bye!', react: ['等一下，我们还没说谢谢！', 'děng yíxià, wǒmen hái méi shuō xièxie!', 'Wait, we haven’t thanked you yet!'] },
        ],
      },
      next: 'bye',
    },
    bye: {
      say: ['谢谢你帮忙！', 'xièxie nǐ bāngmáng!', 'Thanks for your help!'],
      mood: 'happy',
      task: 'Reply to their thanks.',
      step: {
        type: 'choice',
        options: [
          { zh: '不客气！', py: 'bú kèqi!', en: 'You’re welcome!', correct: true },
          { zh: '谢谢！', py: 'xièxie!', en: 'Thank you!', react: ['嗯？是我们谢谢你！', 'ńg? shì wǒmen xièxie nǐ!', 'Hm? We’re thanking you!'] },
          { zh: '没问题吗？', py: 'méi wèntí ma?', en: 'No problem?', react: ['嗯？', 'ńg?', 'Hm?'] },
        ],
      },
      next: 'end',
    },
  },
};
