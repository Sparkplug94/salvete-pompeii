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
// subjunctive, all conjugations
eq(forms('amo', 'v.pres.3sg.subj'), ['amet']);
eq(forms('video', 'v.pres.1pl.subj'), ['videāmus']);
eq(forms('dico', 'v.pres.3sg.subj'), ['dīcat']);
eq(forms('capio', 'v.pres.3pl.subj'), ['capiant']);
eq(forms('venio', 'v.pres.2sg.subj'), ['veniās']);
eq(forms('amo', 'v.impf.3sg.subj'), ['amāret']);
eq(forms('capio', 'v.impf.1sg.subj'), ['caperem']);
eq(forms('venio', 'v.impf.3pl.subj'), ['venīrent']);
eq(forms('dico', 'v.plup.3sg.subj'), ['dīxisset']);
eq(forms('video', 'v.perf.3sg.subj'), ['vīderit']);
eq(forms('neco', 'v.plup.3pl'), ['necāverant']);
eq(forms('neco', 'v.futp.1sg'), ['necāverō']);
// passive
eq(forms('amo', 'v.pres.3sg.pass'), ['amātur']);
eq(forms('video', 'v.impf.3pl.pass'), ['vidēbantur']);
eq(forms('duco', 'v.fut.3sg.pass'), ['dūcētur']);
eq(forms('capio', 'v.pres.3pl.pass'), ['capiuntur']);
eq(forms('audio', 'v.pres.2sg.pass'), ['audīris']);
eq(forms('dico', 'v.impf.3sg.subj.pass'), ['dīcerētur']);
// infinitives
eq(forms('duco', 'v.inf.pass'), ['dūcī']);
eq(forms('audio', 'v.inf.pass'), ['audīrī']);
eq(forms('dico', 'v.inf.perf'), ['dīxisse']);
// participles and gerundives
eq(forms('amo', 'ptc.pres.mf.nom.sg'), ['amāns']);
eq(forms('capio', 'ptc.pres.mf.acc.sg'), ['capientem']);
eq(forms('venio', 'ptc.pres.mf.gen.pl'), ['venientium']);
eq(forms('facio', 'ptc.perf.nt.nom.sg'), ['factum']);
eq(forms('video', 'ptc.perf.f.nom.sg'), ['vīsa']);
eq(forms('neco', 'ptc.fut.m.nom.sg'), ['necātūrus']);
eq(forms('edo', 'ptc.ger.f.acc.pl'), ['edendās']);
eq(forms('capio', 'ptc.ger.m.nom.sg'), ['capiendus']);
// deponents: passive forms, active meaning
eq(forms('sequor', 'v.pres.3pl'), ['sequuntur']);
eq(forms('sequor', 'v.imp.sg'), ['sequere']);
eq(forms('sequor', 'v.inf'), ['sequī']);
eq(forms('sequor', 'ptc.perf.m.nom.sg'), ['secūtus']);
// irregulars
eq(forms('sum', 'v.pres.3sg.subj'), ['sit']);
eq(forms('sum', 'v.impf.3pl.subj'), ['essent']);
eq(forms('sum', 'v.plup.3sg.subj'), ['fuisset']);
eq(forms('volo', 'v.pres.1sg.subj'), ['velim']);
eq(forms('volo', 'v.impf.3sg.subj'), ['vellet']);
eq(forms('eo', 'v.impf.3sg.subj'), ['īret']);
eq(forms('eo', 'v.perf.3sg'), ['iit']);
eq(forms('abeo', 'v.pres.3sg.subj'), ['abeat']);
eq(forms('possum', 'v.pres.3pl.subj'), ['possint']);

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
