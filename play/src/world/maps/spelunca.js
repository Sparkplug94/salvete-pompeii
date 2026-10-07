// The robbers' cave on Vesuvius: a fire, the gang, their old housekeeper,
// the kidnapped Charite, and a donkey tied up on a pile of hay. Coming in
// with Haemus starts the feast (convivium); after it, everyone snores.

import { L, N, rescue } from '../../story/stageTwo.js';
import { anusTalk, psycheOpen } from '../../story/psyche.js'; // Psyche

const W = 14;
const asleep = (s) => s.flags.robbersAsleep;
const snore = [N('Zzz… A robber snores, mumbling about gold.')];

export default {
  id: 'spelunca',
  name: { zh: 'Spēlunca', py: 'the cave', en: 'The robbers’ cave' },
  music: 'home',
  ambient: 'indoor',
  edge: 'void',
  grid: [
    'θ'.repeat(W),
    'θ'.repeat(W),
    `θ${'ϰ'.repeat(W - 2)}θ`,
    `θ${'ϰ'.repeat(W - 2)}θ`,
    `θϰϰϰϰϰϖϰϰϰϰϰϰθ`,
    `θ${'ϰ'.repeat(W - 2)}θ`,
    `θϰϰϰϰϰϰϰϰϰϡϡϰθ`,
    `θϰϰϰϰϰϰϰϰϰϡϡϰθ`,
    `θ${'ϰ'.repeat(W - 2)}θ`,
    `${' '.repeat(6)}ϰ${' '.repeat(7)}`,
  ],
  spawn: { x: 6, y: 8, dir: 'up' },
  npcs: [
    { id: 'latroDux', char: 'latroDux', x: 6, y: 3, dir: 'down', name: 'Dux', when: (s) => !s.flags.rescued, lines: snore },
    { id: 'latro1', char: 'latro', x: 4, y: 4, dir: 'right', name: 'Latrō', when: (s) => !s.flags.rescued, lines: snore },
    { id: 'latro2', char: 'latro', x: 8, y: 4, dir: 'left', name: 'Latrō', when: (s) => !s.flags.rescued, lines: [N('This one is asleep with a wine cup still balanced on his nose.')] },
    { id: 'latro3', char: 'latro', x: 7, y: 6, dir: 'up', name: 'Latrō', when: (s) => !s.flags.rescued, lines: snore },
    // Psyche: she tells the story (story/psyche.js), and stays after the rescue until it is finished
    { id: 'anus', char: 'anus', x: 2, y: 2, dir: 'down', name: 'Anus', when: (s) => !s.flags.rescued || psycheOpen(s.flags), talk: anusTalk },
    { id: 'charite', char: 'charite', x: 11, y: 3, dir: 'down', name: 'Charitē', when: (s) => !s.flags.rescued, talk: async (api, w) => {
      if (!asleep(w.state)) {
        await api.say([L('Charitē', 'Sst! Nōndum!', 'Shh! Not yet!')]);
        return;
      }
      await rescue(api, w);
    } },
    { id: 'tlepolemus', char: 'tlepolemus', x: 9, y: 7, dir: 'up', name: 'Haemus', when: (s) => asleep(s) && !s.flags.rescued, lines: [
      L('Haemus', 'Charitē ibi est! Celeriter!', 'Charite is over there! Quickly!'),
    ] },
    { id: 'donkey', char: 'donkey', x: 11, y: 6, dir: 'left', name: 'Asinus', when: (s) => !s.flags.rescued, lines: [L('Asinus', 'Ō! Ō!', 'O! O!')] },
  ],
  warps: [{ x: 6, y: 9, to: 'mons', tx: 4, ty: 4, dir: 'down', style: 'fade' }],
  examineTiles: {
    ϖ: [N('The robbers’ fire. A whole pig is roasting on it. Robbers eat well.')],
    ϡ: [N('Hay, for the donkey. He has eaten most of it.')],
    θ: [N('Gold cups, silver plates and a bronze statue are piled against the rock. None of it belongs to the robbers.')],
  },
  onEnter(world, api) {
    if (asleep(world.state)) return;
    world.run(async (a) => {
      await a.say([N('Firelight, the smell of roast pork, and a dozen robbers who all turn to look at you at once.')]);
      const dux = world.npcs.find((n) => n.id === 'latroDux');
      const r = await a.encounter('convivium', dux);
      if (r?.success) {
        world.refreshNpcs();
        await a.say([N('The whole cave is snoring. Haemus slips in from the entrance and points at Charite.')]);
        return;
      }
      await a.say([L('Dux', 'Abī! Et redī cum vīnō bonō!', 'Get out! And come back with good wine!')]);
      await a.warp({ to: 'mons', tx: 4, ty: 4, dir: 'down', style: 'fade' });
    });
  },
};
