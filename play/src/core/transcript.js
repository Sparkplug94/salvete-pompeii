// Story transcript recorder, for tools/story-check.mjs. Off unless a test
// harness sets `window.__transcript = []` before the game loads (see
// tools/playthrough.mjs); then each hook pushes {t, type, ...} to it.
// Hooks are one line each and never change the game.
//
// Events: map · npcs · say · interact · encounter · transition · toast ·
// flag · quest. Flag and quest events are derived: before every recorded
// event (and on each HUD refresh) the flags and the quest log are diffed
// against what was last seen, so they land in the right order.

import { QUESTS, questOpen } from './gameState.js';

const on = () => typeof window !== 'undefined' && Array.isArray(window.__transcript);
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const plain = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

let seenFlags = null; // Set of flag names already reported
let seenQuests = null; // Map quest id → current step index (or 'done')
let seenState = null;
let lastNpcs = null; // `${map}|${ids}` of the last npcs event

export function rec(event) {
  if (!on()) return;
  sync();
  if (event) window.__transcript.push({ t: now(), ...event });
}

// Diff flags and quests against the game's state (called by rec and hud.refresh).
export function sync() {
  if (!on()) return;
  const s = window.game?.world && window.game.state; // not the title screen's
  if (!s?.flags) return;
  const T = window.__transcript;
  if (s !== seenState) {
    // A new game (or a load): start over; flags already set are reported once.
    seenState = s;
    seenFlags = new Set();
    seenQuests = new Map();
  }
  for (const [name, v] of Object.entries(s.flags)) {
    if (v && !seenFlags.has(name)) {
      seenFlags.add(name);
      T.push({ t: now(), type: 'flag', name });
    }
  }
  for (const q of QUESTS) {
    if (!questOpen(s, q)) continue;
    const i = q.steps.findIndex((st) => !st.done(s));
    const cur = i < 0 ? 'done' : i;
    const prev = seenQuests.get(q.id);
    if (prev === cur) continue;
    if (prev === undefined) {
      // The quest just opened: the tablet lists the steps already done and
      // the current one (phoneUI hides later steps).
      q.steps.forEach((st, k) => { if (i < 0 || k <= i) T.push({ t: now(), type: 'quest', id: q.id, step: k, text: st.text, current: k === i, listed: true }); });
    } else if (cur !== 'done') {
      T.push({ t: now(), type: 'quest', id: q.id, step: i, text: q.steps[i].text, current: true });
    }
    if (cur === 'done') T.push({ t: now(), type: 'quest', id: q.id, step: q.steps.length, text: null, done: true });
    seenQuests.set(q.id, cur);
  }
}

// The NPCs standing on the current map, chasers and the follower included
// (the follower under its NPC id, e.g. follow_donkey).
// `force`: after a map load, always report the new map's set.
export function recNpcs(world, force = false) {
  if (!on() || !world?.map) return;
  const map = world.map.def.id;
  const visible = [...(world.npcs ?? []), ...(world.follower ? [world.follower] : [])].map((n) => n.id);
  const key = `${map}|${visible.join(',')}`;
  if (key === lastNpcs && !force) return;
  lastNpcs = key;
  rec({ type: 'npcs', map, visible, follower: world.follower?.id ?? null });
}

// A line in the overworld text box. The speaker is a display name; resolve it
// to an NPC id on the current map when one matches.
export function recSay(game, l) {
  if (!on() || !l) return;
  const text = l.zh ?? l.text ?? '';
  if (!text) return;
  const name = l.speaker ?? null;
  let speaker = null;
  if (name) {
    const p = plain(name);
    if (p === 'tu' || p === 'you') speaker = 'you';
    else {
      const w = game?.world;
      const n = [...(w?.npcs ?? []), ...(w?.follower ? [w.follower] : [])].find((m) => plain(m.def?.name ?? m.name) === p);
      speaker = n?.id ?? p;
    }
  }
  rec({ type: 'say', mode: 'world', speaker, name, text, en: l.en ?? null });
}
