// One browser playthrough at a time on this machine. Parallel runs (several
// agents at once) make the timing-sensitive playthroughs fail at random.
// The lock is a directory (mkdir is atomic) holding the owner's pid; a lock
// whose pid is gone is stale and gets taken over.
import { mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const DIR = join(tmpdir(), 'salvete-playthrough.lock');
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };

export async function acquireRunLock({ waitMs = 3 * 60 * 60_000, label = 'playthrough' } = {}) {
  const start = Date.now();
  let told = false;
  for (;;) {
    try {
      mkdirSync(DIR);
      writeFileSync(join(DIR, 'pid'), `${process.pid} ${label} ${process.cwd()}\n`);
      const release = () => { try { if (readFileSync(join(DIR, 'pid'), 'utf8').startsWith(`${process.pid} `)) rmSync(DIR, { recursive: true, force: true }); } catch {} };
      process.on('exit', release);
      for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { release(); process.exit(130); });
      return release;
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      let owner = '';
      try { owner = readFileSync(join(DIR, 'pid'), 'utf8').trim(); } catch {}
      const pid = Number(owner.split(' ')[0]);
      if (pid && !alive(pid)) { rmSync(DIR, { recursive: true, force: true }); continue; }
      if (Date.now() - start > waitMs) throw new Error(`another playthrough still holds ${DIR} (${owner})`);
      if (!told) { console.log(`waiting for another playthrough to finish (${owner || 'starting'})…`); told = true; }
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}
