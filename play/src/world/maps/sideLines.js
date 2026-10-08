// Side lines (story/sideLines.js): their people, notices and props, added to
// the story's maps here, as ./sideQuests.js does for the town side quests.
// Photis's freedom fund lives in miloDomus.js (she is already there).

import { N } from '../../story/stageOne.js';
import {
  readMunusNotice, celerTalk, celadusHere, readCeladusWall, celadusTalk,
  sparrowLoose, publiusTalk, sparrowTalk, macellariusTalk, hatBoy, hatBoyTalk,
  wifeHere, wifeTalk,
} from '../../story/sideLines.js';

const stage2 = (s) => Boolean(s.flags.stage2);

const PATCHES = {
  forum: {
    props: [{ type: 'album', x: 5, y: 14, examine: (api, world) => readMunusNotice(api, world) }],
    npcs: [
      { id: 'celer', char: 'celer', x: 7, y: 14, dir: 'left', name: 'Aemilius Celer', when: stage2, talk: (api, w, npc) => celerTalk(api, w, npc) },
      { id: 'publius', char: 'publius', x: 22, y: 12, dir: 'down', name: 'Pūblius', when: stage2, talk: (api, w, npc) => publiusTalk(api, w, npc) },
      { id: 'passer', char: 'passer', x: 8, y: 6, dir: 'left', name: 'Passer', when: sparrowLoose, talk: (api, w) => sparrowTalk(api, w) },
      { id: 'macellarius', char: 'macellarius', x: 24, y: 8, dir: 'right', name: 'Macellārius', when: stage2, talk: (api, w, npc) => macellariusTalk(api, w, npc) },
      { id: 'puerPilleus', char: 'puerPilleus', x: 12, y: 8, dir: 'right', name: 'Puer', when: hatBoy, talk: (api, w, npc) => hatBoyTalk(api, w, npc) },
    ],
  },
  thermae: {
    npcs: [
      { id: 'celadus', char: 'celadus', x: 12, y: 5, dir: 'down', name: 'Celadus', when: celadusHere, talk: (api, w, npc) => celadusTalk(api, w, npc) },
    ],
    examine: { '12,4': (api) => readCeladusWall(api) },
  },
  sabiniPistrinum: {
    props: [{ type: 'alveus', x: 2, y: 5, examine: [N('A long wooden kneading trough, full of dough. There is a surprising amount of room underneath it.')] }],
    npcs: [
      { id: 'uxorSabini', char: 'uxorSabini', x: 4, y: 5, dir: 'left', name: 'Uxor Sabīnī', when: wifeHere, talk: (api, w, npc) => wifeTalk(api, w, npc) },
    ],
  },
};

export function patchSideLines(maps) {
  for (const [id, d] of Object.entries(PATCHES)) {
    const def = maps[id];
    if (!def) continue;
    if (d.props) def.props = [...(def.props ?? []), ...d.props];
    if (d.npcs) def.npcs = [...(def.npcs ?? []), ...d.npcs];
    if (d.examine) def.examine = { ...(def.examine ?? {}), ...d.examine };
  }
}
