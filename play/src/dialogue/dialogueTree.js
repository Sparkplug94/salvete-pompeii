// Parses a task definition (a dialogue tree of NPC lines + interaction
// steps) into a validated runtime structure, and resolves which lexicon
// words each step exercises.
//
// Line shorthand: ['Latīna', 'English']  →  { zh, py: '', en }
// (The engine kept Nǐ Hǎo's field names: `zh` holds the Latin.)

export function line(l) {
  if (!l) return null;
  if (Array.isArray(l)) return l.length === 2 ? { zh: l[0], py: '', en: l[1] } : { zh: l[0], py: l[1] ?? '', en: l[2] ?? '' };
  if (typeof l === 'string') return { text: l };
  return { ...l };
}

import { writeStepWords } from '../lexicon/latinCheck.js';

const STEP_TYPES = new Set(['choice', 'build', 'select', 'pay', 'mappick', 'menu', 'shoot', 'route', 'write', 'sort', 'none']);

export function parseTask(def, lexicon) {
  if (!def?.nodes?.[def.start]) throw new Error(`Task "${def?.id}" has no start node`);
  const nodes = {};
  for (const [id, raw] of Object.entries(def.nodes)) {
    const step = { type: 'none', ...(raw.step ?? {}) };
    if (!STEP_TYPES.has(step.type)) throw new Error(`Task "${def.id}" node "${id}": unknown step "${step.type}"`);
    if (raw.next && raw.next !== 'end' && !def.nodes[raw.next]) {
      throw new Error(`Task "${def.id}" node "${id}" points to missing node "${raw.next}"`);
    }
    const opt = (o) => ({ ...o, zh: o.la ?? o.zh, py: o.py ?? '', react: line(o.react) });
    if (step.alt) step.alt = step.alt.map(opt);
    for (const o of step.alt ?? []) {
      if (!def.outcomes?.[o.outcome]) throw new Error(`Task "${def.id}" node "${id}": unknown outcome "${o.outcome}"`);
    }
    if (step.options) {
      step.options = step.options.map(opt);
      if (!step.options.some((o) => o.correct)) throw new Error(`Task "${def.id}" node "${id}": no correct option`);
    }
    for (const k of ['react', 'tooMuch', 'tooLittle', 'missReact']) if (step[k]) step[k] = line(step[k]);
    if (step.type === 'sort') {
      step.items = step.items.map((it) => ({ ...it, react: line(it.react) }));
      if (step.timer?.react) step.timer = { ...step.timer, react: line(step.timer.react) };
      for (const it of step.items) if (!step.groups.some((g) => g.id === it.group)) throw new Error(`Task "${def.id}" node "${id}": item "${it.id}" has no group "${it.group}"`);
    }
    if (step.reacts) step.reacts = Object.fromEntries(Object.entries(step.reacts).map(([k, v]) => [k, line(v)]));
    if (step.note) step.note = line(step.note);
    const wordRefs = [
      ...(step.type === 'menu' ? step.items.map((it) => it.id) : []),
      ...(step.type === 'route' ? step.lines.flatMap((l) => l.stations) : []),
      ...(step.type === 'sort' ? step.groups.map((g) => g.word) : []),
      ...Object.values(step.landmarks ?? {}).map((lm) => lm.word),
      ...(step.words ?? []),
    ];
    for (const id2 of wordRefs) {
      if (!lexicon.get(id2)) throw new Error(`Task "${def.id}" node "${id}": unknown word "${id2}"`);
    }
    if (step.type === 'write') {
      for (const id2 of step.accept.flat().flatMap((q) => [q.w].flat())) {
        if (!lexicon.get(id2)) throw new Error(`Task "${def.id}" node "${id}": unknown word "${id2}"`);
      }
    }
    if (step.type === 'build') {
      for (const f of [...step.target, ...(step.distractors ?? [])]) {
        if (!lexicon.parse(f).length) throw new Error(`Task "${def.id}" node "${id}": tile "${f}" is not a known form`);
      }
    }
    nodes[id] = {
      id,
      say: line(raw.say),
      mood: raw.mood ?? 'neutral',
      listen: Boolean(raw.listen),
      task: raw.task ?? '',
      // narrate: English narration shown above the task (what you see happen)
      narrate: raw.narrate ?? '',
      step,
      next: raw.next ?? 'end',
      words: stepWords(step, lexicon),
    };
  }
  return {
    ...def,
    nodes,
    npcName: { zh: def.npcName.la ?? def.npcName.zh, en: def.npcName.en },
    failLine: line(def.failLine ?? ['Nihil est. Iterum venī!', 'Never mind. Come back and try again!']),
    leaveLine: line(def.leaveLine ?? ['Bene. Valē!', 'All right. Goodbye!']),
  };
}

function stepWords(step, lexicon) {
  switch (step.type) {
    case 'choice': {
      const ok = step.options.find((o) => o.correct);
      return lexicon.idsInText(ok.zh);
    }
    case 'build':
      return [...new Set(step.target.flatMap((f) => lexicon.idsInText(f)))];
    case 'select':
      return [step.answer];
    case 'route':
      return step.words ?? [step.answer];
    case 'write':
      return writeStepWords(step);
    case 'sort':
      return step.words ?? step.groups.map((g) => g.word);
    default:
      return step.words ?? [];
  }
}
