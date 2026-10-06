// Turn a story transcript (play/src/core/transcript.js events) into a
// readable screenplay: map headings, SPEAKER: line, [npcs leave: …],
// [quest: …], [card: …], [flag: …].
//
// Usage: node tools/screenplay.mjs tools/out/transcript-normal.json > out.md

import { readFile } from 'node:fs/promises';

const strip = (s) => String(s ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const sec = (t, t0) => `${((t - t0) / 1000).toFixed(1)}s`;

export function screenplay(events, title = 'Transcript') {
  const out = [`# ${title}`, ''];
  const t0 = events[0]?.t ?? 0;
  const lastSet = new Map(); // map id → Set of visible npcs
  let fresh = true; // the first npcs event after a map load lists everyone
  for (const e of events) {
    switch (e.type) {
      case 'map':
        fresh = true;
        out.push('', `## ${e.id}  <small>${sec(e.t, t0)}</small>`, '');
        break;
      case 'npcs': {
        const prev = lastSet.get(e.map);
        const cur = new Set(e.visible);
        if (!prev || fresh) out.push(`[present: ${e.visible.join(', ') || 'nobody'}]`);
        else {
          const left = [...prev].filter((n) => !cur.has(n));
          const came = [...cur].filter((n) => !prev.has(n));
          if (left.length) out.push(`[npcs leave: ${left.join(', ')}]`);
          if (came.length) out.push(`[npcs appear: ${came.join(', ')}]`);
        }
        lastSet.set(e.map, cur);
        fresh = false;
        break;
      }
      case 'say': {
        const who = e.speaker === 'you' ? 'YOU' : e.name ?? e.speaker;
        const en = e.en && e.en !== e.text ? `  _(${e.en})_` : '';
        out.push(who ? `${String(who).toUpperCase()}: ${e.text}${en}` : `*${e.text}*`);
        break;
      }
      case 'interact':
        out.push(`> (you talk to ${e.npc})`);
        break;
      case 'encounter':
        if (e.phase === 'start') out.push('', `### Encounter: ${e.task} · ${e.name} (${e.npc})`);
        else out.push(`[encounter ends: ${e.task} · ${e.outcome}]`, '');
        break;
      case 'transition':
        if (e.kind === 'card') out.push(`[card: ${e.title}${e.sub ? ` · ${e.sub}` : ''}]`);
        else if (e.kind === 'warp') out.push(`[warp → ${e.to}]`);
        break;
      case 'toast':
        out.push(`[toast: ${strip(e.text)}]`);
        break;
      case 'flag':
        out.push(`[flag: ${e.name}]`);
        break;
      case 'quest':
        if (e.done) out.push(`[quest done: ${e.id}]`);
        else if (e.current) out.push(`[quest: ${e.id} #${e.step} · ${e.text}]`);
        break;
      default:
        break;
    }
  }
  return `${out.join('\n')}\n`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const file = process.argv[2];
  if (!file) {
    console.error('usage: node tools/screenplay.mjs <transcript.json>');
    process.exit(2);
  }
  process.stdout.write(screenplay(JSON.parse(await readFile(file, 'utf8')), file));
}
