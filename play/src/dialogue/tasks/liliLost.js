// HSK 2 · A phone call: 丽丽 is lost. Ask where she is, work out the
// station from what she sees (a big library on Line 10), tell her to wait.

export default {
  id: 'lili_lost',
  title: '丽丽 is lost',
  npc: 'lili',
  npcName: { zh: '丽丽', en: 'Lili · on the phone' },
  backdrop: 'phonecall',
  start: 'ring',
  reward: { flag: 'liliCalled', toast: { icon: '📞', text: '丽丽 is waiting at 上海图书馆 (Line 10). Go and find her!' } },
  nodes: {
    ring: {
      say: ['喂？是你吗？太好了！我迷路了！', 'wéi? shì nǐ ma? tài hǎo le! wǒ mílù le!', 'Hello? Is that you? Thank goodness! I’m lost!'],
      mood: 'confused',
      task: 'Stay calm. Ask her where she is.',
      step: {
        type: 'build',
        target: ['ni', 'zai', 'nar'],
        distractors: ['qu', 'shenme', 'shi'],
        punct: '？',
        en: 'Where are you?',
        react: ['什么？', 'shénme?', 'What? (you + at + where?)'],
      },
      next: 'see',
    },
    see: {
      say: ['我不知道……我从地铁站出来，旁边有一个很大的图书馆。', 'wǒ bù zhīdào… wǒ cóng dìtiězhàn chūlai, pángbiān yǒu yí ge hěn dà de túshūguǎn.', 'I don’t know… I came out of a metro station, and next to it there’s a huge library.'],
      task: 'A library next to a station… Ask which line she took.',
      step: {
        type: 'choice',
        options: [
          { zh: '你坐的是几号线？', py: 'nǐ zuò de shì jǐ hào xiàn?', en: 'Which line did you take?', correct: true },
          { zh: '你吃饭了吗？', py: 'nǐ chī fàn le ma?', en: 'Have you eaten?', react: ['我不饿，我迷路了！', 'wǒ bú è, wǒ mílù le!', 'I’m not hungry — I’m lost!'] },
          { zh: '图书馆几点开门？', py: 'túshūguǎn jǐ diǎn kāimén?', en: 'When does the library open?', react: ['我不想看书，我想找你！', 'wǒ bù xiǎng kàn shū, wǒ xiǎng zhǎo nǐ!', 'I don’t want to read — I want to find you!'] },
        ],
      },
      next: 'line',
    },
    line: {
      say: ['十号线！紫色的那条。', 'shí hào xiàn! zǐsè de nà tiáo.', 'Line 10! The purple one.'],
      task: 'A big library on Line 10. Which station is she at?',
      step: {
        type: 'choice',
        options: [
          { zh: '你在上海图书馆站！', py: 'nǐ zài Shànghǎi Túshūguǎn zhàn!', en: 'You’re at Shanghai Library station!', correct: true },
          { zh: '你在南京东路站！', py: 'nǐ zài Nánjīng Dōng Lù zhàn!', en: 'You’re at East Nanjing Road!', react: ['南京东路？这儿没有那么多商店，有一个图书馆。', 'Nánjīng Dōng Lù? zhèr méiyǒu nàme duō shāngdiàn, yǒu yí ge túshūguǎn.', 'East Nanjing Road? There aren’t lots of shops here — there’s a library.'] },
          { zh: '你在豫园站！', py: 'nǐ zài Yùyuán zhàn!', en: 'You’re at Yu Garden!', react: ['豫园？我没看见小笼包，只看见很多书！', 'Yùyuán? wǒ méi kànjiàn xiǎolóngbāo, zhǐ kànjiàn hěn duō shū!', 'Yu Garden? I don’t see soup dumplings, just lots of books!'] },
        ],
      },
      next: 'wait',
    },
    wait: {
      say: ['对！我看见了，“上海图书馆站”！你来找我吗？', 'duì! wǒ kànjiàn le, “Shànghǎi Túshūguǎn zhàn”! nǐ lái zhǎo wǒ ma?', 'Yes! I can see it — “Shanghai Library Station”! Will you come and find me?'],
      task: 'Tell her to wait for you.',
      step: {
        type: 'build',
        target: ['ni', 'deng', 'wo'],
        distractors: ['zou', 'kan', 'ta'],
        punct: '！',
        en: 'Wait for me!',
        react: ['什么？', 'shénme?', 'What? (you + wait + me)'],
      },
      next: 'ok',
    },
    ok: {
      say: ['好！我在图书馆前面等你。快一点儿！', 'hǎo! wǒ zài túshūguǎn qiánmiàn děng nǐ. kuài yìdiǎnr!', 'OK! I’ll wait in front of the library. Hurry!'],
      mood: 'happy',
      task: 'Tell her you’re on your way.',
      step: {
        type: 'choice',
        options: [
          { zh: '我马上来！', py: 'wǒ mǎshàng lái!', en: 'I’m coming right away!', correct: true },
          { zh: '明天见！', py: 'míngtiān jiàn!', en: 'See you tomorrow!', react: ['明天？我不要在这儿等一个晚上！', 'míngtiān? wǒ bú yào zài zhèr děng yí ge wǎnshang!', 'Tomorrow? I’m not waiting here all night!'] },
        ],
      },
      next: 'end',
    },
  },
};
