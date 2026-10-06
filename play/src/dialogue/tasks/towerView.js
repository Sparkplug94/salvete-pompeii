// Stage 4 · 118th floor: the guide shows off the view — 可以看见, comparing
// heights with 比…高 + a number, compass directions and 非常开心.

export default {
  id: 'tower_view',
  title: 'The view from the top',
  npc: 'guide',
  npcName: { zh: '导游', en: 'Tour guide · Observation deck, 118F' },
  backdrop: 'deck',
  start: 'hi',
  reward: { flag: 'sawView', toast: { icon: '🏙️', text: 'You saw all of Shanghai from 546 m — the highest observation deck in China!' } },
  nodes: {
    hi: {
      say: ['这儿是一百一十八层，五百四十六米高！下面就是陆家嘴。', 'zhèr shì yìbǎi yīshíbā céng, wǔbǎi sìshíliù mǐ gāo! xiàmiàn jiù shì Lùjiāzuǐ.', 'This is the 118th floor — 546 metres up! Lujiazui is right below us.'],
      mood: 'happy',
      task: 'Build: “From here you can see the Bund!”',
      step: {
        type: 'build',
        target: ['cong', 'zher', 'keyi', 'kanjian', 'waitan'],
        distractors: ['qu', 'zai', 'mai'],
        punct: '！',
        en: 'From here you can see the Bund!',
        react: ['从这儿可以……？', 'cóng zhèr kěyǐ…?', 'From here you can…? (从 + 这儿 + 可以 + 看见 + 外滩)'],
      },
      next: 'compare',
    },
    compare: {
      say: ['上海中心六百三十二米，东方明珠四百六十八米。', 'Shànghǎi Zhōngxīn liùbǎi sānshí’èr mǐ, Dōngfāng Míngzhū sìbǎi liùshíbā mǐ.', 'The Shanghai Tower is 632 m tall; the Oriental Pearl Tower is 468 m.'],
      listen: true,
      task: 'Compare them. (632 − 468 = ?)',
      step: {
        type: 'choice',
        options: [
          { zh: '上海中心比东方明珠高一百六十四米。', py: 'Shànghǎi Zhōngxīn bǐ Dōngfāng Míngzhū gāo yìbǎi liùshísì mǐ.', en: 'The Shanghai Tower is 164 m taller than the Pearl.', correct: true },
          { zh: '东方明珠比上海中心高一百六十四米。', py: 'Dōngfāng Míngzhū bǐ Shànghǎi Zhōngxīn gāo yìbǎi liùshísì mǐ.', en: 'The Pearl is 164 m taller than the Shanghai Tower.', react: ['东方明珠更高？你往下看看！', 'Dōngfāng Míngzhū gèng gāo? nǐ wǎng xià kànkan!', 'The Pearl is taller? Look down!'] },
          { zh: '上海中心比东方明珠高两百米。', py: 'Shànghǎi Zhōngxīn bǐ Dōngfāng Míngzhū gāo liǎngbǎi mǐ.', en: 'The Shanghai Tower is 200 m taller.', react: ['两百米？再算一下：六百三十二减四百六十八……', 'liǎngbǎi mǐ? zài suàn yíxià: liùbǎi sānshí’èr jiǎn sìbǎi liùshíbā…', '200 m? Work it out again: 632 minus 468…'] },
        ],
      },
      next: 'direction',
    },
    direction: {
      say: ['那外滩在哪边？', 'nà Wàitān zài nǎ biān?', 'So which side is the Bund on?'],
      task: 'Check the compass by the window.',
      step: {
        type: 'choice',
        note: { zh: '↑ 北 · 黄浦江在陆家嘴的西边，外滩在江对面。', py: '↑ běi · Huángpǔ Jiāng zài Lùjiāzuǐ de xībian, Wàitān zài jiāng duìmiàn.', en: '↑ North · the Huangpu River is west of Lujiazui; the Bund is across the river.', from: '🧭' },
        options: [
          { zh: '外滩在西边。', py: 'Wàitān zài xībian.', en: 'The Bund is to the west.', correct: true },
          { zh: '外滩在东边。', py: 'Wàitān zài dōngbian.', en: 'The Bund is to the east.', react: ['东边是浦东的新区，外滩在江对面！', 'dōngbian shì Pǔdōng de xīnqū, Wàitān zài jiāng duìmiàn!', 'East is more of Pudong — the Bund is across the river!'] },
          { zh: '外滩在北边。', py: 'Wàitān zài běibian.', en: 'The Bund is to the north.', react: ['北边？你再看看指南针。', 'běibian? nǐ zài kànkan zhǐnánzhēn.', 'North? Check the compass again.'] },
        ],
      },
      next: 'photo',
    },
    photo: {
      say: ['对了！我帮你们拍一张照片吧。今天玩得怎么样？', 'duì le! wǒ bāng nǐmen pāi yì zhāng zhàopiàn ba. jīntiān wán de zěnmeyàng?', 'Right! Let me take your photo. How’s your day been?'],
      mood: 'happy',
      task: 'Build: “We’re very happy today!”',
      step: {
        type: 'build',
        target: ['jintian', 'women', 'feichang', 'kaixin'],
        accept: [['women', 'jintian', 'feichang', 'kaixin']],
        distractors: ['lei', 'mang', 'bu'],
        punct: '！',
        en: 'We’re very happy today!',
        react: ['开心吗？', 'kāixīn ma?', 'Happy? (今天 + 我们 + 非常 + 开心)'],
      },
      next: 'end',
    },
  },
};
