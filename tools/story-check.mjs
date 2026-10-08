// Story checker: compares a playthrough transcript (tools/out/transcript-*.json,
// recorded by play/src/core/transcript.js) with a beat script
// (tests/script/stage1.mjs: `export default { stage, beats, quests }`).
//
// Usage: node tools/story-check.mjs <transcript.json> <script.mjs> [--branch steal]
//          [--current-only] [--only ORDER,SPOILER] [--quiet]
//   --branch   a preset (normal | steal | push, or script.branches[name]) or a comma
//              list of branch values (pay,buy). Default: the transcript's own
//              branch, else normal.
//   --current-only  rule d counts only the current objective, not every step
//              the tablet lists once a quest opens.
//   --only     a comma list of rules to report (also `checks` in the script).
// Exits 1 if any check fails.
//
// Rules (each printed line names the rule, the beat and the times):
//   ORDER    every beat on this run's branches is matched, consistent with `after`
//   FLAGS    each beat's flags are set (and not before its earlier beats)
//   SPEAKER  encounter lines come from the beat's speaker; other lines in a
//            beat only from its speaker or the npcs in `present`
//   PRESENT  `present` npcs are visible on `where` when the beat happens
//   CHANGE   `leave`/`appear` npcs actually leave/arrive on `where` after the beat
//   VANISH   an npc leaving/arriving on the player's map does so under a
//            transition (or in plain sight with a line, for transition 'none';
//            freely for 'walk')
//   SPOILER  a quest step appears only after its showAfter beat, once its
//            `requires` facts have been learned
//   TALK     "talk to / meet / find / greet / ask / give … to X": the next
//            interaction with X gives at least one line
//
// Beats are matched by encounter task id (branch beats also need their flags),
// else by flags set, else by map plus speaker (a world line from the speaker
// while the player is on `where`; speaker null: the player is on `where`).
// A beat's optional `line` (a text fragment) must be said: by its speaker, or
// as narration when the speaker is null. A beat that isn't an encounter but
// has a speaker or a `line` needs that line even when its flags matched it
// (within LINE_WINDOW of the flags), so flags alone can't stand in for a
// scene the player never saw.

import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

// Map NPC ids that differ from the encounter/script id (none in Stage I; a
// script can add its own as `aliases`).
export const ALIASES = {};
export const BRANCH_PRESETS = { normal: ['pay', 'buy'], steal: ['pay', 'steal', 'caught'], push: ['pushedIn', 'buy'] };
// How long after it starts each transition keeps the screen (mostly) covered,
// in ms: the out phase plus half the in phase (play/src/world/transitions.js),
// or the card's 2.6 s plus half its fade (hud.card). A change after that is
// visible: it pops in or out in plain view.
const COVER = { fade: 460, warp: 460, stairs: 610, iris: 710, battle: 1225, card: 2900 };
const GRACE = 60;
const NEAR = 1500; // a line "around" an in-plain-sight change
// A quest step shown in the same refresh as its beat (e.g. on the map load
// that matches it) counts as after it.
const MOMENT = 500;
const LINE_WINDOW = 15000;

const plain = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const words = (s) => plain(s).replace(/[^a-z0-9]+/g, ' ').trim();

export function checkStory(input, script, opts = {}) {
  const events = Array.isArray(input) ? input : input.events ?? [];
  const alias = { ...ALIASES, ...(script.aliases ?? {}) };
  const canon = (id) => (id == null ? id : alias[id] ?? id);
  const same = (a, b) => a != null && b != null && canon(a) === canon(b);
  const t0 = events[0]?.t ?? 0;
  const at = (t) => (t == null ? '—' : `${((t - t0) / 1000).toFixed(1)}s`);
  const results = [];
  const add = (rule, status, beat, msg, times = []) => results.push({ rule, status, beat, msg, times: times.map(at) });

  // ---------------------------------------------------------- index the run
  const flagAt = new Map();
  for (const e of events) if (e.type === 'flag' && !flagAt.has(e.name)) flagAt.set(e.name, e.t);
  const maps = events.filter((e) => e.type === 'map');
  const mapAt = (t) => {
    let m = null;
    for (const e of maps) if (e.t <= t) m = e.id; else break;
    return m;
  };
  const encounters = [];
  for (const e of events) {
    if (e.type !== 'encounter') continue;
    if (e.phase === 'start') encounters.push({ task: e.task, npc: e.npc, start: e.t, end: Infinity });
    else {
      const open = [...encounters].reverse().find((x) => x.task === e.task && x.end === Infinity);
      if (open) Object.assign(open, { end: e.t, outcome: e.outcome });
    }
  }
  const inEncounter = (t) => encounters.some((x) => x.start <= t && t <= x.end);
  const worldSays = events.filter((e) => e.type === 'say' && !inEncounter(e.t));
  // A world line that fits beat b (its speaker or narration, its `line`).
  const fits = (b, e) => (b.speaker ? same(e.speaker, b.speaker) : !e.speaker)
    && (!b.line || words(e.text).includes(words(b.line)))
    && mapAt(e.t) === b.where;

  // -------------------------------------------------------- the beat graph
  const beats = script.beats ?? [];
  const byId = new Map(beats.map((b) => [b.id, b]));
  for (const b of beats) for (const a of b.after ?? []) if (!byId.has(a)) add('ORDER', 'FAIL', b.id, `script error: after names unknown beat ${a}`);
  const order = [];
  const seen = new Set();
  const visit = (b, stack = new Set()) => {
    if (seen.has(b.id)) return;
    if (stack.has(b.id)) throw new Error(`script error: cycle through ${b.id}`);
    stack.add(b.id);
    for (const a of b.after ?? []) if (byId.has(a)) visit(byId.get(a), stack);
    seen.add(b.id);
    order.push(b);
  };
  beats.forEach((b) => visit(b));
  const kids = new Map(beats.map((b) => [b.id, []]));
  for (const b of beats) for (const a of b.after ?? []) kids.get(a)?.push(b.id);
  const descendants = (id, out = new Set()) => {
    for (const k of kids.get(id) ?? []) if (!out.has(k)) { out.add(k); descendants(k, out); }
    return out;
  };

  // ------------------------------------------------- pass 1: strong matches
  const match = new Map(); // beat id → { t, end, how, enc }
  const lowerBound = (b) => {
    let lo = -Infinity;
    for (const a of b.after ?? []) {
      const m = match.get(a);
      lo = Math.max(lo, m ? m.t : byId.has(a) ? lowerBound(byId.get(a)) : -Infinity);
    }
    return lo;
  };
  for (const b of order) {
    const flags = b.flags ?? [];
    const flagsSet = flags.length > 0 && flags.every((f) => flagAt.has(f));
    if (b.encounter) {
      const lo = lowerBound(b);
      const cands = encounters.filter((x) => x.task === b.encounter);
      const ok = (x) => !b.branch || !flags.length || flags.every((f) => flagAt.has(f) && flagAt.get(f) >= x.start && flagAt.get(f) <= x.end + 3000);
      const x = cands.find((c) => c.start >= lo && ok(c)) ?? cands.find(ok);
      if (x) match.set(b.id, { t: x.start, end: x.end, how: 'encounter', enc: x, strong: true });
    } else if (flagsSet) {
      const t = Math.max(...flags.map((f) => flagAt.get(f)));
      match.set(b.id, { t, end: t, how: 'flags', strong: true });
    }
  }
  // --------------------------------------------- pass 2: map + speaker matches
  for (const b of order) {
    if (match.has(b.id) || b.encounter) continue; // an encounter beat needs its encounter
    const lo = lowerBound(b);
    let hi = Infinity;
    for (const d of descendants(b.id)) if (match.get(d)?.strong) hi = Math.min(hi, match.get(d).t);
    let t = null;
    if (b.speaker || b.line) {
      const e = worldSays.find((s) => s.t >= lo && s.t <= hi && fits(b, s));
      t = e?.t ?? null;
    } else if (lo > -Infinity && mapAt(lo) === b.where) t = lo;
    else t = maps.find((m) => m.id === b.where && m.t >= lo && m.t <= hi)?.t ?? null;
    if (t != null) match.set(b.id, { t, end: t, how: b.speaker ? 'speaker' : 'map', strong: false });
  }

  // ------------------------------------------------------------- branches
  const preset = opts.branch ?? input.branch ?? 'normal';
  const presets = { ...BRANCH_PRESETS, ...(script.branches ?? {}) };
  const expected = presets[preset] ?? String(preset).split(',').map((s) => s.trim()).filter(Boolean);
  // (a `passive` beat happens to anyone passing by, so seeing it doesn't
  // mean the run took its branch)
  const derived = beats.filter((b) => b.branch && !b.passive && match.get(b.id)?.strong).map((b) => b.branch);
  const taken = new Set([...expected, ...derived]);
  const inScope = (b) => !b.branch || taken.has(b.branch);
  for (const b of beats) if (!inScope(b)) match.delete(b.id);
  const extra = [...new Set(derived)].filter((x) => !expected.includes(x));
  const scoped = order.filter(inScope);
  const matched = scoped.filter((b) => match.has(b.id)).sort((a, b) => match.get(a.id).t - match.get(b.id).t);
  const beatAt = (t) => {
    let cur = null;
    for (const b of matched) if (match.get(b.id).t <= t) cur = b.id;
    return cur ?? '(start)';
  };

  // ------------------------------------------------------------ a) ORDER
  for (const b of scoped) {
    const m = match.get(b.id);
    if (!m) {
      const who = `${b.speaker ? `line from ${b.speaker}` : 'narration'}${b.line ? ` “${b.line}”` : ''} on ${b.where}`;
      const why = b.encounter ? `no ${b.encounter} encounter${b.branch && b.flags?.length ? ` setting ${b.flags.join(', ')}` : ''}` : b.flags?.length && !b.flags.every((f) => flagAt.has(f)) ? `flags never set: ${b.flags.filter((f) => !flagAt.has(f)).join(', ')}${b.speaker || b.line ? `, and no ${who}` : ''}` : b.speaker || b.line ? `no ${who}` : `the player never reached ${b.where}`;
      add('ORDER', 'FAIL', b.id, `missing: ${why}`);
      continue;
    }
    if (m.how === 'flags' && (b.speaker || b.line)) {
      const lo = lowerBound(b);
      if (!worldSays.some((e) => e.t >= lo && e.t <= m.t + LINE_WINDOW && fits(b, e))) {
        add('ORDER', 'FAIL', b.id, `its flags are set, but there is no ${b.speaker ? `line from ${b.speaker}` : 'narration'}${b.line ? ` “${b.line}”` : ''} on ${b.where}`, [m.t]);
        continue;
      }
    }
    const late = (b.after ?? []).filter((a) => byId.has(a) && inScope(byId.get(a)) && match.has(a) && match.get(a).t > m.t);
    if (late.length) add('ORDER', 'FAIL', b.id, `happens before ${late.join(', ')}`, [m.t, ...late.map((a) => match.get(a).t)]);
    else add('ORDER', 'PASS', b.id, `matched by ${m.how}`, [m.t]);
  }
  if (extra.length) add('ORDER', 'INFO', null, `this run also took branch ${extra.join(', ')}`);

  // ------------------------------------------------------------ FLAGS
  for (const b of matched) {
    const lo = lowerBound(b);
    for (const f of b.flags ?? []) {
      if (!flagAt.has(f)) add('FLAGS', 'FAIL', b.id, `flag ${f} is never set`);
      else if (flagAt.get(f) < lo) add('FLAGS', 'FAIL', b.id, `flag ${f} set before the beats this one comes after`, [flagAt.get(f), lo]);
    }
  }

  // ------------------------------------------------------------ b) SPEAKER
  for (const b of matched) {
    const m = match.get(b.id);
    const allowed = new Set([b.speaker, ...(b.present ?? [])].filter(Boolean).map(canon));
    if (m.enc) {
      if (b.speaker && !same(m.enc.npc, b.speaker)) add('SPEAKER', 'FAIL', b.id, `encounter ${b.encounter} shows ${m.enc.npc}, the script says ${b.speaker}`, [m.t]);
      const lines = events.filter((e) => e.type === 'say' && e.t >= m.enc.start && e.t <= m.enc.end && e.speaker && e.speaker !== 'you');
      const bad = lines.filter((e) => !same(e.speaker, m.enc.npc) && !allowed.has(canon(e.speaker)));
      const by = lines.filter((e) => e.by && !allowed.has(canon(e.by)));
      for (const e of [...bad, ...by]) add('SPEAKER', 'FAIL', b.id, `line from ${e.by ?? e.speaker}, not in present: “${e.text}”`, [e.t]);
      if (!bad.length && !by.length && (!b.speaker || same(m.enc.npc, b.speaker))) add('SPEAKER', 'PASS', b.id, `${lines.length} lines from ${m.enc.npc}`, [m.t]);
    } else if (m.how === 'speaker') {
      // The run of world lines starting at the match.
      const run = [];
      for (const e of events.filter((x) => x.t >= m.t)) {
        if (e.type === 'say') run.push(e);
        else if (['map', 'encounter', 'interact'].includes(e.type) || (e.type === 'transition' && e.kind === 'card')) break;
      }
      const bad = run.filter((e) => e.speaker && e.speaker !== 'you' && !allowed.has(canon(e.speaker)));
      for (const e of bad) add('SPEAKER', 'FAIL', b.id, `line from ${e.speaker}, who is not in the beat: “${e.text}”`, [e.t]);
      if (!bad.length) add('SPEAKER', 'PASS', b.id, `${run.length} lines`, [m.t]);
    }
  }

  // ------------------------------------------------- npc snapshots per map
  const snaps = events.filter((e) => e.type === 'npcs').map((e) => ({ ...e, set: new Set(e.visible.map(canon)) }));
  // The npcs on `map` at t. strict: just before t (a beat matched by the flag
  // it sets is over by then, so look at the moment before).
  const snapAt = (map, t, strict = false) => {
    let s = null;
    for (const x of snaps) if (x.map === map && (strict ? x.t < t : x.t <= t + 100)) s = x;
    return s;
  };

  // ------------------------------------------------------------ PRESENT
  for (const b of matched) {
    const m = match.get(b.id);
    if (!b.present?.length) continue;
    const t = m.enc ? m.enc.start : m.t;
    if (mapAt(t) !== b.where) continue; // happened elsewhere (a flag set off-map)
    const s = snapAt(b.where, t, m.how === 'flags');
    if (!s) continue;
    // At the start of a beat (or just before a flag-matched one), the npcs it
    // brings haven't come yet. An encounter's npcs are there when it starts.
    const want = m.enc ? b.present : b.present.filter((n) => !(b.appear ?? []).includes(n));
    const missing = want.filter((n) => !s.set.has(canon(n)));
    if (missing.length) add('PRESENT', 'FAIL', b.id, `not on ${b.where}: ${missing.join(', ')} (visible: ${[...s.set].join(', ') || 'nobody'})`, [t]);
    else add('PRESENT', 'PASS', b.id, `${b.present.length} npcs on ${b.where}`, [t]);
  }

  // ------------------------------------------------------------ CHANGE
  for (const b of matched) {
    const m = match.get(b.id);
    const later = snaps.filter((s) => s.map === b.where && s.t >= m.t);
    // A beat matched by a line can come just after the arrival it is about
    // (Severus is there when the fade lifts, then shouts): an arrival counts
    // from the end of the beats it comes after.
    const lo = lowerBound(b);
    const since = m.how === 'speaker' && lo > -Infinity ? snaps.filter((s) => s.map === b.where && s.t >= lo) : later;
    for (const [kind, list, want] of [['leave', b.leave ?? [], false], ['appear', b.appear ?? [], true]]) {
      for (const n of list) {
        const pool = want ? since : later;
        const hit = pool.find((s) => s.set.has(canon(n)) === want);
        if (hit) add('CHANGE', 'PASS', b.id, `${n} ${kind === 'leave' ? 'left' : 'appeared on'} ${b.where}`, [hit.t]);
        else if (pool.length) add('CHANGE', 'FAIL', b.id, `${n} should ${kind} ${b.where} but is still ${want ? 'absent' : 'there'}`, [m.t, pool.at(-1).t]);
        else add('CHANGE', 'WARN', b.id, `${n} should ${kind} ${b.where}; the run never showed ${b.where} again to tell`, [m.t]);
      }
    }
  }

  // ------------------------------------------------------------ c) VANISH
  const trans = events.filter((e) => e.type === 'transition');
  const covered = (t) => trans.find((e) => e.t <= t && t <= e.t + (COVER[e.kind === 'warp' || e.kind === 'card' ? e.kind : e.style ?? e.kind] ?? 650) + GRACE);
  const says = events.filter((e) => e.type === 'say');
  const listing = (n, map, kind) => matched.find((b) => b.where === map && (b[kind] ?? []).some((x) => same(x, n)));
  let prevByMap = new Map();
  let fresh = true;
  for (const e of events) {
    if (e.type === 'map') { fresh = true; continue; }
    if (e.type !== 'npcs') continue;
    const cur = new Set(e.visible.map(canon));
    const prev = prevByMap.get(e.map);
    prevByMap.set(e.map, cur);
    if (fresh || !prev || e.map !== mapAt(e.t)) { fresh = false; continue; }
    const changes = [...[...prev].filter((n) => !cur.has(n)).map((n) => [n, 'leave']), ...[...cur].filter((n) => !prev.has(n)).map((n) => [n, 'appear'])];
    for (const [n, kind] of changes) {
      const verb = kind === 'leave' ? 'vanishes from' : 'appears on';
      const beat = listing(n, e.map, kind);
      const how = beat?.transition;
      if (how === 'walk') { add('VANISH', 'PASS', beat.id, `${n} ${kind}s ${e.map} on foot (scripted walk)`, [e.t]); continue; }
      const tr = covered(e.t);
      if (tr) { add('VANISH', 'PASS', beat?.id ?? beatAt(e.t), `${n} ${verb} ${e.map} under a ${tr.kind}${tr.title ? ` (${tr.title})` : ''}`, [e.t, tr.t]); continue; }
      const line = how === 'none' && says.find((s) => Math.abs(s.t - e.t) <= NEAR);
      if (line) { add('VANISH', 'PASS', beat.id, `${n} ${verb} ${e.map} in plain sight, with a line`, [e.t, line.t]); continue; }
      const near = trans.filter((x) => Math.abs(x.t - e.t) <= 5000).map((x) => `${x.kind} at ${at(x.t)}`);
      add('VANISH', 'FAIL', beat?.id ?? beatAt(e.t), `${n} ${verb} ${e.map} with no transition${how ? ` (script: ${how})` : ''}${near.length ? `; nearest: ${near.join(', ')}` : ''}`, [e.t]);
    }
  }

  // ------------------------------------------------------------ d) SPOILER
  const learned = (t) => new Set(matched.filter((b) => match.get(b.id).t <= t + MOMENT).flatMap((b) => b.learns ?? []));
  const allFacts = new Set(beats.flatMap((b) => b.learns ?? []));
  const sq = script.quests ?? [];
  for (const q of sq) for (const f of q.requires ?? []) if (!allFacts.has(f)) add('SPOILER', 'FAIL', `${q.id}#${q.step}`, `script error: no beat teaches ${f}`);
  for (const q of sq) if (q.showAfter && !byId.has(q.showAfter)) add('SPOILER', 'FAIL', `${q.id}#${q.step}`, `script error: showAfter names unknown beat ${q.showAfter}`);
  const qEvents = events.filter((e) => e.type === 'quest' && e.text && (opts.currentOnly ? e.current : true));
  const firstShown = new Map(); // `${id}|${text}` → event
  for (const e of qEvents) if (!firstShown.has(`${e.id}|${e.text}`)) firstShown.set(`${e.id}|${e.text}`, e);
  const jacc = (a, b) => {
    const A = new Set(words(a).split(' ')), B = new Set(words(b).split(' '));
    const i = [...A].filter((w) => B.has(w)).length;
    return i / (A.size + B.size - i || 1);
  };
  const shownEntries = new Set();
  for (const e of firstShown.values()) {
    const cands = sq.filter((q) => q.id === e.id).map((q) => ({ q, s: words(q.text) === words(e.text) ? 1 : jacc(q.text, e.text) })).sort((a, b) => b.s - a.s);
    const best = cands[0]?.s >= 0.5 ? cands[0].q : null;
    const label = `${e.id}#${e.step}`;
    if (!best) {
      if (cands.length) add('SPOILER', 'WARN', label, `unscripted quest text “${e.text}”`, [e.t]);
      continue;
    }
    const key = `${best.id}#${best.step}`;
    if (shownEntries.has(key)) continue;
    shownEntries.add(key);
    const how = `${e.current ? 'objective' : 'listed in the tablet'}: “${e.text}”`;
    const after = best.showAfter && match.get(best.showAfter);
    const missingFacts = (best.requires ?? []).filter((f) => !learned(e.t).has(f));
    const problems = [];
    if (best.showAfter && !after) problems.push(`its beat ${best.showAfter} never happened${byId.has(best.showAfter) && !inScope(byId.get(best.showAfter)) ? ' (other branch)' : ''}`);
    else if (after && after.t > e.t + MOMENT) problems.push(`before its beat ${best.showAfter} (${at(after.t)})`);
    if (missingFacts.length) problems.push(`the player doesn't know ${missingFacts.join(', ')} yet`);
    if (problems.length) add('SPOILER', 'FAIL', key, `${how} shown ${problems.join('; ')}`, [e.t]);
    else add('SPOILER', 'PASS', key, how, [e.t]);
  }
  for (const q of sq) if (!shownEntries.has(`${q.id}#${q.step}`)) add('SPOILER', 'WARN', `${q.id}#${q.step}`, `never shown: “${q.text}”`);

  // ------------------------------------------------------------ e) TALK
  const known = new Set();
  const nameToId = new Map();
  for (const e of events) {
    if (e.type === 'npcs') e.visible.forEach((n) => known.add(canon(n)));
    if (e.type === 'say' && e.speaker && e.name) nameToId.set(plain(e.name), canon(e.speaker));
    if (e.type === 'encounter') known.add(canon(e.npc));
  }
  const targetOf = (text, entry) => {
    if (entry?.talkTo) return canon(entry.talkTo);
    const tokens = String(text).replace(/[:;—(].*$/, '').split(/\s+/);
    const lower = tokens.map((w) => plain(w).replace(/[^a-z’']/g, ''));
    for (let i = 0; i < tokens.length; i++) {
      const v = lower[i], v2 = `${v} ${lower[i + 1] ?? ''}`;
      let from = -1;
      if (['meet', 'find', 'greet', 'ask'].includes(v)) from = i + 1;
      else if (['talk to', 'speak to', 'speak with'].includes(v2)) from = i + 2;
      else if (v === 'give') { const k = lower.indexOf('to', i + 1); if (k > 0) from = k + 1; }
      if (from < 0) continue;
      for (let j = from; j < Math.min(tokens.length, from + 3); j++) {
        const w = tokens[j];
        if (!/^\p{Lu}/u.test(w) || /[’']s\b/.test(w)) continue;
        const p = plain(w).replace(/[^a-z]/g, '');
        const id = known.has(p) ? p : nameToId.get(p);
        if (id) return id;
      }
    }
    return null;
  };
  const doneTalk = new Set();
  for (const e of events.filter((x) => x.type === 'quest' && x.current && x.text)) {
    const entry = sq.find((q) => q.id === e.id && words(q.text) === words(e.text));
    const who = targetOf(e.text, entry);
    const key = `${e.id}#${e.step}`;
    if (!who || doneTalk.has(key)) continue;
    doneTalk.add(key);
    const idx = events.indexOf(e);
    const i = events.findIndex((x, k) => k > idx && ((x.type === 'interact' && same(x.npc, who)) || (x.type === 'encounter' && x.phase === 'start' && same(x.npc, who))));
    if (i < 0) { add('TALK', 'WARN', key, `“${e.text}”: the run never talked to ${who}`, [e.t]); continue; }
    const start = events[i];
    let lines = 0;
    for (let k = i + 1; k < events.length; k++) {
      const x = events[k];
      if (x.type === 'say' && same(x.speaker, who)) lines++;
      if ((x.type === 'interact' || x.type === 'map') || (x.type === 'encounter' && x.phase === 'end' && start.type === 'encounter')) break;
    }
    if (lines) add('TALK', 'PASS', key, `${who} answers (${lines} lines)`, [start.t]);
    else add('TALK', 'FAIL', key, `“${e.text}”, but talking to ${who} gives no line`, [start.t]);
  }

  // A script (or --only) may limit the rules, e.g. a fixture about one bug.
  const only = opts.only ?? script.checks;
  if (only?.length) results.splice(0, results.length, ...results.filter((r) => only.includes(r.rule)));
  const fails = results.filter((r) => r.status === 'FAIL').length;
  return { ok: fails === 0, fails, results, branches: [...taken], matched: matched.length, beats: scoped.length };
}

export function formatReport(rep, { quiet = false } = {}) {
  const out = [];
  for (const r of rep.results) {
    if (quiet && r.status === 'PASS') continue;
    const times = r.times.length ? ` @ ${r.times.join(' / ')}` : '';
    out.push(`${r.status.padEnd(4)} ${r.rule.padEnd(7)} ${r.beat ?? ''}${r.beat ? ': ' : ''}${r.msg}${times}`);
  }
  const n = (s) => rep.results.filter((r) => r.status === s).length;
  out.push(`${rep.ok ? 'STORY OK' : 'STORY FAILED'} · ${n('PASS')} pass · ${n('FAIL')} fail · ${n('WARN')} warn · ${rep.matched}/${rep.beats} beats matched · branches ${rep.branches.join(', ')}`);
  return out.join('\n');
}

async function main() {
  const args = process.argv.slice(2);
  const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
  const branch = opt('--branch');
  const currentOnly = args.includes('--current-only');
  const quiet = args.includes('--quiet');
  const only = opt('--only')?.split(',').map((s) => s.trim().toUpperCase());
  const [tFile, sFile] = args.filter((a) => !a.startsWith('--'));
  if (!tFile || !sFile) {
    console.error('usage: node tools/story-check.mjs <transcript.json> <script.mjs> [--branch normal|steal|pay,buy] [--current-only] [--only RULES] [--quiet]');
    process.exit(2);
  }
  const transcript = JSON.parse(await readFile(tFile, 'utf8'));
  const script = (await import(pathToFileURL(resolve(sFile)).href)).default;
  const rep = checkStory(transcript, script, { branch, currentOnly, only });
  console.log(`story-check ${tFile} against ${sFile}${transcript.ok === false ? ` (the playthrough FAILED: ${transcript.error})` : ''}`);
  console.log(formatReport(rep, { quiet }));
  process.exit(rep.ok ? 0 : 1);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
