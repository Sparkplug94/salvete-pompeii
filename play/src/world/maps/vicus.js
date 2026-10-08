// Mārcus philosophus (design doc §III): a side street east of the Forum, with
// Hedone's bar on the north side and the door of Salvius's tavern on the
// south. Both are real Pompeian bars: Hedone's price list (CIL IV 1679) and
// the painted dice fight in Salvius's tavern (CIL IV 3494). Putting them on
// one street is INVENTED (Salvius's was in Regio VI, Hedone's in Regio VII).

import { createGrid } from './mapBuilder.js';
import { L, N } from '../../story/stageOne.js';
import { hedoneTalk } from '../../story/marcus.js';

const W = 24;
const BAR = [5, 9]; // Hedone's counter, x from–to
const SALVIUS_DOOR = 16;

function grid() {
  const g = createGrid(W, 14, 'β');
  g.fill(0, 0, W, 2, 'Q');
  g.fill(0, 2, W, 3, 'ω');
  g.fill(BAR[0] - 1, 2, BAR[1] - BAR[0] + 3, 3, 'ρ');
  g.fill(BAR[0], 3, BAR[1] - BAR[0] + 1, 2, 'ε'); // inside the bar
  for (const x of [14, 15, 19, 20]) g.set(x, 4, 'ξ');
  g.fill(0, 5, W, 1, 'π');
  g.fill(BAR[0], 5, BAR[1] - BAR[0] + 1, 1, 'κ'); // the counter, open to the street
  g.set(11, 7, 'σ').set(11, 6, 'σ').set(11, 8, 'σ');
  g.fill(0, 9, W, 1, 'π');
  g.fill(0, 10, W, 3, 'ω');
  g.fill(SALVIUS_DOOR - 3, 10, 7, 3, 'ρ');
  g.set(SALVIUS_DOOR, 10, 'δ');
  for (const x of [3, 4, 8, 21]) g.set(x, 10, 'ξ');
  g.fill(0, 13, W, 1, 'Q');
  return g.toStrings();
}

export default {
  id: 'vicus',
  name: { zh: 'Vīcus', py: 'a side street', en: 'Pompeii · the street east of the Forum' },
  music: 'lane',
  ambient: 'day',
  grid,
  spawn: { x: 1, y: 7, dir: 'right' },
  pigeons: [[7, 8], [19, 7]],
  props: [
    { type: 'amphorae', x: 10, y: 5, examine: [N('Hedone’s amphorae, stacked against her wall. One has FALERNVM painted on it, and a very small price.')] },
    { type: 'cart', x: 21, y: 7, examine: [N('A cart blocks the street. Beyond it, the road runs on east toward the amphitheatre.')] },
  ],
  labels: [
    { text: 'HEDONE', x: 5.6, y: 2.3, w: 3.8, h: 0.5, color: '#efe6d2', bg: '#7c2420' },
    { text: 'CAVPONA·SALVI', x: 13.4, y: 10.3, w: 5.2, h: 0.5, color: '#efe6d2', bg: '#7c2420' },
  ],
  npcs: [
    { id: 'hedone', char: 'hedone', x: 7, y: 4, dir: 'down', name: 'Hedonē', keepFacing: true, talk: (api, w, npc) => hedoneTalk(api, w, npc) },
    { id: 'potor', char: 'ebrius', x: 3, y: 6, dir: 'up', name: 'Pōtor', lines: [L('Pōtor', 'Hedonē optima est! Vīnum eius... quattuor assibus... Falernum!', 'Hedone is the best! Her wine… for four asses… Falernian!')] },
  ],
  warps: [
    ...[6, 7, 8].map((y) => ({ x: 0, y, to: 'forum', tx: 28, ty: 10, dir: 'left', style: 'fade' })),
    { x: SALVIUS_DOOR, y: 10, to: 'cauponaSalvii', tx: 4, ty: 7, dir: 'up', style: 'fade' },
  ],
  onEnter(world, api) {
    if (world.state.flags.vicusIntro) return;
    api.flag('vicusIntro');
    world.run(() => api.say([N('A narrow street east of the Forum, smelling of wine. On the north side, a bar with a marble counter open to the street; on the south, the door of a tavern.')]));
  },
  examine: {
    // CIL IV 1679 (REAL), painted by her bar
    [`${BAR[0] - 1},4`]: [N('Painted on the wall by the bar: “Hedone dicit: assibus hic bibitur; dipundium si dederis, meliora bibes; quattus si dederis, vina Falerna bibes.” Hedone says: you can drink here for an as. Pay two, and you’ll drink better. Pay four, and you’ll drink Falernian.'), N('(That notice is real. It is still on the wall of her bar in Pompeii: CIL IV 1679.)')],
  },
  examineTiles: {
    ξ: [N('Wooden shutters, folded back for the day.')],
    ω: [N('Election notices, a lost-and-found, and somebody’s opinion of the aedile.')],
    ρ: [N('Red plaster, scratched with names and dates. Somebody drank here on 3 October, years ago, and wanted everyone to know.')],
  },
};
