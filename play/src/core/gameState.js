// The single serialisable game state object + quest definitions.

import { SAVE_VERSION, START_MONEY, DEFAULT_WORLD_ZOOM } from '../config.js';
import { STATIONS, LINES } from '../metro/network.js';
import { SIDE_QUESTS, sideFlag } from '../story/sideQuests.js';
import { legacyProfile } from '../story/profile.js';

// profile: { name, country, look } from the character screen. A new trip
// starts just outside customs at Pudong Arrivals, where your travel guide
// is waiting (arrivals.js).
export function newGameState(profile = null) {
  return {
    version: SAVE_VERSION,
    profile: profile ?? { name: '', country: 'deguo', look: 'b1' },
    mapId: 'arrivals',
    x: 14, // null → the map's default spawn
    y: 3,
    dir: 'down',
    flags: {},
    items: {},
    money: START_MONEY,
    card: null, // 交通卡 { balance } once 小李 hands it over
    cats: null, // your kittens, once adopted (story/cats.js)
    trip: null, // planned metro trip { dest }
    ride: null, // current train ride (see metroStations.js)
    lexicon: {},
    settings: {
      pinyin: true,
      music: 0.5,
      sfx: 0.8,
      voiceRate: 0.8,
      speakTiles: true,
      zoom: DEFAULT_WORLD_ZOOM,
      touch: 'auto', // on-screen controls: 'auto' (touch screens) | 'on' | 'off'
      uiSize: 'auto', // menus & conversations: 'auto' (small on phones) | 'large' | 'medium' | 'small'
    },
    stats: { playTime: 0, tasks: {} },
    createdAt: new Date().toISOString(),
  };
}

// Fill in any keys added after a save was written.
export function migrateState(saved) {
  const fresh = newGameState();
  const s = {
    ...fresh,
    ...saved,
    settings: { ...fresh.settings, ...(saved.settings ?? {}) },
    stats: { ...fresh.stats, ...(saved.stats ?? {}) },
    flags: saved.flags ?? {},
    items: saved.items ?? {},
    lexicon: saved.lexicon ?? {},
  };
  // Saves from before the character screen began in 人民广场: they keep the
  // old hero and skip the airport welcome.
  if (!saved.profile) {
    s.profile = legacyProfile(s.flags);
    s.flags.arrived = true;
  }
  // Saves from before the walkable metro: 小李 has handed over the card.
  if (s.flags.metFriend && !s.flags.transitCard) {
    s.flags.transitCard = true;
    s.card ??= { balance: 50 };
  }
  // Saves from before the 丽丽 & 爷爷 quests: if the story has moved past
  // the first evening, the second morning has happened too.
  if (s.flags.stage2 && !s.flags.day2) s.flags.day2 = true;
  // …and 小李 got home and fed you long ago (that walk can't happen any more).
  if (s.flags.stage2 && !s.flags.xlHome) {
    for (const k of ['xlAtJiangsu', 'xlGate', 'xlHome', 'liDinner']) s.flags[k] = true;
  }
  return s;
}

// Seven quests per HSK level, around three people: 小李 (your Shanghainese
// friend), 丽丽 (your friend from France, new in town) and 爷爷 (your
// grandpa, in an old lane house in 老西门). Steps are derived from flags, so
// quests need no state of their own. `required` quests make up the chapter:
// when all of a level's required quests are done, its stage is complete.
const Q = (level, id, who, title, steps, extra = {}) => ({ level, id, who, title, steps: steps.map(([text, flag]) => ({ text, done: typeof flag === 'function' ? flag : (s) => Boolean(s.flags[flag]) })), required: !extra.optional, ...extra });

export const WHO = {
  xiaoli: { zh: '小李', icon: '🧑' },
  lili: { zh: '丽丽', icon: '👩' },
  yeye: { zh: '爷爷', icon: '👴' },
  you: { zh: '你', icon: '🎒' },
  cats: { zh: '小猫', icon: '🐱' },
};

export const QUESTS = [
  // ------------------------------------------------------------ HSK 1
  Q(1, 'h1_arrive', 'you', 'Welcome to Shanghai!', [
    ['Find your travel guide 张导游 at Pudong Arrivals — look for your name sign', 'arrived'],
  ]),
  Q(1, 'h1_metro', 'xiaoli', 'Your first ride on Line 2', [
    ['Read 小李’s message (📱 → 消息 Messages)', 'readMessage'],
    ['Find the Metro entrance 人民广场站', 'enteredStation'],
    ['Buy a Line 2 ticket at the 服务中心 counter', 'hasTicket'],
    ['Board Line 2 toward 陆家嘴', 'rodeTrain'],
  ], { unlock: 'arrived' }),
  Q(1, 'h1_meet', 'xiaoli', 'Meet 小李 at the Pearl Tower', [
    ['Find 小李 by the 东方明珠 tower in 陆家嘴', 'metFriend'],
  ], { unlock: 'arrived' }),
  Q(1, 'h1_apples', 'xiaoli', 'Apples for a friend', [
    ['Buy 两个苹果 (two apples) at the fruit stall in 人民广场', 'boughtApples'],
  ], { optional: true, unlock: 'arrived' }),
  Q(1, 'h1_home', 'xiaoli', 'Walk 小李 home', [
    ['Ride Line 2 with 小李 to 江苏路 — he’s limping, he’ll follow you', 'xlAtJiangsu'],
    ['Talk your way past the 保安 at 小李’s compound (长宁花园)', 'xlGate'],
    ['Walk 小李 to his door: Building 1 (1号楼)', 'xlHome'],
  ], { unlock: 'metFriend' }),
  Q(1, 'h1_dinner', 'xiaoli', 'Dinner with the 李 family', [
    ['Have dinner with 小李 and his mum, 李妈妈', 'liDinner'],
  ], { unlock: 'xlHome' }),
  Q(1, 'h1_lili', 'lili', 'Welcome to Shanghai, 丽丽!', [
    ['Take Line 2 to the end of the line: 浦东国际机场', 'atArrivals'],
    ['Find 丽丽 at International Arrivals (国际到达)', 'metLili'],
    ['Bring 丽丽 to her hotel on 南京西路 (梧桐酒店) — she’ll follow you', 'liliHotel'],
  ], { unlock: 'day2' }),
  Q(1, 'h1_yeye', 'yeye', 'Visit 爷爷 in his lane', [
    ['Take Line 10 to 老西门 and find 爷爷’s lane: 108弄', 'atLane'],
    ['Knock at No. 5 — 爷爷’s house', 'metYeye'],
    ['Listen to 爷爷’s stories about old Shanghai', 'heardStory'],
  ], { unlock: 'day2' }),

  // ------------------------------------------------------------ HSK 2
  Q(2, 'h2_directions', 'xiaoli', 'Where’s the restaurant?', [
    ['Meet 小李 at the 新天地站 exit', 's2Met'],
    ['Ask a local where the 饭馆 (restaurant) is', 'knowsRestaurant'],
  ], { stage: 2 }),
  Q(2, 'h2_lunch', 'xiaoli', 'Lunch for two', [
    ['Find the 饭馆 and order lunch with 小李', 'hadLunch'],
  ], { stage: 2 }),
  Q(2, 'h2_ball', 'xiaoli', 'Hoops in 复兴公园', [
    ['Play basketball in 复兴公园 (south, across 复兴中路)', 'playedBall'],
    ['Celebrate with 小李 in the park', 'stage2Done'],
  ], { stage: 2 }),
  Q(2, 'h2_coffee', 'you', 'Coffee break', [
    ['Order a small iced coffee at the café cart on 太仓路', 'gotCoffee'],
  ], { stage: 2, optional: true }),
  Q(2, 'h2_lili', 'lili', '丽丽 is lost!', [
    ['Call 丽丽 back — she’s lost (📱 → 消息 → 丽丽 → 📞)', 'liliCalled'],
    ['Find 丽丽 next to the library: 上海图书馆 (Line 10)', 'liliFound'],
  ], { stage: 2, unlock: 'metLili' }),
  Q(2, 'h2_yeye', 'yeye', 'Medicine for 爷爷', [
    ['Visit 爷爷 in 108弄 (老西门) — he’s not feeling well', 'yeyeSick'],
    ['Buy cold medicine at the 药店 on 老西门’s main road', 'gotMedicine'],
    ['Bring the medicine back to 爷爷', 'yeyeBetter'],
  ], { stage: 2, unlock: 'metYeye' }),
  // optional side quests: 小李's birthday, and a day with 爷爷
  Q(2, 'h2_gift', 'lili', 'A present for 小李', [
    ['Meet 丽丽 outside the clothes shop (服装) on 南京东路 (Lines 2/10)', 'giftMet'],
    ['Buy 小李’s birthday present in the boutique', 'boughtGift'],
  ], { stage: 2, unlock: 'liliFound', optional: true }),
  Q(2, 'h2_cake', 'lili', 'The birthday cake', [
    ['Order a birthday cake at the 面包店 on 陕西南路 (Lines 1/10)', 'gotCake'],
  ], { stage: 2, unlock: 'boughtGift', optional: true }),
  Q(2, 'h2_taxi', 'lili', 'Taxi!', [
    ['The cake won’t survive the metro — take the taxi (出租车) on 陕西南路 to 小李’s', 'tookTaxi'],
  ], { stage: 2, unlock: 'gotCake', optional: true }),
  Q(2, 'h2_party', 'xiaoli', '生日快乐，小李！', [
    ['Bring the cake to 小李’s flat: 长宁花园, 1号楼 (江苏路)', 'atParty'],
    ['Surprise 小李 with 丽丽 and 李妈妈', 'xlBirthday'],
  ], { stage: 2, unlock: 'tookTaxi', optional: true }),
  Q(2, 'h2_market', 'yeye', 'Market day with 爷爷', [
    ['Visit 爷爷 — he’s better and wants to cook for you', 'yeyeMarket'],
    ['Take 爷爷 to the wet market (菜场) in 老西门’s lane square: 西红柿 and 鸡蛋', 'boughtGroceries'],
    ['Cook 西红柿炒鸡蛋 with 爷爷 at home', 'yeyeCooked'],
  ], { stage: 2, unlock: 'yeyeBetter', optional: true }),
  Q(2, 'h2_wechat', 'yeye', '爷爷 learns Liaoliao', [
    ['Teach 爷爷 to send a photo on Liaoliao (聊聊)', 'yeyeWechat'],
  ], { stage: 2, unlock: 'yeyeCooked', optional: true }),
  Q(2, 'h2_bike', 'you', 'Two wheels', [
    ['Get a 骑行卡 (bike pass) from the bike worker by 人民广场’s metro exit', 'bikePass'],
    ['Ride a shared bike — press B (or 🚲) anywhere outdoors', 'rodeBike'],
  ], { unlock: 'transitCard', optional: true }),
  Q(2, 'h2_explorer', 'you', 'Metro explorer', [
    ['南京东路 (Lines 2/10): buy roasted chestnuts on the pedestrian street', 'boughtChestnuts'],
    ['中山公园 (Line 2): help 王爷爷 with the time', 'toldTime'],
    ['Bonus: dance with the aunties in 中山公园', 'danced'],
  ], { unlock: 'transitCard', optional: true }),
  Q(2, 'h2_kittens', 'cats', 'Three little kittens', [
    ['Visit 李妈妈 at 小李’s flat (江苏路, 1号楼) — 咪咪 has had kittens!', 'kittensOffered'],
    ['Take two kittens home and give them names (or say no — it’s up to you)', 'kittensAdopted'],
    ['Rumour has it there’s a cat pop-up store at a university… find it and buy a hat', 'boughtCatHat'],
  ], { stage: 2, optional: true }),

  // ------------------------------------------------------------ HSK 3
  Q(3, 'h3_route', 'xiaoli', 'A day of problems: the route', [
    ['Meet 小李 at 静安寺站', 's3Met'],
    ['Ask the 服务台 how to get to 豫园 (Yu Garden)', 'knowsRoute'],
  ], { stage: 3 }),
  Q(3, 'h3_xlb', 'xiaoli', '小笼包 at Yu Garden', [
    ['Take the metro to 豫园 (transfer at 南京东路)', 's3AtYuyuan'],
    ['Eat 小笼包 at Master Huang’s stall', 'ateXLB'],
  ], { stage: 3 }),
  Q(3, 'h3_phone', 'xiaoli', '小李’s lost phone', [
    ['Meet 小李 on the Bund promenade (外滩, east)', 'phoneLost'],
    ['Ask the tourist info desk for help with the phone', 'knowsPhone'],
    ['Pick up the phone at Master Huang’s stall', 'gotPhone'],
    ['Bring the phone back to 小李 on the Bund', 'stage3Done'],
  ], { stage: 3 }),
  Q(3, 'h3_photo', 'you', 'Say cheese!', [
    ['Take a photo for the tourists at 静安寺', 'tookPhoto'],
  ], { stage: 3, optional: true }),
  Q(3, 'h3_oldphoto', 'yeye', '爷爷’s old photo', [
    ['Visit 爷爷 — he wants to show you something', 'yeyePhoto'],
    ['Take 爷爷 to the Bund — 豫园站 is one stop on Line 10', 'yeyeAtBund'],
    ['Compare the Bund then and now with 爷爷', 'comparedPhoto'],
  ], { stage: 3, unlock: 'metYeye' }),
  Q(3, 'h3_room', 'lili', 'A room for 丽丽', [
    ['Meet 丽丽 at 交通大学 (Line 10)', 'liliAtSchool'],
    ['Help 丽丽 rent a room at the 房屋中介 (estate agent)', 'liliRoom'],
  ], { stage: 3, unlock: 'metLili' }),
  Q(3, 'h3_tea', 'you', 'Bubble tea like a local', [
    ['徐家汇 (Line 1): order a bubble tea — 半糖少冰', 'gotTea'],
  ], { unlock: 'transitCard', optional: true }),

  // ------------------------------------------------------------ HSK 4
  Q(4, 'h4_breakfast', 'yeye', 'Breakfast with 爷爷', [
    ['Have a last breakfast with 爷爷: 豆浆 and 油条', 'yeyeBreakfast'],
  ], { stage: 4 }),
  Q(4, 'h4_tower', 'xiaoli', 'Tickets to the top', [
    ['Meet 小李 at 陆家嘴站', 's4Met'],
    ['Buy observation-deck tickets at the Shanghai Tower (上海中心, north)', 'towerTickets'],
  ], { stage: 4 }),
  Q(4, 'h4_view', 'xiaoli', 'The 118th floor', [
    ['Ride the lift to the 118th floor and talk to the guide', 'sawView'],
  ], { stage: 4 }),
  Q(4, 'h4_maglev', 'xiaoli', '300 km/h', [
    ['Take Line 2 to 龙阳路 (toward 浦东国际机场)', 'atLongyang'],
    ['Buy Maglev tickets (磁悬浮)', 'maglevTicket'],
    ['Ride the Maglev to Pudong Airport', 'rodeMaglev'],
  ], { stage: 4 }),
  Q(4, 'h4_checkin', 'you', 'Check-in', [
    ['Check in for your flight at area D (值机)', 'checkedIn'],
  ], { stage: 4 }),
  Q(4, 'h4_goodbye', 'xiaoli', 'Goodbye, everyone', [
    ['Say goodbye to 小李 and 丽丽 at security', 'saidGoodbye'],
  ], { stage: 4 }),
  Q(4, 'h4_board', 'you', 'Gate change!', [
    ['Listen for your gate (in Mandarin only!)', 'gateChanged'],
    ['Board your flight home', 'stage4Done'],
  ], { stage: 4 }),
];

// Side quests along Lines 8, 9 and 11 (src/story/sideQuests.js), all optional.
for (const sq of SIDE_QUESTS) {
  const S = STATIONS[sq.st];
  const lines = S.lines.filter((l) => !LINES[l].separate).map((l) => LINES[l].num).join('/');
  QUESTS.push(Q(sq.level, `hs_${sq.id}`, 'you', sq.title, [[`${S.zh} (Line ${lines}): ${sq.goal}`, sideFlag(sq)]], {
    optional: true, unlock: 'transitCard', ...(sq.level > 1 ? { stage: sq.level } : {}),
  }));
}

export const LEVELS = [1, 2, 3, 4];
export const questById = (id) => QUESTS.find((q) => q.id === id);
export const questDone = (state, q) => q.steps.every((st) => st.done(state));
export const questOpen = (state, q) => (!q.stage || Boolean(state.flags[`stage${q.stage}`])) && (!q.unlock || Boolean(state.flags[q.unlock]));
// A quest is active once it's open and until it's done.
export const questActive = (state, id) => {
  const q = questById(id);
  return Boolean(q && questOpen(state, q) && !questDone(state, q));
};

// Every required quest of a level done?
export function chapterDone(state, level) {
  return QUESTS.filter((q) => q.level === level && q.required).every((q) => questDone(state, q));
}

// The stage the story is in (1–4).
export function currentStage(state) {
  const f = state.flags;
  return f.stage4 ? 4 : f.stage3 ? 3 : f.stage2 ? 2 : 1;
}

// A finished chapter whose "stage complete" screen hasn't been shown yet.
export function pendingChapter(state) {
  const L = currentStage(state);
  if (L >= 4) return null; // the finale shows Stage 4's screen itself
  return chapterDone(state, L) && !state.flags[`chapter${L}Shown`] ? L : null;
}

// A finished chapter whose next stage hasn't started (after "keep exploring").
export function nextStageReady(state) {
  const L = currentStage(state);
  return L < 4 && chapterDone(state, L) && !state.flags[`stage${L + 1}`] ? L + 1 : null;
}

// Quests for stages the player hasn't reached (or people they haven't met yet) stay hidden.
export function visibleQuests(state) {
  return QUESTS.filter((q) => questOpen(state, q));
}

export function currentObjective(state) {
  const f = state.flags;
  const L = currentStage(state);
  if (L === 4) {
    if (f.saidGoodbye && !f.atGate) return 'Go through security (安检, north) to the D gates.';
    if (f.saidGoodbye && f.atGate && !f.gateChanged) return 'Listen to the announcement — which gate?';
    if (f.gateChanged && !f.boarding) return 'Your gate changed to D35! Show your boarding pass at the D35 desk.';
    if (f.boarding && !f.stage4Done) return 'Board through the jet bridge at gate D35.';
    if (f.stage4Done) return 'All stages complete! 太棒了 — ride the metro anywhere, replay tasks and use the 练 Trainer to master every word.';
  }
  for (const q of QUESTS) {
    if (q.level !== L || !q.required || !questOpen(state, q)) continue;
    const step = q.steps.find((st) => !st.done(state));
    if (step) return step.text;
  }
  const next = nextStageReady(state);
  if (next) return `HSK ${L} chapter complete! Open 📱 → 消息 → 小李 to start Stage ${next} — or keep exploring.`;
  return 'Explore Shanghai — every metro station has a street to discover.';
}
