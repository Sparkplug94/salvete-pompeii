// HSK 1 · Tea with 爷爷, who tells you about old Shanghai: listening for
// numbers, places and "没有", then telling him you like Shanghai.

export default {
  id: 'grandpa_story',
  title: '爷爷’s stories',
  npc: 'yeye',
  npcName: { zh: '爷爷', en: 'Grandpa' },
  backdrop: 'oldhome',
  start: 'hello',
  reward: { flag: 'heardStory', toast: { icon: '👴', text: '爷爷’s stories of old Shanghai — 很有意思！' } },
  nodes: {
    hello: {
      say: ['你来了！快进来，坐！', 'nǐ lái le! kuài jìnlai, zuò!', 'You’re here! Come in, sit down!'],
      mood: 'happy',
      task: 'Greet your grandpa.',
      step: {
        type: 'choice',
        options: [
          { zh: '爷爷好！', py: 'yéye hǎo!', en: 'Hello, Grandpa!', correct: true },
          { zh: '阿姨好！', py: 'āyí hǎo!', en: 'Hello, auntie!', react: ['阿姨？我是你爷爷！哈哈。', 'āyí? wǒ shì nǐ yéye! hāha.', 'Auntie? I’m your grandpa! Haha.'] },
          { zh: '再见！', py: 'zàijiàn!', en: 'Goodbye!', react: ['再见？你刚来！', 'zàijiàn? nǐ gāng lái!', 'Goodbye? You just got here!'] },
        ],
      },
      next: 'tea',
    },
    tea: {
      say: ['你喝茶吗？这是我最喜欢的绿茶。', 'nǐ hē chá ma? zhè shì wǒ zuì xǐhuan de lǜchá.', 'Will you have tea? It’s my favourite green tea.'],
      task: 'Say yes: “I’ll drink tea.”',
      step: {
        type: 'build',
        target: ['wo', 'he', 'cha'],
        distractors: ['chi', 'mai', 'shui'],
        punct: '。',
        en: 'I’ll have tea.',
        react: ['你喝什么？', 'nǐ hē shénme?', 'What will you drink? (I + drink + tea)'],
      },
      next: 'story1',
    },
    story1: {
      say: ['我小时候就住在这个弄堂。那个时候，这儿没有地铁，也没有高楼。', 'wǒ xiǎo shíhou jiù zhù zài zhège lòngtáng. nàge shíhou, zhèr méiyǒu dìtiě, yě méiyǒu gāolóu.', 'I lived in this very lane as a boy. Back then there was no metro here, and no tall buildings.'],
      listen: true,
      task: 'Listen: what did Shanghai NOT have back then?',
      step: {
        type: 'choice',
        options: [
          { zh: '没有地铁。', py: 'méiyǒu dìtiě.', en: 'No metro.', correct: true },
          { zh: '没有人。', py: 'méiyǒu rén.', en: 'No people.', react: ['有人！很多人！可是没有地铁。', 'yǒu rén! hěn duō rén! kěshì méiyǒu dìtiě.', 'There were people — lots! But no metro.'] },
          { zh: '没有茶。', py: 'méiyǒu chá.', en: 'No tea.', react: ['茶？有！上海人一直喝茶。', 'chá? yǒu! Shànghǎi rén yìzhí hē chá.', 'Tea? Of course there was! Shanghai has always drunk tea.'] },
        ],
      },
      next: 'story2',
    },
    story2: {
      say: ['我家很小，有六个人：爸爸、妈妈、我和三个妹妹。', 'wǒ jiā hěn xiǎo, yǒu liù ge rén: bàba, māma, wǒ hé sān ge mèimei.', 'Our home was tiny, and there were six of us: Dad, Mum, me and three little sisters.'],
      listen: true,
      task: 'How many people lived in 爷爷’s home?',
      step: {
        type: 'choice',
        options: [
          { zh: '六个人。', py: 'liù ge rén.', en: 'Six people.', correct: true },
          { zh: '三个人。', py: 'sān ge rén.', en: 'Three people.', react: ['三个是我的妹妹。一共六个人！', 'sān ge shì wǒ de mèimei. yígòng liù ge rén!', 'Three were my sisters. Six people altogether!'] },
          { zh: '十个人。', py: 'shí ge rén.', en: 'Ten people.', react: ['十个？没有那么多！你再听一下。', 'shí ge? méiyǒu nàme duō! nǐ zài tīng yíxià.', 'Ten? Not that many! Listen again.'] },
        ],
      },
      next: 'story3',
    },
    story3: {
      say: ['我十八岁的时候，在外滩认识了你奶奶。', 'wǒ shíbā suì de shíhou, zài Wàitān rènshi le nǐ nǎinai.', 'When I was eighteen, I met your grandma on the Bund.'],
      listen: true,
      task: 'Where did 爷爷 meet your grandma?',
      step: {
        type: 'choice',
        options: [
          { zh: '在外滩。', py: 'zài Wàitān.', en: 'On the Bund.', correct: true },
          { zh: '在地铁站。', py: 'zài dìtiězhàn.', en: 'At a metro station.', react: ['地铁站？那个时候没有地铁！', 'dìtiězhàn? nàge shíhou méiyǒu dìtiě!', 'A metro station? There was no metro back then!'] },
          { zh: '在飞机上。', py: 'zài fēijī shàng.', en: 'On a plane.', react: ['飞机上？哈哈，我那个时候没坐过飞机。', 'fēijī shàng? hāha, wǒ nàge shíhou méi zuò guo fēijī.', 'On a plane? Haha, I’d never been on a plane back then.'] },
        ],
      },
      next: 'now',
    },
    now: {
      say: ['现在上海很大，很漂亮。你喜欢上海吗？', 'xiànzài Shànghǎi hěn dà, hěn piàoliang. nǐ xǐhuan Shànghǎi ma?', 'Now Shanghai is big and beautiful. Do you like Shanghai?'],
      task: 'Tell 爷爷 you really like Shanghai.',
      step: {
        type: 'build',
        target: ['wo', 'hen', 'xihuan', 'shanghai'],
        distractors: ['bu', 'ta', 'kan'],
        punct: '！',
        en: 'I really like Shanghai!',
        react: ['你喜欢吗？', 'nǐ xǐhuan ma?', 'Do you like it? (I + very + like + Shanghai)'],
      },
      next: 'bye',
    },
    bye: {
      say: ['好孩子！常常来看爷爷！', 'hǎo háizi! chángcháng lái kàn yéye!', 'Good kid! Come and see your grandpa often!'],
      mood: 'happy',
      task: 'Promise you’ll come back.',
      step: {
        type: 'choice',
        options: [
          { zh: '好！我还会再来！', py: 'hǎo! wǒ hái huì zài lái!', en: 'OK! I’ll come again!', correct: true },
          { zh: '不要。', py: 'bú yào.', en: 'No thanks.', react: ['不要？爷爷很伤心……', 'bú yào? yéye hěn shāngxīn…', 'No? Grandpa’s heartbroken…'] },
          { zh: '你是谁？', py: 'nǐ shì shéi?', en: 'Who are you?', react: ['我是你爷爷啊！你喝茶喝多了吗？', 'wǒ shì nǐ yéye a! nǐ hē chá hē duō le ma?', 'I’m your grandpa! Too much tea?'] },
        ],
      },
      next: 'end',
    },
  },
};
