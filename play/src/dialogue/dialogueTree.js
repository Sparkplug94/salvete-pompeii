// Parses a task definition (a dialogue tree of NPC lines + interaction
// steps) into a validated runtime structure, and resolves which lexicon
// words each step exercises.
//
// Line shorthand: ['中文', 'pīnyīn', 'English']  →  { zh, py, en }

export function line(l) {
  if (!l) return null;
  if (Array.isArray(l)) return { zh: l[0], py: l[1] ?? '', en: l[2] ?? '' };
  if (typeof l === 'string') return { text: l };
  return { ...l };
}

const STEP_TYPES = new Set(['choice', 'build', 'select', 'pay', 'mappick', 'menu', 'shoot', 'route', 'none']);

export function parseTask(def, lexicon) {
  if (!def?.nodes?.[def.start]) throw new Error(`Task "${def?.id}" has no start node`);
  const nodes = {};
  for (const [id, raw] of Object.entries(def.nodes)) {
    const step = { type: 'none', ...(raw.step ?? {}) };
    if (!STEP_TYPES.has(step.type)) throw new Error(`Task "${def.id}" node "${id}": unknown step "${step.type}"`);
    if (raw.next && raw.next !== 'end' && !def.nodes[raw.next]) {
      throw new Error(`Task "${def.id}" node "${id}" points to missing node "${raw.next}"`);
    }
    if (step.options) {
      step.options = step.options.map((o) => ({ ...o, react: line(o.react) }));
      if (!step.options.some((o) => o.correct)) throw new Error(`Task "${def.id}" node "${id}": no correct option`);
    }
    for (const k of ['react', 'tooMuch', 'tooLittle', 'missReact']) if (step[k]) step[k] = line(step[k]);
    if (step.reacts) step.reacts = Object.fromEntries(Object.entries(step.reacts).map(([k, v]) => [k, line(v)]));
    if (step.note) step.note = line(step.note);
    const wordRefs = [
      ...(step.type === 'build' ? [...step.target, ...(step.distractors ?? [])] : []),
      ...(step.type === 'menu' ? step.items.map((it) => it.id) : []),
      ...(step.type === 'route' ? step.lines.flatMap((l) => l.stations) : []),
      ...Object.values(step.landmarks ?? {}).map((lm) => lm.word),
      ...(step.words ?? []),
    ];
    for (const id2 of wordRefs) {
      if (!lexicon.get(id2)) throw new Error(`Task "${def.id}" node "${id}": unknown word "${id2}"`);
    }
    nodes[id] = {
      id,
      say: line(raw.say),
      mood: raw.mood ?? 'neutral',
      listen: Boolean(raw.listen),
      task: raw.task ?? '',
      step,
      next: raw.next ?? 'end',
      words: stepWords(step, lexicon),
    };
  }
  return {
    ...def,
    nodes,
    failLine: line(def.failLine ?? ['没关系，你再来吧！', 'méi guānxi, nǐ zài lái ba!', 'No problem — come back and try again!']),
    leaveLine: line(def.leaveLine ?? ['好，再见！', 'hǎo, zàijiàn!', 'OK, bye!']),
  };
}

function stepWords(step, lexicon) {
  switch (step.type) {
    case 'choice': {
      const ok = step.options.find((o) => o.correct);
      return lexicon.idsInText(ok.zh);
    }
    case 'build':
      return [...step.target];
    case 'select':
      return [step.answer];
    case 'route':
      return step.words ?? [step.answer];
    default:
      return step.words ?? [];
  }
}

// 0‥999 → Chinese numerals; money=true uses 两 for a lone 2 (两块) and
// for two hundred (两百).
export function toChineseNumber(n, { money = false } = {}) {
  const D = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  if (n >= 100) {
    const h = Math.floor(n / 100), rest = n % 100;
    const head = `${h === 2 && money ? '两' : D[h]}百`;
    if (!rest) return head;
    if (rest < 10) return `${head}零${D[rest]}`;
    return `${head}${D[Math.floor(rest / 10)]}十${rest % 10 ? D[rest % 10] : ''}`;
  }
  if (n === 2 && money) return '两';
  if (n < 10) return D[n];
  if (n < 20) return `十${n % 10 ? D[n % 10] : ''}`;
  return `${D[Math.floor(n / 10)]}十${n % 10 ? D[n % 10] : ''}`;
}
