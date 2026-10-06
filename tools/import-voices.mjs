// Turns a voice-studio session export into game audio:
//   play/audio/voices/<line-id>.<male|female>.<ext>  +  manifest.json
// Only takes marked "use in the game" whose script still matches the current
// line are imported (the same check the studio makes).
//
// Usage: node tools/voice-lines.mjs && node tools/import-voices.mjs salvete-voices-2026-10-06.json [more.json …]

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { clipKey } from '../play/src/audio/speech.js';
import { DIALOGUE_LINES } from '../play/studio/src/dialogue.js';
import { FEMALE } from './voice-cast.mjs';

const OUT = new URL('../play/audio/voices/', import.meta.url);
await mkdir(OUT, { recursive: true });
const byId = new Map(DIALOGUE_LINES.map((l) => [l.id, l]));
const ext = (mime) => (mime.includes('mp4') ? 'm4a' : mime.includes('ogg') ? 'ogg' : mime.includes('wav') ? 'wav' : mime.includes('mpeg') ? 'mp3' : 'webm');

let manifest = { files: {} };
try { manifest = JSON.parse(await readFile(new URL('manifest.json', OUT), 'utf8')); } catch { /* first import */ }

let added = 0, stale = 0;
for (const path of process.argv.slice(2)) {
  const session = JSON.parse(await readFile(path, 'utf8'));
  for (const t of session.takes ?? []) {
    const line = byId.get(t.lineId);
    if (!t.preferred || (t.language ?? 'la') !== 'la') continue;
    if (!line || line.version !== t.scriptVersion) { stale++; continue; }
    const file = `${t.lineId}.${t.sex}.${ext(t.mime)}`;
    await writeFile(new URL(file, OUT), Buffer.from(t.audio, 'base64'));
    const key = clipKey(line.la.replace(/…/g, ''));
    (manifest.files[key] ??= {})[t.sex] = file;
    added++;
  }
}

// Which voice each speaker uses; "Tū" (the player) follows the player's look.
manifest.cast = {
  default: 'male',
  rules: [[`^(${[...FEMALE].map((n) => n.replace(/[()]/g, '\\$&')).join('|')})$`, 'female']],
  pool: ['male', 'female'],
};
await writeFile(new URL('manifest.json', OUT), JSON.stringify(manifest, null, 1));
console.log(`${added} takes imported · ${stale} skipped because the line has changed since recording · ${Object.keys(manifest.files).length} lines voiced in total`);
