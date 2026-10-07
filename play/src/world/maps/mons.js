// The slopes of Vesuvius above the Vesuvius Gate: in 79 a green mountain
// with vineyards, a wayside inn, and three caves under a rock face. Avus's
// directions: first the gate, then left, then uphill (the left-hand cave).

import { createGrid } from './mapBuilder.js';
import { L, N } from '../../story/stageTwo.js';
import { psycheOpen } from '../../story/psyche.js'; // Psyche

const W = 30;
export const CAVES = { robbers: 4, bear: 14, goats: 25 };

function grid() {
  const g = createGrid(W, 22, 'γ');
  g.fill(0, 0, W, 4, 'θ');
  for (const x of Object.values(CAVES)) g.set(x, 3, 'ϑ');
  // the path from the gate (bottom) up to the fork, then three ways
  g.fill(14, 12, 2, 10, 'η');
  g.fill(4, 12, 22, 1, 'η');
  for (const x of Object.values(CAVES)) g.fill(x, 4, 1, 8, 'η');
  // vineyards round the robbers' cave (rows of vines with gaps between)
  for (const y of [5, 7, 9]) {
    g.fill(0, y, 3, 1, 'ζ');
    g.fill(6, y, 6, 1, 'ζ');
  }
  for (const y of [15, 17, 19]) g.fill(2, y, 9, 1, 'ζ');
  // the inn's counter under a vine pergola
  g.fill(19, 15, 3, 1, 'κ');
  return g.toStrings();
}

async function haemusTalk(api, world, npc) {
  const f = world.state.flags;
  if (!f.metHaemus) {
    await api.encounter('haemus', npc);
    return;
  }
  if (!f.haemusJoined) {
    await api.say([L('Haemus', 'Custōs ante spēluncam stat. Dīc eī: Haemus amīcus meus est!', 'The lookout is standing in front of the cave. Tell him: Haemus is my friend!')]);
    return;
  }
  if (!f.boughtWine) {
    await api.say([L('Haemus', 'Vīnum et herbam somniferam! Caupōna prope viam est.', 'Wine and a sleeping herb! The inn is down by the path.')]);
    return;
  }
  if (!f.robbersAsleep) {
    await api.say([L('Haemus', 'Habēsne vīnum? Optimē! Intrā! Ego hīc maneō: nunc custōs sum. Et tacē!', 'Have you got the wine? Excellent! Go in! I’m staying here: I’m the lookout now. And keep quiet!')]);
    await api.warp({ to: 'spelunca', tx: 6, ty: 8, dir: 'up', style: 'fade' });
    return;
  }
  await api.say([L('Haemus', 'Latrōnēs dormiunt! Ī, ī!', 'The robbers are asleep! Go, go!')]);
}

// The robbers' lookout, on the path in front of the cave until "Haemus" joins.
async function lookoutTalk(api, world, npc) {
  if (!world.state.flags.metHaemus) {
    await api.say([L('Custōs', 'Abī! Haec spēlunca nostra est!', 'Go away! This cave is ours!')]);
    return;
  }
  const r = await api.encounter('tiro', npc);
  if (!r?.success) return;
  world.refreshNpcs();
  await api.say([
    N('The lookout hands Haemus his spear and goes inside for dinner. Haemus is the lookout now.'),
    L('Haemus', 'Sst! Herbam somniferam quoque eme! Deinde ad mē redī.', 'Shh! Buy a sleeping herb too! Then come back to me.'),
  ]);
}

async function caveMouth(api, world) {
  const f = world.state.flags;
  if (f.robbersAsleep && !f.rescued) {
    await api.warp({ to: 'spelunca', tx: 6, ty: 8, dir: 'up', style: 'fade' });
    return;
  }
  if (f.rescued && psycheOpen(f)) { // Psyche: the old woman's story isn't finished
    await api.warp({ to: 'spelunca', tx: 6, ty: 8, dir: 'up', style: 'fade' });
    return;
  }
  if (f.rescued) {
    await api.say([N('The cave is empty and smells of wine. Somewhere inside, a robber is still snoring.')]);
    return;
  }
  await api.say([N('Voices and laughter echo inside the cave. Haemus waves at you frantically: not yet!')]);
}

export default {
  id: 'mons',
  name: { zh: 'Vesuvius', py: 'the mountain', en: 'The slopes of Vesuvius' },
  music: 'lane',
  ambient: 'day',
  grid,
  spawn: { x: 14, y: 20, dir: 'up' },
  props: [
    { type: 'planeTree', x: 23, y: 13 },
    { type: 'planeTree', x: 9, y: 13 },
    { type: 'amphorae', x: 22, y: 14, examine: [N('Amphorae of Vesuvian wine, stamped with the vineyard’s name.')] },
  ],
  labels: [
    { text: 'CAVPONA', x: 18.6, y: 16.1, w: 3.8, h: 0.5, color: '#efe6d2', bg: '#7c2420' },
  ],
  npcs: [
    { id: 'tlepolemus', char: 'tlepolemus', x: 5, y: 5, dir: 'left', name: 'Haemus', when: (s) => !s.flags.rescued, talk: haemusTalk },
    { id: 'custos', char: 'latro', x: 4, y: 4, dir: 'down', name: 'Custōs', when: (s) => !s.flags.haemusJoined, talk: lookoutTalk },
    { id: 'caupo', char: 'caupo', x: 20, y: 14, dir: 'down', name: 'Vibius', talk: async (api, w, npc) => {
      if (w.state.flags.haemusJoined && !w.state.flags.boughtWine) {
        await api.encounter('caupona', npc);
        return;
      }
      await api.say([L('Vibius', 'Vīnum Vesuvīnum optimum est! Mōns bonus est.', 'Vesuvian wine is the best! It’s a good mountain.')]);
    } },
    { id: 'pastor', char: 'civis2', x: 26, y: 16, dir: 'left', name: 'Pāstor', wander: 2, lines: [
      L('Pāstor', 'Ego asinum tuum vīdī! ... Fortasse. Multī asinī sunt.', 'I saw your donkey! … Maybe. There are a lot of donkeys.'),
    ] },
  ],
  warps: [
    ...[14, 15].map((x) => ({ x, y: 21, to: 'via', tx: 28, ty: 1, dir: 'down', style: 'fade' })),
    { x: CAVES.robbers, y: 3, script: (api, world) => caveMouth(api, world) },
  ],
  examine: {
    [`${CAVES.bear},3`]: [N('A deep, slow growl comes out of the dark. You remember Avus’s directions: left, not straight on.')],
    [`${CAVES.goats},3`]: [N('A cave full of goats. One of them looks at you as if it knows something. (It does. It is not your donkey.)')],
  },
  examineTiles: {
    ζ: [N('Vines on wooden stakes, heavy with green grapes. Vesuvian wine was famous; one painting from Pompeii shows the god Bacchus covered in grapes, standing in front of this mountain.')],
    θ: [N('Old grey rock. The whole mountain is quiet. It has been quiet for as long as anyone can remember.')],
    κ: [N('The inn’s counter, with a stone jar of wine sunk into it.')],
  },
  onEnter(world, api) {
    if (!world.state.flags.monsIntro) {
      api.flag('monsIntro');
      world.run(() => api.say([N('The road climbs out of the Vesuvius Gate through vineyards. Above you, a rock face with three dark caves.')]));
    }
  },
};
