// HSK 2 · Cold medicine for 爷爷: describing symptoms for someone else,
// understanding the dosage (一天三次，每次两片) and paying.

export default {
  id: 'pharmacy',
  title: 'At the pharmacy',
  npc: 'pharmacist',
  npcName: { zh: '药店', en: 'Pharmacist · 老西门' },
  backdrop: 'pharmacy',
  start: 'hello',
  reward: { flag: 'gotMedicine', toast: { icon: '💊', text: 'Got cold medicine for 爷爷: 一天三次，每次两片.' } },
  nodes: {
    hello: {
      say: ['你好！你哪儿不舒服？', 'nǐ hǎo! nǐ nǎr bù shūfu?', 'Hello! What seems to be the problem?'],
      task: 'It’s not for you — your grandpa has a cold.',
      step: {
        type: 'build',
        target: ['yeye', 'ganmao', 'le'],
        distractors: ['wo', 'yisheng', 'hao'],
        punct: '。',
        en: 'Grandpa has caught a cold.',
        react: ['谁不舒服？', 'shéi bù shūfu?', 'Who’s unwell? (Grandpa + cold + 了)'],
      },
      next: 'symptoms',
    },
    symptoms: {
      say: ['他头疼吗？发烧吗？', 'tā tóuténg ma? fāshāo ma?', 'Does he have a headache? A fever?'],
      task: '爷爷 told you: “头疼，可是没有发烧。” (headache, but no fever)',
      step: {
        type: 'choice',
        options: [
          { zh: '头疼，可是不发烧。', py: 'tóuténg, kěshì bù fāshāo.', en: 'A headache, but no fever.', correct: true },
          { zh: '不头疼，发烧。', py: 'bù tóuténg, fāshāo.', en: 'No headache, a fever.', react: ['发烧？那他应该去医院看医生。你再问问他吧？', 'fāshāo? nà tā yīnggāi qù yīyuàn kàn yīshēng. nǐ zài wènwen tā ba?', 'A fever? Then he should see a doctor. Maybe check with him again?'] },
          { zh: '他很好。', py: 'tā hěn hǎo.', en: 'He’s fine.', react: ['很好？那为什么买药？', 'hěn hǎo? nà wèishénme mǎi yào?', 'Fine? Then why buy medicine?'] },
        ],
      },
      next: 'dosage',
    },
    dosage: {
      say: ['那吃这个药吧。一天吃三次，每次两片。', 'nà chī zhège yào ba. yì tiān chī sān cì, měi cì liǎng piàn.', 'Then take this. Three times a day, two tablets each time.'],
      listen: true,
      task: 'Check you understood the dosage.',
      step: {
        type: 'choice',
        options: [
          { zh: '一天三次，每次两片。', py: 'yì tiān sān cì, měi cì liǎng piàn.', en: 'Three times a day, two each time.', correct: true },
          { zh: '一天两次，每次三片。', py: 'yì tiān liǎng cì, měi cì sān piàn.', en: 'Twice a day, three each time.', react: ['不对，我再说一次：一天三次，每次两片。', 'bú duì, wǒ zài shuō yí cì: yì tiān sān cì, měi cì liǎng piàn.', 'No — once more: three times a day, two tablets each time.'] },
          { zh: '三天一次。', py: 'sān tiān yí cì.', en: 'Once every three days.', react: ['三天一次？不对不对，是一天三次。', 'sān tiān yí cì? bú duì bú duì, shì yì tiān sān cì.', 'Every three days? No, no — three times a day.'] },
        ],
      },
      next: 'rest',
    },
    rest: {
      say: ['还有，让他多喝水，多休息。', 'hái yǒu, ràng tā duō hē shuǐ, duō xiūxi.', 'Also, make sure he drinks lots of water and rests.'],
      task: 'Ask how much the medicine is.',
      step: {
        type: 'choice',
        options: [
          { zh: '多少钱？', py: 'duōshao qián?', en: 'How much is it?', correct: true },
          { zh: '有咖啡吗？', py: 'yǒu kāfēi ma?', en: 'Do you have coffee?', react: ['咖啡？这儿是药店！而且感冒了别喝咖啡。', 'kāfēi? zhèr shì yàodiàn! érqiě gǎnmào le bié hē kāfēi.', 'Coffee? This is a pharmacy! And no coffee with a cold.'] },
          { zh: '你好吗？', py: 'nǐ hǎo ma?', en: 'How are you?', react: ['我很好！是你爷爷不太好。', 'wǒ hěn hǎo! shì nǐ yéye bú tài hǎo.', 'I’m fine! It’s your grandpa who isn’t.'] },
        ],
      },
      next: 'pay',
    },
    pay: {
      say: ['二十八块。', 'èrshíbā kuài.', '¥28.'],
      listen: true,
      task: 'Listen to the price and pay the exact amount.',
      step: {
        type: 'pay',
        price: 28,
        words: ['er', 'shi_10', 'ba', 'kuai'],
        tooMuch: ['太多了，二十八块。', 'tài duō le, èrshíbā kuài.', 'Too much — ¥28.'],
        tooLittle: ['不够，二十八块。', 'bú gòu, èrshíbā kuài.', 'Not enough — ¥28.'],
      },
      next: 'bye',
    },
    bye: {
      say: ['好的。祝你爷爷早日康复！', 'hǎo de. zhù nǐ yéye zǎorì kāngfù!', 'There you go. I hope your grandpa gets well soon!'],
      mood: 'happy',
      task: 'Thank her.',
      step: {
        type: 'choice',
        options: [
          { zh: '谢谢！再见！', py: 'xièxie! zàijiàn!', en: 'Thanks! Bye!', correct: true },
          { zh: '不客气！', py: 'bú kèqi!', en: 'You’re welcome!', react: ['哈哈，应该是我说“不客气”。', 'hāha, yīnggāi shì wǒ shuō “bú kèqi”.', 'Haha, I’m the one who should say “you’re welcome”.'] },
        ],
      },
      next: 'end',
    },
  },
};
