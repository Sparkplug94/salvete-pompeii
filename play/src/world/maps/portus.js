// The river harbour below the Sea Gate (Porta Marina). You arrive here on
// 4 March AD 79. Fulvia, Avus's neighbour, waits on the quay.

import { createGrid } from './mapBuilder.js';
import { L, N } from '../../story/stageOne.js';
import { fill, tokens } from '../../story/profile.js';
import { atHarbour, harbourArrival, marcusHarbour } from '../../story/marcus.js';

const W = 30;

function grid() {
  const g = createGrid(W, 18, 'w');
  g.fill(0, 0, W, 3, 'Ξ');
  g.fill(14, 0, 2, 3, 'ο');
  g.fill(0, 3, W, 7, 'π');
  g.fill(13, 3, 4, 2, 'β');
  g.fill(0, 10, W, 2, 'k');
  return g.toStrings();
}

export default {
  id: 'portus',
  name: { zh: 'Portus', py: 'the river harbour', en: 'Pompeii · the harbour below the Sea Gate' },
  music: 'lane',
  ambient: 'day',
  grid,
  spawn: { x: 15, y: 10, dir: 'up' },
  props: [
    { type: 'boat', x: 4, y: 12 },
    { type: 'boat', x: 19, y: 13, seed: 1 },
    { type: 'boat', x: 25, y: 12, seed: 2 },
    { type: 'amphorae', x: 6, y: 5, examine: [N('Amphorae of wine and fish sauce, waiting for a ship. Someone has written a price on one in charcoal.')] },
    { type: 'amphorae', x: 7, y: 5, seed: 1 },
    { type: 'amphorae', x: 22, y: 6, seed: 2 },
    { type: 'cart', x: 24, y: 4, examine: [N('A mule cart, its mule asleep standing up.')] },
  ],
  labels: [
    { text: (w) => fill('SALVĒ {NAME}', tokens(w.state)), x: 14.6, y: 5.6, w: 1.8, h: 0.5, color: '#a8332b', bg: '#efe6d2', weight: 800, overhead: true, when: (w) => !w.state.flags.arrived },
  ],
  npcs: [
    // Once you've gone up to the town, so has she (she is in the Forum).
    { id: 'fulvia', char: 'fulvia', x: 15, y: 6, dir: 'down', name: 'Fulvia', when: (s) => !s.flags.leftPortus, talk: async (api, w, npc) => {
      if (!w.state.flags.arrived) {
        const r = await api.encounter('salve', npc);
        if (r?.success) await api.say([L('Fulvia', 'Avus prope fontem habitat. Ascende per portam! Ego ad forum eō.', 'Avus lives near the fountain. Go up through the gate! I am going to the forum.')]);
        return;
      }
      await api.say([L('Fulvia', 'Per portam ascende. Avus tē exspectat!', 'Go up through the gate. Avus is waiting for you!')]);
    } },
    { id: 'nauta', char: 'nauta', x: 9, y: 9, dir: 'down', name: 'Nauta', lines: [
      L('Nauta', 'Salvē! Nāvis mea ex Graeciā venit.', 'Hello! My ship comes from Greece.'),
    ] },
    { id: 'civis', char: 'civis2', x: 21, y: 8, dir: 'left', name: 'Mercātor', wander: 2, lines: [
      L('Mercātor', 'Amphorās vēndō. Vīnum bonum!', 'I sell amphorae. Good wine!'),
    ] },
    // ---- Mārcus philosophus (story/marcus.js): off the boat from Puteoli, 26 June
    { id: 'marcus', char: 'marcus', x: 17, y: 7, dir: 'down', name: 'Mārcus', when: atHarbour, talk: (api, w, npc) => marcusHarbour(api, w, npc) },
    { id: 'iulia', char: 'iulia', x: 18, y: 7, dir: 'down', name: 'Iūlia', when: atHarbour, lines: [L('Iūlia', 'Frāter meus loquitur. Semper loquitur. Cum illō loquere.', 'My brother does the talking. He always does. Talk to him.')] },
    { id: 'sextus', char: 'sextus', x: 16, y: 8, dir: 'right', name: 'Sextus', when: atHarbour, lines: [N('A quiet man counting the luggage. He gets the same number every time, and writes it down.')] },
  ],
  warps: [
    { x: 14, y: 0, to: 'via', tx: 1, ty: 7, dir: 'right', style: 'fade', when: (w) => w.state.flags.arrived },
    { x: 15, y: 0, to: 'via', tx: 1, ty: 7, dir: 'right', style: 'fade', when: (w) => w.state.flags.arrived },
  ],
  examineTiles: {
    Ξ: [N('The town wall: big blocks of grey tufa. Pompeii has stood behind it for six hundred years.')],
    w: [N('The water of the river Sarno, brown and slow. It smells of fish and pitch.')],
  },
  onStep(world, api, x, y) {
    if (y <= 2 && !world.state.flags.arrived) {
      world.run(() => api.say([L('Fulvia', '{NAME}! Exspectā! Hīc sum!', '{NAME}! Wait! I’m here!')]));
    }
  },
  onEnter(world, api) {
    harbourArrival(world, api); // Mārcus: the three Romans on the quay
    if (!world.state.flags.arrived && !world.state.flags.landed) {
      api.flag('landed');
      world.run(() => api.say([
        N('4 March, AD 79. Your boat bumps against the quay of Pompeii’s river harbour. Above you, the Sea Gate, and above that, Vesuvius, green with vines.'),
        N('Someone on the quay is holding up a wax tablet with your name on it.'),
      ]));
    }
  },
};
