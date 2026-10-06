// The player's own character: name, home country and look, picked on the
// "Create your character" screen (titleScene.js) and kept in state.profile.
//
// Story text can use placeholders that are filled in when a line is shown
// (dialogueBox.say/choose) or an encounter starts (worldScene.startEncounter):
//   {NAME}                     the player's name (Latin or Chinese)
//   {C} {Cpy} {Cen} {Cadj}     home country: 德国 · Déguó · Germany · German
//   {CITY} {CITYpy} {CITYen}   the city the flight home goes to
//   {FLIGHT} {FLIGHTIN}        flight home (HP 519) · flight you arrived on (HP 518)
//   {cid}                      the country's lexicon id (for build-step tiles)
// tools/build_voices.py expands the Chinese ones for every country, so
// those lines are pre-recorded too; the name is left out of the audio.

import { CHARACTERS } from '../assets/spriteGen.js';
import { P } from '../assets/palette.js';

const C = (id, flag, zh, py, en, adj, city, cityPy, cityEn, flight) => ({ id, flag, zh, py, en, adj, city: { zh: city, py: cityPy, en: cityEn }, flight });

// id = lexicon word id. Sorted by English name for the picker.
export const COUNTRIES = [
  C('agenting', '🇦🇷', '阿根廷', 'Āgēntíng', 'Argentina', 'Argentinian', '布宜诺斯艾利斯', 'Bùyínuòsī’àilìsī', 'Buenos Aires', 'HP 585'),
  C('aodaliya', '🇦🇺', '澳大利亚', 'Àodàlìyà', 'Australia', 'Australian', '悉尼', 'Xīní', 'Sydney', 'HP 561'),
  C('aodili', '🇦🇹', '奥地利', 'Àodìlì', 'Austria', 'Austrian', '维也纳', 'Wéiyěnà', 'Vienna', 'HP 513'),
  C('baxi', '🇧🇷', '巴西', 'Bāxī', 'Brazil', 'Brazilian', '圣保罗', 'Shèngbǎoluó', 'São Paulo', 'HP 581'),
  C('jianpuzhai', '🇰🇭', '柬埔寨', 'Jiǎnpǔzhài', 'Cambodia', 'Cambodian', '金边', 'Jīnbiān', 'Phnom Penh', 'HP 593'),
  C('jianada', '🇨🇦', '加拿大', 'Jiānádà', 'Canada', 'Canadian', '多伦多', 'Duōlúnduō', 'Toronto', 'HP 531'),
  C('aiji', '🇪🇬', '埃及', 'Āijí', 'Egypt', 'Egyptian', '开罗', 'Kāiluó', 'Cairo', 'HP 559'),
  C('faguo', '🇫🇷', '法国', 'Fǎguó', 'France', 'French', '巴黎', 'Bālí', 'Paris', 'HP 553'),
  C('deguo', '🇩🇪', '德国', 'Déguó', 'Germany', 'German', '法兰克福', 'Fǎlánkèfú', 'Frankfurt', 'HP 519'),
  C('yindu', '🇮🇳', '印度', 'Yìndù', 'India', 'Indian', '新德里', 'Xīndélǐ', 'New Delhi', 'HP 567'),
  C('yinni', '🇮🇩', '印尼', 'Yìnní', 'Indonesia', 'Indonesian', '雅加达', 'Yǎjiādá', 'Jakarta', 'HP 577'),
  C('aierlan', '🇮🇪', '爱尔兰', 'Ài’ěrlán', 'Ireland', 'Irish', '都柏林', 'Dūbólín', 'Dublin', 'HP 555'),
  C('yidali', '🇮🇹', '意大利', 'Yìdàlì', 'Italy', 'Italian', '罗马', 'Luómǎ', 'Rome', 'HP 541'),
  C('riben', '🇯🇵', '日本', 'Rìběn', 'Japan', 'Japanese', '东京', 'Dōngjīng', 'Tokyo', 'HP 523'),
  C('laowo', '🇱🇦', '老挝', 'Lǎowō', 'Laos', 'Lao', '万象', 'Wànxiàng', 'Vientiane', 'HP 597'),
  C('malaixiya', '🇲🇾', '马来西亚', 'Mǎláixīyà', 'Malaysia', 'Malaysian', '吉隆坡', 'Jílóngpō', 'Kuala Lumpur', 'HP 591'),
  C('moxige', '🇲🇽', '墨西哥', 'Mòxīgē', 'Mexico', 'Mexican', '墨西哥城', 'Mòxīgē Chéng', 'Mexico City', 'HP 583'),
  C('miandian', '🇲🇲', '缅甸', 'Miǎndiàn', 'Myanmar', 'Burmese', '仰光', 'Yǎngguāng', 'Yangon', 'HP 595'),
  C('helan', '🇳🇱', '荷兰', 'Hélán', 'the Netherlands', 'Dutch', '阿姆斯特丹', 'Āmǔsītèdān', 'Amsterdam', 'HP 547'),
  C('xinxilan', '🇳🇿', '新西兰', 'Xīnxīlán', 'New Zealand', 'New Zealander', '奥克兰', 'Àokèlán', 'Auckland', 'HP 589'),
  C('niriliya', '🇳🇬', '尼日利亚', 'Nírìlìyà', 'Nigeria', 'Nigerian', '拉各斯', 'Lāgèsī', 'Lagos', 'HP 565'),
  C('feilubin', '🇵🇭', '菲律宾', 'Fēilǜbīn', 'the Philippines', 'Filipino', '马尼拉', 'Mǎnílā', 'Manila', 'HP 579'),
  C('bolan', '🇵🇱', '波兰', 'Bōlán', 'Poland', 'Polish', '华沙', 'Huáshā', 'Warsaw', 'HP 517'),
  C('putaoya', '🇵🇹', '葡萄牙', 'Pútáoyá', 'Portugal', 'Portuguese', '里斯本', 'Lǐsīběn', 'Lisbon', 'HP 545'),
  C('eluosi', '🇷🇺', '俄罗斯', 'Éluósī', 'Russia', 'Russian', '莫斯科', 'Mòsīkē', 'Moscow', 'HP 511'),
  C('xinjiapo', '🇸🇬', '新加坡', 'Xīnjiāpō', 'Singapore', 'Singaporean', '新加坡', 'Xīnjiāpō', 'Singapore', 'HP 575'),
  C('nanfei', '🇿🇦', '南非', 'Nánfēi', 'South Africa', 'South African', '约翰内斯堡', 'Yuēhànnèisībǎo', 'Johannesburg', 'HP 563'),
  C('hanguo', '🇰🇷', '韩国', 'Hánguó', 'South Korea', 'Korean', '首尔', 'Shǒu’ěr', 'Seoul', 'HP 527'),
  C('xibanya', '🇪🇸', '西班牙', 'Xībānyá', 'Spain', 'Spanish', '马德里', 'Mǎdélǐ', 'Madrid', 'HP 543'),
  C('ruidian', '🇸🇪', '瑞典', 'Ruìdiǎn', 'Sweden', 'Swedish', '斯德哥尔摩', 'Sīdégē’ěrmó', 'Stockholm', 'HP 515'),
  C('ruishi', '🇨🇭', '瑞士', 'Ruìshì', 'Switzerland', 'Swiss', '苏黎世', 'Sūlíshì', 'Zurich', 'HP 549'),
  C('taiguo', '🇹🇭', '泰国', 'Tàiguó', 'Thailand', 'Thai', '曼谷', 'Màngǔ', 'Bangkok', 'HP 571'),
  C('tuerqi', '🇹🇷', '土耳其', 'Tǔ’ěrqí', 'Türkiye', 'Turkish', '伊斯坦布尔', 'Yīsītǎnbù’ěr', 'Istanbul', 'HP 557'),
  C('yingguo', '🇬🇧', '英国', 'Yīngguó', 'the UK', 'British', '伦敦', 'Lúndūn', 'London', 'HP 551'),
  C('meiguo', '🇺🇸', '美国', 'Měiguó', 'the USA', 'American', '纽约', 'Niǔyuē', 'New York', 'HP 587'),
  C('yuenan', '🇻🇳', '越南', 'Yuènán', 'Vietnam', 'Vietnamese', '河内', 'Hénèi', 'Hanoi', 'HP 573'),
];

const BY_ID = Object.fromEntries(COUNTRIES.map((c) => [c.id, c]));

// Three boys and three girls. Specs use the same parametric figure as every
// other character (spriteGen.js), so the walk cycle, bike and portraits
// all follow the chosen look.
export const LOOKS = [
  { id: 'b1', gender: 'm', name: 'Backpacker', spec: {
    skin: P.skin1, hair: P.hairBlack, hairStyle: 'short', hat: 'cap', hatColor: '#d9453b',
    top: '#3d7fc4', topStyle: 'hoodie', bottom: '#3b4260', shoes: '#f1ede6', backpack: '#e8b04a' } },
  { id: 'b2', gender: 'm', name: 'Skater', spec: {
    skin: P.skin2, hair: P.hairBrown, hairStyle: 'spiky',
    top: '#2b9a8d', topStyle: 'hoodie', bottom: '#2f3442', shoes: '#f1ede6', backpack: '#d63c3a' } },
  { id: 'b3', gender: 'm', name: 'Bookworm', spec: {
    skin: P.skin3, hair: P.hairBlack, hairStyle: 'short', glasses: true,
    top: '#e07a3a', topStyle: 'hoodie', bottom: '#3b4260', shoes: '#2f2a28', backpack: '#3d7fc4' } },
  { id: 'g1', gender: 'f', name: 'Explorer', spec: {
    skin: P.skin1, hair: P.hairAuburn, hairStyle: 'ponytail',
    top: '#d63c3a', topStyle: 'hoodie', bottom: '#3b4260', shoes: '#f1ede6', backpack: '#2b9a8d' } },
  { id: 'g2', gender: 'f', name: 'Artist', spec: {
    skin: P.skin2, hair: P.hairBlack, hairStyle: 'bob', hat: 'beret', hatColor: '#2e4068',
    top: '#f2c14e', topStyle: 'hoodie', bottom: '#2f3442', shoes: '#2f2a28', backpack: '#d63c3a' } },
  { id: 'g3', gender: 'f', name: 'Runner', spec: {
    skin: P.skin3, hair: P.hairBlack, hairStyle: 'bun',
    top: '#8a5cc4', topStyle: 'hoodie', bottom: '#3b4260', shoes: '#f1ede6', backpack: '#e8b04a' } },
];

export const lookOf = (id) => LOOKS.find((l) => l.id === id) ?? LOOKS[0];

// Saves from before the character screen: a German backpacker (the old
// fixed hero), flying home to whichever city they picked on the last day.
const OLD_HOMES = { falankefu: 'deguo', lundun: 'yingguo', bali: 'faguo', niuyue: 'meiguo', xini: 'aodaliya', dongjing: 'riben' };
export function legacyProfile(flags = {}) {
  return { name: '', country: OLD_HOMES[flags.homeCity] ?? 'deguo', look: 'b1', legacy: true };
}

export const countryOf = (state) => BY_ID[state?.profile?.country] ?? BY_ID.deguo;
export const playerName = (state) => state?.profile?.name || 'You';

// Names go into dialogue text and HTML: letters (any script), digits,
// spaces, hyphens and apostrophes only.
export function cleanName(raw) {
  return String(raw ?? '').replace(/[^\p{L}\p{N} '’-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14);
}

// The world sprite, portraits and bike rider all read CHARACTERS.player.
export function applyLook(state) {
  const spec = lookOf(state?.profile?.look).spec;
  for (const k of Object.keys(CHARACTERS.player)) delete CHARACTERS.player[k];
  Object.assign(CHARACTERS.player, spec);
}

export function tokens(state) {
  const c = countryOf(state);
  const n = Number(c.flight.replace(/\D/g, ''));
  const name = state?.profile?.name || '';
  return {
    NAME: name, C: c.zh, Cpy: c.py, Cen: c.en, Cadj: c.adj, cid: c.id,
    CITY: c.city.zh, CITYpy: c.city.py, CITYen: c.city.en,
    FLIGHT: c.flight, FLIGHTIN: `HP ${n - 1}`,
  };
}

const TOKEN = /\{(NAME|Cpy|Cen|Cadj|C|cid|CITYpy|CITYen|CITY|FLIGHTIN|FLIGHT)\}/g;

export function fill(text, t) {
  if (typeof text !== 'string' || !text.includes('{')) return text;
  // Without a name (old saves), "{NAME}，" just disappears.
  if (!t.NAME) text = text.replace(/\{NAME\}[，,]\s?/g, '').replace(/\s?\{NAME\}/g, '');
  return text.replace(TOKEN, (_, k) => t[k] ?? '');
}

// Deep copy with every string filled in (functions and class instances are
// kept as they are).
export function personalize(value, state) {
  const t = tokens(state);
  const walk = (v) => {
    if (typeof v === 'string') return fill(v, t);
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) {
      const out = {};
      for (const [k, x] of Object.entries(v)) out[k] = walk(x);
      return out;
    }
    return v;
  };
  return walk(value);
}

// The flight home (stage 4): city + flight number.
export function homeOf(state) {
  const c = countryOf(state);
  return { id: c.id, zh: c.city.zh, py: c.city.py, en: c.city.en, flight: c.flight, country: c };
}
