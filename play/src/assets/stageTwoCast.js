// Stage II cast: Tlepolemus ("Haemus"), Charite, the robber chief, Vibius the
// innkeeper, the auctioneer and town crier, Philebus and his fellow priests of
// the Syrian goddess (saffron robes), Sabinus the miller, Pullus the fuller's
// apprentice, and the Greek gardener. Portraits are drawn from these specs.

import { CHARACTERS } from './spriteGen.js';
import { P } from './palette.js';

const SANDAL = '#6b4a2b';
const T = (top, extra = {}) => ({ top, topStyle: 'tunic', accent: '#5a3a24', bottom: top, bottomStyle: 'tunic', shoes: SANDAL, ...extra });
const R = (top, extra = {}) => ({ top, topStyle: 'tunic', accent: '#e2b84f', bottom: top, bottomStyle: 'robe', shoes: SANDAL, ...extra });
const SAFFRON = (extra = {}) => ({ blush: false, top: '#e8a33a', topStyle: 'priest', accent: '#a8232d', bottom: '#e8a33a', bottomStyle: 'robe', shoes: SANDAL, ...extra });

Object.assign(CHARACTERS, {
  tlepolemus: { skin: P.skin1, hair: P.hairBrown, hairStyle: 'spiky', ...T('#4a4038', { accent: '#e2b84f', clavus: '#a8232d' }) },
  charite: { skin: P.skin1, hair: P.hairAuburn, hairStyle: 'curls', ...R('#f3e6c8', { accent: '#e8792f' }) }, // the bride's flame-coloured veil
  latroDux: { skin: P.skin3, hair: '#2a2020', hairStyle: 'short', beard: true, blush: false, ...T('#5a2a24', { accent: '#2a201a' }) },
  caupo: { skin: P.skin2, hair: P.hairGrey, hairStyle: 'bald', beard: true, ...T('#8a6a3a', { accent: '#e9e1d0' }), topStyle: 'apron' },
  praeco: { skin: P.skin2, hair: P.hairBlack, hairStyle: 'short', blush: false, ...T('#f3efe4', { accent: '#a8232d' }) },
  philebus: { skin: P.skin2, hair: P.hairBlack, hairStyle: 'curls', kohl: true, ...SAFFRON() },
  gallus: { skin: P.skin1, hair: P.hairAuburn, hairStyle: 'curls', kohl: true, ...SAFFRON() },
  sabinus: { skin: P.skin1, hair: P.hairBrown, hairStyle: 'short', beard: true, ...T('#e9e1d0', { accent: '#7a5332' }), topStyle: 'apron' },
  pullus: { skin: P.skin2, hair: P.hairBlack, hairStyle: 'spiky', ...T('#9ab0c4', { accent: '#5a7a9a' }) },
  hortulanus: { skin: P.skin3, hair: P.hairGrey, hairStyle: 'short', beard: true, top: '#7a9a4f', topStyle: 'chiton', accent: '#d6b86a', bottom: '#7a9a4f', bottomStyle: 'tunic', shoes: SANDAL, hat: 'straw', hatColor: '#d6b86a' },
  // the goat from the priests' "miracle" (Stage II, the won auction)
  caper: { kind: 'goat', coat: '#e6dfd0' },
  anus: { skin: P.skin2, hair: P.hairGrey, hairStyle: 'bun', ...R('#5a4a40', { accent: '#3a2a1a' }) },
});
