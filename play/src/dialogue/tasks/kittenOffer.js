// HSK 2 · 李妈妈's cat 咪咪 has had kittens (optional quest h2_kittens):
// 可爱, counting animals with the measure word 只, 我很喜欢猫, and the offer
// to raise two of them (accept or decline in xiaoliHome.js afterwards).

export default {
  id: 'kitten_offer',
  title: 'Three little kittens',
  npc: 'liMama',
  npcName: { zh: '李妈妈', en: 'Mrs Li · 小李’s mum' },
  backdrop: 'home',
  start: 'hello',
  reward: { flag: 'kittensOffered', toast: { icon: '🐱', text: '咪咪 has had 三只小猫 — three kittens!' } },
  nodes: {
    hello: {
      say: ['你来了！快来看，我们家的咪咪生小猫了！', 'nǐ lái le! kuài lái kàn, wǒmen jiā de Mīmi shēng xiǎomāo le!', 'There you are! Come and look — our Mimi has had kittens!'],
      mood: 'happy',
      task: 'They’re tiny! Say how cute they are — 可爱 (kě’ài).',
      step: {
        type: 'choice',
        options: [
          { zh: '好可爱啊！', py: 'hǎo kě’ài a!', en: 'So cute!', correct: true },
          { zh: '好吃吗？', py: 'hǎochī ma?', en: 'Are they tasty?', react: ['好吃？！小猫不是饺子！', 'hǎochī?! xiǎomāo bú shì jiǎozi!', 'Tasty?! Kittens aren’t dumplings!'] },
          { zh: '它们多少钱？', py: 'tāmen duōshao qián?', en: 'How much are they?', react: ['钱？小猫不卖！', 'qián? xiǎomāo bú mài!', 'Money? The kittens aren’t for sale!'] },
        ],
      },
      next: 'count',
    },
    count: {
      say: ['你数一数，一共有几只小猫？', 'nǐ shǔ yì shǔ, yígòng yǒu jǐ zhī xiǎomāo?', 'Count them — how many kittens are there?'],
      task: 'Three kittens. Animals are counted with 只 (zhī), not 个: build “three kittens”.',
      step: {
        type: 'build',
        target: ['san', 'zhi_mw', 'xiaomao'],
        distractors: ['ge', 'kuai', 'liang'],
        punct: '。',
        en: 'Three kittens.',
        react: ['几只？', 'jǐ zhī?', 'How many? (三 + 只 + 小猫)'],
      },
      next: 'like',
    },
    like: {
      say: ['对，三只！可是我们家太小了……你喜欢猫吗？', 'duì, sān zhī! kěshì wǒmen jiā tài xiǎo le… nǐ xǐhuan māo ma?', 'Yes, three! But our flat is too small… Do you like cats?'],
      task: 'Tell her you really like cats.',
      step: {
        type: 'build',
        target: ['wo', 'hen', 'xihuan', 'mao'],
        distractors: ['bu', 'chi', 'ni'],
        punct: '！',
        en: 'I really like cats!',
        react: ['你喜欢猫吗？', 'nǐ xǐhuan māo ma?', 'Do you like cats? (我 + 很 + 喜欢 + 猫)'],
      },
      next: 'offer',
    },
    offer: {
      say: ['太好了！你想养两只小猫吗？它们需要有人照顾。', 'tài hǎo le! nǐ xiǎng yǎng liǎng zhī xiǎomāo ma? tāmen xūyào yǒu rén zhàogù.', 'Wonderful! Would you like to raise two of the kittens? They need someone to look after them.'],
      mood: 'happy',
      step: { type: 'none' },
      next: 'end',
    },
  },
};
