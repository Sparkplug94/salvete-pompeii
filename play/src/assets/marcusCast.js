// Mārcus philosophus (design doc §III, INVENTED): the Familia Romana children,
// grown up, and the people of the tavern trail. Overworld sprites and
// encounter portraits are both drawn from these specs.
//
//   marcus     a celebrated scholar in a good toga, the emperor's letter in hand
//   iulia      his sister: a smart stola, a rose pinned at the shoulder
//   sextus     Iulia's husband, the real philosopher: plain tunic, wax tablet
//   diodorus   their old schoolmaster: bald, bearded, red-nosed, with his rod
//   mercator   an Alexandrian merchant in fine linen and gold (unnamed in Stage II)
//   mercatrix  his wife, in sea-green, kohl round her eyes (unnamed in Stage II)
//   hedone     the barkeeper with the famous price list (CIL IV 1679)
//   salvius    the landlord of the tavern with the painted dice fight (CIL IV 3494)

import { CHARACTERS } from './spriteGen.js';
import { P } from './palette.js';

const SANDAL = '#6b4a2b';
const T = (top, extra = {}) => ({ top, topStyle: 'tunic', accent: '#5a3a24', bottom: top, bottomStyle: 'tunic', shoes: SANDAL, ...extra });
const R = (top, extra = {}) => ({ top, topStyle: 'tunic', accent: '#e2b84f', bottom: top, bottomStyle: 'robe', shoes: SANDAL, ...extra });

Object.assign(CHARACTERS, {
  marcus: { skin: P.skin1, hair: P.hairBrown, hairStyle: 'curls', top: '#f4efe2', topStyle: 'toga', accent: '#e8e0cc', bottom: '#f4efe2', bottomStyle: 'robe', shoes: '#3a2a1e', clavus: '#a8232d', scroll: true },
  iulia: { skin: P.skin1, hair: P.hairBrown, hairStyle: 'bun', ...R('#7a3a5a', { accent: '#e2b84f' }), veil: '#e6c9d6' },
  sextus: { skin: P.skin1, hair: P.hairBlack, hairStyle: 'short', blush: false, ...T('#8a8a7a', { accent: '#5a5a4a' }), tablet: true },
  diodorus: { skin: P.skin2, hair: P.hairGrey, hairStyle: 'bald', beard: true, blush: true, top: '#e9e0c8', topStyle: 'chiton', accent: '#8a6a4a', bottom: '#e9e0c8', bottomStyle: 'robe', shoes: SANDAL, virga: true },
  mercator: { skin: P.skin3, hair: P.hairBlack, hairStyle: 'curls', beard: true, blush: false, top: '#f6f2e6', topStyle: 'chiton', accent: '#e2b84f', bottom: '#f6f2e6', bottomStyle: 'robe', shoes: '#a8822c' },
  mercatrix: { skin: P.skin2, hair: P.hairBlack, hairStyle: 'curls', kohl: true, ...R('#3f8a7a', { accent: '#e2b84f' }) },
  hedone: { skin: P.skin2, hair: P.hairAuburn, hairStyle: 'bun', ...R('#a8332b', { accent: '#efe2bd' }), topStyle: 'apron' },
  salvius: { skin: P.skin1, hair: P.hairBlack, hairStyle: 'short', beard: true, blush: false, ...T('#7a6a4a', { accent: '#e9e1d0' }), topStyle: 'apron' },
});
