// Stage 3 · HSK 3: plan a metro trip with a transfer (换乘) —
// 打算, 从…到…, 然后, counting stops. Route is real: Line 2 → 南京东路 → Line 10 → 豫园.

export default {
  id: 'plan_route',
  title: 'Plan the route',
  npc: 'staffer',
  npcName: { zh: '小周', en: 'Xiao Zhou · Metro info desk' },
  backdrop: 'jingan',
  start: 'greet',
  reward: {
    flag: 'knowsRoute',
    toast: { icon: '🚇', text: 'Route: Line 2 → 南京东路 → 换乘 Line 10 → 豫园. Take the metro from 静安寺站!' },
  },
  nodes: {
    greet: {
      say: ['你好！需要帮忙吗？', 'nǐ hǎo! xūyào bāngmáng ma?', 'Hi! Do you need any help?'],
      mood: 'happy',
      task: 'Yes — you need help planning the trip.',
      step: {
        type: 'choice',
        options: [
          { zh: '需要，谢谢！', py: 'xūyào, xièxie!', en: 'Yes please, thanks!', correct: true },
          { zh: '不用，再见！', py: 'bú yòng, zàijiàn!', en: 'No need, bye!', react: ['好的……你真的不需要吗？', 'hǎo de… nǐ zhēn de bù xūyào ma?', 'OK… are you sure you don’t need help?'] },
          { zh: '你需要帮忙吗？', py: 'nǐ xūyào bāngmáng ma?', en: 'Do you need help?', react: ['我？哈哈，我不需要！', 'wǒ? hāha, wǒ bù xūyào!', 'Me? Haha, I’m fine!'] },
        ],
      },
      next: 'plan',
    },
    plan: {
      say: ['你们打算去哪儿？', 'nǐmen dǎsuàn qù nǎr?', 'Where are you planning to go?'],
      task: 'Build: “We plan to go to Yu Garden.”',
      step: {
        type: 'build',
        target: ['women', 'dasuan', 'qu', 'yuyuan'],
        distractors: ['xihuan', 'zai', 'waitan', 'huancheng'],
        punct: '。',
        en: 'We plan to go to Yu Garden.',
        react: ['嗯？你们打算去哪儿？', 'ńg? nǐmen dǎsuàn qù nǎr?', 'Hm? Where are you planning to go? (我们 + 打算 + 去 + place)'],
      },
      next: 'transfer',
    },
    transfer: {
      say: ['去豫园要换乘。你知道在哪儿换乘吗？', 'qù Yùyuán yào huànchéng. nǐ zhīdào zài nǎr huànchéng ma?', 'To get to Yu Garden you have to transfer. Do you know where?'],
      task: 'Find the station where Line 2 meets Line 10 — that’s where you transfer.',
      step: {
        type: 'route',
        lines: [
          { name: '2号线', color: '#8cc63e', stations: ['jingansi', 'nanjingxilu', 'renminguangchang', 'nanjingdonglu', 'lujiazui'] },
          { name: '10号线', color: '#b8a0d0', stations: ['tiantonglu', 'nanjingdonglu', 'yuyuan', 'laoximen'], cross: 'nanjingdonglu' },
        ],
        here: 'jingansi',
        goal: 'yuyuan',
        answer: 'nanjingdonglu',
        reacts: {
          jingansi: ['你在静安寺呢！', 'nǐ zài Jìng’ān Sì ne!', 'You’re at Jing’an Temple already!'],
          renminguangchang: ['人民广场没有十号线。', 'Rénmín Guǎngchǎng méiyǒu shí hào xiàn.', 'People’s Square has no Line 10.'],
          yuyuan: ['豫园是目的地！你要先换乘。', 'Yùyuán shì mùdìdì! nǐ yào xiān huànchéng.', 'Yu Garden is where you’re going — first you have to transfer!'],
          lujiazui: ['陆家嘴太远了！', 'Lùjiāzuǐ tài yuǎn le!', 'Lujiazui is too far!'],
        },
        react: ['不对。二号线和十号线在哪儿见面？', 'bú duì. èr hào xiàn hé shí hào xiàn zài nǎr jiànmiàn?', 'No. Where do Line 2 and Line 10 meet?'],
        words: ['huancheng', 'nanjingdonglu', 'shihaoxian', 'erhaoxian'],
      },
      next: 'say_it',
    },
    say_it: {
      say: ['对！然后呢？请说一下。', 'duì! ránhòu ne? qǐng shuō yíxià.', 'Right! And then? Say it.'],
      task: 'Build: “Transfer to Line 10 at East Nanjing Road.”',
      step: {
        type: 'build',
        target: ['zai', 'nanjingdonglu', 'huancheng', 'shihaoxian'],
        distractors: ['erhaoxian', 'qu', 'renminguangchang', 'bi'],
        punct: '。',
        en: 'Transfer to Line 10 at East Nanjing Road.',
        react: ['嗯……在哪儿换乘几号线？', 'ńg… zài nǎr huànchéng jǐ hào xiàn?', 'Hmm… transfer where, to which line? (在 + station + 换乘 + line)'],
      },
      next: 'stops',
    },
    stops: {
      say: ['很好！从静安寺到南京东路，坐二号线要坐几站？', 'hěn hǎo! cóng Jìng’ān Sì dào Nánjīng Dōng Lù, zuò èr hào xiàn yào zuò jǐ zhàn?', 'Great! From Jing’an Temple to East Nanjing Road on Line 2 — how many stops?'],
      task: 'Count: 静安寺 → 南京西路 → 人民广场 → 南京东路.',
      step: {
        type: 'choice',
        options: [
          { zh: '三站。', py: 'sān zhàn.', en: 'Three stops.', correct: true },
          { zh: '两站。', py: 'liǎng zhàn.', en: 'Two stops.', react: ['不对，再数一下。', 'bú duì, zài shǔ yíxià.', 'Not quite — count again.'] },
          { zh: '四站。', py: 'sì zhàn.', en: 'Four stops.', react: ['不对，再数一下。静安寺不算！', 'bú duì, zài shǔ yíxià. Jìng’ān Sì bú suàn!', 'Not quite — Jing’an Temple itself doesn’t count!'] },
        ],
      },
      next: 'thanks',
    },
    thanks: {
      say: ['对！然后换乘十号线，坐一站就到豫园了。', 'duì! ránhòu huànchéng shí hào xiàn, zuò yí zhàn jiù dào Yùyuán le.', 'Right! Then change to Line 10 — one stop and you’re at Yu Garden.'],
      mood: 'happy',
      task: 'Thank him — tell him it’s really convenient.',
      step: {
        type: 'choice',
        options: [
          { zh: '太方便了，谢谢！', py: 'tài fāngbiàn le, xièxie!', en: 'So convenient, thanks!', correct: true },
          { zh: '太贵了！', py: 'tài guì le!', en: 'Too expensive!', react: ['贵？地铁很便宜啊！', 'guì? dìtiě hěn piányi a!', 'Expensive? The metro is cheap!'] },
          { zh: '太远了！', py: 'tài yuǎn le!', en: 'Too far!', react: ['远？不远，二十分钟就到！', 'yuǎn? bù yuǎn, èrshí fēnzhōng jiù dào!', 'Far? Not at all — twenty minutes!'] },
        ],
      },
      next: 'bye',
    },
    bye: {
      say: ['不客气！祝你们玩得开心！', 'bú kèqi! zhù nǐmen wán de kāixīn!', 'You’re welcome! Have a great time!'],
      mood: 'happy',
      step: { type: 'none' },
      next: 'end',
    },
  },
};
