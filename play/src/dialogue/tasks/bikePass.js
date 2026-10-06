// HSK 2 · Two wheels: the bike worker at 人民广场 shows you how shared
// bikes (共享单车) work — scan the QR code (扫二维码), buy a monthly 骑行卡,
// ride on the right, park and lock (停车，锁车).

export default {
  id: 'bike_pass',
  title: 'Two wheels',
  npc: 'bikeWorker',
  npcName: { zh: '单车师傅', en: 'Bike worker · 人民广场' },
  backdrop: 'street',
  start: 'hello',
  reward: { flag: 'bikePass', toast: { icon: '🚲', text: 'Got a 骑行卡 (bike pass)! Press B (or 🚲) outdoors to ride.' } },
  nodes: {
    hello: {
      say: ['你好！你想骑共享单车吗？比走路快多了！', 'nǐ hǎo! nǐ xiǎng qí gòngxiǎng dānchē ma? bǐ zǒulù kuài duō le!', 'Hi! Want to ride a shared bike? Much faster than walking!'],
      task: 'You do — ask how it works.',
      step: {
        type: 'choice',
        options: [
          { zh: '想！怎么用？', py: 'xiǎng! zěnme yòng?', en: 'Yes! How does it work?', correct: true },
          { zh: '我不会走路。', py: 'wǒ bú huì zǒulù.', en: 'I can’t walk.', react: ['不会走路？那你更要骑车了！哈哈。', 'bú huì zǒulù? nà nǐ gèng yào qí chē le! hāha.', 'Can’t walk? Then you really need a bike! Haha.'] },
          { zh: '我想坐出租车。', py: 'wǒ xiǎng zuò chūzūchē.', en: 'I’d like to take a taxi.', react: ['出租车很贵！骑车便宜多了。', 'chūzūchē hěn guì! qí chē piányi duō le.', 'Taxis are expensive! Bikes are much cheaper.'] },
        ],
      },
      next: 'scan',
    },
    scan: {
      say: ['很简单。先用手机扫车上的二维码，车就开锁了。', 'hěn jiǎndān. xiān yòng shǒujī sǎo chē shàng de èrwéimǎ, chē jiù kāi suǒ le.', 'Easy. First scan the QR code on the bike with your phone, and it unlocks.'],
      task: 'Repeat the first step: “First scan the QR code.”',
      step: {
        type: 'build',
        target: ['xian_first', 'sao', 'erweima'],
        distractors: ['zuihou', 'suo', 'kan'],
        punct: '。',
        en: 'First scan the QR code.',
        react: ['先做什么？', 'xiān zuò shénme?', 'First what? (first + scan + QR code)'],
      },
      next: 'pass',
    },
    pass: {
      say: ['对！你要买一张骑行卡：一个月二十块，随便骑。', 'duì! nǐ yào mǎi yì zhāng qíxíngkǎ: yí ge yuè èrshí kuài, suíbiàn qí.', 'Right! You need a bike pass: ¥20 a month, ride as much as you like.'],
      listen: true,
      task: 'How much is the bike pass?',
      step: {
        type: 'choice',
        options: [
          { zh: '一个月二十块。', py: 'yí ge yuè èrshí kuài.', en: '¥20 a month.', correct: true },
          { zh: '一次二十块。', py: 'yí cì èrshí kuài.', en: '¥20 a ride.', react: ['一次二十块？太贵了！是一个月二十块。', 'yí cì èrshí kuài? tài guì le! shì yí ge yuè èrshí kuài.', '¥20 a ride? Way too much! It’s ¥20 a month.'] },
          { zh: '一个月两块。', py: 'yí ge yuè liǎng kuài.', en: '¥2 a month.', react: ['两块？没有那么便宜！再听一次。', 'liǎng kuài? méiyǒu nàme piányi! zài tīng yí cì.', '¥2? Not that cheap! Listen again.'] },
        ],
      },
      next: 'pay',
    },
    pay: {
      say: ['二十块。', 'èrshí kuài.', '¥20.'],
      listen: true,
      task: 'Pay for the bike pass.',
      step: {
        type: 'pay',
        price: 20,
        words: ['er', 'shi_10', 'kuai'],
        tooMuch: ['太多了，二十块。', 'tài duō le, èrshí kuài.', 'Too much — ¥20.'],
        tooLittle: ['不够，二十块。', 'bú gòu, èrshí kuài.', 'Not enough — ¥20.'],
      },
      next: 'rules',
    },
    rules: {
      say: ['好了！记住：骑车要靠右边。步行街上不能骑，要下来走路。', 'hǎo le! jìzhù: qí chē yào kào yòubian. bùxíngjiē shàng bù néng qí, yào xiàlai zǒulù.', 'Done! Remember: keep to the right. No riding on pedestrian streets — get off and walk.'],
      task: 'Can you ride on a pedestrian street (步行街)?',
      step: {
        type: 'choice',
        options: [
          { zh: '不能，要下来走路。', py: 'bù néng, yào xiàlai zǒulù.', en: 'No, you have to get off and walk.', correct: true },
          { zh: '能，骑得很快。', py: 'néng, qí de hěn kuài.', en: 'Yes, and fast.', react: ['不行不行！步行街上人很多。', 'bù xíng bù xíng! bùxíngjiē shàng rén hěn duō.', 'No, no! Pedestrian streets are packed with people.'] },
        ],
      },
      next: 'park',
    },
    park: {
      say: ['骑完了怎么办？', 'qí wán le zěnme bàn?', 'And when you’re done riding?'],
      task: 'Park it by the road, then lock it.',
      step: {
        type: 'choice',
        options: [
          { zh: '先停车，然后锁车。', py: 'xiān tíng chē, ránhòu suǒ chē.', en: 'Park it first, then lock it.', correct: true },
          { zh: '骑回家。', py: 'qí huí jiā.', en: 'Ride it home.', react: ['不行，单车不是你的！要停在路边。', 'bù xíng, dānchē bú shì nǐ de! yào tíng zài lùbiān.', 'No — the bike isn’t yours! Park it by the road.'] },
          { zh: '先锁车，然后停车。', py: 'xiān suǒ chē, ránhòu tíng chē.', en: 'Lock it first, then park.', react: ['锁了车还怎么骑过去停？先停，再锁！', 'suǒ le chē hái zěnme qí guòqu tíng? xiān tíng, zài suǒ!', 'Locked it before parking? Park first, then lock!'] },
        ],
      },
      next: 'bye',
    },
    bye: {
      say: ['很好！祝你骑车开心！', 'hěn hǎo! zhù nǐ qí chē kāixīn!', 'Great! Enjoy the ride!'],
      mood: 'happy',
      task: 'Thank him.',
      step: {
        type: 'choice',
        options: [
          { zh: '谢谢师傅！', py: 'xièxie shīfu!', en: 'Thanks!', correct: true },
          { zh: '不客气！', py: 'bú kèqi!', en: 'You’re welcome!', react: ['哈哈，是我说“不客气”。', 'hāha, shì wǒ shuō “bú kèqi”.', 'Haha, that’s my line.'] },
        ],
      },
      next: 'end',
    },
  },
};
