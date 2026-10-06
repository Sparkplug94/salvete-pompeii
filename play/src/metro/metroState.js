// Metro bookkeeping on the game state: the transit card (交通卡), the
// planned trip (state.trip = { dest }), where the player tapped in
// (state.metroIn) and the current ride (state.ride, see metroStations.js).

import { STATIONS, findRoute, legText } from './network.js';

export const CARD_START = 50;

export function gatesOpen(state) {
  const f = state.flags;
  return Boolean(f.transitCard || (f.hasTicket && !f.ticketUsed));
}

export function giveCard(state) {
  state.flags.transitCard = true;
  state.card ??= { balance: CARD_START };
}

export function setTrip(state, dest) {
  state.trip = dest ? { dest } : null;
}

// What to do next, from station `here` (null when outside the metro).
export function tripGuidance(state, here) {
  const t = state.trip;
  if (!t) return null;
  const dest = STATIONS[t.dest];
  if (!dest) return null;
  if (!here) return { zh: `去${dest.zh}`, en: `Trip to ${dest.en} — enter any metro station`, dest };
  if (here === t.dest) return { zh: `${dest.zh}到了 · 出站`, en: `You’re at ${dest.en} — exit through the gates`, dest };
  const r = findRoute(here, t.dest);
  const leg = r?.legs[0];
  if (!leg) return null;
  const lt = legText(leg);
  const change = r.legs.length > 1 ? ` → ${STATIONS[leg.to].zh}换乘` : '';
  return {
    zh: `去${dest.zh}：${lt.zh}${change}`,
    en: `${lt.en}${r.legs.length > 1 ? `, change at ${STATIONS[leg.to].en}` : ''} · ${r.stops} stops`,
    dest,
    leg,
  };
}
