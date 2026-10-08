// The single serialisable game state object + quest definitions.

import { SAVE_VERSION, START_MONEY, DEFAULT_WORLD_ZOOM } from '../config.js';

// profile: { name, country, look, advanced } from the character screen. The
// game starts on the quay of Pompeii's river harbour (maps/portus.js).
export function newGameState(profile = null) {
  const state = {
    version: SAVE_VERSION,
    profile: profile ?? { name: '', country: 'hispania', look: 'b1' },
    mapId: 'portus',
    x: null, // null → the map's default spawn
    y: null,
    dir: 'up',
    flags: {},
    items: {},
    money: START_MONEY, // in asses
    fama: 0, // reputation and notoriety, 0–100 (section IV of the design doc)
    infamia: 0,
    cats: null, // (Nǐ Hǎo's kittens; unused until the donkey system replaces it)
    lexicon: {},
    settings: {
      pinyin: true, // (unused: Latin has no pinyin line)
      macrons: true,
      advanced: false, // Prōvectus: harder Latin in every task (switchable any time)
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
  if (profile?.advanced) state.settings.advanced = true;
  return state;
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
  return s;
}

// Quests per stage, around three people: Lūcius (your best friend), Phōtis
// (Milo's maid) and Avus (your grandfather). Steps are derived from flags, so
// quests need no state of their own. `required` quests make up the chapter:
// when all of a stage's required quests are done, the stage is complete.
const Q = (level, id, who, title, steps, extra = {}) => ({ level, id, who, title, steps: steps.map(([text, flag]) => ({ text, done: typeof flag === 'function' ? flag : (s) => Boolean(s.flags[flag]) })), required: !extra.optional, ...extra });

export const WHO = {
  lucius: { zh: 'Lūcius', icon: '🧑' },
  photis: { zh: 'Phōtis', icon: '👩' },
  avus: { zh: 'Avus', icon: '👴' },
  you: { zh: 'Tū', icon: '🎒' },
  charite: { zh: 'Charitē', icon: '👰' },
};

export const QUESTS = [
  // ------------------------------------------------------------ Stage I · Vēr
  // Each step's text appears only once the player could know it (the tablet
  // shows the steps done so far plus the current one). The story beats are
  // in tests/script/stage1.mjs.
  Q(1, 's1_salve', 'you', 'Salvē!', [
    ['Find Avus’s neighbour on the quay: she is holding up a tablet with your name', 'arrived'],
  ]),
  Q(1, 's1_avus', 'avus', 'Ad Avum', [
    ['Go up through the Sea Gate and ask the woman at the fountain where Avus lives', 'knowsAvus'],
    ['Find Avus’s house (between the bakery and the shop) and greet him', 'metAvus'],
  ], { unlock: 'arrived' }),
  Q(1, 's1_isis', 'lucius', 'Nāvigium Īsidis', [
    // isisWake: Avus has woken you and said where Lucius is.
    ['Sleep at Avus’s (the bed in the back room): tomorrow is Isis’s festival', 'isisWake'],
    ['Find Lucius in the procession crowd on the main street', 'needLamp'],
    ['Buy a lamp from the lamp seller (his stall is by the amphorae)', 'haveLamp'],
    ['Give the lamp to Lucius', 'sawProcession'],
  ], { unlock: 'metAvus' }),
  Q(1, 's1_milo', 'lucius', 'Domus Milōnis', [
    ['Get past Milo at his door (across the street from the fountain): Lucius is staying there', 'metMilo'],
    // luciusGreeted: inside, after Milo's reaction and Lucius's hello.
    ['Pay Milo for his lamp oil (or push past him)', 'luciusGreeted'],
    ['Meet Photis', 'metPhotis'],
  ], { unlock: 'sawProcession' }),
  Q(1, 's1_hilaria', 'lucius', 'Hilaria', [
    // photisCalls: Avus has woken you on the 24th; Photis is outside.
    ['Go back to Avus’s and sleep', 'photisCalls'],
    // errandOver: the hair errand is done and Photis has gone back to Milo's.
    ['Go out to the street: Photis is waiting for you', 'errandOver'],
    ['This evening, fetch Lucius from his dinner near the Forum (east along the main street)', 'luciusFetched'],
    ['Walk Lucius home to Milo’s door (across the street from the fountain)', 'nightDone'],
    // trialNews: Avus has woken you with the news of the trial.
    ['Go home to Avus’s and get some sleep before the morning', 'trialNews'],
    ['Go to the Forum: Lucius is on trial at the Hilaria', 'hilaria'],
  ], { unlock: 'miloWelcome' }),
  Q(1, 's1_noctua', 'photis', 'Noctua', [
    ['Meet Photis in Milo’s house after dark', 'sawOwl'],
  ], { unlock: 'trialOver' }),
  Q(1, 's1_asinus', 'lucius', 'Asinus!', [
    // boxNews: Photis's message has come.
    ['Go home to Avus’s and sleep', 'boxNews'],
    ['Hurry to Milo’s house: Lucius is going to try the ointment tonight', 'knowsCure'],
    ['Lead the donkey to Avus’s stable', 'donkeyHome'],
    ['…and keep him safe tonight', 'robbed'],
  ], { unlock: 'sawOwl' }),
  Q(1, 's1_panis', 'you', 'Pānis Modestī', [
    ['Buy two loaves at Modestus’s bakery (next to Avus’s house)', (s) => Boolean(s.flags.boughtBread || s.flags.paidForLoaves)],
  ], { unlock: 'breadErrand', optional: true }),

  // ------------------------------------------------------------ Stage II · Aestās
  // (story beats in story/stageTwo.js; agreed beats in tests/script/stage2.mjs)
  // The tablet lists every step of a quest as soon as it opens, so each quest
  // opens only when the player knows everything its steps mention.
  Q(2, 's2_vesuvius', 'avus', 'Via Spartacī', [
    ['Talk to Avus: he has news of Lucius', 'knowsCave'],
    ['Find the robbers’ cave on Vesuvius (Avus knows the way)', 'metHaemus'],
  ], { unlock: 'stage2' }),
  Q(2, 's2_haemus', 'lucius', 'Haemus', [
    ['Vouch for “Haemus” to the robbers’ lookout at the cave mouth', 'haemusJoined'],
  ], { unlock: 'metHaemus' }),
  Q(2, 's2_convivium', 'lucius', 'Convīvium', [
    ['Buy wine and a sleeping herb at Vibius’s inn, on the slope', 'boughtWine'],
    ['Bring them to Haemus at the cave', 'robbersAsleep'],
    ['Get Charite and Lucius out while the robbers sleep', 'rescued'],
  ], { unlock: 'haemusJoined' }),
  Q(2, 's2_nuptiae', 'charite', 'Nūptiae', [
    ['Charite wants to marry Tlepolemus at once: talk to Charite at Avus’s house', 'married'],
  ], { unlock: 'rescued' }),
  Q(2, 's2_auctio', 'lucius', 'Quis emit asinum?', [
    ['Go to the auction in the Forum: the farm is selling Lucius', (s) => Boolean(s.flags.auctionDone && (!s.flags.wonAuction || s.flags.goatMiracle))],
  ], { unlock: 'auctionDay' }),
  Q(2, 's2_dea', 'photis', 'Dea Syria', [
    ['Find Photis by the priests’ cart on the main street, and catch the priests out', 'caughtPriests'],
  ], { unlock: 'photisCart' }),
  Q(2, 's2_pistrinum', 'lucius', 'Pistrīnum', [
    ['Sleep at Avus’s until the Vestalia (9 June)', 'vestaliaDay'],
    ['Find Sabinus’s mill (east end of the main street, south side) and ask the price', 'knowsPrice'],
  ], { unlock: 'caughtPriests' }),
  Q(2, 's2_pecunia', 'avus', 'Quadrāgintā sēstertiī', [
    ['Fill your purse to forty sesterces (160 asses; the 🪙 counter shows what you have): ask Avus, or work at the fullery by the side street', 'hasMillMoney'],
    ['Sleep at Avus’s until the day you promised Sabinus', 'newsDay'],
  ], { unlock: 'knowsPrice' }),
  // These two titles would give the story away, so they open only once it has happened.
  Q(2, 's2_imperator', 'you', 'Imperātor mortuus est', [
    ['The town crier is shouting in the Forum', 'heardNews'],
    ['Tell Avus the news', 'heardJoke'],
    ['Take the money to Sabinus’s mill', 'millSold'],
  ], { unlock: 'newsDay' }),
  Q(2, 's2_hortulanus', 'lucius', 'Hortulānus', [
    ['Talk to the Greek gardener outside the mill: he has Lucius', 'gardenerLeft'],
  ], { unlock: 'millSold' }),
  Q(2, 's2_fullonica', 'you', 'Pecūnia nōn olet', [
    ['A fuller’s apprentice by the side street to the Vesuvius Gate is hiring', 'earnedFullery'],
  ], { unlock: 'stage2', optional: true }),
  // Psyche (optional): the robbers' housekeeper's story (story/psyche.js). It
  // opens once she has told it, and so named the tasks.
  Q(2, 's2_psyche', 'you', 'Psȳchē', [
    ['Sort the robbers’ grain heap for the old housekeeper in the cave, as Psyche did', 'psycheGrana'],
    ['Hear how Psyche got the golden wool (the old housekeeper in the cave)', 'psycheLana'],
  ], { unlock: 'psycheStory', optional: true }),
];

// ---- side quests: the Gradus II town side quests (story/sideQuests.js; beats
// with branch 'side' in tests/script/stage2.mjs). Optional, one person each.
// The bronze pot's notice goes up once Sabinus has named his price.
const SQ = { optional: true };
QUESTS.push(
  Q(2, 'sq_urna', 'you', 'Urna aēnea', [
    ['A new notice is painted on the shop next to Avus’s house', 'sqUrnaRead'],
    ['Find the bronze pot from the notice (ask at the shop)', 'sqUrnaFound'],
    ['Take the pot back to the shop', 'sqUrnaDone'],
  ], { unlock: 'knowsPrice', ...SQ }),
  Q(2, 'sq_primus', 'you', 'Cēnācula', [
    ['A board in the Forum has a notice of rooms to let', 'sqPrimusRead'],
    ['Find Primus, the slave named on the notice, and ask about a flat', 'sqPrimusDone'],
  ], { unlock: 'stage2', ...SQ }),
  Q(2, 'sq_successus', 'you', 'Successus textor', [
    ['A weaver at the east end of the main street is sighing', 'sqSuccessusMet'],
    ['Take Successus’s message to Iris at the snack bar', 'sqIrisAnswered'],
    ['Bring Iris’s answer back to Successus', 'sqSuccessusDone'],
  ], { unlock: 'stage2', ...SQ }),
  Q(2, 'sq_tunica', 'you', 'Fūr balneārius', [
    ['Have a bath at the Stabian Baths (main street, south side): the attendant is in the changing room', 'sqTunicaStolen'],
    ['Get your tunic back from the big man in the exercise yard', 'sqTunicaBack'],
  ], { unlock: 'stage2', ...SQ }),
  Q(2, 'sq_hora', 'you', 'Quota hōra est?', [
    ['A slave calls the hours by the sundial in the Stabian Baths', 'sqHoraDone'],
  ], { unlock: 'stage2', ...SQ }),
  Q(2, 'sq_garum', 'you', 'Flōs garī', [
    ['Buy the finest garum at Scaurus’s shop, on the quay below the Sea Gate', 'sqGarumDone'],
  ], { unlock: 'stage2', ...SQ }),
);
// ---- side lines (story/sideLines.js): optional. Each opens once the player
// has met the person or read the notice it starts from.
Object.assign(WHO, { publius: { zh: 'Pūblius', icon: '📜' } });
QUESTS.push(
  Q(2, 'sq_munus', 'you', 'Mūnus', [
    ['Ask Aemilius Celer, the sign painter by the notice in the Forum, about the games', 'sqMunusDone'],
  ], { unlock: 'sqMunusRead', ...SQ }),
  Q(2, 'sq_celadus', 'you', 'Celadus Thraex', [
    ['Find Celadus the Thracian in the exercise yard of the Stabian Baths', 'sqCeladusDone'],
  ], { unlock: 'sqMunusDone', ...SQ }),
  Q(2, 'sq_peculium', 'photis', 'Pecūlium', [
    ['Photis has gone home to Milo’s house: visit her there', 'sqPeculiumDone'],
  ], { unlock: 'photisLeft', ...SQ }),
  Q(2, 'sq_passer', 'publius', 'Passer', [
    ['Find Lesbia’s sparrow in the Forum: small, brown, with a red thread on its foot', 'sqPasserFound'],
    ['Take the sparrow back to Publius', 'sqPasserReturned'],
    ['Visit Publius in the Forum again', 'sqPasserDone'],
  ], { unlock: 'sqPasserMet', ...SQ }),
  Q(2, 'sq_cena', 'publius', 'Cēnābis bene', [
    ['Buy bread, cheese, wine and salt at the Macellum, the market hall on the east side of the Forum', 'sqCenaBought'],
    ['Take the dinner to Publius', 'sqCenaDone'],
  ], { unlock: 'sqCenaInvited', ...SQ }),
);
// ---- end side quests
// ---- Mārcus philosophus (design doc §III; story/marcus.js): optional, after
// the news on 26 June. Later steps stay hidden in the tablet until the step
// before is done, so each one only names what the player already knows.
Object.assign(WHO, { marcus: { zh: 'Mārcus', icon: '📜' } });
QUESTS.push(
  Q(2, 's2_epistula', 'marcus', 'Epistula Caesaris', [
    ['Go down to the harbour: three Romans off a ship from Puteoli have a letter from the emperor', 'readLetter'],
  ], { unlock: 'marcusRumour', optional: true }),
  Q(2, 's2_diodorus', 'marcus', 'Ubi est Diodōrus?', [
    ['Ask at Hedone’s bar, on the street east of the Forum, about an old man with a beard and a rod', 'tabHedone'],
    ['Follow the trail: Hedone says he drinks at Salvius’s tavern now, next door', 'tabSalvius'],
    ['Fetch Marcus, Iulia and Sextus from the Forum: they know his face', 'trioInTavern'],
  ], { unlock: 'trioLeftHarbour', optional: true }),
  Q(2, 's2_magister', 'marcus', 'Magister ēbrius', [
    ['Talk to Diodorus, at the corner table in Salvius’s tavern', 'diodorusRefused'],
    ['He will only talk to you: let Iulia bargain through you', 'dealStruck'],
    ['Pay Diodorus’s tab to Salvius, out of Marcus’s purse', 'paidSalvius'],
    ['Pay his tab at Hedone’s bar, next door', 'paidHedone'],
    ['Back to Salvius’s: Marcus has to say it, in front of everyone', 'diodorusAgrees'],
  ], { unlock: 'trioInTavern', optional: true }),
);

export const LEVELS = [1, 2];
// The last stage that exists so far (the design has four).
export const MAX_STAGE = 2;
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
  if (L > MAX_STAGE) return null;
  return chapterDone(state, L) && !state.flags[`chapter${L}Shown`] ? L : null;
}

// A finished chapter whose next stage hasn't started (after "keep exploring").
export function nextStageReady(state) {
  const L = currentStage(state);
  return L < MAX_STAGE && chapterDone(state, L) && !state.flags[`stage${L + 1}`] ? L + 1 : null;
}

// Quests for stages the player hasn't reached (or people they haven't met yet) stay hidden.
export function visibleQuests(state) {
  return QUESTS.filter((q) => questOpen(state, q));
}

export function currentObjective(state) {
  const L = currentStage(state);
  for (const q of QUESTS) {
    if (q.level !== L || !q.required || !questOpen(state, q)) continue;
    const step = q.steps.find((st) => !st.done(state));
    if (step) return step.text;
  }
  if (state.flags.gardenerLeft) return 'Stage II complete! A Greek gardener has Lucius now. (Stage III is not built yet. Explore, or practise in the tablet’s Trainer.)';
  if (state.flags.robbed && !state.flags.stage2) return 'Stage I complete! The robbers took Lucius up Vesuvius. Open the tablet: Avus’s page has a button to start Stage II.';
  return 'Explore Pompeii.';
}
