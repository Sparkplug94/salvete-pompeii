// Latin morphology: builds every form of a lemma from its paradigm code and
// stems, and indexes forms so running text can be parsed back to lemmas.
// Pure module (no DOM), so tools/lint.mjs can import it under Node.
//
// Paradigm codes (row.par):
//   n1 puella · n2 servus · n2r puer/ager (stem given) · n2n verbum
//   n3 pānis (stem given; i: true → gen. pl. -ium) · n3n corpus · n4 portus · n5 diēs
//   a12 bonus, -a, -um (stem given for pulcher-type) · a3 omnis, -e
//   v1 amō · v2 videō · v3 quaerō · v3io capiō · v4 veniō  (stem + perfect stem)
//   forms: explicit list for irregulars, pronouns and numbers
//   inv: one unchanging form (adverbs, prepositions, conjunctions …)
// Cells are short labels: 'n.acc.sg', 'v.pres.1sg', 'v.imp.sg' …

export const stripMacrons = (s) => s.normalize('NFD').replace(/[̄̆]/g, '').normalize('NFC');
export const formKey = (s) => stripMacrons(s).toLowerCase();

const CASES = ['nom', 'gen', 'dat', 'acc', 'abl', 'voc'];

function decline(stem, sg, pl, tag) {
  const out = [];
  sg.forEach((e, i) => e != null && out.push([stem + e, `${tag}.${CASES[i]}.sg`]));
  pl.forEach((e, i) => e != null && out.push([stem + e, `${tag}.${CASES[i]}.pl`]));
  return out;
}

const END = {
  n1: [['a', 'ae', 'ae', 'am', 'ā', 'a'], ['ae', 'ārum', 'īs', 'ās', 'īs', 'ae']],
  n2: [['us', 'ī', 'ō', 'um', 'ō', 'e'], ['ī', 'ōrum', 'īs', 'ōs', 'īs', 'ī']],
  n2r: [[null, 'ī', 'ō', 'um', 'ō', null], ['ī', 'ōrum', 'īs', 'ōs', 'īs', 'ī']],
  n2n: [['um', 'ī', 'ō', 'um', 'ō', 'um'], ['a', 'ōrum', 'īs', 'a', 'īs', 'a']],
  n3: [[null, 'is', 'ī', 'em', 'e', null], ['ēs', 'um', 'ibus', 'ēs', 'ibus', 'ēs']],
  n3n: [[null, 'is', 'ī', null, 'e', null], ['a', 'um', 'ibus', 'a', 'ibus', 'a']],
  n4: [['us', 'ūs', 'uī', 'um', 'ū', 'us'], ['ūs', 'uum', 'ibus', 'ūs', 'ibus', 'ūs']],
  n5: [['ēs', 'eī', 'eī', 'em', 'ē', 'ēs'], ['ēs', 'ērum', 'ēbus', 'ēs', 'ēbus', 'ēs']],
};

function nounForms(w) {
  const { par, lemma } = w;
  switch (par) {
    case 'n1': return decline(lemma.slice(0, -1), ...END.n1, 'n');
    case 'n2': {
      const stem = lemma.slice(0, -2);
      const f = decline(stem, ...END.n2, 'n');
      // Lūcius → Lūcī, fīlius → fīlī
      if (stem.endsWith('i')) f.find((x) => x[1] === 'n.voc.sg')[0] = stem.slice(0, -1) + 'ī';
      return f;
    }
    case 'n2r': return [[lemma, 'n.nom.sg'], [lemma, 'n.voc.sg'], ...decline(w.stem, ...END.n2r, 'n')];
    case 'n2n': return decline(lemma.slice(0, -2), ...END.n2n, 'n');
    case 'n3': {
      const f = [[lemma, 'n.nom.sg'], [lemma, 'n.voc.sg'], ...decline(w.stem, ...END.n3, 'n')];
      if (w.i) f.find((x) => x[1] === 'n.gen.pl')[0] = `${w.stem}ium`;
      return f;
    }
    case 'n3n': return [[lemma, 'n.nom.sg'], [lemma, 'n.acc.sg'], [lemma, 'n.voc.sg'], ...decline(w.stem, ...END.n3n, 'n')];
    case 'n4': return decline(lemma.slice(0, -2), ...END.n4, 'n');
    case 'n5': return decline(lemma.slice(0, -2), ...END.n5, 'n');
    default: return null;
  }
}

function adjForms(w) {
  if (w.par === 'a12') {
    const stem = w.stem ?? w.lemma.slice(0, -2);
    const m = w.stem ? [[w.lemma, 'm.nom.sg'], [w.lemma, 'm.voc.sg'], ...decline(stem, ...END.n2r, 'm')] : decline(stem, ...END.n2, 'm');
    return [...m, ...decline(stem, ...END.n1, 'f'), ...decline(stem, ...END.n2n, 'nt')];
  }
  if (w.par === 'a3') { // omnis, -e
    const stem = w.lemma.slice(0, -2);
    const mf = [['is', 'is', 'ī', 'em', 'ī', 'is'], ['ēs', 'ium', 'ibus', 'ēs', 'ibus', 'ēs']];
    const nt = [['e', 'is', 'ī', 'e', 'ī', 'e'], ['ia', 'ium', 'ibus', 'ia', 'ibus', 'ia']];
    return [...decline(stem, ...mf, 'mf'), ...decline(stem, ...nt, 'nt')];
  }
  return null;
}

const P6 = ['1sg', '2sg', '3sg', '1pl', '2pl', '3pl'];
const tense = (stem, ends, t) => ends.map((e, i) => [stem + e, `v.${t}.${P6[i]}`]);

function verbForms(w) {
  const s = w.stem; // amā- vidē- quaer- capi- audī-
  const out = [];
  const conj = w.par;
  if (conj === 'v1') {
    const b = s.slice(0, -1); // am
    out.push(...tense(b, ['ō', 'ās', 'at', 'āmus', 'ātis', 'ant'], 'pres'));
    out.push(...tense(s, ['bam', 'bās', 'bat', 'bāmus', 'bātis', 'bant'], 'impf'));
    out.push(...tense(s, ['bō', 'bis', 'bit', 'bimus', 'bitis', 'bunt'], 'fut'));
    out.push([s, 'v.imp.sg'], [`${s}te`, 'v.imp.pl'], [`${s}re`, 'v.inf']);
  } else if (conj === 'v2') {
    const b = s.slice(0, -1); // vid
    out.push(...tense(b, ['eō', 'ēs', 'et', 'ēmus', 'ētis', 'ent'], 'pres'));
    out.push(...tense(s, ['bam', 'bās', 'bat', 'bāmus', 'bātis', 'bant'], 'impf'));
    out.push(...tense(s, ['bō', 'bis', 'bit', 'bimus', 'bitis', 'bunt'], 'fut'));
    out.push([s, 'v.imp.sg'], [`${s}te`, 'v.imp.pl'], [`${s}re`, 'v.inf']);
  } else if (conj === 'v3') {
    out.push(...tense(s, ['ō', 'is', 'it', 'imus', 'itis', 'unt'], 'pres'));
    out.push(...tense(s, ['ēbam', 'ēbās', 'ēbat', 'ēbāmus', 'ēbātis', 'ēbant'], 'impf'));
    out.push(...tense(s, ['am', 'ēs', 'et', 'ēmus', 'ētis', 'ent'], 'fut'));
    out.push([w.imp ?? `${s}e`, 'v.imp.sg'], [`${s}ite`, 'v.imp.pl'], [`${s}ere`, 'v.inf']);
  } else if (conj === 'v3io') {
    const b = s.slice(0, -1); // cap
    out.push(...tense(b, ['iō', 'is', 'it', 'imus', 'itis', 'iunt'], 'pres'));
    out.push(...tense(b, ['iēbam', 'iēbās', 'iēbat', 'iēbāmus', 'iēbātis', 'iēbant'], 'impf'));
    out.push(...tense(b, ['iam', 'iēs', 'iet', 'iēmus', 'iētis', 'ient'], 'fut'));
    out.push([`${b}e`, 'v.imp.sg'], [`${b}ite`, 'v.imp.pl'], [`${b}ere`, 'v.inf']);
  } else if (conj === 'v4') {
    const b = s.slice(0, -1); // aud
    out.push(...tense(b, ['iō', 'īs', 'it', 'īmus', 'ītis', 'iunt'], 'pres'));
    out.push(...tense(b, ['iēbam', 'iēbās', 'iēbat', 'iēbāmus', 'iēbātis', 'iēbant'], 'impf'));
    out.push(...tense(b, ['iam', 'iēs', 'iet', 'iēmus', 'iētis', 'ient'], 'fut'));
    out.push([s, 'v.imp.sg'], [`${s}te`, 'v.imp.pl'], [`${s}re`, 'v.inf']);
  } else {
    return null;
  }
  if (w.perf) out.push(...tense(w.perf, ['ī', 'istī', 'it', 'imus', 'istis', 'ērunt'], 'perf'));
  return out;
}

// Every [form, cell] pair for a word row.
export function formsOf(w) {
  if (w.par === 'inv') return [[w.lemma, 'inv']];
  if (w.par === 'forms') return w.forms.map((f) => (Array.isArray(f) ? f : [f, 'form']));
  const f = nounForms(w) ?? adjForms(w) ?? verbForms(w);
  if (!f) throw new Error(`Word "${w.id}": unknown paradigm "${w.par}"`);
  return [...f, ...(w.extra ?? []).map((x) => (Array.isArray(x) ? x : [x, 'form']))];
}

// form key → [{ id, cell, form }], in word-list order (earlier rows win ties).
export function buildFormIndex(words) {
  const index = new Map();
  for (const w of words) {
    for (const [form, cell] of formsOf(w)) {
      const key = formKey(form);
      if (!index.has(key)) index.set(key, []);
      const list = index.get(key);
      if (!list.some((r) => r.id === w.id && r.cell === cell)) list.push({ id: w.id, cell, form });
    }
  }
  return index;
}

// Split running text into word and non-word tokens. Words keep their own
// spelling; `ids` lists every lemma the form could belong to (first = default).
const WORD = /[A-Za-zÀ-ɏ̄]+/g;
const ENCLITICS = ['que', 'ne', 've'];

export function tokenize(text, index) {
  const out = [];
  let last = 0;
  for (const m of text.matchAll(WORD)) {
    if (m.index > last) out.push({ text: text.slice(last, m.index), id: null });
    const word = m[0];
    const hits = index.get(formKey(word));
    if (hits) {
      out.push({ text: word, id: hits[0].id, hits });
    } else {
      const enc = ENCLITICS.find((e) => formKey(word).endsWith(e) && index.has(formKey(word).slice(0, -e.length)));
      if (enc) {
        const base = word.slice(0, word.length - enc.length);
        const bh = index.get(formKey(base));
        out.push({ text: base, id: bh[0].id, hits: bh });
        const eh = index.get(enc);
        out.push({ text: word.slice(base.length), id: eh?.[0].id ?? null, hits: eh });
      } else {
        out.push({ text: word, id: null });
      }
    }
    last = m.index + word.length;
  }
  if (last < text.length) out.push({ text: text.slice(last), id: null });
  return out;
}

const CASE_NAME = { nom: 'nominative', gen: 'genitive', dat: 'dative', acc: 'accusative', abl: 'ablative', voc: 'vocative' };
const TENSE_NAME = { pres: 'present', impf: 'imperfect', fut: 'future', perf: 'perfect' };

// 'n.acc.sg' → 'accusative singular'
export function describeCell(cell) {
  const parts = cell.split('.');
  if (parts[0] === 'v') {
    if (parts[1] === 'inf') return 'infinitive';
    if (parts[1] === 'imp') return `command (${parts[2] === 'sg' ? 'to one person' : 'to several'})`;
    const [, t, pn] = parts;
    const person = { 1: '“I/we”', 2: '“you”', 3: '“he/she/they”' }[pn[0]];
    return `${TENSE_NAME[t]}, ${person}${pn.endsWith('pl') ? ' (plural)' : ''}`;
  }
  if (CASE_NAME[parts[1]]) return `${CASE_NAME[parts[1]]} ${parts[2] === 'pl' ? 'plural' : 'singular'}`;
  return '';
}

// Roman numerals and number words, for prices and counts.
export function roman(n) {
  const R = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = '';
  for (const [v, s] of R) while (n >= v) { out += s; n -= v; }
  return out;
}

const NUM = ['nihil', 'ūnus', 'duo', 'trēs', 'quattuor', 'quīnque', 'sex', 'septem', 'octō', 'novem', 'decem',
  'ūndecim', 'duodecim', 'tredecim', 'quattuordecim', 'quīndecim', 'sēdecim', 'septendecim', 'duodēvīgintī', 'ūndēvīgintī', 'vīgintī'];
export const numberWord = (n) => NUM[n] ?? roman(n);
