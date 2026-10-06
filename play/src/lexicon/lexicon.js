// Lexicon manager: word lookup, greedy Hanzi segmentation, and the word
// mastery state machine  unknown → Discovered → Practiced → Mastered.

import { TransitionTable } from '../core/stateMachine.js';
import { MASTERY_CLEAN_RUNS } from '../config.js';
import { WORDS } from './hskData.js';

export const STATUS = ['unknown', 'discovered', 'practiced', 'mastered'];
export const STATUS_LABEL = { unknown: 'Unknown', discovered: 'Discovered', practiced: 'Practiced', mastered: 'Mastered' };

// Spaced-repetition (Leitner) review intervals for the phone trainer, by box 0–5.
export const SRS_INTERVALS = [60e3, 10 * 60e3, 24 * 3600e3, 3 * 24 * 3600e3, 7 * 24 * 3600e3, 16 * 24 * 3600e3];
// Correct trainer answers needed to move a word from Discovered to Practiced.
const DRILLS_TO_PRACTICE = 2;

// SEE = read it somewhere, USE = used it correctly in a task,
// MASTER = enough hint-free task completions.
const WORD_FSM = new TransitionTable(
  {
    unknown: { SEE: 'discovered', USE: 'practiced' },
    discovered: { USE: 'practiced' },
    practiced: { MASTER: 'mastered' },
    mastered: {},
  },
  'unknown',
);

export function plainPinyin(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ü/g, 'u').replace(/[^a-z0-9]/gi, '').toLowerCase();
}

export class Lexicon {
  constructor(game) {
    this.game = game;
    this.words = WORDS;
    this.byId = new Map(WORDS.map((w) => [w.id, w]));
    this.byHanzi = new Map(WORDS.map((w) => [w.hanzi, w]));
    this.maxLen = Math.max(...WORDS.map((w) => w.hanzi.length));
  }

  get store() {
    return this.game.state.lexicon;
  }

  get(id) {
    return this.byId.get(id) ?? null;
  }

  record(id) {
    return this.store[id] ?? null;
  }

  status(id) {
    return this.store[id]?.st ?? 'unknown';
  }

  ensure(id) {
    if (!this.store[id]) this.store[id] = { st: 'unknown', seen: 0, used: 0, clean: 0, first: Date.now() };
    return this.store[id];
  }

  apply(id, event) {
    const rec = this.ensure(id);
    const from = rec.st;
    const to = WORD_FSM.next(from, event);
    if (to === from) return false;
    rec.st = to;
    rec.last = Date.now();
    this.game.bus.emit('lexicon:status', { id, from, to });
    return true;
  }

  discover(ids) {
    const fresh = [];
    for (const id of new Set(ids)) {
      if (!this.byId.has(id)) continue;
      const rec = this.ensure(id);
      rec.seen++;
      if (this.apply(id, 'SEE')) fresh.push(id);
    }
    if (fresh.length) this.game.bus.emit('lexicon:discovered', { ids: fresh });
    return fresh;
  }

  practice(ids) {
    const changed = [];
    for (const id of new Set(ids)) {
      if (!this.byId.has(id)) continue;
      const rec = this.ensure(id);
      rec.used++;
      if (this.apply(id, 'USE')) changed.push(id);
    }
    return changed;
  }

  // A task finished without hints: count a clean run for each word used.
  cleanRun(ids) {
    const mastered = [];
    for (const id of new Set(ids)) {
      if (!this.byId.has(id)) continue;
      const rec = this.ensure(id);
      rec.clean++;
      if (rec.clean >= MASTERY_CLEAN_RUNS && this.apply(id, 'MASTER')) mastered.push(id);
    }
    if (mastered.length) this.game.bus.emit('lexicon:mastered', { ids: mastered });
    return mastered;
  }

  // Trainer answer: moves the word between SRS boxes. Two correct recalls
  // also count as practice (Discovered → Practiced); Mastery still needs
  // hint-free task completions.
  drill(id, correct) {
    if (!this.byId.has(id)) return;
    const rec = this.ensure(id);
    if (correct) {
      rec.drill = (rec.drill ?? 0) + 1;
      rec.box = Math.min(SRS_INTERVALS.length - 1, (rec.box ?? 0) + 1);
      if (rec.drill >= DRILLS_TO_PRACTICE) this.apply(id, 'USE');
    } else {
      rec.miss = (rec.miss ?? 0) + 1;
      rec.box = 0;
    }
    rec.due = Date.now() + SRS_INTERVALS[rec.box];
  }

  isDue(id, now = Date.now()) {
    const rec = this.record(id);
    return !rec?.due || rec.due <= now;
  }

  dueWords() {
    const now = Date.now();
    return this.known().filter((w) => this.isDue(w.id, now));
  }

  // Greedy longest-match segmentation → [{text, id|null}]
  segment(text, maxLen = this.maxLen) {
    const out = [];
    let i = 0;
    while (i < text.length) {
      let match = null;
      for (let len = Math.min(maxLen, text.length - i); len >= 1; len--) {
        const w = this.byHanzi.get(text.slice(i, i + len));
        if (w) {
          match = w;
          break;
        }
      }
      if (match) {
        out.push({ text: match.hanzi, id: match.id });
        i += match.hanzi.length;
      } else {
        const last = out[out.length - 1];
        if (last && !last.id) last.text += text[i];
        else out.push({ text: text[i], id: null });
        i++;
      }
    }
    return out;
  }

  // Word ids in a text, including the parts of compounds (陆家嘴 ✗, 一张 → 一, 张).
  idsInText(text) {
    const ids = new Set();
    const walk = (t, maxLen) => {
      for (const tok of this.segment(t, maxLen)) {
        if (!tok.id) continue;
        ids.add(tok.id);
        const w = this.byId.get(tok.id);
        if (w.hanzi.length > 1 && w.level > 0) walk(w.hanzi, w.hanzi.length - 1);
      }
    };
    walk(text, this.maxLen);
    return [...ids];
  }

  discoverText(text) {
    return this.discover(this.idsInText(text));
  }

  known() {
    return this.words.filter((w) => this.status(w.id) !== 'unknown');
  }

  counts() {
    const c = { discovered: 0, practiced: 0, mastered: 0, known: 0, total: this.words.length, levels: {} };
    for (const w of this.words) {
      const st = this.status(w.id);
      const L = (c.levels[w.level] ??= { known: 0, total: 0 });
      L.total++;
      if (st === 'unknown') continue;
      c.known++;
      L.known++;
      c[st]++;
    }
    return c;
  }

  search(query = '', { level = 'all', status = 'all' } = {}) {
    const q = query.trim().toLowerCase();
    const qp = plainPinyin(q);
    return this.known()
      .filter((w) => level === 'all' || String(w.level) === String(level))
      .filter((w) => status === 'all' || this.status(w.id) === status)
      .filter((w) => {
        if (!q) return true;
        return w.hanzi.includes(query.trim()) || (qp && plainPinyin(w.pinyin).includes(qp)) || w.en.toLowerCase().includes(q);
      })
      .sort((a, b) => (this.record(b.id)?.last ?? 0) - (this.record(a.id)?.last ?? 0));
  }
}
