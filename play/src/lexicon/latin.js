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
// Finite cells: v.<tense>.<person>[.subj][.pass], e.g. v.impf.3sg.subj.pass.
const tense = (stem, ends, t, tag = '') => ends.map((e, i) => [stem + e, `v.${t}.${P6[i]}${tag}`]);
const ends = (s) => s.split(' ');

// One-termination adjective of the third declension (participles in -ns):
// nom. amāns, stem amant-.
function ptcPres(nom, stem, tag) {
  const mf = [[null, 'is', 'ī', 'em', 'e', null], ['ēs', 'ium', 'ibus', 'ēs', 'ibus', 'ēs']];
  const nt = [[null, 'is', 'ī', null, 'e', null], ['ia', 'ium', 'ibus', 'ia', 'ibus', 'ia']];
  return [
    [nom, `${tag}.mf.nom.sg`], [nom, `${tag}.nt.nom.sg`], [nom, `${tag}.nt.acc.sg`],
    ...decline(stem, ...mf, `${tag}.mf`), ...decline(stem, ...nt, `${tag}.nt`),
  ];
}
// bonus-type participles and gerundives: stem + -us, -a, -um.
const ptc12 = (stem, tag) => [...decline(stem, ...END.n2, `${tag}.m`), ...decline(stem, ...END.n1, `${tag}.f`), ...decline(stem, ...END.n2n, `${tag}.nt`)];

// Present-system endings per conjugation. `b` is the stem without its
// theme vowel (am-, vid-, quaer-, cap-, aud-), `s` the full stem (amā-, vidē-…).
const CONJ = {
  v1: {
    pres: 'ō ās at āmus ātis ant', presP: 'or āris ātur āmur āminī antur',
    subj: 'em ēs et ēmus ētis ent', subjP: 'er ēris ētur ēmur ēminī entur',
    impf: [1, 'bam bās bat bāmus bātis bant'], impfP: [1, 'bar bāris bātur bāmur bāminī bantur'],
    fut: [1, 'bō bis bit bimus bitis bunt'], futP: [1, 'bor beris bitur bimur biminī buntur'],
    inf: [1, 're'], infP: [1, 'rī'], ptc: 'ant', ger: 'and',
  },
  v2: {
    pres: 'eō ēs et ēmus ētis ent', presP: 'eor ēris ētur ēmur ēminī entur',
    subj: 'eam eās eat eāmus eātis eant', subjP: 'ear eāris eātur eāmur eāminī eantur',
    impf: [1, 'bam bās bat bāmus bātis bant'], impfP: [1, 'bar bāris bātur bāmur bāminī bantur'],
    fut: [1, 'bō bis bit bimus bitis bunt'], futP: [1, 'bor beris bitur bimur biminī buntur'],
    inf: [1, 're'], infP: [1, 'rī'], ptc: 'ent', ger: 'end',
  },
  v3: {
    pres: 'ō is it imus itis unt', presP: 'or eris itur imur iminī untur',
    subj: 'am ās at āmus ātis ant', subjP: 'ar āris ātur āmur āminī antur',
    impf: [0, 'ēbam ēbās ēbat ēbāmus ēbātis ēbant'], impfP: [0, 'ēbar ēbāris ēbātur ēbāmur ēbāminī ēbantur'],
    fut: [0, 'am ēs et ēmus ētis ent'], futP: [0, 'ar ēris ētur ēmur ēminī entur'],
    inf: [0, 'ere'], infP: [0, 'ī'], ptc: 'ent', ger: 'end',
  },
  v3io: {
    pres: 'iō is it imus itis iunt', presP: 'ior eris itur imur iminī iuntur',
    subj: 'iam iās iat iāmus iātis iant', subjP: 'iar iāris iātur iāmur iāminī iantur',
    impf: [0, 'iēbam iēbās iēbat iēbāmus iēbātis iēbant'], impfP: [0, 'iēbar iēbāris iēbātur iēbāmur iēbāminī iēbantur'],
    fut: [0, 'iam iēs iet iēmus iētis ient'], futP: [0, 'iar iēris iētur iēmur iēminī ientur'],
    inf: [0, 'ere'], infP: [0, 'ī'], ptc: 'ient', ger: 'iend',
  },
  v4: {
    pres: 'iō īs it īmus ītis iunt', presP: 'ior īris ītur īmur īminī iuntur',
    subj: 'iam iās iat iāmus iātis iant', subjP: 'iar iāris iātur iāmur iāminī iantur',
    impf: [0, 'iēbam iēbās iēbat iēbāmus iēbātis iēbant'], impfP: [0, 'iēbar iēbāris iēbātur iēbāmur iēbāminī iēbantur'],
    fut: [0, 'iam iēs iet iēmus iētis ient'], futP: [0, 'iar iēris iētur iēmur iēminī ientur'],
    inf: [1, 're'], infP: [1, 'rī'], ptc: 'ient', ger: 'iend',
  },
};

// Perfect-system active forms from the perfect stem (amāv-, vīd-, i-).
function perfectSystem(p, out) {
  out.push(...tense(p, ends('ī istī it imus istis ērunt'), 'perf'));
  out.push(...tense(p, ends('eram erās erat erāmus erātis erant'), 'plup'));
  out.push(...tense(p, ends('erō eris erit erimus eritis erint'), 'futp'));
  out.push(...tense(p, ends('erim erīs erit erīmus erītis erint'), 'perf', '.subj'));
  out.push(...tense(p, ends('issem issēs isset issēmus issētis issent'), 'plup', '.subj'));
  out.push([`${p}isse`, 'v.inf.perf']);
}

function verbForms(w) {
  const C = CONJ[w.par];
  if (!C) return null;
  const s = w.stem; // amā- vidē- quaer- capi- audī-
  const b = w.par === 'v3' ? s : s.slice(0, -1);
  const pick = ([full, e]) => (full ? s : b) + e;
  const inf = pick(C.inf); // amāre, vidēre, quaerere, capere, audīre
  const infBase = inf.slice(0, -1); // the imperfect subjunctive is built on it
  const act = [];
  const pass = [];
  act.push(...tense(b, ends(C.pres), 'pres'));
  act.push(...tense(pick([C.impf[0], '']), ends(C.impf[1]), 'impf'));
  act.push(...tense(pick([C.fut[0], '']), ends(C.fut[1]), 'fut'));
  act.push(...tense(b, ends(C.subj), 'pres', '.subj'));
  act.push(...tense(infBase, ends('em ēs et ēmus ētis ent'), 'impf', '.subj'));
  act.push([inf, 'v.inf']);
  pass.push(...tense(b, ends(C.presP), 'pres', '.pass'));
  pass.push(...tense(pick([C.impfP[0], '']), ends(C.impfP[1]), 'impf', '.pass'));
  pass.push(...tense(pick([C.futP[0], '']), ends(C.futP[1]), 'fut', '.pass'));
  pass.push(...tense(b, ends(C.subjP), 'pres', '.subj.pass'));
  pass.push(...tense(infBase, ends('er ēris ētur ēmur ēminī entur'), 'impf', '.subj.pass'));
  pass.push([pick(C.infP), 'v.inf.pass']);

  const out = [];
  const ptcStem = b + C.ptc; // amant-, vident-, quaerent-, capient-, audient-
  const shared = [
    ...ptcPres(`${ptcStem.slice(0, -3)}${ptcStem.at(-3) === 'a' ? 'ā' : 'ē'}ns`, ptcStem, 'ptc.pres'),
    ...ptc12(b + C.ger, 'ptc.ger'),
  ];
  // The supine stem (amāt-, vīs-, duct-) gives the perfect passive and the
  // future active participles. First and fourth conjugations can guess it.
  const sup = w.sup ?? (w.par === 'v1' || w.par === 'v4' ? `${s}t` : null);
  if (w.dep) {
    // Deponents: passive forms, active meaning. Cells drop the '.pass'.
    out.push(...pass.map(([f, c]) => [f, c.replace('.pass', '')]));
    out.push([pick(C.inf), 'v.imp.sg'], [`${b}${ends(C.presP)[4]}`, 'v.imp.pl']);
    if (sup) out.push(...ptc12(sup, 'ptc.perf'), ...ptc12(`${sup}ūr`, 'ptc.fut'));
    return [...out, ...shared];
  }
  out.push(...act, ...pass);
  if (w.par === 'v3' || w.par === 'v3io') out.push([w.imp ?? `${b}e`, 'v.imp.sg'], [`${b}ite`, 'v.imp.pl']);
  else out.push([s, 'v.imp.sg'], [`${s}te`, 'v.imp.pl']);
  if (w.perf) perfectSystem(w.perf, out);
  if (sup) out.push(...ptc12(sup, 'ptc.perf'), ...ptc12(`${sup}ūr`, 'ptc.fut'));
  return [...out, ...shared];
}

// Irregular verbs, written out (row.par 'irr', row.irr names the verb;
// row.pre adds a prefix: ab + eō → abeō).
function irregularForms(w) {
  const pre = w.pre ?? '';
  const out = [];
  const add = (stem, list, t, tag = '') => out.push(...tense(pre + stem, ends(list), t, tag));
  switch (w.irr) {
    case 'sum':
      add('', 'sum es est sumus estis sunt', 'pres');
      add('', 'eram erās erat erāmus erātis erant', 'impf');
      add('', 'erō eris erit erimus eritis erunt', 'fut');
      add('', 'sim sīs sit sīmus sītis sint', 'pres', '.subj');
      add('', 'essem essēs esset essēmus essētis essent', 'impf', '.subj');
      out.push([`${pre}esse`, 'v.inf'], [`${pre}es`, 'v.imp.sg'], [`${pre}este`, 'v.imp.pl'], [`${pre}estō`, 'v.imp.fut']);
      perfectSystem(`${pre}fu`, out);
      out.push(...ptc12(`${pre}futūr`, 'ptc.fut'), [`${pre}fore`, 'v.inf.fut']);
      break;
    case 'possum':
      add('', 'possum potes potest possumus potestis possunt', 'pres');
      add('', 'poteram poterās poterat poterāmus poterātis poterant', 'impf');
      add('', 'poterō poteris poterit poterimus poteritis poterunt', 'fut');
      add('', 'possim possīs possit possīmus possītis possint', 'pres', '.subj');
      add('', 'possem possēs posset possēmus possētis possent', 'impf', '.subj');
      out.push(['posse', 'v.inf']);
      perfectSystem('potu', out);
      break;
    case 'volo':
      add('', 'volō vīs vult volumus vultis volunt', 'pres');
      add('volē', 'bam bās bat bāmus bātis bant', 'impf');
      add('vol', 'am ēs et ēmus ētis ent', 'fut');
      add('vel', 'im īs it īmus ītis int', 'pres', '.subj');
      add('vell', 'em ēs et ēmus ētis ent', 'impf', '.subj');
      out.push(['velle', 'v.inf']);
      perfectSystem('volu', out);
      out.push(...ptcPres('volēns', 'volent', 'ptc.pres'));
      break;
    case 'nolo':
      add('', 'nōlō nōn·vīs nōn·vult nōlumus nōn·vultis nōlunt', 'pres');
      add('nōlē', 'bam bās bat bāmus bātis bant', 'impf');
      add('nōl', 'am ēs et ēmus ētis ent', 'fut');
      add('nōl', 'im īs it īmus ītis int', 'pres', '.subj');
      add('nōll', 'em ēs et ēmus ētis ent', 'impf', '.subj');
      out.push(['nōlle', 'v.inf'], ['nōlī', 'v.imp.sg'], ['nōlīte', 'v.imp.pl']);
      perfectSystem('nōlu', out);
      // “nōn vīs” is two words; keep only the one-word forms
      return out.filter(([f]) => !f.includes('·'));
    case 'eo':
      add('', 'eō īs it īmus ītis eunt', 'pres');
      add('ī', 'bam bās bat bāmus bātis bant', 'impf');
      add('ī', 'bō bis bit bimus bitis bunt', 'fut');
      add('e', 'am ās at āmus ātis ant', 'pres', '.subj');
      add('īr', 'em ēs et ēmus ētis ent', 'impf', '.subj');
      out.push([`${pre}īre`, 'v.inf'], [`${pre}ī`, 'v.imp.sg'], [`${pre}īte`, 'v.imp.pl']);
      add('', 'iī īstī iit iimus īstis iērunt', 'perf');
      add('i', 'eram erās erat erāmus erātis erant', 'plup');
      add('i', 'erim erīs erit erīmus erītis erint', 'perf', '.subj');
      add('', 'īssem īssēs īsset īssēmus īssētis īssent', 'plup', '.subj');
      out.push([`${pre}īsse`, 'v.inf.perf'], [`${pre}iisse`, 'v.inf.perf']);
      out.push(...ptcPres(`${pre}iēns`, `${pre}eunt`, 'ptc.pres'), ...ptc12(`${pre}itūr`, 'ptc.fut'));
      break;
    default:
      return null;
  }
  return out;
}

// Every [form, cell] pair for a word row.
export function formsOf(w) {
  if (w.par === 'inv') return [[w.lemma, 'inv']];
  if (w.par === 'forms') return w.forms.map((f) => (Array.isArray(f) ? f : [f, 'form']));
  const f = w.par === 'irr' ? irregularForms(w) : nounForms(w) ?? adjForms(w) ?? verbForms(w);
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
  // A participle loses ties to a word of its own: lectus is “bed” before it
  // is “having been read”. (sort is stable, so word-list order holds otherwise)
  for (const list of index.values()) list.sort((a, b) => a.cell.startsWith('ptc.') - b.cell.startsWith('ptc.'));
  return index;
}

// Split running text into word and non-word tokens. Words keep their own
// spelling; `ids` lists every lemma the form could belong to (first = default).
const WORD = /[A-Za-zÀ-ɏ̄]+/g;
const ENCLITICS = ['que', 'ne', 've'];
const ENCLITIC_IDS = new Set(['que', 'ne']);

export function tokenize(text, index) {
  const out = [];
  let last = 0;
  for (const m of text.matchAll(WORD)) {
    if (m.index > last) out.push({ text: text.slice(last, m.index), id: null });
    const word = m[0];
    // On its own, “ne” is the conjunction nē, never the enclitic -ne.
    const all = index.get(formKey(word));
    const solo = all?.filter((h) => !ENCLITIC_IDS.has(h.id));
    let hits = solo?.length ? solo : all;
    // Macrons decide between words that differ only by them: hic “this” is
    // not hīc “here”, māne “in the morning” is not manē “stay!”.
    if (hits) {
      const exact = hits.filter((h) => h.form.toLowerCase() === word.toLowerCase());
      if (exact.length && exact.length < hits.length) hits = [...exact, ...hits.filter((h) => !exact.includes(h))];
    }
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

const CASE_NAME = { nom: 'nominative', gen: 'genitive', dat: 'dative', acc: 'accusative', abl: 'ablative', voc: 'vocative', loc: 'locative' };
const TENSE_NAME = { pres: 'present', impf: 'imperfect', fut: 'future', perf: 'perfect', plup: 'pluperfect', futp: 'future perfect' };
const GENDER_NAME = { m: 'masculine', f: 'feminine', nt: 'neuter', mf: 'masc./fem.' };
const PTC_NAME = { pres: 'present participle', perf: 'perfect participle', fut: 'future participle', ger: 'gerundive' };

// 'n.acc.sg' → 'accusative singular'; 'v.impf.3sg.subj' → 'imperfect subjunctive, “he/she”'
export function describeCell(cell) {
  const parts = cell.split('.');
  if (parts[0] === 'v') {
    if (parts[1] === 'inf') return { perf: 'perfect infinitive', pass: 'passive infinitive', fut: 'future infinitive' }[parts[2]] ?? 'infinitive';
    if (parts[1] === 'imp') return `command (${parts[2] === 'pl' ? 'to several' : 'to one person'})`;
    const [, t, pn = ''] = parts;
    if (!TENSE_NAME[t]) return '';
    const person = { 1: '“I/we”', 2: '“you”', 3: '“he/she/they”' }[pn[0]];
    const mood = parts.includes('subj') ? ' subjunctive' : '';
    const voice = parts.includes('pass') ? ' passive' : '';
    return `${TENSE_NAME[t]}${mood}${voice}, ${person}${pn.endsWith('pl') ? ' (plural)' : ''}`;
  }
  if (parts[0] === 'ptc') {
    const [, k, g, c, num] = parts;
    return `${PTC_NAME[k]}, ${GENDER_NAME[g]} ${CASE_NAME[c]} ${num === 'pl' ? 'plural' : 'singular'}`;
  }
  if (CASE_NAME[parts[1]]) return `${CASE_NAME[parts[1]]}${parts[2] ? ` ${parts[2] === 'pl' ? 'plural' : 'singular'}` : ''}`;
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
