// Content lint: every Latin word in tasks and maps must parse, every task
// graph must be whole, every wrong option needs its own reaction.
// Usage: node tools/lint.mjs
import { WORDS } from '../play/src/lexicon/latinData.js';
import { buildFormIndex, tokenize, formsOf } from '../play/src/lexicon/latin.js';
import { TASKS } from '../play/src/dialogue/tasks/index.js';
import { checkLatin } from '../play/src/lexicon/latinCheck.js';

const index = buildFormIndex(WORDS);
const SAMPLE = { NAME: 'Marcus', PATRIA: 'Hispānia', PATRIA_ACC: 'Hispāniam', PATRIA_ABL: 'Hispāniā', PATRIA_EN: 'Spain', GENS: 'Hispānus', GENS_EN: 'Spanish', AMICE: 'amīce', PUER: 'puer' };
const fill = (t) => t.replace(/\{(\w+)\}/g, (_, k) => SAMPLE[k] ?? k);
const problems = [];
const unknown = new Map();

function check(where, text) {
  if (typeof text !== 'string') return;
  // Greek on purpose (the gardener in Stage II): drop it before parsing
  for (const tok of tokenize(fill(text).replace(/\p{Script=Greek}+/gu, ' '), index)) {
    if (tok.id || !/\p{L}/u.test(tok.text) || tok.text === 'Marcus') continue;
    if (/^[Α-ω]+$/.test(tok.text)) continue; // Greek on purpose
    if (!unknown.has(tok.text)) unknown.set(tok.text, where);
  }
}
const la = (l) => (Array.isArray(l) ? l[0] : l?.la ?? l?.zh);

const ids = new Set();
const byId = new Map(WORDS.map((w) => [w.id, w]));
for (const w of WORDS) {
  if (ids.has(w.id)) problems.push(`duplicate word id ${w.id}`);
  ids.add(w.id);
  try { formsOf(w); } catch (e) { problems.push(e.message); }
}

for (const t of Object.values(TASKS)) {
  if (!t.nodes[t.start]) problems.push(`${t.id}: missing start node`);
  // each node, and its advanced-mode version (node.adv) on top of it
  const variants = Object.entries(t.nodes).flatMap(([nid, n]) => [[nid, n], ...(n.adv ? [[`${nid}(adv)`, { ...n, ...n.adv }]] : [])]);
  for (const [nid, n] of variants) {
    const at = `${t.id}.${nid}`;
    if (n.next && n.next !== 'end' && !t.nodes[n.next]) problems.push(`${at}: next "${n.next}" missing`);
    check(at, la(n.say));
    const s = n.step ?? {};
    for (const o of s.options ?? []) {
      check(at, o.la);
      if (!o.correct && !o.react) problems.push(`${at}: wrong option "${o.la}" has no reaction`);
      if (o.react) check(at, la(o.react));
    }
    for (const o of s.alt ?? []) {
      check(at, o.la);
      if (!t.outcomes?.[o.outcome]) problems.push(`${at}: alt outcome "${o.outcome}" not defined`);
    }
    for (const f of [...(s.target ?? []), ...(s.distractors ?? [])]) check(at, f);
    for (const r of [s.react, ...Object.values(s.reacts ?? {})]) if (r) check(at, la(r));
    if (s.type === 'choice' && !(s.options ?? []).some((o) => o.correct)) problems.push(`${at}: no correct option`);
    // Psyche: the sort step (dialogue/sortStep.js)
    if (s.type === 'sort') {
      for (const g of s.groups ?? []) if (!ids.has(g.word)) problems.push(`${at}: sort group "${g.id}" has unknown word "${g.word}"`);
      if (!s.items?.length) problems.push(`${at}: sort step with no items`);
      for (const it of s.items ?? []) {
        if (!(s.groups ?? []).some((g) => g.id === it.group)) problems.push(`${at}: sort item "${it.id}" has no group "${it.group}"`);
        if (!it.react && !s.reacts?.[it.id] && !s.react) problems.push(`${at}: sort item "${it.id}" has no reaction for a wrong drop`);
        if (it.react) check(at, la(it.react));
      }
      if (s.timer?.react) check(at, la(s.timer.react));
    }
    if (s.type === 'write') {
      for (const q of s.accept.flat()) for (const w of [q.w].flat()) if (!ids.has(w)) problems.push(`${at}: unknown word id "${w}"`);
      check(at, s.model);
      const r = checkLatin(s.model, s, { index, words: byId });
      if (!r.ok) problems.push(`${at}: the model answer fails its own check: ${r.message}`);
    }
  }
}

// Latin inside map scripts and story code: L('Speaker', 'Latin', 'English'),
// and the tablet's letters ['Latin', '', 'English'].
const { readFile, readdir } = await import('node:fs/promises');
const src = new URL('../play/src/', import.meta.url);
const files = [
  ...(await readdir(new URL('world/maps/', src), { recursive: true })).filter((f) => f.endsWith('.js')).map((f) => `world/maps/${f}`),
  'story/stageOne.js', 'world/companion.js', 'lexicon/phoneUI.js',
  'story/sideQuests.js', // side quests
  'story/sideLines.js', // side lines
];
for (const f of files) {
  const text = await readFile(new URL(f, src), 'utf8');
  for (const m of text.matchAll(/L\(\s*'[^']*',\s*'((?:[^'\\]|\\.)*)'/g)) check(f, m[1]);
  for (const m of text.matchAll(/\['((?:[^'\\]|\\.)*)', '', '/g)) check(f, m[1]);
}

// Stage II story code (same L() lines).
{
  const text = await readFile(new URL('story/stageTwo.js', src), 'utf8');
  for (const m of text.matchAll(/L\(\s*'[^']*',\s*'((?:[^'\\]|\\.)*)'/g)) check('story/stageTwo.js', m[1]);
}
// Psyche: the housekeeper's story scenes (same L() lines).
{
  const text = await readFile(new URL('story/psyche.js', src), 'utf8');
  for (const m of text.matchAll(/L\(\s*'[^']*',\s*'((?:[^'\\]|\\.)*)'/g)) check('story/psyche.js', m[1]);
}
// ---- Mārcus philosophus: its story module (same L() lines).
{
  const text = await readFile(new URL('story/marcus.js', src), 'utf8');
  for (const m of text.matchAll(/L\(\s*'[^']*',\s*'((?:[^'\\]|\\.)*)'/g)) check('story/marcus.js', m[1]);
}

for (const [w, at] of unknown) problems.push(`unknown word "${w}" (${at})`);
if (problems.length) {
  console.log(problems.join('\n'));
  console.log(`\n${problems.length} problem(s)`);
  process.exit(1);
}
console.log(`lint OK · ${WORDS.length} lemmas · ${index.size} forms · ${Object.keys(TASKS).length} tasks`);
