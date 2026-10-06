// HSK 2 · 小李's surprise party: 生日快乐!, giving the present (这是我们送你
// 的礼物), trying it on (试一下), birthdays and dates (几月几号), cake.

export default {
  id: 'birthday_party',
  title: '生日快乐，小李！',
  npc: 'friend',
  npcName: { zh: '小李', en: '小李 · birthday boy' },
  backdrop: 'home',
  start: 'surprise',
  reward: { flag: 'xlBirthday', toast: { icon: '🎉', text: '小李’s surprise party was a hit!' } },
  nodes: {
    surprise: {
      say: ['妈，你开灯干什么……啊？你们怎么在这儿？', 'mā, nǐ kāi dēng gàn shénme… a? nǐmen zěnme zài zhèr?', 'Mum, why are you turning on the light… Huh? What are you all doing here?'],
      task: 'Surprise! Shout it together with 丽丽.',
      step: {
        type: 'choice',
        options: [
          { zh: '生日快乐！', py: 'shēngrì kuàilè!', en: 'Happy birthday!', correct: true },
          { zh: '新年快乐！', py: 'xīnnián kuàilè!', en: 'Happy New Year!', react: ['新年？现在不是新年啊！哈哈哈。', 'xīnnián? xiànzài bú shì xīnnián a! hāhāhā.', 'New Year? It’s not New Year! Hahaha.'] },
          { zh: '再见！', py: 'zàijiàn!', en: 'Goodbye!', react: ['你们刚来就走？', 'nǐmen gāng lái jiù zǒu?', 'You just got here and you’re leaving?'] },
        ],
      },
      next: 'gift',
    },
    gift: {
      say: ['哇！谢谢你们！这是什么？', 'wā! xièxie nǐmen! zhè shì shénme?', 'Wow! Thank you! What’s this?'],
      mood: 'happy',
      task: 'Tell him it’s a present from you and 丽丽.',
      step: {
        type: 'build',
        target: ['zhe', 'shi', 'women', 'song', 'ni', 'de', 'liwu'],
        distractors: ['ta', 'mai', 'wo'],
        punct: '。',
        en: 'This is a present from us to you.',
        react: ['是什么？', 'shì shénme?', 'What is it? (this + is + we + give + you + 的 + present)'],
      },
      next: 'tryon',
    },
    tryon: {
      say: ['蓝色的！我最喜欢蓝色！我现在可以穿吗？', 'lánsè de! wǒ zuì xǐhuan lánsè! wǒ xiànzài kěyǐ chuān ma?', 'Blue! My favourite colour! Can I put it on now?'],
      mood: 'happy',
      task: 'Of course — tell him to try it on.',
      step: {
        type: 'choice',
        options: [
          { zh: '可以！你试一下吧！', py: 'kěyǐ! nǐ shì yíxià ba!', en: 'Sure! Try it on!', correct: true },
          { zh: '不可以，明天再穿。', py: 'bù kěyǐ, míngtiān zài chuān.', en: 'No, wear it tomorrow.', react: ['明天？可是我今天过生日啊！', 'míngtiān? kěshì wǒ jīntiān guò shēngrì a!', 'Tomorrow? But my birthday is today!'] },
        ],
      },
      next: 'fits',
    },
    fits: {
      say: ['大号的，正好！好看吗？', 'dàhào de, zhèng hǎo! hǎokàn ma?', 'A large — perfect fit! Does it look good?'],
      mood: 'happy',
      task: 'Compliment him.',
      step: {
        type: 'choice',
        options: [
          { zh: '很好看！', py: 'hěn hǎokàn!', en: 'It looks great!', correct: true },
          { zh: '很好吃！', py: 'hěn hǎochī!', en: 'It’s delicious!', react: ['好吃？这是衣服，不是蛋糕！哈哈！', 'hǎochī? zhè shì yīfu, bú shì dàngāo! hāha!', 'Delicious? It’s a hoodie, not a cake! Haha!'] },
          { zh: '太贵了！', py: 'tài guì le!', en: 'It was too expensive!', react: ['啊？你们不要花太多钱啊……', 'a? nǐmen bú yào huā tài duō qián a…', 'Huh? You shouldn’t spend so much on me…'] },
        ],
      },
      next: 'date',
    },
    date: {
      say: ['对了，你的生日是几月几号？下次我给你过生日！', 'duì le, nǐ de shēngrì shì jǐ yuè jǐ hào? xià cì wǒ gěi nǐ guò shēngrì!', 'Oh — when’s your birthday? Next time I’ll throw you a party!'],
      task: 'Tell him your birthday — any date works.',
      step: {
        type: 'choice',
        note: { zh: '几月几号？', py: 'jǐ yuè jǐ hào?', en: 'Which month, which day? (Pick any — they’re all correct.)', from: '小李:' },
        options: [
          { zh: '我的生日是三月八号。', py: 'wǒ de shēngrì shì sān yuè bā hào.', en: 'My birthday is 8 March.', correct: true },
          { zh: '我的生日是十月二十号。', py: 'wǒ de shēngrì shì shí yuè èrshí hào.', en: 'My birthday is 20 October.', correct: true },
          { zh: '我的生日是十二月一号。', py: 'wǒ de shēngrì shì shí’èr yuè yī hào.', en: 'My birthday is 1 December.', correct: true },
        ],
      },
      next: 'cake',
    },
    cake: {
      say: ['我记住了！来，吃蛋糕吧！你要大的还是小的？', 'wǒ jìzhù le! lái, chī dàngāo ba! nǐ yào dà de háishi xiǎo de?', 'Got it! Come on, cake time! A big slice or a small one?'],
      mood: 'happy',
      task: 'Either is fine!',
      step: {
        type: 'choice',
        options: [
          { zh: '大的，谢谢！', py: 'dà de, xièxie!', en: 'A big one, thanks!', correct: true },
          { zh: '小的就行，谢谢。', py: 'xiǎo de jiù xíng, xièxie.', en: 'A small one is fine, thanks.', correct: true },
        ],
      },
      next: 'thanks',
    },
    thanks: {
      say: ['今天是我最快乐的生日！谢谢你们！', 'jīntiān shì wǒ zuì kuàilè de shēngrì! xièxie nǐmen!', 'This is my happiest birthday ever! Thank you both!'],
      mood: 'happy',
      task: 'Say something nice back.',
      step: {
        type: 'choice',
        options: [
          { zh: '不客气！我们是好朋友！', py: 'bú kèqi! wǒmen shì hǎo péngyou!', en: 'You’re welcome! We’re good friends!', correct: true },
          { zh: '没关系！', py: 'méi guānxi!', en: 'It doesn’t matter!', react: ['“没关系”？我没说“对不起”啊！哈哈。', '“méi guānxi”? wǒ méi shuō “duìbuqǐ” a! hāha.', '“It doesn’t matter”? I didn’t say sorry! Haha.'] },
        ],
      },
      next: 'end',
    },
  },
};
