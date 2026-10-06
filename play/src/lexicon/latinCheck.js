// Checks a typed Latin answer by grammar, not by spelling a stored string.
// Pure module (no DOM), so tests and tools/lint.mjs can run it under Node.
//
// A step lists one or more accepted shapes. A shape is a list of
// requirements, each matched by one word of the answer, in any order:
//   { w: 'dico', c: 'v.pres.3sg' }        a form of dīcō in that cell
//   { w: ['dico', 'aio'], c: 'v.*.3sg' }   either word; '*' is any one part
//   { w: 'tu', c: ['n.acc.sg'], opt: true } may be left out
//   { w: 'tu', c: 'n.acc.sg', note: '…' }  shown when the word is there in the wrong form
// Words the shape doesn't name are allowed if they're in step.allow or are
// small connecting words (et, quoque, nunc…); anything else counts as extra.
// Macrons and capitals are ignored.

import { tokenize, describeCell, formKey } from './latin.js';

const ALWAYS_OK = new Set(['et', 'que', 'quoque', 'nunc', 'iam', 'o', 'ecce', 'certe', 'ergo', 'sed']);

const asList = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);

function cellMatches(pattern, cell) {
  if (pattern === cell) return true;
  if (!pattern.includes('*')) return false;
  const p = pattern.split('.');
  const c = cell.split('.');
  return p.length === c.length && p.every((x, i) => x === '*' || x === c[i]);
}

function reqHit(req, tok) {
  const ws = asList(req.w);
  const cs = asList(req.c);
  return tok.hits?.find((h) => ws.includes(h.id) && (!cs.length || cs.some((c) => cellMatches(c, h.cell))));
}

// Assign requirements to distinct words, matching as many as possible
// (required ones first). Answers are short, so a plain search is enough.
function bestAssignment(reqs, toks) {
  let best = { score: -1, map: [] };
  const used = new Set();
  const map = [];
  const go = (i, score) => {
    if (i === reqs.length) {
      if (score > best.score) best = { score, map: [...map] };
      return;
    }
    // upper bound: even matching everything left can't beat the best
    if (score + (reqs.length - i) * 2 <= best.score) return;
    for (let t = 0; t < toks.length; t++) {
      if (used.has(t)) continue;
      const hit = reqHit(reqs[i], toks[t]);
      if (!hit) continue;
      used.add(t);
      map[i] = { t, hit };
      go(i + 1, score + (reqs[i].opt ? 1 : 2));
      used.delete(t);
    }
    map[i] = null;
    go(i + 1, score);
  };
  go(0, 0);
  return best.map;
}

function needText(req) {
  if (req.need) return req.need;
  const c = asList(req.c)[0];
  return c ? describeCell(c) || 'a different form' : 'a different form';
}

// → { ok, issues: [{ kind, text, tok?, req? }], message, words, restored }
//   kind: 'unknown' (not a Latin word we know: likely a typo), 'form' (right
//   word, wrong form), 'missing', 'extra'. `restored` is the answer with
//   macrons put back. `words` are the lemma ids the answer used.
export function checkLatin(input, step, { index, words }) {
  const byId = (id) => words.get(id);
  const all = tokenize(String(input ?? ''), index);
  const toks = all.filter((t) => /\p{L}/u.test(t.text));
  const allow = new Set(asList(step.allow));
  let best = null;
  for (const shape of step.accept) {
    const map = bestAssignment(shape, toks);
    const issues = [];
    const usedTok = new Set(map.filter(Boolean).map((m) => m.t));
    for (const t of toks) {
      if (!t.id) issues.push({ kind: 'unknown', tok: t, text: `I don’t know the word “${t.text}”. A typo?` });
    }
    shape.forEach((req, i) => {
      if (map[i]) return;
      // the word is there, just in the wrong form?
      const ws = asList(req.w);
      const ti = toks.findIndex((t, k) => !usedTok.has(k) && t.hits?.some((h) => ws.includes(h.id)));
      if (ti >= 0) {
        usedTok.add(ti);
        const t = toks[ti];
        const h = t.hits.find((x) => ws.includes(x.id));
        const is = describeCell(h.cell);
        issues.push({ kind: 'form', tok: t, req, text: req.note ?? `“${t.text}” is ${is || 'the wrong form'}. Here it needs to be ${needText(req)}.` });
      } else if (!req.opt) {
        const w = byId(ws[0]);
        issues.push({ kind: 'missing', req, text: req.missing ?? `Something is missing: a word for “${w?.en ?? ws[0]}”.` });
      }
    });
    toks.forEach((t, k) => {
      if (usedTok.has(k) || !t.id) return;
      if (allow.has(t.id) || ALWAYS_OK.has(t.id)) return;
      issues.push({ kind: 'extra', tok: t, text: `“${t.text}” doesn’t belong in this sentence.` });
    });
    const rank = { unknown: 0, form: 1, missing: 2, extra: 3 };
    issues.sort((a, b) => rank[a.kind] - rank[b.kind]);
    const cost = issues.reduce((n, x) => n + (x.kind === 'extra' ? 1 : 3), 0);
    if (!best || cost < best.cost) best = { cost, issues, map, shape };
  }
  const ok = toks.length > 0 && best.issues.length === 0;
  // Put the macrons back: each word takes the spelling of the form it matched.
  const matched = new Map(best.map.filter(Boolean).map((m) => [toks[m.t], m.hit]));
  const restored = all.map((t) => {
    if (!t.hits) return t.text;
    const form = (matched.get(t) ?? t.hits[0]).form;
    if (formKey(form) !== formKey(t.text)) return t.text;
    return t.text[0] === t.text[0].toUpperCase() ? form[0].toUpperCase() + form.slice(1) : form;
  }).join('').trim();
  const used = [...new Set(best.map.filter(Boolean).map((m) => m.hit.id))];
  return { ok, issues: best.issues, message: best.issues[0]?.text ?? '', words: used, restored };
}

// The lemma ids a step practises: every required word of its first shape.
export const writeStepWords = (step) => [...new Set(step.accept[0].filter((r) => !r.opt).map((r) => asList(r.w)[0]))];
