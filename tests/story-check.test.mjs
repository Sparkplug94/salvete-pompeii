// Unit tests for tools/story-check.mjs on small synthetic transcripts.
// No browser needed: `node tests/story-check.test.mjs`.

import assert from 'node:assert/strict';
import { checkStory } from '../tools/story-check.mjs';

let n = 0;
const test = (name, fn) => {
  try {
    fn();
    n++;
  } catch (err) {
    console.error(`✗ ${name}`);
    throw err;
  }
};
const beat = (b) => ({ after: [], speaker: null, present: [], learns: [], appear: [], leave: [], transition: 'none', date: null, flags: [], branch: null, ...b });
const fails = (rep, rule) => rep.results.filter((r) => r.status === 'FAIL' && (!rule || r.rule === rule));

// A tiny run: arrive on the street, Lucius's encounter, a card, the procession leaves.
let T = 0;
const at = (ms) => (T = ms);
const run = () => [
  { t: at(0), type: 'map', id: 'via' },
  { t: at(10), type: 'npcs', map: 'via', visible: ['lucius', 'priest1', 'mercator'] },
  { t: at(1000), type: 'interact', npc: 'lucius', map: 'via' },
  { t: at(1100), type: 'transition', kind: 'battle', style: 'battle' },
  { t: at(1500), type: 'encounter', phase: 'start', task: 'lucerna', npc: 'lucius', name: 'Lucius' },
  { t: at(1600), type: 'say', mode: 'encounter', speaker: 'lucius', text: 'Salvē!' },
  { t: at(3000), type: 'encounter', phase: 'end', task: 'lucerna', npc: 'lucius', outcome: 'success' },
  { t: at(3010), type: 'transition', kind: 'fade', style: 'fade' },
  { t: at(3300), type: 'flag', name: 'needLamp' },
  { t: at(3310), type: 'quest', id: 'q_lamp', step: 0, text: 'Buy a lamp from the lamp seller', current: true },
  { t: at(4000), type: 'encounter', phase: 'start', task: 'lucerna_emere', npc: 'lucernarius', name: 'Lamp seller' },
  { t: at(4100), type: 'say', mode: 'encounter', speaker: 'lucernarius', text: 'Lucernās vēndō.' },
  { t: at(5000), type: 'encounter', phase: 'end', task: 'lucerna_emere', npc: 'lucernarius', outcome: 'success' },
  { t: at(5300), type: 'flag', name: 'haveLamp' },
  { t: at(6000), type: 'transition', kind: 'card', title: 'Nāvigium Īsidis' },
  { t: at(6400), type: 'flag', name: 'sawProcession' },
  { t: at(6400), type: 'npcs', map: 'via', visible: ['mercator'] },
];
const script = (extra = {}) => ({
  stage: 1,
  beats: [
    beat({ id: 'meet', where: 'via', speaker: 'lucius', encounter: 'lucerna', present: ['lucius', 'lucernarius'], learns: ['needs_lamp'], flags: ['needLamp'] }),
    beat({ id: 'buy', where: 'via', after: ['meet'], speaker: 'lucernarius', encounter: 'lucerna_emere', present: ['lucernarius'], flags: ['haveLamp'] }),
    beat({ id: 'leave', where: 'via', after: ['buy'], leave: ['lucius', 'priest1'], transition: 'card', flags: ['sawProcession'] }),
  ],
  quests: [{ id: 'q_lamp', step: 0, text: 'Buy a lamp from the lamp seller', showAfter: 'meet', requires: ['needs_lamp'] }],
  aliases: { mercator: 'lucernarius' },
  ...extra,
});

test('a consistent run passes every rule', () => {
  const rep = checkStory(run(), script());
  assert.deepEqual(fails(rep), [], JSON.stringify(fails(rep)));
  assert.equal(rep.matched, 3);
});

test('ORDER: a missing beat fails', () => {
  const s = script();
  s.beats.push(beat({ id: 'never', where: 'forum', after: ['leave'], encounter: 'iudicium' }));
  const f = fails(checkStory(run(), s), 'ORDER');
  assert.equal(f.length, 1);
  assert.equal(f[0].beat, 'never');
});

test('ORDER: a beat before the beat it comes after fails', () => {
  const s = script();
  s.beats[0].after = ['buy']; // meet after buy, but it happened first
  s.beats[1].after = [];
  const f = fails(checkStory(run(), s), 'ORDER');
  assert.equal(f.length, 1);
  assert.equal(f[0].beat, 'meet');
});

test('ORDER: after ids on a branch this run did not take are ignored', () => {
  const s = script();
  s.beats.push(beat({ id: 'push', where: 'via', encounter: 'milo_door', flags: ['pushedIn'], branch: 'pushedIn' }));
  s.beats[2].after = ['buy', 'push'];
  assert.deepEqual(fails(checkStory(run(), s)), []);
  // ...but a beat on an expected branch that never happens fails.
  const f = fails(checkStory(run(), s, { branch: 'pushedIn' }), 'ORDER');
  assert.equal(f[0]?.beat, 'push');
});

test('ORDER: branches the run took are derived from matched beats', () => {
  const s = script();
  s.beats[1].branch = 'buy';
  s.beats.push(beat({ id: 'steal', where: 'via', encounter: 'lucerna_emere', flags: ['stoleLamp'], branch: 'steal' }));
  const rep = checkStory(run(), s, { branch: 'x' }); // expects nothing
  assert.ok(rep.branches.includes('buy'));
  assert.ok(!rep.branches.includes('steal'));
  assert.deepEqual(fails(rep), []);
});

test('ORDER: a passive beat does not pull its branch in', () => {
  const s = script();
  s.beats[1].branch = 'buy';
  s.beats[1].passive = true; // seen by anyone passing by
  const rep = checkStory(run(), s, { branch: 'x' });
  assert.ok(!rep.branches.includes('buy'));
});

test('SPEAKER: an encounter shown with the wrong npc fails', () => {
  const ev = run().map((e) => (e.task === 'lucerna_emere' ? { ...e, npc: 'lucius' } : e.speaker === 'lucernarius' ? { ...e, speaker: 'lucius' } : e));
  const f = fails(checkStory(ev, script()), 'SPEAKER');
  assert.equal(f.length, 1);
  assert.equal(f[0].beat, 'buy');
  assert.match(f[0].msg, /shows lucius/);
});

test('SPEAKER: bystander lines only from npcs in present', () => {
  const ev = run();
  ev.splice(12, 0, { t: 4200, type: 'say', mode: 'encounter', speaker: 'lucernarius', by: 'priest1', text: 'Ō!' });
  const f = fails(checkStory(ev, script()), 'SPEAKER');
  assert.equal(f.length, 1);
  assert.match(f[0].msg, /priest1/);
});

test('VANISH: npcs leaving with no transition fail', () => {
  const ev = run().filter((e) => e.kind !== 'card');
  const f = fails(checkStory(ev, script()), 'VANISH');
  assert.deepEqual(f.map((r) => r.msg.split(' ')[0]).sort(), ['lucius', 'priest1']);
});

test('VANISH: a change after the fade has cleared counts as visible', () => {
  const ev = run().filter((e) => e.kind !== 'card');
  ev.push({ t: 7000, type: 'transition', kind: 'fade', style: 'fade' }, { t: 7700, type: 'npcs', map: 'via', visible: [] });
  ev.sort((a, b) => a.t - b.t);
  const f = fails(checkStory(ev, script()), 'VANISH');
  assert.ok(f.some((r) => r.msg.startsWith('lucernarius')));
});

test('VANISH: a scripted walk needs no transition', () => {
  const s = script();
  s.beats[2].transition = 'walk';
  const ev = run().filter((e) => e.kind !== 'card');
  assert.deepEqual(fails(checkStory(ev, s), 'VANISH'), []);
});

test('VANISH: map changes are fine', () => {
  const ev = run();
  ev.push({ t: 9000, type: 'map', id: 'forum' }, { t: 9001, type: 'npcs', map: 'forum', visible: ['aedilis'] });
  assert.deepEqual(fails(checkStory(ev, script()), 'VANISH'), []);
});

test('CHANGE: a scripted leave that never happens fails', () => {
  const ev = run();
  ev.at(-1).visible = ['lucius', 'mercator'];
  const f = fails(checkStory(ev, script()), 'CHANGE');
  assert.equal(f.length, 1);
  assert.match(f[0].msg, /lucius should leave/);
});

test('PRESENT: a missing npc fails; aliases (mercator → lucernarius) resolve', () => {
  assert.deepEqual(fails(checkStory(run(), script()), 'PRESENT'), []);
  const ev = run();
  ev[1].visible = ['lucius', 'priest1'];
  const f = fails(checkStory(ev, script()), 'PRESENT');
  assert.ok(f.length >= 1 && /lucernarius/.test(f[0].msg));
});

test('SPOILER: a step shown before its showAfter beat fails (the Milo → trial bug)', () => {
  const ev = run();
  ev.splice(2, 0, { t: 500, type: 'quest', id: 'q_lamp', step: 0, text: 'Buy a lamp from the lamp seller', listed: true, current: false });
  const f = fails(checkStory(ev, script()), 'SPOILER');
  assert.equal(f.length, 1);
  assert.match(f[0].msg, /before its beat meet/);
  assert.match(f[0].msg, /needs_lamp/);
  // --current-only ignores the tablet's list of later steps
  assert.deepEqual(fails(checkStory(ev, script(), { currentOnly: true }), 'SPOILER'), []);
});

test('SPOILER: a step whose required fact no beat taught fails', () => {
  const s = script();
  s.quests[0].requires = ['needs_lamp', 'secret'];
  const f = fails(checkStory(run(), s), 'SPOILER');
  assert.ok(f.some((r) => /no beat teaches secret/.test(r.msg)));
});

test('SPOILER: quest text is matched loosely (dashes, colons, macrons)', () => {
  const s = script();
  s.quests[0].text = 'Buy a lamp — from the lamp sēller';
  assert.deepEqual(fails(checkStory(run(), s), 'SPOILER'), []);
});

test('TALK: a step that says to talk to someone needs a line from them', () => {
  const ev = run();
  ev.push(
    { t: 8000, type: 'quest', id: 'q_milo', step: 0, text: 'Talk to Milo at his door', current: true },
    { t: 8100, type: 'npcs', map: 'via', visible: ['mercator', 'milo'] },
    { t: 8500, type: 'transition', kind: 'fade', style: 'fade' },
    { t: 9000, type: 'interact', npc: 'milo', map: 'via' },
    { t: 9500, type: 'interact', npc: 'mercator', map: 'via' },
  );
  let f = fails(checkStory(ev, script()), 'TALK');
  assert.equal(f.length, 1);
  assert.match(f[0].msg, /milo gives no line/);
  ev.splice(ev.length - 1, 0, { t: 9100, type: 'say', mode: 'world', speaker: 'milo', name: 'Milō', text: 'Quis es?' });
  f = fails(checkStory(ev, script()), 'TALK');
  assert.deepEqual(f, []);
});

test('ORDER: a beat with a speaker or a line needs that line, not just its flags', () => {
  const s = script();
  // the "leave" beat is matched by its flag; now it also wants Lucius to say goodbye
  s.beats[2] = { ...s.beats[2], speaker: 'lucius', line: 'Venī posteā' };
  let f = fails(checkStory(run(), s), 'ORDER');
  assert.equal(f.length, 1);
  assert.match(f[0].msg, /no line from lucius “Venī posteā”/);
  const ev = run();
  ev.splice(ev.length - 3, 0, { t: 5800, type: 'say', mode: 'world', speaker: 'lucius', name: 'Lūcius', text: 'Ad domum Milōnis eō. Venī posteā!' });
  assert.deepEqual(fails(checkStory(ev, s), 'ORDER'), []);
  // a narration marker (speaker null): matched only by that narration
  const n = script();
  n.beats.push(beat({ id: 'chase', where: 'via', after: ['leave'], line: 'Severus' }));
  f = fails(checkStory(run(), n), 'ORDER');
  assert.ok(f.some((r) => r.beat === 'chase' && /no narration “Severus”/.test(r.msg)));
  const ev2 = run();
  ev2.push({ t: 7000, type: 'say', mode: 'world', speaker: null, text: 'Severus, the aedile’s man, turns round.' });
  assert.deepEqual(fails(checkStory(ev2, n), 'ORDER'), []);
});

test('script.checks limits the rules', () => {
  const ev = run().filter((e) => e.kind !== 'card');
  assert.ok(fails(checkStory(ev, script())).length > 0);
  assert.deepEqual(fails(checkStory(ev, script({ checks: ['ORDER', 'SPOILER'] }))), []);
});

console.log(`story-check OK · ${n} tests`);
