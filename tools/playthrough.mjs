// Scripted playthrough of Stage I in a real browser, through the visible
// controls: arrow keys to walk, Space to talk, clicks on encounter options,
// tiles and coins. Fails loudly on page errors or a stuck story.
//
// Usage: node tools/serve.mjs 4180 &  node tools/playthrough.mjs [url] [--steal | --push]
//   --steal  steal the loaves, get caught and pay up (then visit Modestus again)
//   --push   push past Milo at his door without paying
//   --psyche the normal run, plus the old housekeeper's Cupid and Psyche chain in the robbers' cave
// Screenshots go to tools/out/, and the story transcript (every line, map,
// NPC set, quest step and flag; see play/src/core/transcript.js) to
// tools/out/transcript-<normal|steal|push>.json and .md, for tools/story-check.mjs.

import { mkdir, writeFile } from 'node:fs/promises';
import { screenplay } from './screenplay.mjs';
import { acquireRunLock } from './runlock.mjs';

const pw = await import(process.env.PLAYWRIGHT_MODULE_PATH ?? '/tmp/fieldnotes-browser/node_modules/playwright/index.js');
const chromium = pw.chromium ?? pw.default.chromium;
const url = process.argv.find((a) => a.startsWith('http')) ?? 'http://localhost:4180/play/';
const STEAL = process.argv.includes('--steal');
const PUSH = process.argv.includes('--push');
// Stage II: earn at the fullery before the auction, win it, and get the goat.
const RICH = process.argv.includes('--rich');
// Stage II: the normal run plus the Psyche chain (story/psyche.js) in the cave.
const PSYCHE = process.argv.includes('--psyche');
// ---- side quests: the normal run, then the Gradus II town side quests as a
// separate leg after the Stage II complete screen.
const SIDE = process.argv.includes('--side');
// ---- end side quests
// Mārcus philosophus: the normal run, then the side line as a leg of its own
// after the end of Stage II (the sailor in the Forum is there from the news).
const MARCUS = process.argv.includes('--marcus');
const OUT = new URL('./out/', import.meta.url).pathname;
await mkdir(OUT, { recursive: true });

await acquireRunLock(); // one playthrough at a time on this machine
const browser = await chromium.launch();
// Watchdog: a hung run must not hold the machine-wide lock for hours.
// (--side plays the whole normal run first, then the side quests: more time.)
const LIMIT = Number(process.env.PLAYTHROUGH_TIMEOUT_MS ?? (SIDE ? 35 : MARCUS ? 25 : 15) * 60_000);
setTimeout(() => {
  console.error(`PLAYTHROUGH TIMEOUT after ${Math.round(LIMIT / 60_000)} min`);
  browser.close().catch(() => {}).finally(() => process.exit(3));
  setTimeout(() => process.exit(3), 5000).unref();
}, LIMIT).unref();
const page = await browser.newPage({ viewport: { width: 1100, height: 720 } });
// Silence the game's text-to-speech: macOS speaks through the system voice
// service, which Chromium's --mute-audio doesn't cover. No voice means speak()
// resolves at once.
await page.addInitScript(() => {
  if (window.speechSynthesis) window.speechSynthesis.getVoices = () => [];
});
// Turn on the story transcript recorder.
await page.addInitScript(() => {
  window.__transcript = [];
});
const BRANCH = STEAL ? 'steal' : PUSH ? 'push' : RICH ? 'rich' : PSYCHE ? 'psyche' : SIDE ? 'side' : MARCUS ? 'marcus' : 'normal';
async function saveTranscript(error = null) {
  try {
    const events = await ev(() => window.__transcript ?? []);
    await writeFile(`${OUT}transcript-${BRANCH}.json`, JSON.stringify({ branch: BRANCH, ok: !error, error, events }, null, 1));
    await writeFile(`${OUT}transcript-${BRANCH}.md`, screenplay(events, `Stages I–II playthrough · ${BRANCH}${error ? ' (FAILED)' : ''}`));
    console.log(`transcript: ${events.length} events → tools/out/transcript-${BRANCH}.json/.md`);
  } catch (err) {
    console.error('could not save the transcript:', err.message);
  }
}
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errors.push(m.text()); });
const wait = (ms) => page.waitForTimeout(ms);
const ev = (fn, arg) => page.evaluate(fn, arg);
let shot = 0;
const snap = async (name) => page.screenshot({ path: `${OUT}${String(++shot).padStart(2, '0')}-${name}.png` });
function check() {
  if (errors.length) throw new Error(`page errors:\n${errors.join('\n')}`);
}

// ------------------------------------------------------------ helpers

const state = () => ev(() => {
  const g = window.game;
  const w = g.world;
  const top = g.router.top;
  return {
    map: g.state.mapId, x: w?.player?.x, y: w?.player?.y, flags: { ...g.state.flags },
    money: g.state.money, scene: top?.constructor?.name, busy: w?.busy, dialog: w?.dialog?.active,
    choice: Boolean(w?.dialog?.choice), warping: w?.warping, trans: g.transitions.active,
  };
});

async function settle(max = 200) {
  // Click through overworld dialogue until the world is free (or an encounter starts).
  for (let i = 0; i < max; i++) {
    const s = await state();
    if (s.scene === 'EncounterScene') return s;
    // the stage-complete screen (a modal) appears while a script is running
    const modalBtn = await page.$('.modal .btn.primary');
    if (modalBtn) { await snap('stage-complete'); await modalBtn.click(); await wait(400); continue; }
    if (s.choice) { await page.keyboard.press('1'); await wait(250); continue; }
    if (s.dialog) { await page.keyboard.press('Space'); await wait(160); continue; }
    if (s.busy || s.warping || s.trans) { await wait(150); continue; }
    // stage-complete or other modal
    const modal = await page.$('.modal .btn.primary');
    if (modal) { await modal.click(); await wait(300); continue; }
    return s;
  }
  throw new Error('world never settled');
}

// Shortest walkable path on the current map (tiles + NPCs), then walk it.
async function walkTo(tx, ty, { adjacent = false } = {}) {
  const startMap = (await state()).map;
  for (let attempt = 0; attempt < 6; attempt++) {
    const now = await settle();
    if (now.map !== startMap || now.scene !== 'WorldScene') return now; // a door or a script took over
    const path = await ev(([tx, ty, adjacent]) => {
      const w = window.game.world;
      const blocked = (x, y) => w.map.tile(x, y) === undefined || window.__blocked(w, x, y);
      const start = [w.player.x, w.player.y];
      const key = (x, y) => `${x},${y}`;
      const prev = new Map([[key(...start), null]]);
      const q = [start];
      const goal = (x, y) => (adjacent ? Math.abs(x - tx) + Math.abs(y - ty) === 1 : x === tx && y === ty);
      while (q.length) {
        const [x, y] = q.shift();
        if (goal(x, y)) {
          const out = [];
          let k = key(x, y);
          while (prev.get(k)) { out.unshift(k); k = prev.get(k); }
          return out.map((s) => s.split(',').map(Number));
        }
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy;
          if (prev.has(key(nx, ny)) || nx < 0 || ny < 0 || nx >= w.map.w || ny >= w.map.h) continue;
          if (blocked(nx, ny) && !goal(nx, ny)) continue;
          if (blocked(nx, ny)) continue;
          prev.set(key(nx, ny), key(x, y));
          q.push([nx, ny]);
        }
      }
      return null;
    }, [tx, ty, adjacent]);
    if (!path) throw new Error(`no path to ${tx},${ty} on ${(await state()).map}`);
    let ok = true;
    for (const [nx, ny] of path) {
      const s = await state();
      if (s.x === nx && s.y === ny) continue;
      const dir = nx > s.x ? 'ArrowRight' : nx < s.x ? 'ArrowLeft' : ny > s.y ? 'ArrowDown' : 'ArrowUp';
      // Hold the key only until the step toward (nx, ny) has started, so the
      // player doesn't overshoot; then wait for the step to finish.
      await page.keyboard.down(dir);
      let arrived = false;
      for (let i = 0; i < 40; i++) {
        await wait(20);
        const m = await ev(() => { const p = window.game.world?.player; return p && { moving: p.moving, toX: p.toX, toY: p.toY, x: p.x, y: p.y }; });
        if (!m || (m.moving && m.toX === nx && m.toY === ny) || (m.x === nx && m.y === ny)) { arrived = true; break; }
      }
      await page.keyboard.up(dir);
      for (let i = 0; i < 30 && (await ev(() => window.game.world?.player?.moving)); i++) await wait(20);
      await wait(30);
      const t = await state();
      if (t.map !== s.map || t.busy || t.scene !== 'WorldScene') return t; // warped or a script started
      if (!arrived) {
        if (process.env.DEBUG) {
          const blocker = await ev(([x, y]) => {
            const w = window.game.world;
            return { npcs: w.npcs.filter((n) => n.occupies(x, y)).map((n) => n.id), tile: w.map.tile(x, y), prop: w.map.propAt.has(`${x},${y}`) };
          }, [nx, ny]);
          console.log('stuck', JSON.stringify({ from: [s.x, s.y], to: [nx, ny], now: [t.x, t.y], map: t.map, dialog: t.dialog, busy: t.busy, blocker }));
        }
        ok = false;
        break;
      }
    }
    if (ok) return state();
  }
  throw new Error(`could not reach ${tx},${ty}`);
}

async function face(tx, ty) {
  const s = await state();
  const dir = tx > s.x ? 'ArrowRight' : tx < s.x ? 'ArrowLeft' : ty > s.y ? 'ArrowDown' : 'ArrowUp';
  await page.keyboard.press(dir);
  await wait(120);
}

async function talk(tx, ty) {
  await walkTo(tx, ty, { adjacent: true });
  await face(tx, ty);
  await page.keyboard.press('Space');
  await wait(400);
}

// Play an encounter to the end, answering right (or taking an outcome).
async function playEncounter(name, { outcome = null, wrongFirst = false } = {}) {
  // The encounter opens after a flash and a transition (or a day card first).
  for (let i = 0; i < 80 && (await state()).scene !== 'EncounterScene'; i++) await wait(100);
  if ((await state()).scene !== 'EncounterScene') throw new Error(`encounter ${name} never started`);
  for (let i = 0; i < 60; i++) {
    const info = await ev(() => {
      const e = window.game.router.top;
      if (e?.constructor?.name !== 'EncounterScene') return { done: true };
      return { done: false, fsm: e.fsm.name, locked: e.locked, type: e.node?.step?.type, step: e.node?.step, nodeId: e.node?.id };
    });
    if (info.done) return;
    if (process.env.DEBUG) console.log(name, info.fsm, info.nodeId, info.type, info.locked);
    if (info.fsm === 'result') {
      await wait(400);
      await snap(`${name}-result`);
      await page.click('.enc-result [data-r="continue"]');
      await wait(1200);
      continue;
    }
    if (info.fsm === 'intro' || info.locked) { await wait(300); continue; }
    const s = info.step;
    if (outcome && s.alt?.some((o) => o.outcome === outcome)) {
      await page.click('.step-alt .opt.alt');
      await wait(2500);
      continue;
    }
    if (info.type === 'choice') {
      const opts = await page.$$eval('.step-choice .opt', (els) => els.map((b) => b.querySelector('.o-hz').textContent));
      const plain = (t) => t.normalize('NFD').replace(/[\u0304]/g, '').normalize('NFC');
      const isRight = (t) => s.options.some((o) => o.correct && plain(o.zh) === plain(t));
      if (wrongFirst) {
        wrongFirst = false;
        const wrongIdx = opts.findIndex((t) => !isRight(t));
        if (wrongIdx >= 0) {
          await page.click(`.step-choice .opt >> nth=${wrongIdx}`);
          await snap(`${name}-wrong`);
          await wait(3800);
          continue;
        }
      }
      const idx = opts.findIndex(isRight);
      await page.click(`.step-choice .opt >> nth=${idx}`);
      await wait(2200);
    } else if (info.type === 'build') {
      for (const form of s.target) {
        const tiles = await page.$$('.build-bank .tile:not(.ghost)');
        for (const t of tiles) {
          if ((await t.$eval('.t-hz', (x) => x.textContent)).normalize('NFC') === form.normalize('NFC')) { await t.click(); break; }
        }
        await wait(120);
      }
      await page.click('.step-build [data-a="submit"]');
      await wait(2200);
    } else if (info.type === 'pay') {
      let left = s.price;
      const coins = [16, 4, 2, 1];
      while (left > 0) {
        const c = coins.find((v) => v <= left);
        const idx = coins.length - 1 - coins.indexOf(c); // buttons are listed 1, 2, 4, 16
        await page.click(`.pay-coins .money >> nth=${idx}`);
        left -= c;
        await wait(100);
      }
      await page.click('.step-pay [data-a="pay"]');
      await wait(2200);
    } else if (info.type === 'menu') {
      // key n adds one of item n; Enter orders (the menu's own keyboard controls)
      for (const [i, it] of s.items.entries()) {
        for (let n = 0; n < (s.want[it.id] ?? 0); n++) {
          await page.keyboard.press(String(i + 1));
          await wait(150);
        }
      }
      await snap(`${name}-menu`);
      await page.keyboard.press('Enter');
      await wait(2200);
    } else if (info.type === 'sort') {
      // Psyche's grain: tap each handful, then its sack (the step's tap controls)
      for (let k = 0; k < 80; k++) {
        const item = await page.$('.sort-heap .sort-item');
        if (!item) break;
        const id = await item.getAttribute('data-item');
        const group = s.items.find((it) => it.id === id)?.group;
        await item.click();
        await wait(80);
        await page.click(`.sort-group[data-group="${group}"]`);
        await wait(140);
        if (k === 1) await snap(`${name}-sort`);
      }
      await wait(2200);
    } else if (info.type === 'mappick') {
      // candidates are the lowercase cells, in reading order
      const cands = s.grid.join('').split('').filter((ch) => /[a-z]/.test(ch));
      await page.click(`.mp-cand >> nth=${cands.indexOf(s.answer)}`);
      await wait(2200);
    } else {
      await page.keyboard.press('Space');
      await wait(900);
    }
  }
  throw new Error(`encounter ${name} did not finish`);
}

async function expectFlag(flag) {
  const s = await settle();
  if (!s.flags[flag]) throw new Error(`expected flag ${flag}; have ${Object.keys(s.flags).join(', ')}`);
  console.log(`✓ ${flag}`);
}

// Talk across a counter (κ) to someone standing behind it, from the front.
async function talkAcross(tx, ty) {
  await walkTo(tx, ty + 2);
  await face(tx, ty);
  await page.keyboard.press('Space');
  await wait(400);
}

// The Mārcus side line, from anywhere on the main street (after the news).
async function marcusLeg() {
  await walkTo(39, 7); // to the Forum
  await settle();
  await talk(7, 12); // the sailor: three Romans at the harbour
  await expectFlag('marcusRumour');
  await walkTo(0, 10);
  await settle();
  await walkTo(0, 7); // down to the harbour: they are on the quay
  await settle();
  await snap('marcus-harbour');
  await talk(17, 7);
  await playEncounter('epistula', { wrongFirst: true });
  await expectFlag('readLetter');
  await expectFlag('trioLeftHarbour'); // up to the Forum, under a fade
  await walkTo(14, 0);
  await settle();
  await walkTo(39, 7);
  await settle();
  await walkTo(29, 10); // east to the side street
  await settle();
  await talkAcross(7, 4); // Hedone, across her counter
  await playEncounter('hedone');
  await expectFlag('tabHedone');
  await walkTo(16, 10); // Salvius's door
  await settle();
  await talkAcross(2, 2); // Salvius, across his counter
  await playEncounter('salvius');
  await expectFlag('tabSalvius');
  await snap('marcus-tavern');
  await walkTo(4, 8);
  await settle();
  await walkTo(0, 7); // back to the Forum for the three of them
  await settle();
  await talk(13, 6); // Iulia: you lead them to the tavern
  await expectFlag('trioInTavern');
  await talk(8, 3); // Diodorus
  await playEncounter('diodorus', { wrongFirst: true });
  await expectFlag('diodorusRefused');
  await talk(5, 5); // Iulia bargains
  await playEncounter('iulia');
  await expectFlag('dealStruck');
  await talkAcross(2, 2);
  await playEncounter('salvius_solutio');
  await expectFlag('paidSalvius');
  await walkTo(4, 8);
  await settle();
  await talkAcross(7, 4);
  await playEncounter('hedone_solutio');
  await expectFlag('paidHedone');
  await walkTo(16, 10);
  await settle();
  await talk(6, 6); // Marcus says it, in front of everyone
  await playEncounter('confessio');
  await expectFlag('diodorusAgrees');
  await snap('marcus-end');
}

async function sleepInBed() {
  await talk(10, 2);
  await settle();
}

// ------------------------------------------------------------ the play

// (Not indented: the try only exists to save the transcript on failure.)
try {
await page.goto(url);
await wait(1200);
await page.keyboard.press('Enter');
await wait(600);
await page.fill('.cc-name', 'Marcus');
await snap('creator');
await page.click('.cc-go');
await wait(3500);
await page.evaluate(() => {
  // the playthrough's BFS uses the game's own collision test
  return import('./src/world/collision.js').then((m) => { window.__blocked = (w, x, y) => m.isBlocked(w, x, y, w.player); });
});
await settle();
await snap('harbour');
check();

// s1_salve: Fulvia on the quay
await talk(15, 6);
await playEncounter('salve', { wrongFirst: true });
await expectFlag('arrived');

// s1_avus: up through the gate, ask at the fountain, find the house
await walkTo(14, 0);
await settle();
await snap('street');
await talk(14, 5);
await playEncounter('via');
await expectFlag('knowsAvus');
await walkTo(11, 4);
await settle();
await talk(3, 3);
await playEncounter('avus');
await expectFlag('metAvus');
await snap('avus');

// the bakery side quest (pay, or steal and get chased)
await walkTo(5, 9);
await settle();
await walkTo(5, 4);
await settle();
await talk(6, 3);
if (STEAL) {
  await playEncounter('pistrinum', { outcome: 'stoleLoaf' });
  await settle();
  await snap('chase');
  // stand still and get caught
  for (let i = 0; i < 40 && (await state()).scene !== 'EncounterScene'; i++) { await settle(); await wait(250); }
  await playEncounter('excusatio');
  await expectFlag('paidForLoaves'); // Severus walks off under a fade
  // back to the bakery: Modestus remembers the thief
  await walkTo(5, 4);
  await settle();
  await talk(6, 3);
  await settle();
  await walkTo(4, 7);
  await settle();
} else {
  await playEncounter('pistrinum');
  await expectFlag('boughtBread');
  await walkTo(4, 7);
  await settle();
}

// s1_isis: sleep, then the procession
await walkTo(11, 4);
await settle();
await sleepInBed();
await expectFlag('day2');
await walkTo(5, 9);
await settle();
await snap('procession');
await talk(24, 7);
await playEncounter('lucerna');
await expectFlag('needLamp');
await settle();
await talk(21, 5); // the lamp seller
await playEncounter('lucerna_emere');
await expectFlag('haveLamp');
await settle();
await talk(24, 7);
await playEncounter('lucerna_dare');
await settle(); // narration, then the procession leaves behind a title card
await expectFlag('sawProcession');
await snap('procession-gone');

// s1_milo
await walkTo(13, 10);
await settle();
await playEncounter('milo_door', PUSH ? { outcome: 'pushedIn' } : {});
await settle(); // Milo's welcome (angry if you pushed in), Lucius greets you
await expectFlag('metMilo');
await expectFlag(PUSH ? 'pushedIn' : 'paidMilo');
await playEncounter('photis'); // meeting Photis
await expectFlag('metPhotis');
await expectFlag('miloWelcome'); // Lucius sends you home to sleep
await snap('milo');
if (PUSH) {
  // Milo charges a door-pusher double
  await talk(2, 3);
  await expectFlag('paidMiloDouble');
}

// s1_hilaria: sleep at Avus's; on the 24th Photis's hair errand
await walkTo(6, 9);
await settle();
await walkTo(11, 4);
await settle();
await sleepInBed();
await expectFlag('errandDay');
await walkTo(5, 9);
await settle();
await talk(12, 6); // Photis outside Avus's door
await playEncounter('capillus', { wrongFirst: true });
await expectFlag('hairErrand');
await settle(); // she points you at tonight's dinner and goes back under a fade
await expectFlag('errandOver');
await snap('errand');

// the night walk: east toward the Forum brings the night card and drunk
// Lucius; walk him home to Milo's door, where three dark shapes are waiting
await walkTo(39, 7);
await settle();
await expectFlag('nightWalk');
await walkTo(13, 8);
await settle(); // Lucius stabs the shapes; a fade
await expectFlag('nightDone');
await snap('night');

// then sleep through to the Hilaria and the Forum
await walkTo(11, 4);
await settle();
await sleepInBed();
await expectFlag('hilariaDay');
await walkTo(5, 9);
await settle();
await walkTo(39, 7);
await settle();
await talk(15, 8);
await playEncounter('iudicium');
await expectFlag('hilaria');
await settle(); // Photis owns up; the crowd goes home under a card
await expectFlag('trialOver');
await snap('forum');

// s1_noctua: Photis at Milo's (an evening card at the door)
await walkTo(0, 10);
await settle();
await walkTo(13, 10);
await settle();
await expectFlag('owlEvening');
await talk(9, 3);
await playEncounter('noctua');
await expectFlag('sawOwl');

// s1_asinus: sleep, back to Milo's, the transformation
await walkTo(6, 9);
await settle();
await walkTo(11, 4);
await settle();
await sleepInBed();
await expectFlag('owlNext');
await walkTo(5, 9);
await settle();
await walkTo(13, 10);
await settle();
await playEncounter('asinus');
await expectFlag('knowsCure');
await snap('donkey');
await walkTo(6, 9);
await settle();
await snap('donkey-street');
await walkTo(11, 4);
await settle();
await expectFlag('robbed');
await snap('end');

// ------------------------------------------------------------ Stage II
// The Stage I complete screen's primary button starts Stage II (settle()
// clicks it): three months later, at Avus's house.
await expectFlag('stage2');
await snap('stage2');

// Via Spartacī: Avus's news and the map to the cave
await talk(3, 3);
await playEncounter('spartacus');
await expectFlag('knowsCave');

async function fulleryJob() {
  await talk(31, 5);
  await playEncounter('fullonica');
  await expectFlag('earnedFullery');
}

await walkTo(5, 9);
await settle();
if (RICH) await fulleryJob();

// Up the side street to the Vesuvius Gate, and the mountain
await walkTo(28, 0);
await settle();
await snap('mons');
await talk(5, 5);
await playEncounter('haemus');
await expectFlag('metHaemus');
// vouch for "Haemus" to the robbers' lookout in front of the cave
await talk(4, 4);
await playEncounter('tiro');
await expectFlag('haemusJoined');
await talk(20, 14);
await playEncounter('caupona');
await expectFlag('boughtWine');

// Into the cave with Haemus: the feast starts on entry
await talk(5, 5);
await settle(); // Haemus's line, the warp, the cave's line, then the feast
await playEncounter('convivium');
await expectFlag('robbersAsleep');
await snap('spelunca');
if (PSYCHE) {
  // The old housekeeper is awake (she drinks water): the story, the grain
  // heap and the golden wool, one after the other ("Ita, nunc!" each time)
  await talk(2, 2);
  await settle(); // her lines to Charite, then the story
  await playEncounter('psyche', { wrongFirst: true });
  await expectFlag('psycheStory');
  await settle(); // the robbers sob; "Grāna sēparāre vīs?" → Ita, nunc!
  await playEncounter('psyche_grana', { wrongFirst: true });
  await expectFlag('psycheGrana');
  await settle();
  await playEncounter('psyche_lana', { wrongFirst: true });
  await expectFlag('psycheLana');
  console.log(`money after Psyche: ${(await state()).money} asses`);
}
await talk(11, 3);
await expectFlag('rescued');

// The wedding at Avus's house, then the auction morning
await talk(6, 3);
await playEncounter('nuptiae');
await expectFlag('auctionDay');

await walkTo(5, 9);
await settle();
await walkTo(39, 7);
await settle();
// ---- side lines (--side): the auctioneer's boy sells rides on Lucius in a hat
if (SIDE) {
  await talk(12, 8);
  await playEncounter('pilleus', { wrongFirst: true });
  await expectFlag('sqPilleusDone');
  await settle();
}
await talk(15, 8);
if (RICH) {
  await playEncounter('auctio_dives');
  await expectFlag('wonAuction');
  await playEncounter('miraculum');
  await expectFlag('goatMiracle');
} else {
  await playEncounter('auctio');
}
await expectFlag('auctionDone');
await snap('auction');

// Dea Syria: the priests' cart on the main street
await walkTo(0, 10);
await settle();
await talk(25, 6); // Photis, by the cart
await settle();
await talk(27, 7);
await playEncounter('oraculum');
await expectFlag('caughtPriests');

// The Vestalia at Sabinus's mill
await walkTo(11, 4);
await settle();
await sleepInBed();
await expectFlag('vestaliaDay');
await walkTo(5, 9);
await settle();
await walkTo(32, 10);
await settle();
await talk(6, 3);
await playEncounter('vestalia');
await expectFlag('knowsPrice');
await snap('mill');
// ---- side lines (--side): Sabinus's wife, and what is under the trough
if (SIDE) {
  await talk(4, 5);
  await playEncounter('pistoris_uxor', { wrongFirst: true });
  await expectFlag('sqUxorDone');
  await settle();
}
await walkTo(4, 7);
await settle();
// Forty sesterces: --rich works two more days at the fullery (the auction
// emptied the purse); otherwise Avus sells his centurion's vine stick.
if (RICH) {
  for (let day = 0; day < 4 && !(await settle()).flags.hasMillMoney; day++) {
    await talk(31, 5);
    await playEncounter('fullonica_iterum');
  }
  await expectFlag('hasMillMoney');
  await walkTo(11, 4);
  await settle();
} else {
  await walkTo(11, 4);
  await settle();
  await talk(3, 3);
  await playEncounter('vitis');
  await expectFlag('hasMillMoney');
}

// 26 June: the town crier in the Forum
await sleepInBed();
await expectFlag('newsDay');
await walkTo(5, 9);
await settle();
await walkTo(39, 7);
await settle();
await talk(15, 8);
await playEncounter('praeco');
await expectFlag('heardNews');

// Home to tell Avus: Vespasian's last joke
await walkTo(0, 10);
await settle();
await walkTo(11, 4);
await settle();
await talk(3, 3);
await playEncounter('vespasianus');
await expectFlag('heardJoke');

// The mill: sold to a Greek gardener
await walkTo(5, 9);
await settle();
await walkTo(32, 10);
await settle();
await talk(6, 3);
await expectFlag('millSold');
await talk(31, 8);
await playEncounter('hortulanus');
await expectFlag('gardenerLeft');
await expectFlag('chapter2Shown');
await snap('stage2-end');

// ---- side quests (--side): the Gradus II town side quests, one leg after
// the end of Stage II (story/sideQuests.js; beats with branch 'side').
if (SIDE) {
  // the bronze pot: Felix's notice, then Felix
  await talk(17, 4);
  await expectFlag('sqUrnaRead');
  await talk(16, 5);
  await settle();
  // down to the harbour: the pot by the boats, and Scaurus's garum
  await walkTo(0, 7);
  await settle();
  await talk(11, 9);
  await expectFlag('sqUrnaFound');
  await talk(5, 4);
  await playEncounter('garum');
  await expectFlag('sqGarumDone');
  await walkTo(14, 0);
  await settle();
  await talk(16, 5);
  await playEncounter('urna', { wrongFirst: true });
  await expectFlag('sqUrnaDone');
  // Successus, Iris and the rival on the wall
  await talk(38, 9);
  await playEncounter('successus');
  await expectFlag('sqSuccessusMet');
  await talk(35, 4); // the rival's graffito by the snack bar
  await settle();
  await talk(38, 5);
  await playEncounter('iris', { wrongFirst: true });
  await expectFlag('sqIrisAnswered');
  await talk(38, 9);
  await playEncounter('successus_responsum');
  await expectFlag('sqSuccessusDone');
  await talk(33, 5); // Severus, off duty
  await settle();
  // the Stabian Baths: the tunic, the thief, the sundial
  await walkTo(27, 10);
  await settle();
  await snap('thermae');
  await talk(6, 2);
  await settle(); // he takes your tunic; the bath (a fade); the empty niche
  await playEncounter('capsarius');
  await expectFlag('sqTunicaStolen');
  await talk(3, 6);
  await playEncounter('fur_balnearius', { wrongFirst: true });
  await expectFlag('sqTunicaBack');
  await talk(11, 6);
  await playEncounter('horarius', { wrongFirst: true });
  await expectFlag('sqHoraDone');
  await walkTo(6, 8);
  await settle();
  // the Forum: the rental notice and Primus
  await walkTo(39, 7);
  await settle();
  await talk(5, 8);
  await expectFlag('sqPrimusRead');
  await talk(7, 8);
  await playEncounter('primus');
  await expectFlag('sqPrimusDone');
  await snap('side-end');
  // ---- side lines (story/sideLines.js): the games notice and Aemilius
  // Celer, Publius's sparrow and dinner (still in the Forum), then Celadus
  // at the baths and Photis at Milo's house.
  await talk(5, 14);
  await expectFlag('sqMunusRead');
  await talk(7, 14);
  await playEncounter('munus', { wrongFirst: true });
  await expectFlag('sqMunusDone');
  await talk(22, 12);
  await playEncounter('passer', { wrongFirst: true });
  await expectFlag('sqPasserMet');
  await settle();
  await talk(8, 6); // the sparrow, on a statue base
  await settle();
  await expectFlag('sqPasserFound');
  await talk(22, 12);
  await settle();
  await expectFlag('sqPasserReturned');
  await talk(22, 12);
  await settle(); // a few days later (a card), then the funeral
  await playEncounter('lugete', { wrongFirst: true });
  await expectFlag('sqPasserDone');
  await talk(22, 12);
  await playEncounter('cena');
  await expectFlag('sqCenaInvited');
  await talk(24, 8);
  await playEncounter('cena_emere');
  await expectFlag('sqCenaBought');
  await talk(22, 12);
  await settle(); // dinner, under a fade
  await expectFlag('sqCenaDone');
  await snap('side-cena');
  await walkTo(0, 10);
  await settle();
  await walkTo(27, 10);
  await settle();
  await talk(12, 5);
  await playEncounter('celadus', { wrongFirst: true });
  await expectFlag('sqCeladusDone');
  await walkTo(6, 8);
  await settle();
  await walkTo(13, 10);
  await settle();
  await talk(9, 3);
  await playEncounter('peculium', { wrongFirst: true });
  await expectFlag('sqPeculiumDone');
  await settle(); // give her a sestertius (the first choice)
  await expectFlag('sqPeculiumGift');
  await snap('side-lines-end');
}
// ---- end side quests
// ---- Mārcus philosophus (story/marcus.js): from the end of Stage II, the
// whole Stage II chain: the sailor, the letter on the quay, the tavern trail,
// Diodorus, Iulia's bargain, the tabs, Marcus's apology.
if (MARCUS) {
  await marcusLeg();
}

} catch (err) {
  await saveTranscript(String(err?.message ?? err));
  await browser.close();
  throw err;
}

await saveTranscript();
const s = await state();
console.log(`money ${s.money} · words ${await ev(() => window.game.lexicon.known().length)} · mastered ${await ev(() => window.game.lexicon.counts().mastered)}`);
check();
console.log('PLAYTHROUGH OK');
await browser.close();
