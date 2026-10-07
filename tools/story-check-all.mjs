// npm run story-check: serve the game on a free port, run the playthrough
// (normal, then --steal, then --push), check both transcripts against the beat script
// (tests/script/stage1.mjs, else the fixture), print a summary and stop the
// server. Exits 1 if a playthrough or a story check fails.
//
// Usage: node tools/story-check-all.mjs [--quiet] [--current-only]

import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkStory, formatReport } from './story-check.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const quiet = process.argv.includes('--quiet');
const currentOnly = process.argv.includes('--current-only');
const scriptFile = ['tests/script/stage1.mjs', 'tests/script/fixture.mjs'].find((f) => existsSync(`${ROOT}${f}`));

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
  const script = (await import(pathToFileURL(`${ROOT}${scriptFile}`).href)).default;
  for (const branch of ['normal', 'steal', 'push']) {
    console.log(`\n=== playthrough · ${branch} ===`);
    const code = await run(['tools/playthrough.mjs', url, ...(branch === 'normal' ? [] : [`--${branch}`])]);
    const file = `${ROOT}tools/out/transcript-${branch}.json`;
    if (!existsSync(file)) {
      bad = true;
      summary.push(`${branch}: playthrough exit ${code}, no transcript`);
      continue;
    }
    const transcript = JSON.parse(await readFile(file, 'utf8'));
    const rep = checkStory(transcript, script, { branch, currentOnly });
    console.log(`\n=== story-check · ${branch} against ${scriptFile} ===`);
    console.log(formatReport(rep, { quiet }));
    if (code || !rep.ok) bad = true;
    summary.push(`${branch}: playthrough ${code ? `FAILED (exit ${code})` : 'OK'} · story ${rep.ok ? 'OK' : `${rep.fails} failures`} · ${rep.matched}/${rep.beats} beats`);
  }
} finally {
  stop();
}
console.log(`\n=== summary (${scriptFile}) ===\n${summary.join('\n')}`);
process.exit(bad ? 1 : 0);
