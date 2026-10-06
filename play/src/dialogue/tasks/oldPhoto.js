// HSK 3 · On the Bund at night with 爷爷 and his photo from 1960:
// 以前 / 现在, 越来越, 虽然…但是, 记得 and accepting a gift.

export default {
  id: 'old_photo',
  title: '爷爷’s old photo',
  npc: 'yeye',
  npcName: { zh: '爷爷', en: 'Grandpa · on the Bund' },
  backdrop: 'bund',
  start: 'look',
  reward: { flag: 'comparedPhoto', toast: { icon: '🖼️', text: '爷爷 gave you his photo of the Bund, 1960.' } },
  nodes: {
    look: {
      say: ['你看这张照片：这是一九六零年的外滩。你看对面！', 'nǐ kàn zhè zhāng zhàopiàn: zhè shì yī jiǔ liù líng nián de Wàitān. nǐ kàn duìmiàn!', 'Look at this photo: the Bund in 1960. Look across the river!'],
      task: 'Compare the photo with the skyline. What has changed most?',
      step: {
        type: 'choice',
        options: [
          { zh: '以前对面没有高楼，现在有很多高楼！', py: 'yǐqián duìmiàn méiyǒu gāolóu, xiànzài yǒu hěn duō gāolóu!', en: 'There were no tall buildings across the river before — now there are loads!', correct: true },
          { zh: '以前外滩比现在高。', py: 'yǐqián Wàitān bǐ xiànzài gāo.', en: 'The Bund used to be taller.', react: ['外滩的老房子没有变，变的是对面的浦东！', 'Wàitān de lǎo fángzi méiyǒu biàn, biàn de shì duìmiàn de Pǔdōng!', 'The old Bund buildings haven’t changed — it’s Pudong across the river that has!'] },
          { zh: '照片里的人比现在多。', py: 'zhàopiàn lǐ de rén bǐ xiànzài duō.', en: 'There were more people in the photo.', react: ['人？你看楼！对面的楼！', 'rén? nǐ kàn lóu! duìmiàn de lóu!', 'People? Look at the buildings! Across the river!'] },
        ],
      },
      next: 'grow',
    },
    grow: {
      say: ['对！以前浦东都是农田和工厂。现在呢？', 'duì! yǐqián Pǔdōng dōu shì nóngtián hé gōngchǎng. xiànzài ne?', 'Right! Pudong used to be all fields and factories. And now?'],
      task: 'Use 越来越: “Shanghai is getting more and more beautiful.”',
      step: {
        type: 'build',
        target: ['shanghai', 'yuelaiyue', 'piaoliang', 'le'],
        distractors: ['bi', 'geng', 'hen'],
        punct: '。',
        en: 'Shanghai is getting more and more beautiful.',
        react: ['嗯？', 'ńg?', 'Hm? (Shanghai + more and more + beautiful + 了)'],
      },
      next: 'better',
    },
    better: {
      say: ['你觉得，以前的上海好，还是现在的上海好？', 'nǐ juéde, yǐqián de Shànghǎi hǎo, háishi xiànzài de Shànghǎi hǎo?', 'What do you think — was old Shanghai better, or today’s?'],
      task: 'Answer with 虽然…但是: the old days had charm, but…',
      step: {
        type: 'choice',
        options: [
          { zh: '虽然以前很有意思，但是现在更方便。', py: 'suīrán yǐqián hěn yǒu yìsi, dànshì xiànzài gèng fāngbiàn.', en: 'The old days were interesting, but now it’s more convenient.', correct: true },
          { zh: '虽然现在更方便，但是我不喜欢上海。', py: 'suīrán xiànzài gèng fāngbiàn, dànshì wǒ bù xǐhuan Shànghǎi.', en: 'It’s more convenient now, but I don’t like Shanghai.', react: ['啊？你不喜欢上海？爷爷不相信！', 'à? nǐ bù xǐhuan Shànghǎi? yéye bù xiāngxìn!', 'What? You don’t like Shanghai? I don’t believe it!'] },
          { zh: '以前和现在一样。', py: 'yǐqián hé xiànzài yíyàng.', en: 'Then and now are the same.', react: ['一样？你看照片，一点儿也不一样！', 'yíyàng? nǐ kàn zhàopiàn, yìdiǎnr yě bù yíyàng!', 'The same? Look at the photo — not the same at all!'] },
        ],
      },
      next: 'remember',
    },
    remember: {
      say: ['我年轻的时候，常常和你奶奶在这儿散步……', 'wǒ niánqīng de shíhou, chángcháng hé nǐ nǎinai zài zhèr sànbù…', 'When I was young, I often walked here with your grandma…'],
      mood: 'confused',
      task: 'He’s moved. Ask (politely, with 您) if he still remembers those days.',
      step: {
        type: 'choice',
        options: [
          { zh: '您还记得那个时候吗？', py: 'nín hái jìde nàge shíhou ma?', en: 'Do you still remember those days?', correct: true },
          { zh: '你几岁？', py: 'nǐ jǐ suì?', en: 'How old are you?', react: ['我八十岁了！……你问这个干什么？哈哈。', 'wǒ bāshí suì le! … nǐ wèn zhège gàn shénme? hāha.', 'I’m eighty! …Why do you ask? Haha.'] },
          { zh: '奶奶是谁？', py: 'nǎinai shì shéi?', en: 'Who is Grandma?', react: ['你奶奶就是你奶奶啊！', 'nǐ nǎinai jiù shì nǐ nǎinai a!', 'Your grandma is your grandma!'] },
        ],
      },
      next: 'gift',
    },
    gift: {
      say: ['当然记得！……这张照片送给你吧。', 'dāngrán jìde! … zhè zhāng zhàopiàn sòng gěi nǐ ba.', 'Of course I remember! …Here, you keep this photo.'],
      mood: 'happy',
      task: 'Accept his gift graciously.',
      step: {
        type: 'choice',
        options: [
          { zh: '谢谢爷爷！我一定好好保存。', py: 'xièxie yéye! wǒ yídìng hǎohǎo bǎocún.', en: 'Thank you, Grandpa! I’ll take good care of it.', correct: true },
          { zh: '不要，太旧了。', py: 'bú yào, tài jiù le.', en: 'No thanks, it’s too old.', react: ['旧的才有意思！', 'jiù de cái yǒu yìsi!', 'Old things are the interesting ones!'] },
          { zh: '多少钱？', py: 'duōshao qián?', en: 'How much?', react: ['钱？这是爷爷送你的礼物！', 'qián? zhè shì yéye sòng nǐ de lǐwù!', 'Money? It’s a gift from your grandpa!'] },
        ],
      },
      next: 'end',
    },
  },
};
