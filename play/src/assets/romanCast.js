// The townspeople who fill Pompeii's streets but have no part in the story:
// the crier, a legionary on leave, a money changer, a schoolmaster and his
// pupils, stallholders, porters, fishermen, and some animals.
// Gear keys (helmet, lorica, scutum…) are drawn by romanGear.js.

import { CHARACTERS } from './spriteGen.js';
import { P } from './palette.js';

const SANDAL = '#6b4a2b';
const T = (top, extra = {}) => ({ top, topStyle: 'tunic', accent: '#5a3a24', bottom: top, bottomStyle: 'tunic', shoes: SANDAL, ...extra });
const R = (top, extra = {}) => ({ top, topStyle: 'tunic', accent: '#e2b84f', bottom: top, bottomStyle: 'robe', shoes: SANDAL, ...extra });

Object.assign(CHARACTERS, {
  // the Forum
  praeco: { skin: P.skin2, hair: P.hairBlack, hairStyle: 'bald', blush: false, ...T('#c98a2e', { accent: '#7a4a1a' }), scroll: true },
  legionarius: { skin: P.skin3, hair: P.hairBlack, hairStyle: 'short', blush: false, ...T('#a8232d', { accent: '#6b4a2b' }), helmet: '#b08d3c', crest: '#a8232d', lorica: true, scutum: '#a8232d', pilum: true },
  argentarius: { skin: P.skin1, hair: P.hairGrey, hairStyle: 'short', blush: false, ...T('#3f5f4a', { accent: '#c9a46a' }), satchel: '#6b4a2b' },
  magister: { skin: P.skin2, hair: P.hairGrey, hairStyle: 'bald', beard: true, blush: false, top: '#f4ecd8', topStyle: 'chiton', accent: '#8a6a4a', bottom: '#f4ecd8', bottomStyle: 'robe', shoes: SANDAL, tablet: true },
  discipulus1: { skin: P.skin1, hair: P.hairBrown, hairStyle: 'spiky', ...T('#e9e1d0', { clavus: '#a8232d' }), bulla: true },
  discipulus2: { skin: P.skin3, hair: P.hairBlack, hairStyle: 'short', ...T('#e9e1d0', { clavus: '#a8232d' }), bulla: true, tablet: true },
  pomaria: { skin: P.skin2, hair: P.hairAuburn, hairStyle: 'bun', ...R('#b86a3a', { accent: '#efe2bd' }), basket: true },
  piscator: { skin: P.skin3, hair: P.hairBlack, hairStyle: 'short', blush: false, ...T('#7a8a9a', { accent: '#4a3a2a' }) },
  senex: { skin: P.skin1, hair: P.hairGrey, hairStyle: 'short', beard: true, blush: false, top: '#efe8d8', topStyle: 'toga', accent: '#e8e0cc', bottom: '#efe8d8', bottomStyle: 'robe', shoes: SANDAL },
  faber: { skin: P.skin2, hair: P.hairBrown, hairStyle: 'short', blush: false, ...T('#9a8a6a', { accent: '#5a4a3a' }), hat: 'petasus', hatColor: '#c9b48a' },
  // the street
  scriptor: { skin: P.skin1, hair: P.hairBrown, hairStyle: 'spiky', ...T('#d9cdb5', { accent: '#a8332b' }), brush: true },
  caupona: { skin: P.skin2, hair: P.hairBlack, hairStyle: 'bun', ...R('#7a4a6a', { accent: '#e2b84f' }), topStyle: 'apron' },
  ebrius: { skin: P.skin1, hair: P.hairAuburn, hairStyle: 'short', blush: true, ...T('#6a7a3a') },
  matrona: { skin: P.skin1, hair: P.hairBrown, hairStyle: 'curls', ...R('#3f6f8a', { accent: '#e2b84f' }), veil: '#c9b8d8' },
  ancilla: { skin: P.skin3, hair: P.hairBlack, hairStyle: 'ponytail', ...R('#a89a7a'), basket: true },
  garrula1: { skin: P.skin2, hair: P.hairGrey, hairStyle: 'bun', ...R('#8a5a3a') },
  garrula2: { skin: P.skin3, hair: P.hairBlack, hairStyle: 'bun', ...R('#5a7a5a'), veil: '#d9cdb5' },
  // the harbour
  baiulus: { skin: P.skin3, hair: P.hairBlack, hairStyle: 'short', blush: false, ...T('#8a7a5a', { accent: '#5a4a3a' }), load: 'amphora' },
  baiulus2: { skin: P.skin2, hair: '#3a2a1e', hairStyle: 'spiky', blush: false, ...T('#7a6a5a', { accent: '#5a4a3a' }), load: 'amphora' },
  portitor: { skin: P.skin1, hair: P.hairBrown, hairStyle: 'short', blush: false, ...T('#4a5a7a', { accent: '#c9a46a' }), tablet: true, satchel: '#6b4a2b' },
  piscatrix: { skin: P.skin2, hair: P.hairBrown, hairStyle: 'ponytail', ...R('#6a8a8a', { accent: '#efe2bd' }), topStyle: 'apron' },
  // houses and the bakery
  servus: { skin: P.skin3, hair: P.hairBlack, hairStyle: 'short', blush: false, ...T('#c9bfa8', { accent: '#8a7a5a' }), topStyle: 'apron' },
  // animals
  canis: { kind: 'dog', coat: '#8a6040', collar: '#a8332b' },
  canis2: { kind: 'dog', coat: '#3a3230' },
  gallina1: { kind: 'hen', coat: '#f2ead8' },
  gallina2: { kind: 'hen', coat: '#a8643a' },
  feles: { kind: 'cat', coat: '#c98a4a' },
});
