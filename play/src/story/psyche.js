// Psyche (optional quest s2_psyche, Stage II): the robbers' old housekeeper
// and the story of Cupid and Psyche (design doc §III, "Psyche's tasks").
//
// After the feast the robbers are snoring, but the old woman doesn't drink
// wine. Talk to her and she tells Charite (and you) the story (task psyche),
// and the robbers cry in their sleep. Then Venus's first two tasks, played
// on the spot: the robbers' grain heap (psyche_grana, the sort step) and the
// reed's advice about the golden wool (psyche_lana, listening). Tasks three
// and four need travel (Lake Avernus, the underworld), so she stops there:
// "Aliās tibi nārrābō." A small reward: two sesterces from the robbers' pile,
// and Fāma.
//
// If you rescue Charite halfway through, the old woman stays behind in the
// empty cave until the story is finished (spelunca.js, mons.js caveMouth).

import { L, N, checkMillMoney } from './stageTwo.js';

const REWARD_ASSES = 8; // two sesterces: a tip, not the mill money
const FAMA = 5;

// The story has started but isn't finished.
export const psycheOpen = (f) => Boolean(f.psycheStory && !f.psycheLana);

async function more(api, line) {
  const i = await api.choose(line, ['Ita, nunc! (Go on.)', 'Posteā. (Later.)']);
  if (i === 0) return true;
  await api.say([L('Anus', 'Bene. Fābula tē exspectābit. Fābulae semper exspectant.', 'All right. The story will wait for you. Stories always wait.')]);
  return false;
}

export async function anusTalk(api, world, npc) {
  const f = world.state.flags;
  if (!f.robbersAsleep) {
    await api.say([L('Anus', 'Fābulam tibi nārrābō... sed nōn nunc. Latrōnēs edunt et bibunt!', 'I’ll tell you a story… but not now. The robbers are eating and drinking!')]);
    return;
  }
  if (f.rescued && psycheOpen(f)) {
    await api.say([
      N('The cave is empty except for the old woman, sweeping. The robbers have gone out with sore heads, looking for Charite.'),
      L('Anus', 'Tū iterum! Charitē abiit, sed fābula manet. Ubi erāmus?', 'You again! Charite has gone, but the story stays. Where were we?'),
    ]);
  }
  if (!f.psycheStory) {
    await api.say([
      L('Anus', 'Vīnum? Ego vīnum nōn bibō. Anus sum: aquam bibō.', 'Wine? I don’t drink wine. I’m an old woman: I drink water.'),
      L('Anus', 'Puella misera, nōlī flēre! Fābulam tibi nārrābō. Et tū, audī!', 'Poor girl, don’t cry! I’ll tell you a story. And you, listen!'),
      L('Charitē', 'Sed ego nōn fleō...', 'But I’m not crying…'),
    ]);
    const r = await api.encounter('psyche', npc);
    if (!r?.success) return;
    await api.say([
      L('Dux', 'Zzz... misera Psȳchē... Zzz...', 'Zzz… poor Psyche… Zzz…'),
      N('The robber chief is crying in his sleep. Two of the others are holding hands.'),
    ]);
    if (!(await more(api, L('Anus', 'Grāna sēparāre vīs? Nunc?', 'Do you want to sort the grain? Now?')))) return;
  }
  if (!f.psycheGrana) {
    const r = await api.encounter('psyche_grana', npc);
    if (!r?.success) return;
    await api.say([N('Seven full sacks stand against the wall. The robbers will never know: they never sort anything.')]);
    if (!(await more(api, L('Anus', 'Secundum pēnsum audīre vīs?', 'Do you want to hear the second task?')))) return;
  }
  if (!f.psycheLana) {
    const r = await api.encounter('psyche_lana', npc);
    if (!r?.success) return;
    await reward(api, world);
    return;
  }
  await api.say([L('Anus', 'Aqua Stygis? Pyxis Prōserpinae? Aliās! Nunc dormiō.', 'The water of the Styx? Proserpina’s box? Another time! Now I’m sleeping.')]);
}

async function reward(api, world) {
  const s = world.state;
  if (!s.flags.rescued) {
    await api.say([
      L('Dux', 'Ō Psȳchē! Misera Psȳchē! ... Zzz.', 'Oh Psyche! Poor Psyche! … Zzz.'),
      N('All round the fire, sleeping robbers sniff and sob. One of them blows his nose on the robber next to him.'),
    ]);
  }
  await api.say([
    L('Anus', 'Bene audīvistī. Ecce praemium: duo sēstertiī. Latrōnēs pecūniam nōn numerant.', 'You listened well. Here is a reward: two sesterces. The robbers never count their money.'),
    N('She presses two warm coins into your hand from the pile of loot against the wall.'),
  ]);
  s.money += REWARD_ASSES;
  s.fama = Math.min(100, (s.fama ?? 0) + FAMA);
  world.game.bus.emit('money:changed', { money: s.money });
  api.toast({ icon: '🪙', text: `Two sesterces (${REWARD_ASSES} asses) from the old woman. Fāma +${FAMA}: the robbers will tell this story about you.` });
  checkMillMoney(api, world);
}
