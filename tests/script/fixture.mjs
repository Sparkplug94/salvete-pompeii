// A small beat script for tools/story-check.mjs, used until (and alongside)
// the real tests/script/stage1.mjs. It encodes one known continuity bug:
// after Milo's door, the quest log says "Lucius is on trial in the Forum"
// before the player has slept and Avus has told them. So s1_hilaria's step
// may only appear after the avus.wake_hilaria beat. The checker should FAIL
// master's transcript on it; fixture-master.mjs is the same script with the
// rule relaxed to what master does, and passes.

const beat = (b) => ({ after: [], speaker: null, present: [], learns: [], appear: [], leave: [], transition: 'none', date: null, flags: [], branch: null, ...b });

export const beats = [
  beat({ id: 'isis.give_lamp', title: 'Give the lamp to Lucius', where: 'via', speaker: 'lucius', encounter: 'lucerna_dare', present: ['lucius'], flags: ['gaveLamp'] }),
  beat({ id: 'isis.procession_leaves', title: 'The procession moves off', where: 'via', after: ['isis.give_lamp'], transition: 'card', flags: ['sawProcession'], learns: ['lucius_back_at_milos'] }),
  beat({ id: 'milo.door', title: 'Milo at the door', where: 'via', after: ['isis.procession_leaves'], speaker: 'milo', encounter: 'milo_door', flags: ['metMilo'] }),
  beat({ id: 'avus.sleep_hilaria', title: 'Sleep through to the Hilaria', where: 'avusDomus', after: ['milo.door'], present: ['avus'], transition: 'card', date: 'hilariaDay', flags: ['hilariaDay'] }),
  beat({ id: 'avus.wake_hilaria', title: 'Avus: Lucius is on trial', where: 'avusDomus', after: ['avus.sleep_hilaria'], speaker: 'avus', present: ['avus'], learns: ['lucius_on_trial'] }),
  beat({ id: 'hilaria.trial', title: 'Defend Lucius', where: 'forum', after: ['avus.wake_hilaria'], speaker: 'aedilis', encounter: 'iudicium', present: ['aedilis', 'lucius'], flags: ['hilaria'] }),
];

export const quests = [
  { id: 's1_milo', step: 0, text: 'Knock at Milo’s door (across the street from the fountain)', showAfter: 'isis.procession_leaves', requires: ['lucius_back_at_milos'] },
  { id: 's1_hilaria', step: 0, text: 'Go to the Forum — Lucius is on trial at the Hilaria', showAfter: 'avus.wake_hilaria', requires: ['lucius_on_trial'] },
];

// The fixture is about story order and the quest log only.
export const checks = ['ORDER', 'FLAGS', 'SPEAKER', 'PRESENT', 'SPOILER'];

export default { stage: 1, beats, quests, checks };
