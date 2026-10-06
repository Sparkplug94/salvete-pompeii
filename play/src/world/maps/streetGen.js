// Street maps for every metro station that has no hand-made map: a road with
// a row of shops (and flats above them) to the north, the station entrance
// on the south side, and a neighbourhood that depends on the station's theme
// — a residential 小区, a shopping plaza, office towers, a park, a campus, a
// library or museum, an old-town lane, villas, a railway station or the
// suburbs. Each station also gets one local who tells you something true
// about the place.
//
// Layout (40 × 28): rows 0–4 buildings · 5–11 street · 12–27 neighbourhood.
// The entrance canopy is at x3–7 / rows 12–14; you come up at (5, 15).
// Story hooks (小李's flat, 爷爷's lane, 丽丽's hotel …) are added per
// station with streetExtras(st, (layout) => ({ npcs, warps, props, … })).

import { createGrid } from './mapBuilder.js';
import { enterStation } from './metroStations.js';
import { STATIONS, LINES } from '../../metro/network.js';
import { mulberry32, hashString } from '../../core/rng.js';
import { P } from '../../assets/palette.js';
import { rackUse } from '../bikes.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });
const SW = 40;
const SH = 28;
export const STREET_SPAWN = { x: 5, y: 15 };
export const streetId = (st) => `street_${st}`;

// ------------------------------------------------------------------ shops

const SHOPS = {
  bianlidian: { zh: '便利店', en: 'Convenience store', color: '#2b9a8d', say: ['便利店二十四小时开门。', 'biànlìdiàn èrshísì xiǎoshí kāimén.', 'The convenience store is open 24 hours.'] },
  shuiguodian: { zh: '水果店', en: 'Fruit shop', color: '#3f9a4f', say: ['苹果五块一斤。', 'píngguǒ wǔ kuài yì jīn.', 'Apples: ¥5 a jin (500 g).'] },
  mianguan: { zh: '面馆', en: 'Noodle shop', color: '#9f2b2f', say: ['一碗面十五块。', 'yì wǎn miàn shíwǔ kuài.', 'A bowl of noodles is ¥15.'] },
  baozipu: { zh: '包子铺', en: 'Bun shop', color: '#c2912e', say: ['包子两块一个，很好吃！', 'bāozi liǎng kuài yí ge, hěn hǎochī!', 'Buns are ¥2 each — delicious!'] },
  yaodian: { zh: '药店', en: 'Pharmacy', color: '#2f9a4a', say: ['药店里有很多药。', 'yàodiàn lǐ yǒu hěn duō yào.', 'The pharmacy has lots of medicine.'] },
  lifadian: { zh: '理发店', en: 'Hairdresser', color: '#3d7fc4', say: ['理发三十块。', 'lǐfà sānshí kuài.', 'A haircut is ¥30.'] },
  kafeidian: { zh: '咖啡店', en: 'Café', color: '#6b4228', say: ['一杯咖啡二十五块。', 'yì bēi kāfēi èrshíwǔ kuài.', 'A cup of coffee is ¥25.'] },
  naichadian: { zh: '奶茶店', en: 'Bubble tea', color: '#e06b98', say: ['珍珠奶茶十二块一杯。', 'zhēnzhū nǎichá shí’èr kuài yì bēi.', 'Pearl milk tea is ¥12 a cup.'] },
  shudian: { zh: '书店', en: 'Bookshop', color: '#2f5d4a', say: ['书店里很安静。', 'shūdiàn lǐ hěn ānjìng.', 'It’s quiet in the bookshop.'] },
  huadian: { zh: '花店', en: 'Florist', color: '#d6577a', say: ['这些花很漂亮！', 'zhèxiē huā hěn piàoliang!', 'These flowers are beautiful!'] },
  chaoshi: { zh: '超市', en: 'Supermarket', color: '#d63c3a', say: ['超市里什么都有。', 'chāoshì lǐ shénme dōu yǒu.', 'The supermarket has everything.'] },
  yinhang: { zh: '银行', en: 'Bank', color: '#2f3f66', say: ['银行九点开门。', 'yínháng jiǔ diǎn kāimén.', 'The bank opens at nine.'] },
  fanguan: { zh: '饭馆', en: 'Restaurant', color: '#b3261e', say: ['饭馆里人很多。', 'fànguǎn lǐ rén hěn duō.', 'The restaurant is packed.'] },
  huoguo: { zh: '火锅店', en: 'Hotpot', color: '#d6452f', say: ['冬天吃火锅最好！', 'dōngtiān chī huǒguō zuì hǎo!', 'Hotpot is best in winter!'] },
  shoujidian: { zh: '手机店', en: 'Phone shop', color: '#4a7fd0', say: ['新手机很贵。', 'xīn shǒujī hěn guì.', 'New phones are expensive.'] },
  xiyidian: { zh: '洗衣店', en: 'Laundry', color: '#4aa0b8', say: ['洗一件衣服十块。', 'xǐ yí jiàn yīfu shí kuài.', 'Washing one item is ¥10.'] },
  jiudian: { zh: '梧桐酒店', en: 'Plane Tree Hotel', color: '#5b3a6a', say: ['梧桐酒店', 'Wútóng Jiǔdiàn', 'The Plane Tree Hotel'] },
  mianbaodian: { zh: '面包店', en: 'Bakery', color: '#e06b98', say: ['面包刚出炉，很香！', 'miànbāo gāng chūlú, hěn xiāng!', 'Fresh out of the oven — smells wonderful!'] },
  zhongjie: { zh: '房屋中介', en: 'Estate agent', color: '#2b4a8a', say: ['房屋出租：一室一厅，三千块一个月。', 'fángwū chūzū: yí shì yì tīng, sānqiān kuài yí ge yuè.', 'For rent: one bedroom, one living room — ¥3,000 a month.'] },
};

// ----------------------------------------------------------------- themes

const THEMES = {
  residential: {
    music: 'street', en: 'neighbourhood',
    facade: ['shop', 'shop', 'apartment', 'shop'], upper: 'Γ',
    shops: ['bianlidian', 'shuiguodian', 'baozipu', 'lifadian', 'yaodian', 'xiyidian', 'mianguan'],
    npcs: [
      ['auntie', L('Neighbour', '你好！你也住在这儿吗？', 'nǐ hǎo! nǐ yě zhù zài zhèr ma?', 'Hi! Do you live here too?')],
      ['courier', L('Courier', '快递！快递！我今天很忙！', 'kuàidì! kuàidì! wǒ jīntiān hěn máng!', 'Delivery! Delivery! I’m so busy today!')],
      ['kid', L('Kid', '我家在三号楼！', 'wǒ jiā zài sān hào lóu!', 'I live in Building 3!')],
      ['uncle', L('Uncle', '这个小区很安静，我很喜欢。', 'zhège xiǎoqū hěn ānjìng, wǒ hěn xǐhuan.', 'This compound is nice and quiet — I like it.')],
    ],
  },
  shopping: {
    music: 'nanjing', en: 'shopping street',
    facade: ['shop', 'shop', 'cafe', 'shop'], upper: 'U',
    shops: ['naichadian', 'shoujidian', 'kafeidian', 'huoguo', 'chaoshi', 'huadian', 'shudian'],
    npcs: [
      ['businesswoman', L('Shopper', '这个商场的东西很贵！', 'zhège shāngchǎng de dōngxi hěn guì!', 'Things in this mall are expensive!')],
      ['tourist2', L('Tourist', '我要买很多东西！', 'wǒ yào mǎi hěn duō dōngxi!', 'I want to buy loads of stuff!')],
      ['student', L('Student', '周末我常常来这儿。', 'zhōumò wǒ chángcháng lái zhèr.', 'I often come here at the weekend.')],
      ['commuter2', L('Shopper', '奶茶店在那边！', 'nǎichádiàn zài nàbian!', 'The bubble tea shop is over there!')],
    ],
  },
  business: {
    music: 'pudong', en: 'business district',
    facade: ['office', 'bank', 'cafe', 'office'], upper: 'U',
    shops: ['bianlidian', 'kafeidian', 'mianguan', 'yinhang'],
    npcs: [
      ['commuter', L('Office worker', '我在这儿上班，每天都很忙。', 'wǒ zài zhèr shàngbān, měitiān dōu hěn máng.', 'I work here — busy every day.')],
      ['businesswoman', L('Office worker', '中午我们一起去吃面吧！', 'zhōngwǔ wǒmen yìqǐ qù chī miàn ba!', 'Let’s go for noodles together at lunch!')],
      ['courier', L('Courier', '外卖到了！', 'wàimài dào le!', 'Food delivery’s here!')],
    ],
  },
  park: {
    music: 'park', en: 'park',
    facade: ['shop', 'villa', 'cafe', 'shop'], upper: 'R',
    shops: ['huadian', 'kafeidian', 'bianlidian', 'baozipu'],
    npcs: [
      ['grandpa', L('Old man', '我每天早上来公园打太极拳。', 'wǒ měitiān zǎoshang lái gōngyuán dǎ tàijíquán.', 'I come to the park every morning for tai chi.')],
      ['kid', L('Kid', '公园里有很多鸟！', 'gōngyuán lǐ yǒu hěn duō niǎo!', 'There are so many birds in the park!')],
      ['granny', L('Granny', '今天天气很好！', 'jīntiān tiānqì hěn hǎo!', 'Lovely weather today!')],
    ],
  },
  campus: {
    music: 'campus', en: 'campus',
    facade: ['shop', 'shop', 'cafe', 'shop'], upper: 'Γ',
    shops: ['shudian', 'naichadian', 'shoujidian', 'mianguan', 'bianlidian', 'xiyidian'],
    npcs: [
      ['student', L('Student', '我是这个大学的学生。', 'wǒ shì zhège dàxué de xuésheng.', 'I’m a student at this university.')],
      ['tourist3', L('Student', '明天有考试，我很忙！', 'míngtiān yǒu kǎoshì, wǒ hěn máng!', 'I’ve got an exam tomorrow — so busy!')],
      ['commuter2', L('Teacher', '我是老师，我教中文。', 'wǒ shì lǎoshī, wǒ jiāo Zhōngwén.', 'I’m a teacher — I teach Chinese.')],
    ],
  },
  culture: {
    music: 'xujiahui', en: 'culture',
    facade: ['bank', 'cafe', 'shop', 'villa'], upper: 'U',
    shops: ['shudian', 'kafeidian', 'huadian'],
    npcs: [
      ['student', L('Student', '我在这儿看书，这儿很安静。', 'wǒ zài zhèr kàn shū, zhèr hěn ānjìng.', 'I read here — it’s nice and quiet.')],
      ['grandpa', L('Old man', '我每个星期都来这儿。', 'wǒ měi ge xīngqī dōu lái zhèr.', 'I come here every week.')],
      ['tourist', L('Tourist', '这个地方很有名！', 'zhège dìfang hěn yǒumíng!', 'This place is famous!')],
    ],
  },
  oldtown: {
    music: 'lane', en: 'old town',
    facade: ['shikumen', 'noodle', 'shop', 'shikumen'], upper: 'R',
    shops: ['baozipu', 'mianguan', 'shuiguodian', 'yaodian'],
    npcs: [
      ['granny', L('Granny', '我在这儿住了六十年了。', 'wǒ zài zhèr zhù le liùshí nián le.', 'I’ve lived here for sixty years.')],
      ['auntie', L('Auntie', '来，坐一下，喝杯茶吧！', 'lái, zuò yíxià, hē bēi chá ba!', 'Come, sit down and have a cup of tea!')],
      ['grandpa', L('Old man', '以前这儿都是弄堂。', 'yǐqián zhèr dōu shì lòngtáng.', 'This used to be all lanes.')],
      ['kid', L('Kid', '我们在弄堂里玩！', 'wǒmen zài lòngtáng lǐ wán!', 'We play in the lanes!')],
    ],
  },
  villa: {
    music: 'concession', en: 'leafy streets',
    facade: ['villa', 'cafe', 'villa', 'shop'], upper: 'Q',
    shops: ['kafeidian', 'huadian', 'shudian'],
    npcs: [
      ['commuter2', L('Local', '这儿的老房子很漂亮。', 'zhèr de lǎo fángzi hěn piàoliang.', 'The old houses here are beautiful.')],
      ['tourist', L('Tourist', '我很喜欢这条路，树很多！', 'wǒ hěn xǐhuan zhè tiáo lù, shù hěn duō!', 'I love this street — so many trees!')],
      ['barista', L('Café owner', '要一杯咖啡吗？', 'yào yì bēi kāfēi ma?', 'Would you like a coffee?')],
    ],
  },
  transit: {
    music: 'street', en: 'station square',
    facade: ['shop', 'noodle', 'shop', 'office'], upper: 'U',
    shops: ['bianlidian', 'mianguan', 'baozipu', 'chaoshi'],
    npcs: [
      ['traveller', L('Traveller', '我的车十点开，我要快一点！', 'wǒ de chē shí diǎn kāi, wǒ yào kuài yìdiǎn!', 'My train leaves at ten — I’d better hurry!')],
      ['businesswoman', L('Traveller', '请问，出租车在哪儿？', 'qǐngwèn, chūzūchē zài nǎr?', 'Excuse me, where are the taxis?')],
      ['kid', L('Kid', '我们要回家了！', 'wǒmen yào huí jiā le!', 'We’re going home!')],
    ],
  },
  suburb: {
    music: 'street', en: 'suburbs',
    facade: ['shop', 'apartment', 'shop', 'noodle'], upper: 'Γ',
    shops: ['shuiguodian', 'chaoshi', 'baozipu', 'bianlidian'],
    npcs: [
      ['granny', L('Granny', '这儿比市中心安静多了。', 'zhèr bǐ shì zhōngxīn ānjìng duō le.', 'It’s much quieter out here than downtown.')],
      ['vendor', L('Fruit seller', '苹果！便宜的苹果！', 'píngguǒ! piányi de píngguǒ!', 'Apples! Cheap apples!')],
      ['uncle', L('Uncle', '我每天骑车去上班。', 'wǒ měitiān qí chē qù shàngbān.', 'I cycle to work every day.')],
    ],
  },
};

// ---------------------------------------------------------- station facts

// theme · one true fact (told by a local) · optional overrides
const T = (theme, fact, extra = {}) => ({ theme, fact, ...extra });
export const PROFILES = {
  // Line 1
  shanghaihuochezhan: T('transit', L('Local', '坐高铁从上海去北京，要四个多小时。', 'zuò gāotiě cóng Shànghǎi qù Běijīng, yào sì ge duō xiǎoshí.', 'By high-speed train, Shanghai to Beijing takes just over four hours.'), { building: '上海火车站' }),
  hanzhonglu: T('residential', L('Local', '汉中路站有三条地铁线：一号线、十二号线和十三号线。', 'Hànzhōng Lù zhàn yǒu sān tiáo dìtiě xiàn: yī hào xiàn, shí’èr hào xiàn hé shísān hào xiàn.', 'Hanzhong Road station has three lines: 1, 12 and 13.')),
  xinzhalu: T('oldtown', L('Local', '新闸路离人民广场很近，走路十五分钟。', 'Xīnzhá Lù lí Rénmín Guǎngchǎng hěn jìn, zǒulù shíwǔ fēnzhōng.', 'Xinzha Road is close to People’s Square — a fifteen-minute walk.')),
  huangpinanlu: T('villa', L('Local', '黄陂南路离新天地很近。', 'Huángpí Nán Lù lí Xīntiāndì hěn jìn.', 'South Huangpi Road is right next to Xintiandi.')),
  changshulu: T('villa', L('Local', '常熟路有很多老房子和大树。', 'Chángshú Lù yǒu hěn duō lǎo fángzi hé dà shù.', 'Changshu Road has lots of old houses and big trees.')),
  hengshanlu: T('villa', L('Local', '衡山路有很多梧桐树，秋天很漂亮。', 'Héngshān Lù yǒu hěn duō wútóng shù, qiūtiān hěn piàoliang.', 'Hengshan Road is lined with plane trees — gorgeous in autumn.')),
  // Line 2
  xujingdong: T('business', L('Local', '国家会展中心就在这儿，非常大！', 'Guójiā Huìzhǎn Zhōngxīn jiù zài zhèr, fēicháng dà!', 'The National Exhibition and Convention Center is right here — it’s huge!'), { building: '国家会展中心' }),
  hongqiaohuochezhan: T('transit', L('Local', '虹桥火车站是上海最大的火车站。', 'Hóngqiáo Huǒchēzhàn shì Shànghǎi zuì dà de huǒchēzhàn.', 'Hongqiao is Shanghai’s biggest railway station.'), { building: '虹桥火车站' }),
  hongqiao2: T('transit', L('Local', '从虹桥机场坐飞机去北京，两个小时就到了。', 'cóng Hóngqiáo Jīchǎng zuò fēijī qù Běijīng, liǎng ge xiǎoshí jiù dào le.', 'From Hongqiao Airport it’s only a two-hour flight to Beijing.'), { building: '虹桥机场 T2' }),
  songhonglu: T('residential', L('Local', '这儿离虹桥机场很近，你可以看见飞机。', 'zhèr lí Hóngqiáo Jīchǎng hěn jìn, nǐ kěyǐ kànjiàn fēijī.', 'It’s close to Hongqiao Airport — you can see the planes.')),
  beixinjing: T('residential', L('Local', '北新泾有很多新的小区。', 'Běixīnjīng yǒu hěn duō xīn de xiǎoqū.', 'Beixinjing has lots of new housing compounds.')),
  weininglu: T('residential', L('Local', '我家就在威宁路，这儿很安静。', 'wǒ jiā jiù zài Wēiníng Lù, zhèr hěn ānjìng.', 'I live right here on Weining Road — it’s nice and quiet.')),
  loushanguanlu: T('business', L('Local', '娄山关路附近有很多公司。', 'Lóushānguān Lù fùjìn yǒu hěn duō gōngsī.', 'There are lots of companies around Loushanguan Road.')),
  jiangsulu: T('residential', L('Local', '江苏路站可以换乘十一号线。', 'Jiāngsū Lù zhàn kěyǐ huànchéng shíyī hào xiàn.', 'At Jiangsu Road you can change to Line 11.'), { compound: '长宁花园', shops: ['bianlidian', 'shuiguodian', 'baozipu', 'lifadian'] }),
  nanjingxilu: T('shopping', L('Local', '南京西路有很多大商场和酒店。', 'Nánjīng Xī Lù yǒu hěn duō dà shāngchǎng hé jiǔdiàn.', 'West Nanjing Road is full of big malls and hotels.'), { shops: ['naichadian', 'jiudian', 'kafeidian', 'huadian'], doors: ['jiudian'] }),
  dongchanglu: T('residential', L('Local', '东昌路离黄浦江很近。', 'Dōngchāng Lù lí Huángpǔ Jiāng hěn jìn.', 'Dongchang Road is close to the Huangpu River.')),
  shijidadao: T('business', L('Local', '世纪大道站有四条地铁线！', 'Shìjì Dàdào zhàn yǒu sì tiáo dìtiě xiàn!', 'Century Avenue station has four metro lines!')),
  kejiguan: T('culture', L('Local', '上海科技馆很好玩，孩子们都喜欢。', 'Shànghǎi Kējìguǎn hěn hǎowán, háizimen dōu xǐhuan.', 'The Science and Technology Museum is great fun — kids love it.'), { building: '上海科技馆' }),
  shijigongyuan: T('park', L('Local', '世纪公园很大，周末很多人来这儿玩。', 'Shìjì Gōngyuán hěn dà, zhōumò hěn duō rén lái zhèr wán.', 'Century Park is huge — lots of people come at the weekend.'), { building: '世纪公园' }),
  zhangjianggaoke: T('business', L('Local', '张江有很多科技公司。', 'Zhāngjiāng yǒu hěn duō kējì gōngsī.', 'Zhangjiang is full of tech companies.')),
  jinkelu: T('business', L('Local', '我在金科路上班，每天坐二号线。', 'wǒ zài Jīnkē Lù shàngbān, měitiān zuò èr hào xiàn.', 'I work on Jinke Road and take Line 2 every day.')),
  guanglanlu: T('suburb', L('Local', '广兰路附近有很多新房子。', 'Guǎnglán Lù fùjìn yǒu hěn duō xīn fángzi.', 'There are lots of new homes around Guanglan Road.')),
  tangzhen: T('suburb', L('Local', '唐镇有很多新的小区。', 'Tángzhèn yǒu hěn duō xīn de xiǎoqū.', 'Tangzhen has lots of new housing compounds.')),
  chuangxinzhonglu: T('suburb', L('Local', '“创新”的意思是 innovation。', '“chuàngxīn” de yìsi shì innovation.', '“Chuàngxīn” means innovation.')),
  huaxiadonglu: T('suburb', L('Local', '华夏东路附近很安静。', 'Huáxià Dōng Lù fùjìn hěn ānjìng.', 'It’s very quiet around East Huaxia Road.')),
  chuansha: T('oldtown', L('Local', '川沙有一个老城，比市中心安静多了。', 'Chuānshā yǒu yí ge lǎo chéng, bǐ shì zhōngxīn ānjìng duō le.', 'Chuansha has an old town — much quieter than downtown.')),
  lingkonglu: T('suburb', L('Local', '从这儿去机场，只有三站了。', 'cóng zhèr qù jīchǎng, zhǐ yǒu sān zhàn le.', 'From here it’s only three stops to the airport.')),
  yuandongdadao: T('suburb', L('Local', '远东大道很长，车开得很快。', 'Yuǎndōng Dàdào hěn cháng, chē kāi de hěn kuài.', 'Yuandong Avenue is long and the cars go fast.')),
  haitiansanlu: T('suburb', L('Local', '下一站就是浦东国际机场！', 'xià yí zhàn jiù shì Pǔdōng Guójì Jīchǎng!', 'The next stop is Pudong International Airport!')),
  // Line 10
  hailunlu: T('residential', L('Local', '海伦路附近有很多老房子。', 'Hǎilún Lù fùjìn yǒu hěn duō lǎo fángzi.', 'There are lots of old houses around Hailun Road.')),
  sichuanbeilu: T('shopping', L('Local', '四川北路是虹口的商业街。', 'Sìchuān Běi Lù shì Hóngkǒu de shāngyè jiē.', 'North Sichuan Road is Hongkou’s shopping street.')),
  tiantonglu: T('business', L('Local', '天潼路离外滩不远。', 'Tiāntóng Lù lí Wàitān bù yuǎn.', 'Tiantong Road isn’t far from the Bund.')),
  laoximen: T('oldtown', L('Local', '老西门是上海老城的西门。', 'Lǎo Xīmén shì Shànghǎi lǎo chéng de xī mén.', 'Laoximen was the west gate of Shanghai’s old walled city.'), { shops: ['baozipu', 'yaodian', 'mianguan', 'shuiguodian'], doors: ['yaodian'], lane: '108弄' }),
  shanghaitushuguan: T('culture', L('Local', '上海图书馆有很多很多书。', 'Shànghǎi Túshūguǎn yǒu hěn duō hěn duō shū.', 'The Shanghai Library has a huge number of books.'), { building: '上海图书馆' }),
  jiaotongdaxue: T('campus', L('Local', '交通大学是一个很有名的大学。', 'Jiāotōng Dàxué shì yí ge hěn yǒumíng de dàxué.', 'Jiaotong University is a very famous university.'), { building: '交通大学', shops: ['shudian', 'zhongjie', 'naichadian', 'mianguan'] }),
  hongqiaolu: T('residential', L('Local', '虹桥路有三条地铁线：三号线、四号线和十号线。', 'Hóngqiáo Lù yǒu sān tiáo dìtiě xiàn: sān hào xiàn, sì hào xiàn hé shí hào xiàn.', 'Hongqiao Road has three lines: 3, 4 and 10.')),
  songyuanlu: T('villa', L('Local', '宋园路很安静，有很多树。', 'Sòngyuán Lù hěn ānjìng, yǒu hěn duō shù.', 'Songyuan Road is quiet and full of trees.')),
  yililu: T('villa', L('Local', '伊犁路附近住着很多外国人。', 'Yīlí Lù fùjìn zhù zhe hěn duō wàiguó rén.', 'Lots of foreigners live around Yili Road.')),
  shuichenglu: T('residential', L('Local', '水城路附近有很多日本饭馆。', 'Shuǐchéng Lù fùjìn yǒu hěn duō Rìběn fànguǎn.', 'There are lots of Japanese restaurants around Shuicheng Road.')),
  longxilu: T('residential', L('Local', '龙溪路离动物园不远。', 'Lóngxī Lù lí dòngwùyuán bù yuǎn.', 'Longxi Road isn’t far from the zoo.')),
  dongwuyuan: T('park', L('Local', '上海动物园有大熊猫！', 'Shànghǎi Dòngwùyuán yǒu dàxióngmāo!', 'Shanghai Zoo has giant pandas!'), { building: '上海动物园' }),
  hongqiao1: T('transit', L('Local', '虹桥一号航站楼是一个很老的航站楼。', 'Hóngqiáo yī hào hángzhànlóu shì yí ge hěn lǎo de hángzhànlóu.', 'Hongqiao Terminal 1 is a very old terminal.'), { building: '虹桥机场 T1' }),
  // Line 8
  xizangbeilu: T('residential', L('Local', '西藏北路离苏州河很近，走路五分钟就到。', 'Xīzàng Běi Lù lí Sūzhōu Hé hěn jìn, zǒulù wǔ fēnzhōng jiù dào.', 'North Xizang Road is close to Suzhou Creek — five minutes on foot.')),
  zhongxinglu: T('residential', L('Local', '中兴路附近有很多新的小区。', 'Zhōngxīng Lù fùjìn yǒu hěn duō xīn de xiǎoqū.', 'There are lots of new housing compounds around Zhongxing Road.')),
  qufulu: T('residential', L('Local', '曲阜是孔子的家乡，这条路用了它的名字。', 'Qūfù shì Kǒngzǐ de jiāxiāng, zhè tiáo lù yòng le tā de míngzi.', 'Qufu is Confucius’ hometown — this road is named after it.')),
  dashijie: T('culture', L('Local', '大世界一九一七年就开门了，有一百多年的历史。', 'Dàshìjiè yī jiǔ yī qī nián jiù kāimén le, yǒu yìbǎi duō nián de lìshǐ.', 'The Great World opened in 1917 — over a hundred years of history.'), { building: '大世界' }),
  lujiabanglu: T('oldtown', L('Local', '陆家浜路离老城很近，这儿有很多老房子。', 'Lùjiābāng Lù lí lǎo chéng hěn jìn, zhèr yǒu hěn duō lǎo fángzi.', 'Lujiabang Road is close to the old town — lots of old houses here.')),
  xizangnanlu: T('residential', L('Local', '西藏南路离黄浦江很近，晚上可以去江边散步。', 'Xīzàng Nán Lù lí Huángpǔ Jiāng hěn jìn, wǎnshang kěyǐ qù jiāngbiān sànbù.', 'South Xizang Road is near the Huangpu — nice for an evening walk by the river.')),
  zhonghuayishugong: T('culture', L('Local', '中华艺术宫以前是世博会的中国馆。', 'Zhōnghuá Yìshùgōng yǐqián shì Shìbóhuì de Zhōngguó Guǎn.', 'The China Art Museum used to be the China Pavilion at the World Expo.'), { building: '中华艺术宫' }),
  yaohualu: T('suburb', L('Local', '二零一零年，上海办了世博会，就在这儿附近。', 'èr líng yī líng nián, Shànghǎi bàn le Shìbóhuì, jiù zài zhèr fùjìn.', 'In 2010 Shanghai hosted the World Expo — right around here.')),
  // Line 9
  yishanlu: T('business', L('Local', '宜山路站有三条地铁线：三号线、四号线和九号线。', 'Yíshān Lù zhàn yǒu sān tiáo dìtiě xiàn: sān hào xiàn, sì hào xiàn hé jiǔ hào xiàn.', 'Yishan Road has three metro lines: 3, 4 and 9.')),
  zhaojiabanglu: T('residential', L('Local', '肇嘉浜路以前是一条河，后来变成了路。', 'Zhàojiābāng Lù yǐqián shì yì tiáo hé, hòulái biànchéng le lù.', 'Zhaojiabang Road used to be a creek — later it became a road.')),
  jiashanlu: T('villa', L('Local', '嘉善路附近有很多小咖啡店和老房子。', 'Jiāshàn Lù fùjìn yǒu hěn duō xiǎo kāfēidiàn hé lǎo fángzi.', 'Around Jiashan Road there are lots of little cafés and old houses.')),
  dapuqiao: T('shopping', L('Local', '打浦桥附近有田子坊，弄堂里有很多小店。', 'Dǎpǔqiáo fùjìn yǒu Tiánzǐfāng, lòngtáng lǐ yǒu hěn duō xiǎo diàn.', 'Tianzifang is near Dapuqiao — its lanes are full of little shops.')),
  madanglu: T('shopping', L('Local', '马当路离新天地很近，走路十分钟。', 'Mǎdāng Lù lí Xīntiāndì hěn jìn, zǒulù shí fēnzhōng.', 'Madang Road is ten minutes’ walk from Xintiandi.')),
  xiaonanmen: T('oldtown', L('Local', '小南门是上海老城的南门。', 'Xiǎonánmén shì Shànghǎi lǎo chéng de nán mén.', 'Xiaonanmen was the little south gate of Shanghai’s old walled city.')),
  shangchenglu: T('business', L('Local', '商城路在浦东，离陆家嘴很近。', 'Shāngchéng Lù zài Pǔdōng, lí Lùjiāzuǐ hěn jìn.', 'Shangcheng Road is in Pudong, close to Lujiazui.')),
  yanggaozhonglu: T('business', L('Local', '杨高中路附近有很多公司和新楼。', 'Yánggāo Zhōng Lù fùjìn yǒu hěn duō gōngsī hé xīn lóu.', 'Around Middle Yanggao Road there are lots of companies and new towers.')),
  // Line 11
  caoyanglu: T('residential', L('Local', '曹杨新村是上海第一个工人新村，一九五一年建的。', 'Cáoyáng Xīncūn shì Shànghǎi dì-yī ge gōngrén xīncūn, yī jiǔ wǔ yī nián jiàn de.', 'Caoyang New Village was Shanghai’s first workers’ housing estate, built in 1951.')),
  longdelu: T('residential', L('Local', '隆德路离苏州河不远。', 'Lóngdé Lù lí Sūzhōu Hé bù yuǎn.', 'Longde Road isn’t far from Suzhou Creek.')),
  shanghaiyouyongguan: T('park', L('Local', '上海游泳馆在徐家汇的南边，夏天人很多。', 'Shànghǎi Yóuyǒngguǎn zài Xújiāhuì de nánbian, xiàtiān rén hěn duō.', 'The Shanghai Swimming Center is south of Xujiahui — packed in summer.'), { building: '上海游泳馆' }),
  longhua: T('culture', L('Local', '龙华寺是上海最老的寺庙之一。', 'Lónghuá Sì shì Shànghǎi zuì lǎo de sìmiào zhī yī.', 'Longhua Temple is one of Shanghai’s oldest temples.'), { building: '龙华寺' }),
  yunjinlu: T('park', L('Local', '云锦路在黄浦江边，可以看江景，也有很多美术馆。', 'Yúnjǐn Lù zài Huángpǔ Jiāng biān, kěyǐ kàn jiāngjǐng, yě yǒu hěn duō měishùguǎn.', 'Yunjin Road is on the Huangpu — river views and lots of art galleries.'), { building: '西岸 West Bund' }),
  shaanxinanlu: T('villa', L('Local', '陕西南路有很多好吃的饭馆。', 'Shǎnxī Nán Lù yǒu hěn duō hǎochī de fànguǎn.', 'South Shaanxi Road has lots of good restaurants.'), { shops: ['huadian', 'mianbaodian', 'kafeidian', 'fanguan'], doors: ['mianbaodian'] }),
};

// Generated maps exist for every station listed in PROFILES.
export const generatedStations = () => Object.keys(PROFILES).filter((id) => STATIONS[id]?.explore?.gen);

// ------------------------------------------------------- story extensions

const EXTRAS = {};
export function streetExtras(st, fn) {
  EXTRAS[st] = fn;
}
// Spots story maps need to know (e.g. where to come out of a shop).
export const STORY_SPOTS = {};

// ------------------------------------------------------------------ build

function buildStreet(st) {
  const S = STATIONS[st];
  const prof = PROFILES[st];
  const theme = THEMES[prof.theme];
  const rand = mulberry32(hashString(st) * 31 + 7);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const g = createGrid(SW, SH, ',');
  const decals = [];
  const labels = [];
  const props = [];
  const npcs = [];
  const examine = {};
  const layout = { st, theme: prof.theme, segments: [], special: {} };

  // ---- north: buildings (rows 0–4)
  // Shops along the street: the profile's list first, then the theme's pool
  // without repeating a name (unless the pool runs out).
  const shopPool = [...(prof.shops ?? theme.shops)];
  const used = new Set();
  const nextShop = () => {
    let id = shopPool.shift();
    if (!id) {
      const left = theme.shops.filter((x) => !used.has(x));
      const others = Object.keys(SHOPS).filter((x) => !used.has(x) && !['jiudian', 'zhongjie', 'yinhang', 'mianbaodian'].includes(x));
      id = pick(left.length ? left : others);
    }
    used.add(id);
    return id;
  };
  let x = 0;
  let k = 0;
  while (x < SW) {
    const left = SW - x;
    let w = 5 + Math.floor(rand() * 4);
    if (left - w < 5) w = left;
    const kind = prof.shops && k < prof.shops.length ? 'shop' : theme.facade[k % theme.facade.length];
    const seg = { kind, x0: x, x1: x + w - 1 };
    facade(g, seg, theme, nextShop, decals, labels, examine, prof);
    layout.segments.push(seg);
    x += w;
    k++;
  }

  // ---- the street (rows 5–11)
  g.fill(0, 5, SW, 1, '.');
  g.fill(0, 6, SW, 1, 't');
  g.fill(0, 7, SW, 1, 'r');
  g.fill(0, 8, SW, 1, ':');
  g.fill(0, 9, SW, 1, 'r');
  g.fill(17, 7, 3, 3, 'z');
  g.fill(0, 10, SW, 1, 't');
  g.fill(0, 11, SW, 1, '.');
  // lamps & things along the kerbs (clear of doors)
  const doorXs = new Set(layout.segments.filter((s) => s.door != null).map((s) => s.door));
  for (let lx = 3; lx < SW; lx += 8) {
    if (!doorXs.has(lx)) props.push({ type: 'lamp', x: lx, y: 5 });
    props.push({ type: 'lamp', x: Math.min(SW - 1, lx + 4), y: 11 });
  }
  for (let bx = 6; bx < SW - 1; bx += 11) {
    if (!doorXs.has(bx) && !doorXs.has(bx + 1)) props.push({ type: pick(['bike', 'scooter', 'bins', 'planeTree']), x: bx, y: 5, seed: k + bx });
  }
  const road = S.zh.endsWith('路') || S.zh.endsWith('大道') ? S.zh : null;
  props.push({
    type: 'streetSign', x: 9, y: 11,
    labels: [{ text: road ?? (prof.building ?? S.zh), x: 2, y: 2, w: 32, h: 8, color: '#ffffff' }],
    examine: [road ? L('Sign', road, S.py, `${S.en}`) : L('Sign', prof.building ?? S.zh, '', `${S.en}`)],
  });

  // ---- station entrance (south side, facing the neighbourhood)
  g.fill(0, 12, 10, 6, ',');
  g.fill(3, 12, 5, 2, 'M');
  g.str(3, 14, 'mmsmm');
  const lines = S.lines.filter((l) => !LINES[l].separate);
  decals.push(
    { type: 'sign', x: 3.2, y: 12.08, w: 4.6, h: 0.72, bg: '#ffffff', border: P.steelDk },
    { type: 'roundel', x: 3.1, y: 13.05 },
    ...lines.map((l, i) => ({ type: 'sign', x: 6.35 - i * 0.65, y: 13.2, w: 0.55, h: 0.55, bg: LINES[l].color, border: LINES[l].dark })),
  );
  labels.push(
    { text: `${S.zh}站`, x: 3.25, y: 12.1, w: 4.5, h: 0.68, color: '#1c1622' },
    ...lines.map((l, i) => ({ text: LINES[l].num, x: 6.35 - i * 0.65, y: 13.2, w: 0.55, h: 0.55, color: '#ffffff' })),
  );
  props.push({ type: 'metroTotem', x: 1, y: 13, examine: [L('Sign', `地铁 · ${S.zh}站`, `dìtiě · ${S.py} zhàn`, `Metro · ${S.en} Station`)] });
  props.push({ type: 'bikeRack', x: 6, y: 17, label: 'Ride', use: rackUse });

  // ---- south: the neighbourhood (rows 12–27, x ≥ 10)
  const ctx = { g, rand, pick, props, npcs, decals, labels, examine, prof, S, layout, theme };
  SOUTH[prof.theme](ctx);

  // ---- people
  const spots = layout.spots ?? [];
  const pool = [...theme.npcs];
  const n = Math.min(spots.length, 2 + Math.floor(rand() * 2));
  for (let i = 0; i < n; i++) {
    const [char, line] = pool.splice(Math.floor(rand() * pool.length), 1)[0];
    const [sx, sy, wander] = spots[i];
    npcs.push({ id: `p${i}`, char, x: sx, y: sy, dir: pick(['down', 'left', 'right']), name: line.speaker, wander: wander ?? 0, lines: [line] });
  }
  // the local who knows something about the place
  npcs.push({
    id: 'local', char: pick(['granny', 'commuter2', 'uncle', 'auntie2', 'student']), x: 13, y: 11, dir: 'left', name: 'Local',
    lines: [prof.fact],
  });
  // street life
  npcs.push({ id: 'walker', char: pick(['commuter', 'tourist3', 'courier', 'businesswoman']), x: 26, y: 6, dir: 'left', name: 'Passer-by', wander: 3, lines: [L('Passer-by', '你好！今天人很多。', 'nǐ hǎo! jīntiān rén hěn duō.', 'Hi! Lots of people out today.')] });

  const def = {
    id: streetId(st),
    station: null,
    name: { zh: S.zh, py: S.py, en: `${S.en} · ${theme.en}` },
    music: theme.music,
    ambient: 'day',
    grid: g.toStrings(),
    spawn: { x: STREET_SPAWN.x, y: STREET_SPAWN.y, dir: 'down' },
    decals,
    labels,
    props,
    npcs,
    pigeons: layout.pigeons ?? [[12, 6], [30, 11], [22, 5]],
    warps: [{ x: 5, y: 14, script: (api, w) => enterStation(api, w, st) }],
    examine,
    examineTiles: {
      M: [L('Sign', `${S.zh}站`, `${S.py} zhàn`, `${S.en} Station`)],
      m: [L('Sign', `${S.zh}站`, `${S.py} zhàn`, `${S.en} Station`)],
      Γ: [{ text: 'A block of flats: white tiles, air-conditioners and laundry drying at the windows.' }],
      R: [{ text: 'Grey tiled roofs.' }],
      U: [{ text: 'Flat rooftops with water tanks.' }],
      Ψ: [{ text: 'Glass and steel — office floors all the way up.' }],
      w: [{ text: 'The water is calm and green.' }],
    },
    layout,
  };
  const ex = EXTRAS[st]?.(layout, def);
  if (ex) mergeExtras(def, ex);
  return def;
}

function mergeExtras(def, ex) {
  for (const k of ['npcs', 'props', 'warps', 'labels', 'decals', 'fx']) {
    if (!ex[k]) continue;
    const ids = new Set(ex[k].map((e) => e.id).filter(Boolean));
    def[k] = [...(def[k] ?? []).filter((e) => !e.id || !ids.has(e.id)), ...ex[k]];
  }
  if (ex.removeNpcs) def.npcs = def.npcs.filter((n) => !ex.removeNpcs.includes(n.id));
  if (ex.examine) Object.assign(def.examine, ex.examine);
  if (ex.tiles) for (const [x, y, ch] of ex.tiles) def.grid[y] = def.grid[y].slice(0, x) + ch + def.grid[y].slice(x + 1);
  for (const k of ['onEnter', 'update', 'music', 'ambient', 'name']) if (ex[k]) def[k] = ex[k];
}

// ------------------------------------------------------- facade segments

function shopSign(seg, shop, decals, labels, y = 3.12) {
  const w = seg.x1 - seg.x0 + 1;
  decals.push({ type: 'sign', x: seg.x0 + 0.3, y, w: w - 0.6, h: 0.6, bg: shop.color, border: P.ink });
  labels.push({ text: shop.zh, x: seg.x0 + 0.3, y, w: w - 0.6, h: 0.6, color: '#ffffff' });
}

function facade(g, seg, theme, nextShop, decals, labels, examine, prof) {
  const { x0, x1 } = seg;
  const w = x1 - x0 + 1;
  const mid = x0 + Math.floor(w / 2);
  const look = (lines) => {
    for (let x = x0; x <= x1; x++) examine[`${x},4`] = lines;
  };
  switch (seg.kind) {
    case 'shop': {
      const id = nextShop();
      const shop = SHOPS[id];
      seg.shop = id;
      g.fill(x0, 0, w, 3, theme.upper);
      g.fill(x0, 3, w, 1, 'v');
      g.fill(x0, 4, w, 1, 'V');
      shopSign(seg, shop, decals, labels);
      decals.push({ type: 'awning', x: x0 + 0.2, y: 3.75, w: w - 0.4, colors: [shop.color, '#f1ece2'] });
      if (prof.doors?.includes(id)) {
        g.set(mid, 4, 'E');
        seg.door = mid;
      }
      look([L('Sign', shop.zh, '', shop.en), L(shop.en, ...shop.say)]);
      break;
    }
    case 'apartment':
      g.fill(x0, 0, w, 5, 'Γ');
      look([{ text: 'A block of flats. The entrance is round the back, through the compound.' }]);
      break;
    case 'shikumen':
      g.fill(x0, 0, w, 3, 'R');
      for (let x = x0; x <= x1; x++) {
        const door = (x - x0) % 4 === 2;
        g.set(x, 3, door ? 'd' : (x % 3 === 1 ? 'W' : 'b'));
        g.set(x, 4, door ? 'D' : (x % 3 === 0 ? 'W' : 'b'));
      }
      look([{ text: 'Stone-gate lane houses (石库门). Black lacquered doors, brass knockers.' }]);
      break;
    case 'noodle': {
      const id = nextShop();
      const shop = SHOPS[id];
      seg.shop = id;
      g.fill(x0, 0, w, 3, 'Q');
      for (let x = x0; x <= x1; x++) {
        g.set(x, 3, x % 3 === 1 ? 'y' : 'n');
        g.set(x, 4, x === mid ? 'N' : x % 3 === 1 ? 'y' : 'n');
      }
      shopSign(seg, shop, decals, labels, 2.4);
      decals.push({ type: 'lantern', x: x0 + 0.4, y: 2.95 }, { type: 'lantern', x: x1 + 0.2, y: 2.95 });
      look([L('Sign', shop.zh, '', shop.en), L(shop.en, ...shop.say)]);
      break;
    }
    case 'cafe': {
      g.fill(x0, 0, w, 3, 'U');
      g.fill(x0, 3, w, 1, 'c');
      for (let x = x0; x <= x1; x++) g.set(x, 4, (x - x0) % 3 === 0 ? 'c' : 'L');
      const shop = SHOPS.kafeidian;
      shopSign(seg, shop, decals, labels, 3.1);
      look([L('Sign', '咖啡店', 'kāfēidiàn', 'Café'), L('Café', ...shop.say)]);
      break;
    }
    case 'bank': {
      g.fill(x0, 0, w, 3, 'U');
      g.fill(x0, 3, w, 2, 'j');
      g.set(mid, 4, '1');
      const shop = SHOPS.yinhang;
      shopSign(seg, shop, decals, labels, 3.1);
      look([L('Sign', '银行', 'yínháng', 'Bank'), L('Bank', ...shop.say)]);
      break;
    }
    case 'villa':
      g.fill(x0, 0, w, 3, 'Q');
      for (let x = x0; x <= x1; x++) {
        g.set(x, 3, x % 2 ? 'B' : 'A');
        g.set(x, 4, x === mid ? 'D' : x % 2 ? 'B' : 'A');
      }
      look([{ text: 'A red-brick villa from the 1930s, with tall shuttered windows.' }]);
      break;
    case 'office':
    default:
      g.fill(x0, 0, w, 3, 'U');
      g.fill(x0, 3, w, 2, 'Ψ');
      look([{ text: 'An office building. People in lanyards hurry in and out.' }]);
  }
}

// ------------------------------------------------------- neighbourhoods
// Each builder fills x 10–39 / rows 12–27 (and may use x 0–9 below row 17),
// adds props, and lists layout.spots = [[x, y, wander]] for passers-by.

const SOUTH = {
  residential(c) {
    const { g, props, labels, layout, prof, pick } = c;
    g.fill(10, 12, 30, 16, ',');
    // compound wall (hedge) with the gate facing the street
    g.fill(11, 13, 28, 1, 'h');
    g.fill(11, 27, 28, 1, 'h');
    g.fill(11, 13, 1, 15, 'h');
    g.fill(38, 13, 1, 15, 'h');
    g.fill(12, 14, 26, 13, 'g');
    g.set(24, 13, 'λ').set(25, 13, 'λ');
    g.fill(12, 14, 26, 1, 'λ');
    g.fill(13, 15, 9, 4, 'Γ');
    g.fill(28, 15, 9, 4, 'Γ');
    g.fill(12, 19, 26, 1, 'λ');
    g.fill(24, 14, 2, 13, 'λ');
    const name = prof.compound ?? pick(['幸福小区', '阳光花园', '新华小区', '和平新村', '春天花园', '光明小区']);
    layout.special.compound = { name, gate: { x: 24, y: 13 }, doorA: { x: 17, y: 18 }, doorB: { x: 32, y: 18 } };
    props.push({ type: 'compoundGate', x: 23, y: 13, labels: [{ text: name, x: 16, y: 1, w: 32, h: 7, color: '#fbe7a8' }], examine: [L('Sign', name, '', 'The compound’s name, in gold on the gate.')] });
    labels.push({ text: '1号楼', x: 13.3, y: 15.15, w: 1.8, h: 0.5, color: '#2f5a4a' }, { text: '2号楼', x: 28.3, y: 15.15, w: 1.8, h: 0.5, color: '#2f5a4a' });
    props.push(
      { type: 'pingpong', x: 14, y: 22 }, { type: 'exerciseBars', x: 18, y: 22 },
      { type: 'planeTree', x: 13, y: 25, seed: 1 }, { type: 'planeTree', x: 22, y: 25, seed: 2 },
      { type: 'bench', x: 16, y: 25 },
      { type: 'laundry', x: 27, y: 22, seed: 1 }, { type: 'laundry', x: 32, y: 22, seed: 2 },
      { type: 'scooter', x: 33, y: 20, seed: 0 }, { type: 'scooter', x: 34, y: 20, seed: 1 }, { type: 'scooter', x: 35, y: 20, seed: 2 },
      { type: 'planeTree', x: 36, y: 25, seed: 3 }, { type: 'bench', x: 29, y: 25 },
      { type: 'snackCart', x: 1, y: 20 }, { type: 'bench', x: 6, y: 22 },
      { type: 'bike', x: 1, y: 25, seed: 0 }, { type: 'bike', x: 2, y: 25, seed: 1 }, { type: 'planeTree', x: 8, y: 26, seed: 0 },
    );
    layout.spots = [[20, 20, 2], [30, 24, 1], [5, 24, 2], [15, 16 + 4, 1]];
  },

  shopping(c) {
    const { g, props, decals, labels, prof, S, layout } = c;
    g.fill(10, 12, 30, 16, ',');
    g.fill(12, 12, 26, 3, 'U');
    g.fill(12, 15, 26, 2, 'Ψ');
    const mall = prof.building ?? `${S.zh}广场`;
    decals.push({ type: 'sign', x: 18.2, y: 14.1, w: 13.6, h: 0.8, bg: '#1c1622', border: P.gold });
    labels.push({ text: mall, x: 18.2, y: 14.1, w: 13.6, h: 0.8, color: '#ffd76a' });
    g.fill(23, 20, 5, 4, 'o');
    g.fill(24, 21, 3, 2, 'w');
    c.layout.fx = [{ type: 'fountain', x: 25, y: 22 }];
    props.push(
      ...[13, 17, 32, 36].map((x, i) => ({ type: 'planter', x, y: 18, seed: i })),
      { type: 'bench', x: 14, y: 22 }, { type: 'bench', x: 33, y: 22 },
      { type: 'snackCart', x: 18, y: 25, seed: 1 }, { type: 'magnolia', x: 30, y: 25, seed: 2 }, { type: 'magnolia', x: 12, y: 26, seed: 0 },
      { type: 'bench', x: 6, y: 22 }, { type: 'bike', x: 1, y: 24 }, { type: 'bike', x: 2, y: 24, seed: 1 },
    );
    layout.special.mall = mall;
    layout.spots = [[20, 19, 2], [30, 20, 2], [26, 25, 2], [5, 19, 1]];
  },

  business(c) {
    const { g, props, decals, labels, prof, S, layout } = c;
    g.fill(10, 12, 30, 16, ',');
    g.fill(12, 12, 11, 3, 'U');
    g.fill(12, 15, 11, 2, 'Ψ');
    g.fill(27, 12, 11, 3, 'U');
    g.fill(27, 15, 11, 2, 'Ψ');
    g.fill(12, 24, 26, 2, 'g');
    if (prof.building) {
      decals.push({ type: 'sign', x: 27.4, y: 14.1, w: 10.2, h: 0.8, bg: '#1c1622', border: P.steelHi });
      labels.push({ text: prof.building, x: 27.4, y: 14.1, w: 10.2, h: 0.8, color: '#ffffff' });
    } else {
      decals.push({ type: 'sign', x: 12.4, y: 14.1, w: 10.2, h: 0.8, bg: '#1c1622', border: P.steelHi });
      labels.push({ text: `${S.zh}大厦`, x: 12.4, y: 14.1, w: 10.2, h: 0.8, color: '#ffffff' });
    }
    props.push(
      { type: 'glassTower', x: 23, y: 16, seed: 1 },
      ...[13, 18, 29, 34].map((x, i) => ({ type: 'planter', x, y: 18, seed: i })),
      { type: 'planeTree', x: 14, y: 25, seed: 1 }, { type: 'planeTree', x: 22, y: 25, seed: 2 }, { type: 'planeTree', x: 30, y: 25, seed: 3 },
      { type: 'bench', x: 17, y: 21 }, { type: 'bench', x: 31, y: 21 },
      { type: 'coffeeCart', x: 2, y: 20 }, { type: 'bench', x: 6, y: 24 },
    );
    layout.spots = [[20, 20, 2], [28, 22, 2], [36, 20, 1], [8, 19, 1]];
  },

  park(c) {
    const { g, props, decals, labels, prof, S, layout } = c;
    g.fill(10, 12, 30, 16, 'g');
    g.fill(10, 13, 30, 1, 'h');
    g.fill(10, 13, 1, 15, 'h');
    g.fill(39, 13, 1, 15, 'h');
    g.fill(23, 12, 3, 2, ',');
    g.fill(23, 14, 3, 13, ',');
    g.fill(11, 18, 28, 2, ',');
    g.fill(28, 21, 9, 6, 'o');
    g.fill(29, 22, 7, 4, 'w');
    const park = prof.building ?? `${S.zh}公园`;
    props.push(
      { type: 'gatePillar', x: 22, y: 13 }, { type: 'gatePillar', x: 26, y: 13 },
      { type: 'pavilion', x: 13, y: 25, examine: [{ text: 'A pavilion where the old men play cards in the shade.' }] },
      { type: 'planeTree', x: 12, y: 16, seed: 1 }, { type: 'planeTree', x: 19, y: 16, seed: 2 }, { type: 'magnolia', x: 31, y: 16, seed: 0 }, { type: 'planeTree', x: 36, y: 16, seed: 3 },
      { type: 'bench', x: 19, y: 21 }, { type: 'bench', x: 26, y: 21 },
      { type: 'magnolia', x: 21, y: 26, seed: 2 },
      { type: 'bench', x: 6, y: 22 }, { type: 'planeTree', x: 2, y: 26, seed: 1 },
    );
    decals.push({ type: 'sign', x: 21.6, y: 11.9, w: 5.8, h: 0.62, bg: '#2f5d4a', border: P.gold });
    labels.push({ text: park, x: 21.6, y: 11.9, w: 5.8, h: 0.62, color: '#fbe7a8' });
    layout.special.park = park;
    layout.spots = [[24, 16, 1], [16, 19, 2], [33, 19, 2], [5, 20, 2]];
    // square dancers on the plaza
    c.npcs.push(
      { id: 'dance1', char: 'dancer', x: 30, y: 18, dir: 'down', name: 'Auntie', dance: true, phase: 0, lines: [L('Auntie', '一起跳吧！', 'yìqǐ tiào ba!', 'Come dance with us!')] },
      { id: 'dance2', char: 'dancer2', x: 32, y: 18, dir: 'down', name: 'Auntie', dance: true, phase: 0.2, lines: [L('Auntie', '我们每天晚上都跳舞。', 'wǒmen měitiān wǎnshang dōu tiàowǔ.', 'We dance here every evening.')] },
    );
  },

  campus(c) {
    const { g, props, decals, labels, prof, S, layout } = c;
    g.fill(10, 12, 30, 16, 'g');
    g.fill(10, 13, 12, 1, 'h');
    g.fill(27, 13, 13, 1, 'h');
    g.fill(22, 12, 5, 16, ',');
    g.fill(11, 20, 28, 2, ',');
    g.fill(12, 14, 9, 3, 'Q');
    for (let x = 12; x <= 20; x++) g.set(x, 17, x % 2 ? 'B' : 'A').set(x, 18, x === 16 ? 'D' : x % 2 ? 'B' : 'A');
    g.fill(29, 14, 9, 3, 'Q');
    for (let x = 29; x <= 37; x++) g.set(x, 17, x % 2 ? 'B' : 'A').set(x, 18, x === 33 ? 'D' : x % 2 ? 'B' : 'A');
    const uni = prof.building ?? `${S.zh}大学`;
    props.push(
      { type: 'gatePillar', x: 21, y: 13 }, { type: 'gatePillar', x: 27, y: 13 },
      ...[11, 12, 13, 14].map((x, i) => ({ type: 'bike', x, y: 22, seed: i })),
      ...[33, 34, 35].map((x, i) => ({ type: 'scooter', x, y: 22, seed: i })),
      { type: 'planeTree', x: 12, y: 26, seed: 1 }, { type: 'planeTree', x: 20, y: 26, seed: 2 }, { type: 'planeTree', x: 30, y: 26, seed: 3 }, { type: 'planeTree', x: 37, y: 26, seed: 0 },
      { type: 'bench', x: 16, y: 24 }, { type: 'bench', x: 31, y: 24 },
      { type: 'bench', x: 6, y: 22 },
    );
    decals.push({ type: 'sign', x: 21.1, y: 11.9, w: 6.8, h: 0.65, bg: '#9f2b2f', border: P.gold });
    labels.push({ text: uni, x: 21.1, y: 11.9, w: 6.8, h: 0.65, color: '#fbe7a8' });
    labels.push({ text: '图书馆', x: 12.3, y: 17.1, w: 2.4, h: 0.5, color: '#fbe7a8' }, { text: '教学楼', x: 29.3, y: 17.1, w: 2.4, h: 0.5, color: '#fbe7a8' });
    layout.special.campus = uni;
    layout.spots = [[24, 18, 2], [17, 21, 2], [32, 21, 2], [5, 20, 1]];
  },

  culture(c) {
    const { g, props, decals, labels, prof, S, layout } = c;
    g.fill(10, 12, 30, 16, ',');
    g.fill(12, 12, 26, 3, 'U');
    g.fill(12, 15, 26, 3, 'j');
    g.set(24, 17, '1').set(25, 17, '1');
    const name = prof.building ?? `${S.zh}博物馆`;
    decals.push({ type: 'sign', x: 17.2, y: 15.15, w: 15.6, h: 0.85, bg: '#2f3f66', border: P.gold });
    labels.push({ text: name, x: 17.2, y: 15.15, w: 15.6, h: 0.85, color: '#ffd76a' });
    props.push(
      ...[14, 19, 30, 35].map((x, i) => ({ type: 'planter', x, y: 19, seed: i })),
      { type: 'lion', x: 22, y: 18 }, { type: 'lion', x: 27, y: 18, seed: 1 },
      { type: 'magnolia', x: 13, y: 24, seed: 1 }, { type: 'magnolia', x: 36, y: 24, seed: 2 },
      { type: 'bench', x: 17, y: 23 }, { type: 'bench', x: 30, y: 23 },
      { type: 'bench', x: 6, y: 22 }, { type: 'planeTree', x: 2, y: 26, seed: 2 },
    );
    layout.special.building = { name, door: { x: 24, y: 17 } };
    layout.spots = [[24, 21, 2], [20, 25, 2], [33, 26, 2], [5, 19, 1]];
  },

  oldtown(c) {
    const { g, props, labels, decals, prof, layout } = c;
    g.fill(10, 12, 30, 16, '3');
    // lane houses facing into the lane square, with a stone gate in the middle
    g.fill(10, 12, 30, 2, 'R');
    for (let x = 10; x < 40; x++) {
      const door = x % 5 === 2;
      g.set(x, 14, door ? 'd' : x % 3 === 1 ? 'W' : 'b');
      g.set(x, 15, door ? 'D' : x % 3 === 0 ? 'W' : 'b');
    }
    g.fill(22, 12, 3, 4, '3');
    const lane = prof.lane ?? `${Math.floor(c.rand() * 300 + 20)}弄`;
    props.push({ type: 'laneGate', x: 22, y: 15, labels: [{ text: lane, x: 12, y: 5, w: 24, h: 8, color: '#f2c14e' }], examine: [L('Sign', lane, `${lane.replace('弄', '')} nòng`, `Lane ${lane.replace('弄', '')} — an old 弄堂 (lane) entrance.`)] });
    // lane life
    props.push(
      { type: 'laundry', x: 12, y: 18, seed: 0 }, { type: 'laundry', x: 30, y: 18, seed: 2 },
      { type: 'mahjongTable', x: 17, y: 22 }, { type: 'stool', x: 16, y: 22 }, { type: 'stool', x: 19, y: 22 },
      { type: 'birdcage', x: 27, y: 22 }, { type: 'bike', x: 35, y: 24, seed: 1 }, { type: 'scooter', x: 36, y: 24, seed: 2 },
      { type: 'planter', x: 11, y: 26 }, { type: 'planter', x: 38, y: 26, seed: 1 },
      { type: 'snackCart', x: 1, y: 20, seed: 1 }, { type: 'bench', x: 6, y: 22 },
    );
    layout.special.lane = { name: lane, gate: { x: 23, y: 15 } };
    layout.spots = [[24, 19, 2], [33, 21, 2], [14, 25, 1], [5, 24, 1]];
    void labels;
    void decals;
  },

  villa(c) {
    const { g, props, layout } = c;
    g.fill(10, 12, 30, 16, 'g');
    g.fill(10, 12, 30, 1, 'h');
    g.fill(10, 12, 1, 16, 'h');
    g.fill(22, 12, 3, 16, ',');
    g.fill(12, 14, 9, 3, 'Q');
    for (let x = 12; x <= 20; x++) g.set(x, 17, x % 2 ? 'B' : 'A').set(x, 18, x === 16 ? 'D' : x % 2 ? 'B' : 'A');
    g.fill(26, 13, 12, 2, 'U');
    g.fill(26, 15, 12, 1, 'c');
    for (let x = 26; x <= 37; x++) g.set(x, 16, (x - 26) % 3 === 0 ? 'c' : 'L');
    g.fill(25, 17, 14, 5, ',');
    props.push(
      { type: 'parasolTable', x: 27, y: 19, seed: 0 }, { type: 'parasolTable', x: 31, y: 19, seed: 1 }, { type: 'parasolTable', x: 35, y: 19, seed: 0 },
      { type: 'planeTree', x: 12, y: 22, seed: 1 }, { type: 'planeTree', x: 18, y: 25, seed: 2 }, { type: 'magnolia', x: 15, y: 20, seed: 1 },
      { type: 'planeTree', x: 28, y: 25, seed: 3 }, { type: 'planeTree', x: 35, y: 25, seed: 0 },
      { type: 'bench', x: 6, y: 22 }, { type: 'bike', x: 1, y: 24 },
    );
    c.decals.push({ type: 'awning', x: 26.2, y: 15.7, w: 11.6, colors: ['#2f5d4a', '#f1ece2'] });
    layout.spots = [[23, 20, 2], [30, 22, 2], [16, 24, 1], [5, 20, 1]];
  },

  transit(c) {
    const { g, props, decals, labels, prof, S, layout } = c;
    g.fill(10, 12, 30, 16, ',');
    g.fill(10, 12, 30, 3, 'U');
    g.fill(10, 15, 30, 3, 'j');
    for (const x of [16, 17, 24, 25, 32, 33]) g.set(x, 17, '1');
    const name = prof.building ?? `${S.zh}站`;
    decals.push({ type: 'sign', x: 17.2, y: 15.12, w: 15.6, h: 0.9, bg: '#1c3f6a', border: P.steelHi });
    labels.push({ text: name, x: 17.2, y: 15.12, w: 15.6, h: 0.9, color: '#ffffff' });
    props.push(
      ...[14, 15, 20, 21, 28, 29, 36, 37].map((x) => ({ type: 'queuePost', x, y: 19 })),
      { type: 'rowSeats', x: 12, y: 23 }, { type: 'rowSeats', x: 30, y: 23 },
      { type: 'trolley', x: 18, y: 25 }, { type: 'suitcase', x: 19, y: 25, seed: 1 }, { type: 'suitcase', x: 34, y: 26, seed: 2 },
      { type: 'planter', x: 24, y: 23 }, { type: 'planter', x: 26, y: 23, seed: 1 },
      { type: 'bench', x: 6, y: 22 },
    );
    layout.spots = [[22, 20, 2], [27, 25, 2], [33, 21, 2], [5, 20, 1]];
  },

  suburb(c) {
    const { g, props, layout } = c;
    g.fill(10, 12, 30, 16, 'g');
    g.fill(12, 12, 9, 4, 'Γ');
    g.fill(10, 16, 30, 3, ',');
    g.fill(22, 12, 16, 4, ',');
    // a canal along the south edge
    g.fill(0, 22, 40, 1, 'o');
    g.fill(0, 23, 40, 5, 'w');
    props.push(
      { type: 'fruitStall', x: 24, y: 14 }, { type: 'snackCart', x: 30, y: 14, seed: 1 },
      { type: 'scooter', x: 34, y: 13, seed: 0 }, { type: 'scooter', x: 35, y: 13, seed: 1 },
      { type: 'planeTree', x: 13, y: 20, seed: 1 }, { type: 'planeTree', x: 20, y: 20, seed: 2 }, { type: 'planeTree', x: 33, y: 20, seed: 3 },
      { type: 'bench', x: 26, y: 20 },
      { type: 'bench', x: 6, y: 20 },
    );
    layout.spots = [[18, 17, 2], [28, 17, 2], [36, 17, 1], [5, 18, 1]];
  },
};

// All generated street maps.
export function streetMaps() {
  return generatedStations().map((st) => {
    const def = buildStreet(st);
    if (def.layout.fx) def.fx = def.layout.fx;
    return def;
  });
}
