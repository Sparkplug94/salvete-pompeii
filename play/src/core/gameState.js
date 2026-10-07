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
];

export const LEVELS = [1];
// The last stage that exists so far (the design has four).
export const MAX_STAGE = 1;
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
  if (state.flags.robbed) return 'Stage I complete! The robbers took Lucius up Vesuvius. (Stage II is not built yet. Explore, or practise in the tablet’s Trainer.)';
  return 'Explore Pompeii.';
}
