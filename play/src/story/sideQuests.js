// Side quests along Lines 8, 9 and 11: 10 for HSK 1, 10 for HSK 2, 5 for
// HSK 3 and 5 for HSK 4. Each is one person on a station's street (slot 0
// stands at (21, 11), slot 1 at (34, 11) on the south pavement) and one short
// conversation task. Everything is derived from this table: the quests
// (gameState.js), the tasks (tasks/index.js) and the NPCs (storyStreets.js).
// All optional; HSK 1 opens with the 交通卡, the others with their stage.

const O = (zh, py, en, react) => (react ? { zh, py, en, react } : { zh, py, en, correct: true });
const choice = (say, task, options, { note, ...extra } = {}) => ({ say, task, step: { type: 'choice', options, ...(note ? { note } : {}) }, ...extra });
const pay = (say, price, words) => ({
  say, listen: true, task: 'Pay the exact amount.',
  step: { type: 'pay', price, words, tooMuch: ['太多了。', 'tài duō le.', 'That’s too much.'], tooLittle: ['不够。', 'bú gòu.', 'Not enough.'] },
});
// Chain nodes n1 → n2 → … → end.
const chain = (...nodes) => Object.fromEntries(nodes.map((n, i) => [`n${i + 1}`, { ...n, next: nodes[i + 1] ? `n${i + 2}` : 'end' }]));

export const SIDE_QUESTS = [
  // ================================================================ HSK 1
  {
    id: 's01', level: 1, st: 'qufulu', slot: 0, char: 'kid', name: '小朋友', en: 'Kid', icon: '👋', backdrop: 'park',
    title: 'Making a friend', goal: 'say hello to the kid on the pavement',
    nodes: chain(
      choice(['你好！你叫什么名字？', 'nǐ hǎo! nǐ jiào shénme míngzi?', 'Hi! What’s your name?'], 'Tell him your name.', [
        O('我叫{NAME}。', 'wǒ jiào {NAME}.', 'I’m called {NAME}.'),
        O('我叫小朋友。', 'wǒ jiào xiǎopéngyou.', 'I’m called Kiddo.', ['哈哈，我才是小朋友！', 'hāha, wǒ cái shì xiǎopéngyou!', 'Haha, I’m the kid here!']),
      ]),
      choice(['你是哪国人？', 'nǐ shì nǎ guó rén?', 'Which country are you from?'], 'Tell him — country + 人 (person).', [
        O('我是{C}人。', 'wǒ shì {Cpy} rén.', 'I’m {Cadj}.'),
        O('我是{C}。', 'wǒ shì {Cpy}.', 'I am {Cen}.', ['{C}是一个国家！你是{C}人。', '{Cpy} shì yí ge guójiā! nǐ shì {Cpy} rén.', '{Cen} is a country! You’re {C}人 — {Cadj}.']),
      ]),
      choice(['我们是朋友吗？', 'wǒmen shì péngyou ma?', 'Are we friends?'], 'Say yes!', [
        O('是！我们是朋友。', 'shì! wǒmen shì péngyou.', 'Yes! We’re friends.'),
        O('我不是。', 'wǒ bú shì.', 'I’m not.', ['啊？为什么……', 'a? wèishénme…', 'Huh? Why…']),
      ], { mood: 'happy' }),
    ),
    after: ['朋友，再见！', 'péngyou, zàijiàn!', 'Bye, friend!'],
  },
  {
    id: 's02', level: 1, st: 'zhongxinglu', slot: 0, char: 'auntie2', name: '水果阿姨', en: 'Fruit seller', icon: '🍌', backdrop: 'market',
    title: 'Bananas for breakfast', goal: 'buy bananas from the fruit seller',
    nodes: chain(
      choice(['你好！你要什么？', 'nǐ hǎo! nǐ yào shénme?', 'Hello! What would you like?'], 'You want bananas (香蕉).', [
        O('我要香蕉。', 'wǒ yào xiāngjiāo.', 'I’d like bananas.'),
        O('我要米饭。', 'wǒ yào mǐfàn.', 'I’d like rice.', ['米饭？这是水果店！', 'mǐfàn? zhè shì shuǐguǒdiàn!', 'Rice? This is a fruit stall!']),
      ]),
      choice(['香蕉三块一斤。你要几斤？', 'xiāngjiāo sān kuài yì jīn. nǐ yào jǐ jīn?', 'Bananas are ¥3 a jin. How many jin?'], 'Three jin, please.', [
        O('三斤。', 'sān jīn.', 'Three jin.'),
        O('十斤。', 'shí jīn.', 'Ten jin.', ['十斤？你吃得完吗？', 'shí jīn? nǐ chī de wán ma?', 'Ten jin? Can you eat all that?']),
      ], { listen: true }),
      pay(['一共九块。', 'yígòng jiǔ kuài.', '¥9 altogether.'], 9, ['jiu', 'kuai']),
      choice(['谢谢！再见！', 'xièxie! zàijiàn!', 'Thanks! Bye!'], 'Say goodbye.', [O('再见！', 'zàijiàn!', 'Bye!')]),
    ),
    after: ['香蕉好吃吗？', 'xiāngjiāo hǎochī ma?', 'Are the bananas good?'],
  },
  {
    id: 's03', level: 1, st: 'xizangbeilu', slot: 0, char: 'granny', name: '李奶奶', en: 'Granny Li', icon: '📞', backdrop: 'street',
    title: 'Granny’s phone number', goal: 'help Granny Li read a phone number',
    nodes: chain(
      choice(['孩子，你能帮我吗？我看不清楚。', 'háizi, nǐ néng bāng wǒ ma? wǒ kàn bu qīngchu.', 'Dear, can you help me? I can’t see clearly.'], 'Of course!', [
        O('好的！', 'hǎo de!', 'Sure!'),
        O('不好。', 'bù hǎo.', 'No.', ['哎……', 'āi…', 'Oh…']),
      ]),
      choice(['我女儿的电话是一三八，六七二五，九零四一。', 'wǒ nǚ’ér de diànhuà shì yāo sān bā, liù qī èr wǔ, jiǔ líng sì yāo.', 'My daughter’s number is 138, 6725, 9041.'], 'Which number did she say?', [
        O('138 6725 9041', 'yāo sān bā, liù qī èr wǔ, jiǔ líng sì yāo', '138 6725 9041'),
        O('138 6752 9041', 'yāo sān bā, liù qī wǔ èr, jiǔ líng sì yāo', '138 6752 9041', ['不对，是六七二五。', 'bú duì, shì liù qī èr wǔ.', 'No — 6725.']),
        O('183 6725 9041', 'yāo bā sān, liù qī èr wǔ, jiǔ líng sì yāo', '183 6725 9041', ['不对，是一三八。', 'bú duì, shì yāo sān bā.', 'No — 138.']),
      ], { listen: true }),
      choice(['谢谢你！你真好！', 'xièxie nǐ! nǐ zhēn hǎo!', 'Thank you! You’re so kind!'], 'Reply politely.', [
        O('不客气！', 'bú kèqi!', 'You’re welcome!'),
        O('谢谢！', 'xièxie!', 'Thanks!', ['哈哈，是我说谢谢！', 'hāha, shì wǒ shuō xièxie!', 'Haha, I’m the one saying thanks!']),
      ], { mood: 'happy' }),
    ),
    after: ['我女儿说谢谢你！', 'wǒ nǚ’ér shuō xièxie nǐ!', 'My daughter says thank you!'],
  },
  {
    id: 's04', level: 1, st: 'dashijie', slot: 0, char: 'clerk', name: '售票员', en: 'Ticket seller', icon: '🎟️', backdrop: 'street',
    title: 'Tickets to the Great World', goal: 'buy two tickets at the 大世界 ticket window',
    nodes: chain(
      choice(['你好！几位？', 'nǐ hǎo! jǐ wèi?', 'Hello! How many people?'], 'You and a friend.', [
        O('两位。', 'liǎng wèi.', 'Two.'),
        O('二位。', 'èr wèi.', 'Two.', ['我们说“两位”，不说“二位”。', 'wǒmen shuō “liǎng wèi”, bù shuō “èr wèi”.', 'We say “两位”, not “二位”.']),
        O('十位。', 'shí wèi.', 'Ten.', ['十位？人在哪儿？', 'shí wèi? rén zài nǎr?', 'Ten? Where are they?']),
      ]),
      {
        say: ['要买票吗？', 'yào mǎi piào ma?', 'Buying tickets?'],
        task: 'Say: I want two tickets.',
        step: { type: 'build', target: ['wo', 'yao', 'liang', 'zhang', 'piao'], distractors: ['ge', 'er'], punct: '。', en: 'I want two tickets.', react: ['要几张？', 'yào jǐ zhāng?', 'How many? (I + want + two + 张 + tickets)'] },
      },
      pay(['一张二十，一共四十块。', 'yì zhāng èrshí, yígòng sìshí kuài.', '¥20 each, ¥40 altogether.'], 40, ['si', 'shi_10', 'kuai']),
      choice(['欢迎！里面很好玩！', 'huānyíng! lǐmiàn hěn hǎowán!', 'Welcome! It’s great fun inside!'], 'Thank her.', [O('谢谢！', 'xièxie!', 'Thanks!')], { mood: 'happy' }),
    ),
    after: ['大世界一百多年了！', 'Dàshìjiè yìbǎi duō nián le!', 'The Great World is over a hundred years old!'],
  },
  {
    id: 's05', level: 1, st: 'lujiabanglu', slot: 0, char: 'auntie', name: '王阿姨', en: 'Auntie Wang', icon: '🐱', backdrop: 'street',
    title: 'The lost cat', goal: 'help Auntie Wang find her cat',
    nodes: chain(
      choice(['你看见我的猫了吗？它不见了！', 'nǐ kànjiàn wǒ de māo le ma? tā bú jiàn le!', 'Have you seen my cat? It’s gone!'], 'Ask what colour it is.', [
        O('你的猫是什么颜色的？', 'nǐ de māo shì shénme yánsè de?', 'What colour is your cat?'),
        O('你的猫叫什么名字？', 'nǐ de māo jiào shénme míngzi?', 'What’s your cat called?', ['它叫咪咪……可是它听不懂中文！', 'tā jiào Mīmi… kěshì tā tīng bu dǒng Zhōngwén!', 'Mimi… but it doesn’t understand Chinese!']),
      ]),
      choice(['白色的，很小。', 'báisè de, hěn xiǎo.', 'White, very small.'], 'You saw a small white cat under the bench over there.', [
        O('在那儿，椅子下面！', 'zài nàr, yǐzi xiàmiàn!', 'Over there, under the bench!'),
        O('在饭馆里。', 'zài fànguǎn lǐ.', 'In the restaurant.', ['饭馆？不会吧！', 'fànguǎn? bú huì ba!', 'The restaurant? No way!']),
      ]),
      choice(['啊！是它！谢谢你！', 'a! shì tā! xièxie nǐ!', 'Ah! That’s her! Thank you!'], 'Reply.', [O('不客气！', 'bú kèqi!', 'You’re welcome!')], { mood: 'happy' }),
    ),
    after: ['咪咪今天在家睡觉。', 'Mīmi jīntiān zài jiā shuìjiào.', 'Mimi is sleeping at home today.'],
  },
  {
    id: 's06', level: 1, st: 'xizangnanlu', slot: 0, char: 'student', name: '学生', en: 'Student', icon: '📅', backdrop: 'street',
    title: 'What day is it?', goal: 'tell the student what day it is',
    nodes: chain(
      choice(['请问，今天星期几？', 'qǐngwèn, jīntiān xīngqī jǐ?', 'Excuse me, what day is it today?'], 'Your phone says 星期三 (Wednesday).', [
        O('今天星期三。', 'jīntiān xīngqīsān.', 'It’s Wednesday.'),
        O('今天星期五。', 'jīntiān xīngqīwǔ.', 'It’s Friday.', ['星期五？我的手机说星期三。', 'xīngqīwǔ? wǒ de shǒujī shuō xīngqīsān.', 'Friday? My phone says Wednesday.']),
        O('今天三号。', 'jīntiān sān hào.', 'It’s the 3rd.', ['我问的是星期几。', 'wǒ wèn de shì xīngqī jǐ.', 'I asked which day of the week.']),
      ]),
      choice(['明天呢？', 'míngtiān ne?', 'And tomorrow?'], 'The day after Wednesday.', [
        O('明天星期四。', 'míngtiān xīngqīsì.', 'Tomorrow is Thursday.'),
        O('明天星期二。', 'míngtiān xīngqī’èr.', 'Tomorrow is Tuesday.', ['那是昨天！', 'nà shì zuótiān!', 'That was yesterday!']),
      ]),
      choice(['太好了！星期四我有中文课。', 'tài hǎo le! xīngqīsì wǒ yǒu Zhōngwén kè.', 'Great! I have Chinese class on Thursday.'], 'Cheer her on.', [
        O('加油！', 'jiāyóu!', 'Go for it!'), O('再见！', 'zàijiàn!', 'Bye!'),
      ], { mood: 'happy' }),
    ),
    after: ['明天见！', 'míngtiān jiàn!', 'See you tomorrow!'],
  },
  {
    id: 's07', level: 1, st: 'yaohualu', slot: 0, char: 'grandpa', name: '张爷爷', en: 'Grandpa Zhang', icon: '🏛️', backdrop: 'park',
    title: 'Expo memories', goal: 'chat with Grandpa Zhang about Shanghai',
    nodes: chain(
      choice(['你好！你喜欢上海吗？', 'nǐ hǎo! nǐ xǐhuan Shànghǎi ma?', 'Hello! Do you like Shanghai?'], 'Say you do.', [
        O('喜欢！上海很漂亮。', 'xǐhuan! Shànghǎi hěn piàoliang.', 'Yes! Shanghai is beautiful.'),
        O('不喜欢。', 'bù xǐhuan.', 'No.', ['为什么？上海很好啊！', 'wèishénme? Shànghǎi hěn hǎo a!', 'Why? Shanghai is great!']),
      ]),
      choice(['你在上海住几天？', 'nǐ zài Shànghǎi zhù jǐ tiān?', 'How many days are you staying in Shanghai?'], 'Any answer is fine.', [
        O('住五天。', 'zhù wǔ tiān.', 'Five days.'), O('住十天。', 'zhù shí tiān.', 'Ten days.'), O('住一个月。', 'zhù yí ge yuè.', 'A month.'),
      ]),
      choice(['二零一零年，这儿有世博会，人很多很多！', 'èr líng yī líng nián, zhèr yǒu Shìbóhuì, rén hěn duō hěn duō!', 'In 2010 the World Expo was here — so many people!'], 'React.', [
        O('真的吗？太好了！', 'zhēn de ma? tài hǎo le!', 'Really? Wow!'),
      ], { mood: 'happy' }),
    ),
    after: ['常来玩儿！', 'cháng lái wánr!', 'Come again!'],
  },
  {
    id: 's08', level: 1, st: 'yishanlu', slot: 0, char: 'courier', name: '快递员', en: 'Courier', icon: '📦', backdrop: 'street',
    title: 'Where’s Building 3?', goal: 'show the courier the way',
    nodes: chain(
      choice(['请问，三号楼在哪儿？', 'qǐngwèn, sān hào lóu zài nǎr?', 'Excuse me, where’s Building 3?'], 'The sign behind you says 3号楼 →.', [
        O('在右边。', 'zài yòubian.', 'On the right.'),
        O('在左边。', 'zài zuǒbian.', 'On the left.', ['左边是一号楼……', 'zuǒbian shì yī hào lóu…', 'Building 1 is on the left…']),
      ]),
      choice(['右边……在前面吗？', 'yòubian… zài qiánmiàn ma?', 'On the right… up ahead?'], 'Yes.', [
        O('对，在前面。', 'duì, zài qiánmiàn.', 'Yes, up ahead.'),
        O('不，在后面。', 'bù, zài hòumiàn.', 'No, behind.', ['后面？你刚说前面……', 'hòumiàn? nǐ gāng shuō qiánmiàn…', 'Behind? You just said ahead…']),
      ]),
      choice(['谢谢！我今天很忙！', 'xièxie! wǒ jīntiān hěn máng!', 'Thanks! I’m so busy today!'], 'Say goodbye.', [O('不客气，再见！', 'bú kèqi, zàijiàn!', 'You’re welcome, bye!')]),
    ),
    after: ['快递送到了！', 'kuàidì sòng dào le!', 'Parcel delivered!'],
  },
  {
    id: 's09', level: 1, st: 'caoyanglu', slot: 0, char: 'granny', name: '陈奶奶', en: 'Granny Chen', icon: '🍵', backdrop: 'oldhome',
    title: 'Tea with Granny Chen', goal: 'have a drink with Granny Chen',
    nodes: chain(
      choice(['来，坐！你喝茶还是喝咖啡？', 'lái, zuò! nǐ hē chá háishi hē kāfēi?', 'Come, sit! Tea or coffee?'], 'Either is fine.', [
        O('我喝茶，谢谢。', 'wǒ hē chá, xièxie.', 'Tea, thanks.'), O('我喝咖啡，谢谢。', 'wǒ hē kāfēi, xièxie.', 'Coffee, thanks.'),
      ]),
      choice(['好喝吗？', 'hǎohē ma?', 'Is it good?'], 'Say it tastes good.', [
        O('很好喝！', 'hěn hǎohē!', 'Delicious!'),
        O('很好吃！', 'hěn hǎochī!', 'Tasty!', ['是“好喝”，不是“好吃”！', 'shì “hǎohē”, bú shì “hǎochī”!', 'Drinks are 好喝, not 好吃!']),
      ]),
      choice(['你常来看我，好吗？', 'nǐ cháng lái kàn wǒ, hǎo ma?', 'Come and see me often, OK?'], 'Promise.', [O('好！我明天再来。', 'hǎo! wǒ míngtiān zài lái.', 'OK! I’ll come again tomorrow.')], { mood: 'happy' }),
    ),
    after: ['再喝一杯吧！', 'zài hē yì bēi ba!', 'Have another cup!'],
  },
  {
    id: 's10', level: 1, st: 'longdelu', slot: 0, char: 'kid', name: '小朋友', en: 'Kid', icon: '🕒', backdrop: 'park',
    title: 'What time is it?', goal: 'tell the kid the time',
    nodes: chain(
      choice(['现在几点？我五点要回家。', 'xiànzài jǐ diǎn? wǒ wǔ diǎn yào huí jiā.', 'What time is it? I have to be home at five.'], 'The clock shows 3:00.', [
        O('三点。', 'sān diǎn.', 'Three o’clock.'),
        O('四点。', 'sì diǎn.', 'Four o’clock.', ['四点？你再看看！', 'sì diǎn? nǐ zài kànkan!', 'Four? Look again!']),
      ]),
      choice(['还有几个小时？', 'hái yǒu jǐ ge xiǎoshí?', 'How many hours left?'], 'From three to five.', [
        O('两个小时。', 'liǎng ge xiǎoshí.', 'Two hours.'),
        O('二个小时。', 'èr ge xiǎoshí.', 'Two hours.', ['是“两个小时”！', 'shì “liǎng ge xiǎoshí”!', 'It’s 两个小时!']),
      ]),
      choice(['那我们去公园玩吧！', 'nà wǒmen qù gōngyuán wán ba!', 'Then let’s play in the park!'], 'Sure!', [O('好啊！', 'hǎo a!', 'Sure!')], { mood: 'happy' }),
    ),
    after: ['我五点回家！', 'wǒ wǔ diǎn huí jiā!', 'Home at five!'],
  },

  // ================================================================ HSK 2
  {
    id: 's11', level: 2, st: 'zhaojiabanglu', slot: 0, char: 'clerk', name: '便利店', en: 'Shop clerk', icon: '☂️', backdrop: 'street',
    title: 'Caught in the rain', goal: 'buy an umbrella at the corner shop',
    nodes: chain(
      choice(['外面下雨了！你要买伞吗？', 'wàimiàn xià yǔ le! nǐ yào mǎi sǎn ma?', 'It’s raining! Want to buy an umbrella?'], 'Yes — a bigger one if possible.', [
        O('要，有大一点儿的吗？', 'yào, yǒu dà yìdiǎnr de ma?', 'Yes — do you have a bigger one?'),
        O('不要，我喜欢下雨。', 'bú yào, wǒ xǐhuan xià yǔ.', 'No, I like rain.', ['那你会感冒的！', 'nà nǐ huì gǎnmào de!', 'Then you’ll catch a cold!']),
      ]),
      choice(['大的二十五块，小的十五块。', 'dà de èrshíwǔ kuài, xiǎo de shíwǔ kuài.', 'The big one is ¥25, the small one ¥15.'], 'Take the big one.', [
        O('我要大的。', 'wǒ yào dà de.', 'The big one.'),
        O('我要小的。', 'wǒ yào xiǎo de.', 'The small one.', ['你刚说要大一点儿的……', 'nǐ gāng shuō yào dà yìdiǎnr de…', 'You just said you wanted a bigger one…']),
      ], { listen: true }),
      pay(['二十五块。', 'èrshíwǔ kuài.', '¥25.'], 25, ['er', 'shi_10', 'wu', 'kuai']),
      choice(['小心别感冒了！', 'xiǎoxīn bié gǎnmào le!', 'Careful not to catch a cold!'], 'Thank him.', [O('谢谢！', 'xièxie!', 'Thanks!')]),
    ),
    after: ['雨停了吗？', 'yǔ tíng le ma?', 'Has the rain stopped?'],
  },
  {
    id: 's12', level: 2, st: 'jiashanlu', slot: 0, char: 'barista', name: '咖啡店', en: 'Barista', icon: '☕', backdrop: 'teashop',
    title: 'Two coffees', goal: 'order coffee for you and 丽丽',
    nodes: chain(
      {
        say: ['你好！要喝什么？', 'nǐ hǎo! yào hē shénme?', 'Hi! What would you like?'],
        task: 'Order what 丽丽 texted you.',
        step: {
          type: 'menu',
          note: { zh: '两杯咖啡，一个面包。', py: 'liǎng bēi kāfēi, yí ge miànbāo.', en: 'Two coffees, one bread roll.', from: '丽丽:' },
          items: [{ id: 'kafei', price: 25, mw: 'bei' }, { id: 'cha', price: 15, mw: 'bei' }, { id: 'niunai', price: 10, mw: 'bei' }, { id: 'mianbao', price: 12, mw: 'ge' }],
          want: { kafei: 2, mianbao: 1 },
          en: 'Two coffees, one bread roll.',
          react: ['嗯？你朋友要什么？', 'ńg? nǐ péngyou yào shénme?', 'Hm? What did your friend want? (咖啡 ×2, 面包 ×1)'],
          words: ['kafei', 'bei', 'mianbao'],
        },
      },
      choice(['热的还是冰的？', 'rè de háishi bīng de?', 'Hot or iced?'], 'It’s 35 °C outside — iced.', [
        O('冰的，谢谢。', 'bīng de, xièxie.', 'Iced, thanks.'),
        O('热的。', 'rè de.', 'Hot.', ['今天三十五度，你要热的？', 'jīntiān sānshíwǔ dù, nǐ yào rè de?', 'It’s 35 degrees and you want hot?']),
      ]),
      pay(['一共六十二块。', 'yígòng liùshí’èr kuài.', '¥62 altogether.'], 62, ['liu', 'shi_10', 'er', 'kuai']),
      choice(['请稍等！', 'qǐng shāo děng!', 'Just a moment!'], 'Thank her.', [O('谢谢！', 'xièxie!', 'Thanks!')]),
    ),
    after: ['今天还是冰的吗？', 'jīntiān háishi bīng de ma?', 'Iced again today?'],
  },
  {
    id: 's13', level: 2, st: 'dapuqiao', slot: 0, char: 'tourist3', name: '游客', en: 'Tourist', icon: '🗺️', backdrop: 'street',
    title: 'Lost in the lanes', goal: 'give a tourist directions to 田子坊',
    nodes: chain(
      choice(['请问，田子坊怎么走？', 'qǐngwèn, Tiánzǐfāng zěnme zǒu?', 'Excuse me, how do I get to Tianzifang?'], 'A local told you: straight on, right at the second crossing.', [
        O('往前走，第二个路口往右拐。', 'wǎng qián zǒu, dì-èr ge lùkǒu wǎng yòu guǎi.', 'Straight on, then right at the second crossing.'),
        O('往前走，第二个路口往左拐。', 'wǎng qián zǒu, dì-èr ge lùkǒu wǎng zuǒ guǎi.', 'Straight on, then left at the second crossing.', ['左边？我刚从那儿来……', 'zuǒbian? wǒ gāng cóng nàr lái…', 'Left? I just came from there…']),
      ]),
      choice(['远吗？', 'yuǎn ma?', 'Is it far?'], 'Five minutes on foot.', [
        O('不远，走路五分钟。', 'bù yuǎn, zǒulù wǔ fēnzhōng.', 'Not far — five minutes’ walk.'),
        O('很远，要坐飞机。', 'hěn yuǎn, yào zuò fēijī.', 'Very far, you need a plane.', ['哈哈哈，你开玩笑吧！', 'hāhāhā, nǐ kāi wánxiào ba!', 'Hahaha, you’re joking!']),
      ]),
      choice(['谢谢！你的中文真好！', 'xièxie! nǐ de Zhōngwén zhēn hǎo!', 'Thanks! Your Chinese is really good!'], 'Be modest, the Chinese way.', [
        O('哪里哪里！', 'nǎlǐ nǎlǐ!', 'Oh, not at all!'),
        O('是的，我的中文很好。', 'shì de, wǒ de Zhōngwén hěn hǎo.', 'Yes, my Chinese is very good.', ['哈哈，中国人会说“哪里哪里”。', 'hāha, Zhōngguó rén huì shuō “nǎlǐ nǎlǐ”.', 'Haha, a Chinese person would say “哪里哪里”.']),
      ], { mood: 'happy' }),
    ),
    after: ['田子坊太好玩了！', 'Tiánzǐfāng tài hǎowán le!', 'Tianzifang was so much fun!'],
  },
  {
    id: 's14', level: 2, st: 'madanglu', slot: 0, char: 'uncle', name: '理发师', en: 'Barber', icon: '💇', backdrop: 'clothes',
    title: 'A haircut', goal: 'get a haircut',
    nodes: chain(
      choice(['你好！洗头吗？', 'nǐ hǎo! xǐ tóu ma?', 'Hi! Wash your hair first?'], 'No need — just a cut.', [
        O('不用，只剪头发。', 'bú yòng, zhǐ jiǎn tóufa.', 'No need, just a cut.'),
      ]),
      choice(['剪多少？', 'jiǎn duōshao?', 'How much off?'], 'Just a little shorter.', [
        O('短一点儿就好。', 'duǎn yìdiǎnr jiù hǎo.', 'Just a bit shorter.'),
        O('全部剪掉！', 'quánbù jiǎn diào!', 'Cut it all off!', ['真的吗？你想好了吗？', 'zhēn de ma? nǐ xiǎng hǎo le ma?', 'Really? Are you sure?']),
      ]),
      choice(['好了！你看看，怎么样？', 'hǎo le! nǐ kànkan, zěnmeyàng?', 'Done! Have a look — how is it?'], 'You like it.', [O('很好，谢谢！', 'hěn hǎo, xièxie!', 'Great, thanks!')], { mood: 'happy' }),
      pay(['三十块。', 'sānshí kuài.', '¥30.'], 30, ['san', 'shi_10', 'kuai']),
    ),
    after: ['下次再来！', 'xià cì zài lái!', 'Come again!'],
  },
  {
    id: 's15', level: 2, st: 'xiaonanmen', slot: 0, char: 'grandpaWang', name: '老爷爷', en: 'Old man', icon: '🏯', backdrop: 'yuyuan',
    title: 'The old south gate', goal: 'listen to the old man’s story about the city wall',
    nodes: chain(
      choice(['你知道吗？上海以前有城墙。小南门就是老城的南门。', 'nǐ zhīdào ma? Shànghǎi yǐqián yǒu chéngqiáng. Xiǎonánmén jiù shì lǎo chéng de nán mén.', 'Did you know? Shanghai used to have a city wall. Xiaonanmen was the old town’s south gate.'], 'What was Xiaonanmen?', [
        O('老城的南门。', 'lǎo chéng de nán mén.', 'The old town’s south gate.'),
        O('一个饭馆。', 'yí ge fànguǎn.', 'A restaurant.', ['哈哈，不是饭馆！', 'hāha, bú shì fànguǎn!', 'Haha, not a restaurant!']),
      ], { listen: true }),
      choice(['一九一二年，城墙没有了。现在只有名字。', 'yī jiǔ yī èr nián, chéngqiáng méiyǒu le. xiànzài zhǐ yǒu míngzi.', 'In 1912 the wall came down. Now only the name is left.'], 'When did the wall come down?', [
        O('一九一二年。', 'yī jiǔ yī èr nián.', 'In 1912.'),
        O('二零一二年。', 'èr líng yī èr nián.', 'In 2012.', ['二零一二年？那是十几年前！', 'èr líng yī èr nián? nà shì shí jǐ nián qián!', '2012? That was only a few years ago!']),
      ], { listen: true }),
      choice(['年轻人，多了解上海的历史吧！', 'niánqīng rén, duō liǎojiě Shànghǎi de lìshǐ ba!', 'Young one, learn more about Shanghai’s history!'], 'Promise you will.', [O('好，谢谢您！', 'hǎo, xièxie nín!', 'I will — thank you!')]),
    ),
    after: ['老城的故事很多。', 'lǎo chéng de gùshi hěn duō.', 'The old town has many stories.'],
  },
  {
    id: 's16', level: 2, st: 'shangchenglu', slot: 0, char: 'guard', name: '保安', en: 'Security guard', icon: '👛', backdrop: 'metro',
    title: 'The lost wallet', goal: 'report your lost wallet to the guard',
    nodes: chain(
      choice(['你怎么了？', 'nǐ zěnme le?', 'What’s the matter?'], 'Your wallet is gone!', [
        O('我的钱包丢了！', 'wǒ de qiánbāo diū le!', 'I’ve lost my wallet!'),
        O('我饿了。', 'wǒ è le.', 'I’m hungry.', ['饿了？前面有饭馆。还有别的事吗？', 'è le? qiánmiàn yǒu fànguǎn. hái yǒu bié de shì ma?', 'Hungry? There’s a restaurant ahead. Anything else?']),
      ]),
      choice(['别着急。什么样的钱包？', 'bié zháojí. shénme yàng de qiánbāo?', 'Don’t worry. What does it look like?'], 'Black, not very big.', [
        O('黑色的，不太大。', 'hēisè de, bú tài dà.', 'Black, not very big.'),
      ]),
      choice(['你最后在哪儿用过它？', 'nǐ zuìhòu zài nǎr yòng guo tā?', 'Where did you last use it?'], 'On the metro.', [
        O('在地铁上。', 'zài dìtiě shàng.', 'On the metro.'),
      ]),
      choice(['你看，这是你的吗？有人刚送来。', 'nǐ kàn, zhè shì nǐ de ma? yǒu rén gāng sòng lái.', 'Look — is this yours? Someone just handed it in.'], 'It is!', [O('是我的！太谢谢您了！', 'shì wǒ de! tài xièxie nín le!', 'It’s mine! Thank you so much!')], { mood: 'happy' }),
    ),
    after: ['钱包要放好！', 'qiánbāo yào fàng hǎo!', 'Keep your wallet safe!'],
  },
  {
    id: 's17', level: 2, st: 'yanggaozhonglu', slot: 0, char: 'baller1', name: '篮球队', en: 'Basketball player', icon: '🏀', backdrop: 'park',
    title: 'Pick-up game', goal: 'join the evening basketball game',
    nodes: chain(
      choice(['你会打篮球吗？我们少一个人！', 'nǐ huì dǎ lánqiú ma? wǒmen shǎo yí ge rén!', 'Can you play basketball? We’re one short!'], 'A little!', [
        O('会一点儿。', 'huì yìdiǎnr.', 'A little.'),
        O('不会，但是我会跳舞。', 'bú huì, dànshì wǒ huì tiàowǔ.', 'No, but I can dance.', ['跳舞？哈哈，那也行！', 'tiàowǔ? hāha, nà yě xíng!', 'Dance? Haha — fine, come anyway!']),
      ]),
      choice(['比赛下午四点开始。你几点能到？', 'bǐsài xiàwǔ sì diǎn kāishǐ. nǐ jǐ diǎn néng dào?', 'The game starts at four. When can you get here?'], 'Just before four.', [
        O('三点五十到。', 'sān diǎn wǔshí dào.', 'At 3:50.'),
        O('明天。', 'míngtiān.', 'Tomorrow.', ['明天？比赛是今天！', 'míngtiān? bǐsài shì jīntiān!', 'Tomorrow? The game is today!']),
      ], { listen: true }),
      choice(['我们穿红色的衣服。你呢？', 'wǒmen chuān hóngsè de yīfu. nǐ ne?', 'We wear red. You?'], 'Wear red too.', [O('我也穿红色的！', 'wǒ yě chuān hóngsè de!', 'I’ll wear red too!')], { mood: 'happy' }),
    ),
    after: ['你打得不错！', 'nǐ dǎ de búcuò!', 'You played well!'],
  },
  {
    id: 's18', level: 2, st: 'shanghaiyouyongguan', slot: 0, char: 'clerk', name: '售票员', en: 'Pool cashier', icon: '🏊', backdrop: 'park',
    title: 'A swim', goal: 'buy a ticket at the swimming centre',
    nodes: chain(
      choice(['你好！游泳吗？', 'nǐ hǎo! yóuyǒng ma?', 'Hello! Swimming?'], 'Yes — two hours.', [O('对，我想游两个小时。', 'duì, wǒ xiǎng yóu liǎng ge xiǎoshí.', 'Yes, I’d like to swim for two hours.')]),
      choice(['两个小时四十块。你有游泳帽吗？没有的话要买一个。', 'liǎng ge xiǎoshí sìshí kuài. nǐ yǒu yóuyǒng mào ma? méiyǒu de huà yào mǎi yí ge.', 'Two hours is ¥40. Do you have a swim cap? If not, you need to buy one.'], 'You don’t have one.', [
        O('没有，我买一个。', 'méiyǒu, wǒ mǎi yí ge.', 'No — I’ll buy one.'),
        O('不用帽子。', 'bú yòng màozi.', 'No cap needed.', ['不行，一定要戴帽子。', 'bù xíng, yídìng yào dài màozi.', 'Sorry, caps are compulsory.']),
      ], { listen: true }),
      pay(['帽子十块，一共五十块。', 'màozi shí kuài, yígòng wǔshí kuài.', 'The cap is ¥10 — ¥50 altogether.'], 50, ['wu', 'shi_10', 'kuai']),
      choice(['游泳以前请先洗澡！', 'yóuyǒng yǐqián qǐng xiān xǐzǎo!', 'Please shower before you swim!'], 'OK!', [O('好的！', 'hǎo de!', 'OK!')]),
    ),
    after: ['水很舒服吧？', 'shuǐ hěn shūfu ba?', 'Nice water, right?'],
  },
  {
    id: 's19', level: 2, st: 'zhonghuayishugong', slot: 0, char: 'guide', name: '讲解员', en: 'Museum guide', icon: '🖼️', backdrop: 'towerLobby',
    title: 'At the art museum', goal: 'join the museum guide’s tour',
    nodes: chain(
      choice(['欢迎！这个馆以前是什么，你知道吗？', 'huānyíng! zhège guǎn yǐqián shì shénme, nǐ zhīdào ma?', 'Welcome! Do you know what this building used to be?'], 'The local outside told you.', [
        O('是世博会的中国馆。', 'shì Shìbóhuì de Zhōngguó Guǎn.', 'The Expo’s China Pavilion.'),
        O('是火车站。', 'shì huǒchēzhàn.', 'A railway station.', ['火车站？哈哈，不是！', 'huǒchēzhàn? hāha, bú shì!', 'A station? Haha, no!']),
      ]),
      choice(['对！今天门票免费。可是里面不能拍照。', 'duì! jīntiān ménpiào miǎnfèi. kěshì lǐmiàn bù néng pāizhào.', 'Right! Entry is free today. But no photos inside.'], 'Can you take photos inside?', [
        O('不能拍照。', 'bù néng pāizhào.', 'No photos.'),
        O('可以拍照。', 'kěyǐ pāizhào.', 'Photos are fine.', ['不可以哦！', 'bù kěyǐ o!', 'No, you can’t!']),
      ], { listen: true }),
      choice(['你最喜欢哪种画？', 'nǐ zuì xǐhuan nǎ zhǒng huà?', 'Which kind of painting do you like best?'], 'Any answer.', [
        O('山水画。', 'shānshuǐ huà.', 'Landscapes.'), O('人物画。', 'rénwù huà.', 'Portraits.'), O('新的画。', 'xīn de huà.', 'Modern ones.'),
      ], { mood: 'happy' }),
    ),
    after: ['欢迎再来看画！', 'huānyíng zài lái kàn huà!', 'Come and see the paintings again!'],
  },
  {
    id: 's20', level: 2, st: 'longhua', slot: 0, char: 'staffer', name: '寺庙工作人员', en: 'Temple attendant', icon: '🛕', backdrop: 'jingan',
    title: 'Longhua Temple', goal: 'visit Longhua Temple',
    nodes: chain(
      choice(['欢迎来龙华寺。请在里面安静一点儿。', 'huānyíng lái Lónghuá Sì. qǐng zài lǐmiàn ānjìng yìdiǎnr.', 'Welcome to Longhua Temple. Please keep quiet inside.'], 'What did he ask?', [
        O('安静一点儿。', 'ānjìng yìdiǎnr.', 'To be a bit quieter.'),
        O('唱歌。', 'chàng gē.', 'To sing.', ['唱歌？不是的！', 'chàng gē? bú shì de!', 'Sing? No!']),
      ]),
      choice(['寺庙下午四点半关门。', 'sìmiào xiàwǔ sì diǎn bàn guānmén.', 'The temple closes at 4:30 pm.'], 'When does it close?', [
        O('下午四点半。', 'xiàwǔ sì diǎn bàn.', 'At 4:30 pm.'),
        O('下午四点。', 'xiàwǔ sì diǎn.', 'At 4 pm.', ['还有半个小时。', 'hái yǒu bàn ge xiǎoshí.', 'Half an hour later.']),
      ], { listen: true }),
      choice(['你想听钟声吗？', 'nǐ xiǎng tīng zhōngshēng ma?', 'Would you like to hear the bell?'], 'Yes!', [O('想！', 'xiǎng!', 'Yes!')], { mood: 'happy' }),
    ),
    after: ['新年的时候，很多人来这儿听钟声。', 'xīnnián de shíhou, hěn duō rén lái zhèr tīng zhōngshēng.', 'At New Year lots of people come here to hear the bell.'],
  },

  // ================================================================ HSK 3
  {
    id: 's21', level: 3, st: 'yunjinlu', slot: 0, char: 'commuter2', name: '跑步的人', en: 'Jogger', icon: '🏃', backdrop: 'bund',
    title: 'A riverside run', goal: 'chat with the jogger on the river path',
    nodes: chain(
      choice(['你也喜欢跑步吗？跑步比走路快多了！', 'nǐ yě xǐhuan pǎobù ma? pǎobù bǐ zǒulù kuài duō le!', 'Do you like running too? It’s much faster than walking!'], 'Agree — with the right comparison.', [
        O('对，走路比跑步慢。', 'duì, zǒulù bǐ pǎobù màn.', 'Right — walking is slower than running.'),
        O('对，走路比跑步快。', 'duì, zǒulù bǐ pǎobù kuài.', 'Right — walking is faster than running.', ['走路比跑步快？你再想想！', 'zǒulù bǐ pǎobù kuài? nǐ zài xiǎngxiang!', 'Walking faster than running? Think again!']),
      ]),
      choice(['我每天跑十公里。你呢？', 'wǒ měitiān pǎo shí gōnglǐ. nǐ ne?', 'I run 10 km every day. You?'], 'You run less.', [
        O('我跑得没有你那么多。', 'wǒ pǎo de méiyǒu nǐ nàme duō.', 'I don’t run as much as you.'),
      ]),
      choice(['下次一起跑吧！周六早上七点在江边见。', 'xià cì yìqǐ pǎo ba! zhōuliù zǎoshang qī diǎn zài jiāngbiān jiàn.', 'Let’s run together next time! Saturday, 7 am, by the river.'], 'When are you meeting?', [
        O('周六早上七点。', 'zhōuliù zǎoshang qī diǎn.', 'Saturday, 7 am.'),
        O('周日晚上七点。', 'zhōurì wǎnshang qī diǎn.', 'Sunday, 7 pm.', ['不对，是周六早上。', 'bú duì, shì zhōuliù zǎoshang.', 'No — Saturday morning.']),
      ], { listen: true }),
    ),
    after: ['周六见！', 'zhōuliù jiàn!', 'See you Saturday!'],
  },
  {
    id: 's22', level: 3, st: 'xizangbeilu', slot: 1, char: 'uncle', name: '邻居', en: 'Neighbour', icon: '📦', backdrop: 'compound',
    title: 'Moving day', goal: 'help the neighbour move house',
    nodes: chain(
      choice(['帮我一下，好吗？我今天搬家。', 'bāng wǒ yíxià, hǎo ma? wǒ jīntiān bānjiā.', 'Could you give me a hand? I’m moving today.'], 'Of course.', [O('当然可以！', 'dāngrán kěyǐ!', 'Of course!')]),
      choice(['请你把这个箱子放在门口。', 'qǐng nǐ bǎ zhège xiāngzi fàng zài ménkǒu.', 'Please put this box by the door.'], 'What should you do?', [
        O('把箱子放在门口。', 'bǎ xiāngzi fàng zài ménkǒu.', 'Put the box by the door.'),
        O('把门口放在箱子里。', 'bǎ ménkǒu fàng zài xiāngzi lǐ.', 'Put the door in the box.', ['哈哈，门口怎么放进箱子里？', 'hāha, ménkǒu zěnme fàng jìn xiāngzi lǐ?', 'Haha, how would a door fit in a box?']),
      ], { listen: true }),
      choice(['再把那两把椅子搬到车上。', 'zài bǎ nà liǎng bǎ yǐzi bān dào chē shàng.', 'Then carry those two chairs to the van.'], 'Say you’ll do it right away.', [O('好，我马上搬。', 'hǎo, wǒ mǎshàng bān.', 'OK, right away.')]),
      choice(['辛苦了！喝杯冰水吧。', 'xīnkǔ le! hē bēi bīng shuǐ ba.', 'Thanks for your hard work! Have some iced water.'], 'Thank him.', [O('谢谢！', 'xièxie!', 'Thanks!')], { mood: 'happy' }),
    ),
    after: ['新家很好！谢谢你帮忙。', 'xīn jiā hěn hǎo! xièxie nǐ bāngmáng.', 'The new place is great — thanks for helping.'],
  },
  {
    id: 's23', level: 3, st: 'lujiabanglu', slot: 1, char: 'pharmacist', name: '医生', en: 'Doctor', icon: '🩺', backdrop: 'pharmacy',
    title: 'At the clinic', goal: 'see the doctor at the neighbourhood clinic',
    nodes: chain(
      choice(['你哪儿不舒服？', 'nǐ nǎr bù shūfu?', 'What seems to be the problem?'], 'You have a fever and a sore throat.', [
        O('我发烧了，嗓子也疼。', 'wǒ fāshāo le, sǎngzi yě téng.', 'I have a fever, and my throat hurts.'),
      ]),
      choice(['发烧多长时间了？', 'fāshāo duō cháng shíjiān le?', 'How long have you had the fever?'], 'Two days already.', [
        O('已经两天了。', 'yǐjīng liǎng tiān le.', 'Two days now.'),
        O('两天以后。', 'liǎng tiān yǐhòu.', 'In two days.', ['以后？我问的是多长时间了。', 'yǐhòu? wǒ wèn de shì duō cháng shíjiān le.', 'In two days? I asked how long it’s been.']),
      ]),
      choice(['我给你开点儿药。这几天多喝水，别去上班了。', 'wǒ gěi nǐ kāi diǎnr yào. zhè jǐ tiān duō hē shuǐ, bié qù shàngbān le.', 'I’ll prescribe some medicine. Drink lots of water and stay home from work for a few days.'], 'What did the doctor say?', [
        O('多喝水，在家休息。', 'duō hē shuǐ, zài jiā xiūxi.', 'Drink lots of water and rest at home.'),
        O('多喝咖啡，去上班。', 'duō hē kāfēi, qù shàngbān.', 'Drink coffee and go to work.', ['不对！别去上班。', 'bú duì! bié qù shàngbān.', 'No! Don’t go to work.']),
      ], { listen: true }),
    ),
    after: ['好点儿了吗？', 'hǎo diǎnr le ma?', 'Feeling better?'],
  },
  {
    id: 's24', level: 3, st: 'jiashanlu', slot: 1, char: 'bikeWorker', name: '修车师傅', en: 'Bike mechanic', icon: '🔧', backdrop: 'street',
    title: 'A flat tyre', goal: 'get your bike fixed',
    nodes: chain(
      choice(['你的自行车怎么了？', 'nǐ de zìxíngchē zěnme le?', 'What’s wrong with your bike?'], 'The tyre is flat — you can’t ride.', [
        O('车胎没气了，骑不了了。', 'chētāi méi qì le, qí bu liǎo le.', 'The tyre’s flat — I can’t ride it.'),
      ]),
      choice(['我看看……车胎坏了，要换一个新的。三十块，行吗？', 'wǒ kànkan… chētāi huài le, yào huàn yí ge xīn de. sānshí kuài, xíng ma?', 'Let me see… the tyre is broken, it needs a new one. ¥30, OK?'], 'OK — ask how long it takes.', [
        O('行，要多长时间？', 'xíng, yào duō cháng shíjiān?', 'OK — how long will it take?'),
      ]),
      choice(['二十分钟就好。你可以先去喝杯咖啡。', 'èrshí fēnzhōng jiù hǎo. nǐ kěyǐ xiān qù hē bēi kāfēi.', 'Twenty minutes. You could grab a coffee first.'], 'How long?', [
        O('二十分钟。', 'èrshí fēnzhōng.', 'Twenty minutes.'),
        O('两个小时。', 'liǎng ge xiǎoshí.', 'Two hours.', ['没那么久！', 'méi nàme jiǔ!', 'Not that long!']),
      ], { listen: true }),
      pay(['修好了！三十块。', 'xiū hǎo le! sānshí kuài.', 'All fixed! ¥30.'], 30, ['san', 'shi_10', 'kuai']),
    ),
    after: ['骑车小心！', 'qí chē xiǎoxīn!', 'Ride safely!'],
  },
  {
    id: 's25', level: 3, st: 'shangchenglu', slot: 1, char: 'businesswoman', name: '王经理', en: 'Manager Wang', icon: '💼', backdrop: 'agency',
    title: 'Interview practice', goal: 'answer Manager Wang’s interview questions',
    nodes: chain(
      choice(['你会说什么语言？', 'nǐ huì shuō shénme yǔyán?', 'Which languages do you speak?'], 'English, and a little Chinese.', [
        O('我会说英语，也会说一点儿中文。', 'wǒ huì shuō Yīngyǔ, yě huì shuō yìdiǎnr Zhōngwén.', 'I speak English, and a little Chinese.'),
      ]),
      choice(['你为什么想来上海工作？', 'nǐ wèishénme xiǎng lái Shànghǎi gōngzuò?', 'Why do you want to work in Shanghai?'], 'Give a reason with 因为.', [
        O('因为我对中国文化很感兴趣。', 'yīnwèi wǒ duì Zhōngguó wénhuà hěn gǎn xìngqù.', 'Because I’m very interested in Chinese culture.'),
        O('因为上海的咖啡很便宜。', 'yīnwèi Shànghǎi de kāfēi hěn piányi.', 'Because coffee is cheap in Shanghai.', ['便宜？上海的咖啡不便宜吧……', 'piányi? Shànghǎi de kāfēi bù piányi ba…', 'Cheap? Coffee in Shanghai isn’t cheap…']),
      ]),
      choice(['好的，我们下个星期给你打电话。', 'hǎo de, wǒmen xià ge xīngqī gěi nǐ dǎ diànhuà.', 'Good — we’ll call you next week.'], 'Thank her politely.', [O('好的，谢谢您！', 'hǎo de, xièxie nín!', 'Great, thank you!')], { mood: 'happy' }),
    ),
    after: ['你的中文进步很快！', 'nǐ de Zhōngwén jìnbù hěn kuài!', 'Your Chinese is improving fast!'],
  },

  // ================================================================ HSK 4
  {
    id: 's26', level: 4, st: 'yaohualu', slot: 1, char: 'guide', name: '志愿者', en: 'Volunteer', icon: '🙋', backdrop: 'park',
    title: 'Volunteer for a day', goal: 'help the volunteers answer visitors’ questions',
    nodes: chain(
      choice(['你能帮我们回答游客的问题吗？', 'nǐ néng bāng wǒmen huídá yóukè de wèntí ma?', 'Could you help us answer visitors’ questions?'], 'Of course.', [O('当然，没问题。', 'dāngrán, méi wèntí.', 'Of course, no problem.')]),
      choice(['有人问：“如果下雨，活动还有吗？”', 'yǒu rén wèn: “rúguǒ xià yǔ, huódòng hái yǒu ma?”', 'Someone asks: “If it rains, is the event still on?”'], 'The schedule says: if it rains, it moves indoors.', [
        O('如果下雨，活动就在室内。', 'rúguǒ xià yǔ, huódòng jiù zài shìnèi.', 'If it rains, the event moves indoors.'),
        O('如果下雨，活动就取消。', 'rúguǒ xià yǔ, huódòng jiù qǔxiāo.', 'If it rains, it’s cancelled.', ['不对，节目单上说在室内。', 'bú duì, jiémùdān shàng shuō zài shìnèi.', 'No — the programme says indoors.']),
      ], { note: { zh: '雨天：活动改在室内', py: 'yǔtiān: huódòng gǎi zài shìnèi', en: 'Rainy days: the event moves indoors', from: '节目单:' } }),
      choice(['还有人问：“地铁站离这儿远不远？”', 'hái yǒu rén wèn: “dìtiě zhàn lí zhèr yuǎn bu yuǎn?”', 'Another asks: “Is the metro station far from here?”'], 'Five minutes, straight ahead.', [
        O('不远，往前走五分钟就到了。', 'bù yuǎn, wǎng qián zǒu wǔ fēnzhōng jiù dào le.', 'Not far — five minutes straight ahead.'),
      ]),
    ),
    after: ['谢谢你！你是最好的志愿者！', 'xièxie nǐ! nǐ shì zuì hǎo de zhìyuànzhě!', 'Thank you — you’re the best volunteer!'],
  },
  {
    id: 's27', level: 4, st: 'madanglu', slot: 1, char: 'waiter', name: '服务员', en: 'Waiter', icon: '🧂', backdrop: 'restaurant',
    title: 'Too salty!', goal: 'politely complain about a dish',
    nodes: chain(
      choice(['你好，菜怎么样？', 'nǐ hǎo, cài zěnmeyàng?', 'Hi — how’s the food?'], 'Your dish is far too salty. Say so politely.', [
        O('不好意思，这个菜太咸了。', 'bù hǎoyìsi, zhège cài tài xián le.', 'Sorry, this dish is too salty.'),
        O('很好吃！', 'hěn hǎochī!', 'Delicious!', ['真的吗？你看起来不太高兴……', 'zhēn de ma? nǐ kàn qǐlai bú tài gāoxìng…', 'Really? You don’t look very happy…']),
      ]),
      choice(['真对不起！我们给您换一个，好吗？', 'zhēn duìbuqǐ! wǒmen gěi nín huàn yí ge, hǎo ma?', 'I’m so sorry! Shall we replace it?'], 'Yes, please.', [O('好的，麻烦你了。', 'hǎo de, máfan nǐ le.', 'Yes please, sorry for the trouble.')]),
      choice(['这个菜今天不收钱，算我们的。', 'zhège cài jīntiān bù shōu qián, suàn wǒmen de.', 'This dish is on the house today.'], 'What does that mean?', [
        O('这个菜免费。', 'zhège cài miǎnfèi.', 'The dish is free.'),
        O('这个菜要两倍的钱。', 'zhège cài yào liǎng bèi de qián.', 'The dish costs double.', ['哈哈，不是不是！', 'hāha, bú shì bú shì!', 'Haha, no, no!']),
      ], { listen: true }),
    ),
    after: ['这次的菜怎么样？', 'zhè cì de cài zěnmeyàng?', 'How’s the dish this time?'],
  },
  {
    id: 's28', level: 4, st: 'longhua', slot: 1, char: 'infoLady', name: '酒店前台', en: 'Hotel reception', icon: '🏨', backdrop: 'phonecall',
    title: 'Booking a hotel', goal: 'book a room for 丽丽’s parents by phone',
    nodes: chain(
      choice(['您好，江边酒店。请问有什么可以帮您？', 'nín hǎo, Jiāngbiān Jiǔdiàn. qǐngwèn yǒu shénme kěyǐ bāng nín?', 'Hello, Riverside Hotel. How can I help?'], 'Book a double room.', [O('我想预订一个双人间。', 'wǒ xiǎng yùdìng yí ge shuāngrénjiān.', 'I’d like to book a double room.')]),
      choice(['住几个晚上？', 'zhù jǐ ge wǎnshang?', 'For how many nights?'], 'Two nights, Friday to Sunday.', [
        O('两个晚上，从星期五到星期日。', 'liǎng ge wǎnshang, cóng xīngqīwǔ dào xīngqīrì.', 'Two nights, Friday to Sunday.'),
      ]),
      choice(['一共一千二百块，包括早餐。', 'yígòng yìqiān èrbǎi kuài, bāokuò zǎocān.', '¥1,200 in total, breakfast included.'], 'What’s the price, and is breakfast included?', [
        O('一千二百块，包括早餐。', 'yìqiān èrbǎi kuài, bāokuò zǎocān.', '¥1,200, breakfast included.'),
        O('一千块，没有早餐。', 'yìqiān kuài, méiyǒu zǎocān.', '¥1,000, no breakfast.', ['不对，再听一次。', 'bú duì, zài tīng yí cì.', 'No — listen again.']),
      ], { listen: true }),
    ),
    after: ['丽丽的爸爸妈妈下周来上海！', 'Lìli de bàba māma xià zhōu lái Shànghǎi!', '丽丽’s parents arrive next week!'],
  },
  {
    id: 's29', level: 4, st: 'yunjinlu', slot: 1, char: 'student', name: '画家', en: 'Painter', icon: '🎨', backdrop: 'deck',
    title: 'What do you think?', goal: 'give the painter your opinion',
    nodes: chain(
      choice(['你觉得这幅画怎么样？', 'nǐ juéde zhè fú huà zěnmeyàng?', 'What do you think of this painting?'], 'Use 虽然…但是….', [
        O('虽然有点儿奇怪，但是很有意思。', 'suīrán yǒudiǎnr qíguài, dànshì hěn yǒu yìsi.', 'It’s a bit strange, but very interesting.'),
        O('虽然很有意思，所以有点儿奇怪。', 'suīrán hěn yǒu yìsi, suǒyǐ yǒudiǎnr qíguài.', '“Although” interesting, “so” strange.', ['“虽然”后面要用“但是”。', '“suīrán” hòumiàn yào yòng “dànshì”.', 'After 虽然 you need 但是.']),
      ]),
      choice(['你看得出来画的是什么吗？', 'nǐ kàn de chūlái huà de shì shénme ma?', 'Can you tell what it shows?'], 'Any guess.', [
        O('我觉得是黄浦江。', 'wǒ juéde shì Huángpǔ Jiāng.', 'I think it’s the Huangpu.'), O('我觉得是上海的晚上。', 'wǒ juéde shì Shànghǎi de wǎnshang.', 'I think it’s Shanghai at night.'),
      ]),
      choice(['对！我画了三个月。', 'duì! wǒ huà le sān ge yuè.', 'Yes! I spent three months on it.'], 'No wonder it’s so beautiful.', [O('难怪这么漂亮！', 'nánguài zhème piàoliang!', 'No wonder it’s so beautiful!')], { mood: 'happy' }),
    ),
    after: ['下次来看我的新画！', 'xià cì lái kàn wǒ de xīn huà!', 'Come and see my next painting!'],
  },
  {
    id: 's30', level: 4, st: 'caoyanglu', slot: 1, char: 'granny', name: '陈奶奶', en: 'Granny Chen', icon: '📜', backdrop: 'oldhome',
    title: 'Then and now', goal: 'listen to Granny Chen’s memories',
    nodes: chain(
      choice(['一九五一年，我们家搬到曹杨新村。那时候这儿都是田。', 'yī jiǔ wǔ yī nián, wǒmen jiā bān dào Cáoyáng Xīncūn. nà shíhou zhèr dōu shì tián.', 'In 1951 my family moved to Caoyang New Village. Back then it was all fields here.'], 'What was here in 1951?', [
        O('都是田。', 'dōu shì tián.', 'All fields.'),
        O('都是高楼。', 'dōu shì gāo lóu.', 'All tower blocks.', ['高楼？那时候没有！', 'gāo lóu? nà shíhou méiyǒu!', 'Tower blocks? Not back then!']),
      ], { listen: true }),
      choice(['以前没有地铁，我们都骑自行车。现在呢？', 'yǐqián méiyǒu dìtiě, wǒmen dōu qí zìxíngchē. xiànzài ne?', 'There was no metro — we all rode bikes. And now?'], 'Compare with now.', [
        O('现在有地铁，方便多了。', 'xiànzài yǒu dìtiě, fāngbiàn duō le.', 'Now there’s the metro — much more convenient.'),
      ]),
      choice(['你觉得以前好还是现在好？', 'nǐ juéde yǐqián hǎo háishi xiànzài hǎo?', 'Do you think the past or the present is better?'], 'Your opinion — both are fine.', [
        O('现在好，生活方便多了。', 'xiànzài hǎo, shēnghuó fāngbiàn duō le.', 'Now — life is much easier.'),
        O('以前也很好，人很热情。', 'yǐqián yě hěn hǎo, rén hěn rèqíng.', 'The past was good too — people were warm.'),
      ], { mood: 'happy' }),
    ),
    after: ['常来听奶奶讲故事！', 'cháng lái tīng nǎinai jiǎng gùshi!', 'Come and hear Granny’s stories again!'],
  },
];

export const sideFlag = (q) => `side_${q.id}`;

// The conversation task for a side quest.
export function sideTask(q) {
  return {
    id: `side_${q.id}`,
    title: q.title,
    npc: q.char,
    npcName: { zh: q.name, en: q.en },
    backdrop: q.backdrop ?? 'street',
    start: 'n1',
    reward: { flag: sideFlag(q), toast: { icon: q.icon, text: `${q.title} — done!` } },
    nodes: q.nodes,
  };
}
