// npm run story-check: serve the game on a free port, run the playthrough
// (normal, --steal, --push, and --rich once there is a Stage II script), split each
// transcript into its stages at the flag that starts the next stage, check
// each part against that stage's beat script (tests/script/stage<N>.mjs, else
// the fixture for Stage I), print a summary and stop the server. Exits 1 if
// a playthrough or a story check fails.
//
// Usage: node tools/story-check-all.mjs [--quiet] [--current-only]

import { spawn } from 'node:child_process';
import { rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkStory, formatReport } from './story-check.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const quiet = process.argv.includes('--quiet');
const currentOnly = process.argv.includes('--current-only');

// Stage N's script, and the flag that starts it (Stage I starts with the game).
const STAGES = [
  { n: 1, file: ['tests/script/stage1.mjs', 'tests/script/fixture.mjs'].find((f) => existsSync(`${ROOT}${f}`)), starts: null },
  { n: 2, file: existsSync(`${ROOT}tests/script/stage2.mjs`) ? 'tests/script/stage2.mjs' : null, starts: 'stage2' },
].filter((s) => s.file);
const RUNS = ['normal', 'steal', 'push', ...(STAGES.some((s) => s.n === 2) ? ['rich'] : [])];
// ---- Mārcus philosophus: the normal run plus the side line after the news.
if (STAGES.some((s) => s.n === 2)) RUNS.push('marcus');

// The events of one stage: from the flag that starts it to the flag that
// starts the next. A later stage's part opens with the map and npcs the
// player had at the split, so "where am I" and VANISH still work.
export function stageEvents(events, stage, stages = STAGES) {
  const i = stages.findIndex((s) => s.n === stage.n);
  const next = stages[i + 1];
  const startAt = stage.starts ? events.findIndex((e) => e.type === 'flag' && e.name === stage.starts) : 0;
  if (startAt < 0) return [];
  const endAt = next?.starts ? events.findIndex((e) => e.type === 'flag' && e.name === next.starts) : -1;
  const part = events.slice(startAt, endAt < 0 ? events.length : endAt);
  if (!startAt) return part;
  const before = events.slice(0, startAt);
  const map = before.findLast((e) => e.type === 'map');
  const npcs = map && before.findLast((e) => e.type === 'npcs' && e.map === map.id);
  return [...(map ? [map] : []), ...(npcs ? [npcs] : []), ...part];
}

const freePort = () => new Promise((res, rej) => {
  const s = createServer();
  s.unref();
  s.on('error', rej);
  s.listen(0, () => {
    const { port } = s.address();
    s.close(() => res(port));
  });
});
const run = (args) => new Promise((res) => {
  const p = spawn(process.execPath, args, { cwd: ROOT, stdio: 'inherit' });
  p.on('exit', (code) => res(code ?? 1));
});

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const port = await freePort();
  const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: ROOT, stdio: 'ignore' });
  const stop = () => { if (server.exitCode == null) server.kill(); };
  process.on('exit', stop);
  process.on('SIGINT', () => { stop(); process.exit(130); });

  const summary = [];
  let bad = false;
  try {
    // Wait for the server.
    const url = `http://localhost:${port}/play/`;
    for (let i = 0; i < 50; i++) {
      try { if ((await fetch(url)).ok) break; } catch { /* not up yet */ }
      await new Promise((r) => setTimeout(r, 100));
    }
    const scripts = new Map();
    for (const s of STAGES) scripts.set(s.n, (await import(pathToFileURL(`${ROOT}${s.file}`).href)).default);
    for (const branch of RUNS) {
      console.log(`\n=== playthrough · ${branch} ===`);
      const file = `${ROOT}tools/out/transcript-${branch}.json`;
      // A failed run must not be judged on an old transcript.
      rmSync(file, { force: true }); rmSync(file.replace(/\.json$/, '.md'), { force: true });
      const code = await run(['tools/playthrough.mjs', url, ...(branch === 'normal' ? [] : [`--${branch}`])]);
      if (!existsSync(file)) {
        bad = true;
        summary.push(`${branch}: playthrough exit ${code}, no transcript`);
        continue;
      }
      const transcript = JSON.parse(await readFile(file, 'utf8'));
      if (code) bad = true;
      const parts = [];
      for (const s of STAGES) {
        const events = stageEvents(transcript.events ?? [], s);
        if (!events.length) {
          parts.push(`Stage ${s.n} never reached`);
          if (s.n > 1) bad = true;
          continue;
        }
        // --rich and --marcus play Stage I like the normal run; their choices start in Stage II.
        const script = scripts.get(s.n);
        const as = s.n === 1 && (branch === 'rich' || branch === 'marcus') ? 'normal' : branch; // (Mārcus: plays Stage I like normal)
        const rep = checkStory(events, script, { branch: as, currentOnly });
        console.log(`\n=== story-check · ${branch} · Stage ${s.n} against ${s.file} ===`);
        console.log(formatReport(rep, { quiet }));
        if (!rep.ok) bad = true;
        parts.push(`Stage ${s.n} ${rep.ok ? 'OK' : `${rep.fails} failures`} (${rep.matched}/${rep.beats} beats)`);
      }
      summary.push(`${branch}: playthrough ${code ? `FAILED (exit ${code})` : 'OK'} · ${parts.join(' · ')}`);
    }
  } finally {
    stop();
  }
  console.log(`\n=== summary (${STAGES.map((s) => s.file).join(', ')}) ===\n${summary.join('\n')}`);
  process.exit(bad ? 1 : 0);
}
