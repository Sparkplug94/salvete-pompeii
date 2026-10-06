// HSK 1 · Dinner at 小李's: greeting an elder, introducing yourself,
// saying where you're from (the player's own country), dumplings (十个, not 十块!) and saying thank you.

export default {
  id: 'family_dinner',
  title: 'Dinner with the 李 family',
  npc: 'liMama',
  npcName: { zh: '李妈妈', en: 'Mrs Li · 小李’s mum' },
  backdrop: 'home',
  start: 'hello',
  reward: { flag: 'liDinner', toast: { icon: '🥟', text: 'Dinner with the 李 family — 吃饱了！' } },
  nodes: {
    hello: {
      say: ['你好你好！你是小李的朋友吧？欢迎欢迎！', 'nǐ hǎo nǐ hǎo! nǐ shì Xiǎo Lǐ de péngyou ba? huānyíng huānyíng!', 'Hello, hello! You must be Xiao Li’s friend? Welcome!'],
      mood: 'happy',
      task: 'Greet 小李’s mum politely — call her 阿姨 (auntie).',
      step: {
        type: 'choice',
        options: [
          { zh: '阿姨好！', py: 'āyí hǎo!', en: 'Hello, auntie!', correct: true },
          { zh: '你好，小李！', py: 'nǐ hǎo, Xiǎo Lǐ!', en: 'Hi, Xiao Li!', react: ['我不是小李，我是他妈妈！哈哈。', 'wǒ bú shì Xiǎo Lǐ, wǒ shì tā māma! hāha.', 'I’m not Xiao Li, I’m his mum! Haha.'] },
          { zh: '再见！', py: 'zàijiàn!', en: 'Goodbye!', react: ['你刚来，怎么就说再见？', 'nǐ gāng lái, zěnme jiù shuō zàijiàn?', 'You’ve only just arrived — why say goodbye?'] },
        ],
        note: ['叫朋友的妈妈“阿姨”很有礼貌。', 'jiào péngyou de māma “āyí” hěn yǒu lǐmào.', 'Calling a friend’s mum 阿姨 is polite.'],
      },
      next: 'meet',
    },
    meet: {
      say: ['你叫什么名字？', 'nǐ jiào shénme míngzi?', 'What’s your name?'],
      task: 'Tell her your name: 我叫… (“my name is …”).',
      step: {
        type: 'choice',
        options: [
          { zh: '我叫{NAME}。', py: 'wǒ jiào {NAME}.', en: 'My name is {NAME}.', correct: true },
          { zh: '我叫小李。', py: 'wǒ jiào Xiǎo Lǐ.', en: 'My name is Xiao Li.', react: ['你也叫小李？哈哈，我们家有两个小李了！', 'nǐ yě jiào Xiǎo Lǐ? hāha, wǒmen jiā yǒu liǎng ge Xiǎo Lǐ le!', 'You’re called Xiao Li too? Haha, now we have two of them!'] },
          { zh: '我叫阿姨。', py: 'wǒ jiào āyí.', en: 'My name is Auntie.', react: ['你叫阿姨？我才是阿姨！', 'nǐ jiào āyí? wǒ cái shì āyí!', 'You’re called Auntie? I’m the auntie here!'] },
        ],
      },
      next: 'glad',
    },
    glad: {
      say: ['{NAME}，欢迎你！', '{NAME}, huānyíng nǐ!', 'Welcome, {NAME}!'],
      mood: 'happy',
      task: 'Now the polite phrase: “Very glad to meet you!”',
      step: {
        type: 'build',
        target: ['hen', 'gaoxing', 'renshi', 'ni'],
        distractors: ['xihuan', 'kan', 'wo'],
        punct: '！',
        en: 'Very glad to meet you!',
        react: ['嗯？', 'ńg?', 'Hm? (very + glad + to meet + you)'],
      },
      next: 'country',
    },
    country: {
      say: ['我也很高兴认识你！你是哪国人？', 'wǒ yě hěn gāoxìng rènshi nǐ! nǐ shì nǎ guó rén?', 'Glad to meet you too! Which country are you from?'],
      task: 'Say where you’re from — careful, a country and a person aren’t the same word!',
      step: {
        type: 'choice',
        options: [
          { zh: '我是{C}人。', py: 'wǒ shì {Cpy} rén.', en: 'I’m {Cadj}.', correct: true },
          { zh: '我是{C}。', py: 'wǒ shì {Cpy}.', en: 'I am {Cen}.', react: ['你是{C}？你是一个国家吗？哈哈！要说“{C}人”。', 'nǐ shì {Cpy}? nǐ shì yí ge guójiā ma? hāha! yào shuō “{Cpy} rén”.', 'You ARE {Cen}? Are you a whole country? Haha! Say “{C}人” — {Cadj}.'] },
          { zh: '我是上海人。', py: 'wǒ shì Shànghǎi rén.', en: 'I’m from Shanghai.', react: ['上海人？你的上海话……要多练习！哈哈。', 'Shànghǎi rén? nǐ de Shànghǎi huà… yào duō liànxí! hāha.', 'From Shanghai? Your Shanghainese needs practice! Haha.'] },
        ],
        note: ['{C} = 国家，{C}人 = {C}的人。', '{Cpy} = guójiā, {Cpy} rén = {Cpy} de rén.', '{C} is the country; add 人 (person) for the nationality: {C}人 = {Cadj}.'],
      },
      next: 'far',
    },
    far: {
      say: ['{C}人！欢迎欢迎！{C}离上海远不远？', '{Cpy} rén! huānyíng huānyíng! {Cpy} lí Shànghǎi yuǎn bu yuǎn?', 'From {Cen}! Welcome! Is {Cen} far from Shanghai?'],
      task: 'It’s far! Say “very far”.',
      step: {
        type: 'choice',
        options: [
          { zh: '很远！', py: 'hěn yuǎn!', en: 'Very far!', correct: true },
          { zh: '很近，在楼下。', py: 'hěn jìn, zài lóu xià.', en: 'Very close — downstairs.', react: ['在楼下？哈哈，那是小李的自行车！', 'zài lóu xià? hāha, nà shì Xiǎo Lǐ de zìxíngchē!', 'Downstairs? Haha, that’s Xiao Li’s bike!'] },
          { zh: '很好吃！', py: 'hěn hǎochī!', en: 'Very tasty!', react: ['好吃？饭还没好呢！', 'hǎochī? fàn hái méi hǎo ne!', 'Tasty? Dinner isn’t even ready yet!'] },
        ],
      },
      next: 'eat',
    },
    eat: {
      say: ['饭好了！今天我们吃饺子。你喜欢吃饺子吗？', 'fàn hǎo le! jīntiān wǒmen chī jiǎozi. nǐ xǐhuan chī jiǎozi ma?', 'Dinner’s ready! We’re having dumplings. Do you like dumplings?'],
      task: 'Say you like them — a lot!',
      step: {
        type: 'choice',
        options: [
          { zh: '很喜欢！', py: 'hěn xǐhuan!', en: 'I love them!', correct: true },
          { zh: '我是饺子。', py: 'wǒ shì jiǎozi.', en: 'I am a dumpling.', react: ['你是饺子？哈哈！我们不吃你。', 'nǐ shì jiǎozi? hāha! wǒmen bù chī nǐ.', 'You’re a dumpling? Haha! We won’t eat you.'] },
          { zh: '我不吃饭。', py: 'wǒ bù chī fàn.', en: 'I don’t eat.', react: ['不吃饭？那怎么行！', 'bù chī fàn? nà zěnme xíng!', 'Not eating? That won’t do!'] },
        ],
      },
      next: 'howmany',
    },
    howmany: {
      say: ['你吃几个？', 'nǐ chī jǐ ge?', 'How many will you have?'],
      task: 'You’re starving — ask for ten. Careful: 个 counts things, 块 is money!',
      step: {
        type: 'choice',
        options: [
          { zh: '十个！', py: 'shí ge!', en: 'Ten!', correct: true },
          { zh: '十块！', py: 'shí kuài!', en: 'Ten yuan!', react: ['十块？在我们家吃饭不要钱！', 'shí kuài? zài wǒmen jiā chī fàn bú yào qián!', 'Ten yuan? Dinner at our place is free!'] },
          { zh: '十点！', py: 'shí diǎn!', en: 'Ten o’clock!', react: ['十点？现在就吃！', 'shí diǎn? xiànzài jiù chī!', 'Ten o’clock? We’re eating now!'] },
        ],
      },
      next: 'taste',
    },
    taste: {
      say: ['给你！怎么样？好吃吗？', 'gěi nǐ! zěnmeyàng? hǎochī ma?', 'Here you go! How is it? Tasty?'],
      task: 'Tell her it’s really delicious.',
      step: {
        type: 'build',
        target: ['hen', 'haochi'],
        distractors: ['hao', 'duo', 're'],
        punct: '！',
        en: 'Really delicious!',
        react: ['好吃吗？', 'hǎochī ma?', 'Is it tasty? (very + tasty)'],
      },
      next: 'more',
    },
    more: {
      say: ['多吃一点！还有很多！', 'duō chī yìdiǎn! hái yǒu hěn duō!', 'Have some more! There’s plenty!'],
      mood: 'happy',
      task: 'You’re full. Thank her politely.',
      step: {
        type: 'choice',
        options: [
          { zh: '谢谢阿姨！我吃饱了。', py: 'xièxie āyí! wǒ chī bǎo le.', en: 'Thank you, auntie! I’m full.', correct: true },
          { zh: '不要！', py: 'bú yào!', en: 'Don’t want!', react: ['不要？你不喜欢我的饺子吗？', 'bú yào? nǐ bù xǐhuan wǒ de jiǎozi ma?', 'No? Don’t you like my dumplings?'] },
          { zh: '多少钱？', py: 'duōshao qián?', en: 'How much is it?', react: ['钱？我是小李的妈妈，不是饭馆！', 'qián? wǒ shì Xiǎo Lǐ de māma, bú shì fànguǎn!', 'Money? I’m Xiao Li’s mum, not a restaurant!'] },
        ],
      },
      next: 'end',
    },
  },
};
