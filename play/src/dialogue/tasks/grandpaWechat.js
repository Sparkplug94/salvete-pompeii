// HSK 2 · Teaching 爷爷 Liaoliao: step-by-step instructions with 先 / 然后 /
// 最后, 打开, 点, 写字, 发 — and 坐 vs 做 in the message he types.

export default {
  id: 'grandpa_wechat',
  title: '爷爷 learns Liaoliao',
  npc: 'yeye',
  npcName: { zh: '爷爷', en: '爷爷 · with his new phone' },
  backdrop: 'oldhome',
  start: 'open',
  reward: { flag: 'yeyeWechat', toast: { icon: '💬', text: '爷爷 sent his first Liaoliao message!' } },
  nodes: {
    open: {
      say: ['我想把菜的照片发给丽丽。可是这个手机……我不会用。你教教我吧！', 'wǒ xiǎng bǎ cài de zhàopiàn fā gěi Lìli. kěshì zhège shǒujī… wǒ bú huì yòng. nǐ jiāojiao wǒ ba!', 'I want to send Lili a photo of the dish. But this phone… I don’t know how to use it. Teach me!'],
      task: 'Step one: open Liaoliao (the green app).',
      step: {
        type: 'build',
        target: ['xian_first', 'dakai', 'weixin'],
        distractors: ['zuihou', 'dadianhua', 'kan'],
        punct: '。',
        en: 'First open Liaoliao.',
        react: ['先做什么？', 'xiān zuò shénme?', 'First what? (first + open + Liaoliao)'],
      },
      next: 'who',
    },
    who: {
      say: ['打开了！绿色的。然后呢？', 'dǎkāi le! lǜsè de. ránhòu ne?', 'It’s open! The green one. Then what?'],
      task: 'Then tap 丽丽’s name.',
      step: {
        type: 'choice',
        options: [
          { zh: '然后点丽丽的名字。', py: 'ránhòu diǎn Lìli de míngzi.', en: 'Then tap Lili’s name.', correct: true },
          { zh: '然后给丽丽打电话。', py: 'ránhòu gěi Lìli dǎ diànhuà.', en: 'Then call Lili.', react: ['打电话？我想发照片，不是打电话。', 'dǎ diànhuà? wǒ xiǎng fā zhàopiàn, bú shì dǎ diànhuà.', 'Call her? I want to send a photo, not phone her.'] },
          { zh: '然后关手机。', py: 'ránhòu guān shǒujī.', en: 'Then switch the phone off.', react: ['关手机？那怎么发啊？哈哈。', 'guān shǒujī? nà zěnme fā a? hāha.', 'Switch it off? Then how do I send anything? Haha.'] },
        ],
      },
      next: 'photo',
    },
    photo: {
      say: ['点了。照片在哪儿？', 'diǎn le. zhàopiàn zài nǎr?', 'Done. Where’s the photo?'],
      task: 'Tap the ＋ at the bottom, then choose the photo.',
      step: {
        type: 'choice',
        options: [
          { zh: '点下面的“＋”，然后点照片。', py: 'diǎn xiàmiàn de “jiā”, ránhòu diǎn zhàopiàn.', en: 'Tap the “+” at the bottom, then the photo.', correct: true },
          { zh: '照片在冰箱里。', py: 'zhàopiàn zài bīngxiāng lǐ.', en: 'The photo is in the fridge.', react: ['冰箱？菜在冰箱里，照片在手机里！', 'bīngxiāng? cài zài bīngxiāng lǐ, zhàopiàn zài shǒujī lǐ!', 'The fridge? The food’s in the fridge — the photo is in the phone!'] },
        ],
      },
      next: 'write',
    },
    write: {
      say: ['好了！我还想写几个字。你帮我写：“这是我今天做的菜。”', 'hǎo le! wǒ hái xiǎng xiě jǐ ge zì. nǐ bāng wǒ xiě: “zhè shì wǒ jīntiān zuò de cài.”', 'There! I’d like to write a few words too. Type for me: “This is the dish I made today.”'],
      task: 'Careful: 做 (to make) — not 坐 (to sit)!',
      step: {
        type: 'build',
        target: ['zhe', 'shi', 'wo', 'jintian', 'zuo_do', 'de', 'cai'],
        distractors: ['zuo', 'chi', 'mingtian'],
        punct: '。',
        en: 'This is the dish I made today.',
        react: ['写什么？', 'xiě shénme?', 'Type what? (this + is + I + today + make + 的 + dish)'],
      },
      next: 'send',
    },
    send: {
      say: ['写好了！最后呢？', 'xiě hǎo le! zuìhòu ne?', 'Typed! And finally?'],
      task: 'Finally, tap Send (发送).',
      step: {
        type: 'choice',
        options: [
          { zh: '最后点“发送”。', py: 'zuìhòu diǎn “fāsòng”.', en: 'Finally, tap “Send”.', correct: true },
          { zh: '最后打开聊聊。', py: 'zuìhòu dǎkāi Liáoliao.', en: 'Finally, open Liaoliao.', react: ['聊聊已经打开了啊！', 'Liáoliao yǐjīng dǎkāi le a!', 'Liaoliao is already open!'] },
        ],
      },
      next: 'reply',
    },
    reply: {
      say: ['叮！丽丽回了：“哇！爷爷太厉害了！看起来很好吃！”', 'dīng! Lìli huí le: “wā! yéye tài lìhai le! kàn qǐlai hěn hǎochī!”', 'Ding! Lili replied: “Wow! Grandpa, you’re amazing! It looks delicious!”'],
      mood: 'happy',
      task: 'Congratulate 爷爷.',
      step: {
        type: 'choice',
        options: [
          { zh: '爷爷，你会用聊聊了！', py: 'yéye, nǐ huì yòng Liáoliao le!', en: 'Grandpa, you can use Liaoliao now!', correct: true },
          { zh: '爷爷，你不会用聊聊。', py: 'yéye, nǐ bú huì yòng Liáoliao.', en: 'Grandpa, you can’t use Liaoliao.', react: ['我刚发了！我会了！哈哈！', 'wǒ gāng fā le! wǒ huì le! hāha!', 'I just sent one! I can do it now! Haha!'] },
        ],
      },
      next: 'end',
    },
  },
};
