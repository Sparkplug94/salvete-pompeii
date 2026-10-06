// Morphology and parsing checks against hand-written reference forms.
// Usage: node tests/morph.test.mjs
import assert from 'node:assert/strict';
import { WORDS } from '../play/src/lexicon/latinData.js';
import { buildFormIndex, formsOf, tokenize, roman, numberWord } from '../play/src/lexicon/latin.js';

const byId = Object.fromEntries(WORDS.map((w) => [w.id, w]));
const forms = (id, cell) => formsOf(byId[id]).filter(([, c]) => c === cell).map(([f]) => f);
const index = buildFormIndex(WORDS);
let n = 0;
const eq = (a, b, msg) => { assert.deepEqual(a, b, msg); n++; };

// first declension
eq(forms('puella', 'n.acc.sg'), ['puellam']);
eq(forms('puella', 'n.abl.sg'), ['puellā']);
eq(forms('puella', 'n.gen.pl'), ['puellārum']);
// second declension, including the -ius vocative
eq(forms('asinus', 'n.voc.sg'), ['asine']);
eq(forms('lucius', 'n.voc.sg'), ['Lūcī']);
eq(forms('avus', 'n.voc.sg'), ['ave']);
eq(forms('puer', 'n.gen.sg'), ['puerī']);
eq(forms('templum', 'n.nom.pl'), ['templa']);
// third declension, i-stems, neuters
eq(forms('panis', 'n.acc.sg'), ['pānem']);
eq(forms('panis', 'n.acc.pl'), ['pānēs']);
eq(forms('navis', 'n.gen.pl'), ['nāvium']);
eq(forms('corpus', 'n.nom.pl'), ['corpora']);
eq(forms('corpus', 'n.acc.sg'), ['corpus']);
// fourth declension
eq(forms('portus', 'n.abl.sg'), ['portū']);
// adjectives
eq(forms('pulcher', 'f.nom.sg'), ['pulchra']);
eq(forms('bonus', 'nt.nom.pl'), ['bona']);
eq(forms('miser', 'f.acc.sg'), ['miseram']);
// verbs
eq(forms('amo', 'v.pres.3pl'), ['amant']);
eq(forms('video', 'v.pres.2sg'), ['vidēs']);
eq(forms('quaero', 'v.pres.1sg'), ['quaerō']);
eq(forms('capio', 'v.pres.3pl'), ['capiunt']);
eq(forms('venio', 'v.imp.sg'), ['venī']);
eq(forms('dico', 'v.imp.sg'), ['dīc']);
eq(forms('neco', 'v.perf.3sg'), ['necāvit']);
eq(forms('habeo', 'v.fut.1sg'), ['habēbō']);
eq(forms('quaero', 'v.fut.1sg'), ['quaeram']);

// parsing: macrons are optional, case is ignored, enclitics split off
const ids = (text) => tokenize(text, index).filter((t) => t.id).map((t) => t.id);
eq(ids('Lūcium quaerō.'), ['lucius', 'quaero']);
eq(ids('lucium quaero'), ['lucius', 'quaero']);
eq(ids('Vidēsne?'), ['video', 'ne']);
eq(ids('Bene'), ['bene'], '“bene” is a word, not bē + -ne');
eq(ids('Pānem volō.'), ['panis', 'volo'], '“volō” defaults to “want”, not “fly”');
eq(index.get('volo').map((h) => h.id).sort(), ['volo', 'volo_fly']);

// numbers
eq(roman(4), 'IV');
eq(roman(16), 'XVI');
eq(roman(79), 'LXXIX');
eq(numberWord(4), 'quattuor');

console.log(`morph OK · ${n} checks`);
