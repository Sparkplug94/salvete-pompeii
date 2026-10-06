// The player's own character: name, home province, grammatical gender and
// look, picked on the "Create your character" screen (titleScene.js) and kept
// in state.profile.
//
// Story text can use placeholders, filled in when a line is shown
// (dialogueBox.say/choose) or an encounter starts (worldScene.startEncounter):
//   {NAME}                         the player's name (left as typed: indeclinable)
//   {PATRIA} {PATRIA_ACC} {PATRIA_ABL}   home province in three cases: Hispānia, -am, -ā
//   {PATRIA_EN}                    the province in English
//   {GENS} {GENS_EN}               Hispānus / Hispāna (agrees with the player) · Spanish
//   {AMICE} {PUER}                 amīce / amīca (vocative) · puer / puella
// The recorded voice lines leave the name out.

import { CHARACTERS } from '../assets/spriteGen.js';
import { P } from '../assets/palette.js';

const C = (id, nom, acc, abl, adjM, adjF, en, enAdj) => ({ id, nom, acc, abl, adjM, adjF, en, enAdj });

// id = lexicon word id of the province. Sorted by English name for the picker.
export const COUNTRIES = [
  C('africa', 'Āfrica', 'Āfricam', 'Āfricā', 'Āfer', 'Āfra', 'Africa', 'African'),
  C('britannia', 'Britannia', 'Britanniam', 'Britanniā', 'Britannus', 'Britanna', 'Britain', 'British'),
  C('dacia', 'Dācia', 'Dāciam', 'Dāciā', 'Dācus', 'Dāca', 'Dacia', 'Dacian'),
  C('aegyptus', 'Aegyptus', 'Aegyptum', 'Aegyptō', 'Aegyptius', 'Aegyptia', 'Egypt', 'Egyptian'),
  C('gallia', 'Gallia', 'Galliam', 'Galliā', 'Gallus', 'Galla', 'Gaul', 'Gaulish'),
  C('germania', 'Germānia', 'Germāniam', 'Germāniā', 'Germānus', 'Germāna', 'Germania', 'Germanic'),
  C('graecia', 'Graecia', 'Graeciam', 'Graeciā', 'Graecus', 'Graeca', 'Greece', 'Greek'),
  C('india', 'India', 'Indiam', 'Indiā', 'Indus', 'Inda', 'India', 'Indian'),
  C('hispania', 'Hispānia', 'Hispāniam', 'Hispāniā', 'Hispānus', 'Hispāna', 'Spain', 'Spanish'),
  C('syria', 'Syria', 'Syriam', 'Syriā', 'Syrus', 'Syra', 'Syria', 'Syrian'),
  C('serica', 'Sērica', 'Sēricam', 'Sēricā', 'Sēricus', 'Sērica', 'the Land of Silk', 'Seric'),
];

const BY_ID = Object.fromEntries(COUNTRIES.map((c) => [c.id, c]));

// A Roman, an Egyptian and a Greek of each gender, dressed the way the wall
// paintings show them. Specs use the same parametric figure as every other
// character (spriteGen.js). The look is only clothing: patria is picked separately.
const SANDAL = '#6b4a2b';
export const LOOKS = [
  { id: 'b1', gender: 'm', name: 'Roman', spec: {
    skin: P.skin1, hair: P.hairBrown, hairStyle: 'short', blush: false,
    top: '#e2dac8', topStyle: 'toga', accent: '#f4efe2', bottom: '#f4efe2', bottomStyle: 'robe', shoes: SANDAL } },
  { id: 'b2', gender: 'm', name: 'Egyptian', spec: {
    skin: P.skin3, hair: P.hairBlack, hairStyle: 'bald', kohl: true, blush: false, collar: '#2f8f9a',
    top: '#f4f1ea', topStyle: 'bare', bottom: '#f4f1ea', bottomStyle: 'tunic', shoes: '#c9a46a' } },
  { id: 'b3', gender: 'm', name: 'Greek', spec: {
    skin: P.skin2, hair: P.hairBlack, hairStyle: 'curly', beard: true, blush: false,
    top: '#ece4d2', topStyle: 'chiton', accent: '#3f6f9a', bottom: '#ece4d2', bottomStyle: 'tunic', shoes: SANDAL } },
  { id: 'g1', gender: 'f', name: 'Roman', spec: {
    skin: P.skin1, hair: P.hairAuburn, hairStyle: 'curls',
    top: '#8a3b5c', topStyle: 'toga', accent: '#d9b56a', bottom: '#8a3b5c', bottomStyle: 'robe', shoes: SANDAL } },
  { id: 'g2', gender: 'f', name: 'Egyptian', spec: {
    skin: P.skin3, hair: P.hairBlack, hairStyle: 'wig', kohl: true, hat: 'headband', hatColor: P.gold, collar: '#2f8f9a',
    top: '#f4f1ea', topStyle: 'tunic', bottom: '#f4f1ea', bottomStyle: 'robe', shoes: '#c9a46a' } },
  { id: 'g3', gender: 'f', name: 'Greek', spec: {
    skin: P.skin2, hair: P.hairBrown, hairStyle: 'bun', hat: 'headband', hatColor: '#3f6f9a',
    top: '#d9a441', topStyle: 'peplos', accent: '#3f6f9a', bottom: '#d9a441', bottomStyle: 'robe', shoes: SANDAL } },
];

export const lookOf = (id) => LOOKS.find((l) => l.id === id) ?? LOOKS[0];

export const countryOf = (state) => BY_ID[state?.profile?.country] ?? BY_ID.hispania;
export const genderOf = (state) => lookOf(state?.profile?.look).gender;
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
  const f = genderOf(state) === 'f';
  return {
    NAME: state?.profile?.name || '',
    PATRIA: c.nom, PATRIA_ACC: c.acc, PATRIA_ABL: c.abl, PATRIA_EN: c.en,
    GENS: f ? c.adjF : c.adjM, GENS_EN: c.enAdj,
    AMICE: f ? 'amīca' : 'amīce', PUER: f ? 'puella' : 'puer',
  };
}

const TOKEN = /\{(NAME|PATRIA_ACC|PATRIA_ABL|PATRIA_EN|PATRIA|GENS_EN|GENS|AMICE|PUER)\}/g;

export function fill(text, t) {
  if (typeof text !== 'string' || !text.includes('{')) return text;
  // Without a name, people just call you “friend”.
  if (!t.NAME) text = text.replace(/\{NAME\}/g, t.AMICE);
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
