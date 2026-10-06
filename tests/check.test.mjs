// Typed-answer checker: real answers to the advanced-mode steps, right and wrong.
// Usage: node tests/check.test.mjs
import assert from 'node:assert/strict';
import { WORDS } from '../play/src/lexicon/latinData.js';
import { buildFormIndex } from '../play/src/lexicon/latin.js';
import { checkLatin } from '../play/src/lexicon/latinCheck.js';
import asinus from '../play/src/dialogue/tasks/asinus.js';

const env = { index: buildFormIndex(WORDS), words: new Map(WORDS.map((w) => [w.id, w])) };
const roses = asinus.nodes.rosae.adv.step;
const come = asinus.nodes.duc.adv.step;
let n = 0;
const ok = (step, text) => { const r = checkLatin(text, step, env); assert.ok(r.ok, `${text} → ${r.message}`); n++; return r; };
const bad = (step, text, kind, includes) => {
  const r = checkLatin(text, step, env);
  assert.ok(!r.ok, `${text} should fail`);
  assert.equal(r.issues[0].kind, kind, `${text}: ${r.message}`);
  if (includes) assert.ok(r.message.includes(includes), `${text}: “${r.message}” lacks “${includes}”`);
  n++;
};

// reported speech: any order, no macrons, any capitals
ok(roses, 'Phōtis dīcit tē rosās edere dēbēre.');
ok(roses, 'photis dicit te rosas edere debere');
ok(roses, 'Dicit te debere rosas edere');
ok(roses, 'te rosas edere debere Photis dixit');
// the gerundive version
ok(roses, 'Photis dicit tibi rosas edendas esse');
// macrons come back on a correct answer
assert.equal(ok(roses, 'photis dicit te rosas edere debere').restored, 'Phōtis dīcit tē rosās edere dēbēre');
// mistakes get a reason
bad(roses, 'Photis dicit tu rosas edere debere', 'form', 'accusative');
bad(roses, 'Photis dicit te rosas edere debes', 'form', 'dēbēre');
bad(roses, 'Photis dicit te rosae edere debere', 'form', 'rosās');
bad(roses, 'Photis dicit te rosas edere', 'missing');
bad(roses, 'Photis dicit te rosas edere debere et vinum', 'extra');
// a typo costs nothing: it's reported as unknown, first
bad(roses, 'Photis dicit te rosas edre debere', 'unknown', 'edre');

// purpose clause with nē
ok(come, 'Venī mēcum, Lūcī, nē Milō tē vēndat!');
ok(come, 'veni mecum ne Milo te vendat');
ok(come, 'Veni, Luci, ne te Milo vendat');
ok(come, 'Veni ne Milo te vendere possit');
bad(come, 'Veni mecum ne Milo te vendit', 'form', 'subjunctive');
bad(come, 'Veni mecum ne Milo te vendet', 'form', 'subjunctive');
bad(come, 'Venite mecum ne Milo te vendat', 'form', 'venī');
bad(come, 'Veni Lucius ne Milo te vendat', 'form', 'Lūcī');
bad(come, 'Veni mecum ut Milo te non vendat', 'missing', 'nē');

console.log(`check OK · ${n} answers`);
