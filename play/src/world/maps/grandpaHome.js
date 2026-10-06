// 爷爷's house: 108弄 No. 5, 老西门. Painted floorboards, a tea table, an old
// clock and radio, a birdcage, photos on the wall. One visit per chapter:
//   HSK 1  stories of old Shanghai          (grandpa_story)
//   HSK 2  he has a cold → the pharmacy       (pharmacy, then back here)
//          then market day: the 菜场 → cooking 西红柿炒鸡蛋 → Liaoliao lessons
//   HSK 3  his photo of the Bund, 1960        (he follows you to the Bund)
//   HSK 4  a last breakfast before your flight (grandpa_breakfast)

import { catBasket, hasCats } from '../../story/cats.js';
import { questActive } from '../../core/gameState.js';
import { setTrip } from '../../metro/metroState.js';
import { companionOf } from '../companion.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });
const W = 12;

async function talk(api, world, npc) {
  const s = world.state;
  const f = s.flags;
  if (f.stage4 && !f.yeyeBreakfast) return breakfast(api, world, npc);
  if (questActive(s, 'h1_yeye') && !f.heardStory) {
    const r = await api.encounter('grandpa_story', npc);
    if (r?.success) {
      await api.say([
        L('爷爷', '你认识小李吗？他是好孩子。还有你的外国朋友丽丽，下次也带她来！', 'nǐ rènshi Xiǎo Lǐ ma? tā shì hǎo háizi. hái yǒu nǐ de wàiguó péngyou Lìli, xià cì yě dài tā lái!', 'You know Xiao Li? Good lad. And your foreign friend Lili — bring her next time too!'),
      ]);
    }
    return;
  }
  if (questActive(s, 'h2_yeye')) {
    if (!f.yeyeSick) {
      await api.say([
        L('爷爷', '咳咳……你来了。爷爷有点儿不舒服，好像感冒了。', 'kē kē… nǐ lái le. yéye yǒudiǎnr bù shūfu, hǎoxiàng gǎnmào le.', '*cough cough*… You’re here. Grandpa isn’t feeling well — I think I’ve caught a cold.'),
        L('爷爷', '头很疼，可是没有发烧。你可以帮我去药店买点儿药吗？', 'tóu hěn téng, kěshì méiyǒu fāshāo. nǐ kěyǐ bāng wǒ qù yàodiàn mǎi diǎnr yào ma?', 'My head hurts, but no fever. Could you get me some medicine from the pharmacy?'),
        L('爷爷', '药店在外面的大路上，绿色的十字。', 'yàodiàn zài wàimiàn de dà lù shàng, lǜsè de shízì.', 'The pharmacy is out on the main road — the green cross.'),
        { text: 'New objective: buy cold medicine at the 药店 on 老西门’s main road. Remember: 头疼，没有发烧.' },
      ]);
      api.flag('yeyeSick');
      return;
    }
    if (!f.gotMedicine) {
      await api.say([L('爷爷', '药店在外面的大路上。记住：头疼，不发烧。', 'yàodiàn zài wàimiàn de dà lù shàng. jìzhù: tóuténg, bù fāshāo.', 'The pharmacy’s out on the main road. Remember: headache, no fever.')]);
      return;
    }
    await api.say([
      L('You', '爷爷，这是你的药。一天三次，每次两片。', 'yéye, zhè shì nǐ de yào. yì tiān sān cì, měi cì liǎng piàn.', 'Grandpa, here’s your medicine. Three times a day, two tablets each time.'),
      L('爷爷', '谢谢你！有你在，爷爷的感冒已经好一半了！哈哈。', 'xièxie nǐ! yǒu nǐ zài, yéye de gǎnmào yǐjīng hǎo yí bàn le! hāha.', 'Thank you! With you here, my cold is already half better! Haha.'),
      L('爷爷', '你多喝水，我也多喝水。我们都多休息！', 'nǐ duō hē shuǐ, wǒ yě duō hē shuǐ. wǒmen dōu duō xiūxi!', 'You drink lots of water, and so will I. We’ll both get plenty of rest!'),
    ]);
    api.flag('yeyeBetter');
    api.toast({ icon: '💊', text: '爷爷 is feeling better.' });
    return;
  }
  if (questActive(s, 'h3_oldphoto') && !f.yeyePhoto) {
    await api.say([
      L('爷爷', '你来得正好！你看，我找到一张老照片。', 'nǐ lái de zhèng hǎo! nǐ kàn, wǒ zhǎo dào yì zhāng lǎo zhàopiàn.', 'Perfect timing! Look — I found an old photo.'),
      { text: '爷爷 shows you a black-and-white photo: the Bund, its banks and clock tower — and across the river, almost nothing.' },
      L('爷爷', '这是一九六零年的外滩。我们一起去外滩看看现在的样子，好吗？', 'zhè shì yī jiǔ liù líng nián de Wàitān. wǒmen yìqǐ qù Wàitān kànkan xiànzài de yàngzi, hǎo ma?', 'This is the Bund in 1960. Shall we go and see what it looks like now?'),
      L('爷爷', '在老西门坐十号线，坐一站就到豫园。你带路！', 'zài Lǎo Xīmén zuò shí hào xiàn, zuò yí zhàn jiù dào Yùyuán. nǐ dài lù!', 'Line 10 from Laoximen, one stop to Yu Garden. You lead the way!'),
      { text: '爷爷 will follow you. New objective: take him to the Bund promenade (豫园站, Line 10, toward 新江湾城). (Trip planned.)' },
    ]);
    api.flag('yeyePhoto');
    setTrip(s, 'yuyuan');
    return;
  }
  if (questActive(s, 'h2_market')) {
    if (!f.yeyeMarket) {
      if (companionOf(s)) {
        await api.say([L('爷爷', '你的朋友在等你呢！先去忙吧，下次我们一起去菜场。', 'nǐ de péngyou zài děng nǐ ne! xiān qù máng ba, xià cì wǒmen yìqǐ qù càichǎng.', 'Your friend is waiting for you! Go on — we’ll go to the market another time.')]);
        return;
      }
      await api.say([
        L('爷爷', '我的感冒好了！今天爷爷想给你做西红柿炒鸡蛋。', 'wǒ de gǎnmào hǎo le! jīntiān yéye xiǎng gěi nǐ zuò xīhóngshì chǎo jīdàn.', 'My cold’s gone! Today Grandpa wants to make you tomato and egg stir-fry.'),
        L('爷爷', '可是家里没有西红柿，也没有鸡蛋……我们一起去菜场吧！菜场在弄堂外面的广场上。', 'kěshì jiā lǐ méiyǒu xīhóngshì, yě méiyǒu jīdàn… wǒmen yìqǐ qù càichǎng ba! càichǎng zài lòngtáng wàimiàn de guǎngchǎng shàng.', 'But there are no tomatoes and no eggs at home… Let’s go to the market together! It’s in the square outside the lane.'),
        { text: '爷爷 will follow you. New objective: the wet market (菜场) — the blue stall in the lane square south of the lane houses (go round the west side).' },
      ]);
      api.flag('yeyeMarket');
      return;
    }
    if (f.yeyeHome && !f.yeyeCooked) {
      const r = await api.encounter('cook_eggs', npc);
      if (!r?.success) return;
      await api.say([
        L('爷爷', '你做得很好！我想给丽丽发一张照片……可是我不会用这个手机。', 'nǐ zuò de hěn hǎo! wǒ xiǎng gěi Lìli fā yì zhāng zhàopiàn… kěshì wǒ bú huì yòng zhège shǒujī.', 'You did great! I’d like to send Lili a photo… but I can’t work this phone.'),
        { text: 'New quest: teach 爷爷 Liaoliao — talk to him again.' },
      ]);
      return;
    }
  }
  if (questActive(s, 'h2_wechat')) {
    const r = await api.encounter('grandpa_wechat', npc);
    if (r?.success) {
      await api.say([L('爷爷', '太好了！以后爷爷天天给你们发聊聊！哈哈！', 'tài hǎo le! yǐhòu yéye tiāntiān gěi nǐmen fā Liáoliao! hāha!', 'Wonderful! From now on Grandpa will Liaoliao you every day! Haha!')]);
    }
    return;
  }
  if (f.comparedPhoto && !f.stage4) {
    await api.say([L('爷爷', '那张照片你要好好保存。以后给你的孩子看！', 'nà zhāng zhàopiàn nǐ yào hǎohǎo bǎocún. yǐhòu gěi nǐ de háizi kàn!', 'Keep that photo safe. Show it to your own kids one day!')]);
    return;
  }
  await api.say([L('爷爷', '再喝一杯茶吧！', 'zài hē yì bēi chá ba!', 'Have another cup of tea!')]);
  if (f.heardStory) {
    const c = await api.choose({ text: 'Listen to 爷爷’s stories again?' }, ['好啊！ · Sure!', '下次吧 · Next time']);
    if (c === 0) await api.encounter('grandpa_story', npc);
  }
}

async function breakfast(api, world, npc) {
  const r = await api.encounter('grandpa_breakfast', npc);
  if (!r?.success) return;
  await api.say([
    L('爷爷', '去吧，小李在陆家嘴等你。别迟到！', 'qù ba, Xiǎo Lǐ zài Lùjiāzuǐ děng nǐ. bié chídào!', 'Off you go — Xiao Li is waiting for you at Lujiazui. Don’t be late!'),
    { text: 'New objective: meet 小李 at 陆家嘴 — Line 10 to 南京东路, then Line 2 toward 浦东国际机场. (Trip planned.)' },
  ]);
  setTrip(world.state, 'lujiazui');
}

export default {
  id: 'grandpaHome',
  name: { zh: '爷爷家', py: 'yéye jiā', en: '爷爷’s house · 108弄 5号' },
  music: 'home',
  ambient: 'indoor',
  edge: 'void',
  grid: [
    'θ'.repeat(W),
    'θ'.repeat(W),
    ...Array.from({ length: 7 }, () => 'Θ'.repeat(W)),
    `${' '.repeat(5)}Θ${' '.repeat(6)}`,
  ],
  spawn: { x: 5, y: 8, dir: 'up' },
  decals: [
    { type: 'frame', x: 1.3, y: 0.35, w: 1.4, h: 1.1, photo: true },
    { type: 'frame', x: 3.1, y: 0.5, w: 1, h: 0.8, photo: true },
    { type: 'fu', x: 5.1, y: 0.4 },
    { type: 'winWall', x: 7.3, y: 0.25, w: 1.8, h: 1.3 },
    { type: 'rug', x: 3.2, y: 5.4, w: 4.6, h: 2, color: '#2f5d4a' },
    { type: 'mat', x: 5, y: 9 },
  ],
  props: [
    { type: 'teaTable', x: 4, y: 4, talkTo: 'yeye' },
    { type: 'armchair', x: 3, y: 4, examine: [{ text: 'A worn armchair with a crocheted cover.' }] },
    { type: 'armchair', x: 7, y: 4, examine: [{ text: 'Your chair. 爷爷 keeps a cushion on it for you.' }] },
    { type: 'radio', x: 1, y: 2, examine: [L('Radio', '……现在是北京时间九点整……', '…xiànzài shì Běijīng shíjiān jiǔ diǎn zhěng…', '“…it is now exactly nine o’clock, Beijing time…”')] },
    { type: 'oldClock', x: 10, y: 2, examine: [{ text: 'The clock ticks loudly. It’s been in the family since 1950.' }] },
    { type: 'birdcage', x: 9, y: 3, examine: [L('爷爷', '它叫小黄，会唱歌！', 'tā jiào Xiǎo Huáng, huì chàng gē!', 'His name is Little Yellow — he sings!')] },
    { type: 'bed', x: 9, y: 7, examine: [{ text: '爷爷’s bed, made with military neatness.' }] },
    { type: 'wardrobe', x: 1, y: 7, examine: [{ text: 'A camphor-wood wardrobe. It smells of mothballs and old letters.' }] },
    // Your kittens can stay here while you're out (story/cats.js).
    { type: 'catBasket', x: 8, y: 6, label: 'Cat basket', use: (world) => world.run((api) => catBasket(api, world)) },
    { type: 'stove', x: 7, y: 2, examine: [{ text: 'A two-ring gas stove and a well-seasoned wok. 爷爷 has cooked here for fifty years.' }] },
  ],
  npcs: [
    // (hidden while he's walking behind you as a follower)
    { id: 'yeye', char: 'yeye', x: 5, y: 3, dir: 'down', name: '爷爷', keepFacing: true, talk: talk, when: (s) => companionOf(s) !== 'yeye' },
  ],
  cats(s) {
    if (!hasCats(s) || s.cats.where !== 'yeye') return [];
    return s.cats.list.map((cat, i) => ({ cat, x: 8 + i, y: 6 - i, radius: 2 }));
  },
  warps: [{ x: 5, y: 9, to: 'laoximenLane', tx: 16, ty: 5, dir: 'down', style: 'fade' }],
  examineTiles: {
    θ: [{ text: 'Whitewashed walls, a calendar, and photos going back sixty years.' }],
  },
  onEnter(world, api) {
    const s = world.state;
    const f = s.flags;
    if (f.stage4 && !f.yeyeBreakfast) {
      world.run(async () => {
        await api.wait(500);
        await api.say([L('爷爷', '早上好！快来吃早饭！', 'zǎoshang hǎo! kuài lái chī zǎofàn!', 'Good morning! Come and have breakfast!')]);
        const yeye = world.npcs.find((n) => n.id === 'yeye');
        await breakfast(api, world, yeye);
      });
      return;
    }
    if (f.yeyeMarket && f.boughtGroceries && !f.yeyeHome) {
      api.flag('yeyeHome');
      world.run(() => api.say([L('爷爷', '到家了！来，爷爷教你做菜！', 'dào jiā le! lái, yéye jiāo nǐ zuò cài!', 'Home! Come on, Grandpa will teach you to cook!')]));
      return;
    }
    if (questActive(s, 'h1_yeye') && !f.metYeye) {
      api.flag('metYeye');
      world.run(() => api.say([L('爷爷', '是你啊！快进来，让爷爷看看你！', 'shì nǐ a! kuài jìnlai, ràng yéye kànkan nǐ!', 'It’s you! Come in, let Grandpa have a look at you!')]));
    }
  },
};
