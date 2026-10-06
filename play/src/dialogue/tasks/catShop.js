// The cat pop-up store (猫咪快闪店) on the 交通大学 campus: one short shop
// task per item — ask the price (这个…多少钱？), listen, pay with notes.
// The stock table is shared with story/cats.js (hats, cat food).

const NPC = { zh: '猫店老板', en: 'Cat pop-up store · owner' };
// (npcName: { zh: '猫店老板' } — the shop lines below are hers)

export const SHOP = [
  { id: 'beanie', icon: '🧶', zh: '红色的毛线帽', py: 'hóngsè de máoxiàn mào', en: 'red knitted beanie', price: 25,
    ask: ['这个红色的帽子多少钱？', 'zhège hóngsè de màozi duōshao qián?', 'How much is this red hat?'],
    say: ['二十五块。小猫戴上很暖和！', 'èrshíwǔ kuài. xiǎomāo dài shang hěn nuǎnhuo!', '¥25. It keeps a kitten nice and warm!'],
    words: ['er', 'shi_10', 'wu', 'kuai'] },
  { id: 'straw', icon: '👒', zh: '黄色的草帽', py: 'huángsè de cǎomào', en: 'yellow straw hat', price: 30,
    ask: ['这个黄色的帽子多少钱？', 'zhège huángsè de màozi duōshao qián?', 'How much is this yellow hat?'],
    say: ['三十块。夏天戴最好！', 'sānshí kuài. xiàtiān dài zuì hǎo!', '¥30. Perfect for summer!'],
    words: ['san', 'shi_10', 'kuai'] },
  { id: 'party', icon: '🎉', zh: '蓝色的生日帽', py: 'lánsè de shēngrì mào', en: 'blue party hat', price: 15,
    ask: ['这个蓝色的帽子多少钱？', 'zhège lánsè de màozi duōshao qián?', 'How much is this blue hat?'],
    say: ['十五块。过生日的时候戴！', 'shíwǔ kuài. guò shēngrì de shíhou dài!', '¥15. For birthdays!'],
    words: ['shi_10', 'wu', 'kuai'] },
  { id: 'crown', icon: '👑', zh: '金色的小皇冠', py: 'jīnsè de xiǎo huángguān', en: 'little gold crown', price: 45,
    ask: ['这个小皇冠多少钱？', 'zhège xiǎo huángguān duōshao qián?', 'How much is this little crown?'],
    say: ['四十五块。你的猫就是猫王！', 'sìshíwǔ kuài. nǐ de māo jiù shì māo wáng!', '¥45. Your cat will be the king of cats!'],
    words: ['si', 'shi_10', 'wu', 'kuai'] },
  { id: 'bow', icon: '🎀', zh: '粉色的蝴蝶结', py: 'fěnsè de húdiéjié', en: 'pink bow', price: 10,
    ask: ['这个粉色的蝴蝶结多少钱？', 'zhège fěnsè de húdiéjié duōshao qián?', 'How much is this pink bow?'],
    say: ['十块。很可爱吧？', 'shí kuài. hěn kě’ài ba?', '¥10. Cute, isn’t it?'],
    words: ['shi_10', 'kuai'] },
  { id: 'food', icon: '🍚', zh: '一袋猫粮', py: 'yí dài māoliáng', en: 'bag of cat food (10 meals)', price: 20,
    ask: ['一袋猫粮多少钱？', 'yí dài māoliáng duōshao qián?', 'How much is a bag of cat food?'],
    say: ['二十块，可以吃十顿。', 'èrshí kuài, kěyǐ chī shí dùn.', '¥20 — that’s ten meals.'],
    words: ['er', 'shi_10', 'kuai'] },
];

export const catShopTask = (item) => ({
  id: `cat_shop_${item.id}`,
  title: `Cat pop-up: ${item.en}`,
  npc: 'catLady',
  npcName: NPC,
  backdrop: 'street',
  start: 'hello',
  reward: { flag: item.id === 'food' ? 'boughtCatFood' : 'boughtCatHat', toast: { icon: item.icon, text: `Bought: ${item.zh} · ${item.en}` } },
  nodes: {
    hello: {
      say: ['欢迎光临猫咪快闪店！这里的东西都是给猫的。', 'huānyíng guānglín māomī kuàishǎndiàn! zhèlǐ de dōngxi dōu shì gěi māo de.', 'Welcome to the cat pop-up! Everything here is for cats.'],
      mood: 'happy',
      task: `Ask how much the ${item.en} costs.`,
      step: {
        type: 'choice',
        options: [
          { zh: item.ask[0], py: item.ask[1], en: item.ask[2], correct: true },
          { zh: '这只猫多少钱？', py: 'zhè zhī māo duōshao qián?', en: 'How much is this cat?', react: ['这是我的猫，不卖！哈哈。', 'zhè shì wǒ de māo, bú mài! hāha.', 'That’s my own cat — not for sale! Haha.'] },
          { zh: '你的猫叫什么？', py: 'nǐ de māo jiào shénme?', en: 'What’s your cat called?', react: ['它叫老板！哈哈。你要买什么？', 'tā jiào Lǎobǎn! hāha. nǐ yào mǎi shénme?', 'It’s called Boss! Haha. What would you like?'] },
        ],
      },
      next: 'pay',
    },
    pay: {
      say: item.say,
      listen: true,
      task: 'Listen to the price (L replays it), then pay the exact amount.',
      step: {
        type: 'pay',
        price: item.price,
        words: item.words,
        tooMuch: ['太多了！', 'tài duō le!', 'That’s too much!'],
        tooLittle: ['不够。', 'bú gòu.', 'Not enough.'],
      },
      next: 'bye',
    },
    bye: {
      say: ['谢谢！欢迎再来猫咪快闪店！', 'xièxie! huānyíng zài lái māomī kuàishǎndiàn!', 'Thanks! Come back to the cat pop-up any time!'],
      mood: 'happy',
      step: { type: 'none' },
      next: 'end',
    },
  },
});

export default SHOP.map(catShopTask);
