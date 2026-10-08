// Side quests (story/sideQuests.js): their people, notices and doors, added
// to the story's maps here (as dressing/index.js does for set dressing), so
// the story map files stay as they are. Unlike dressing, npc ids keep their
// own names: they are the encounters' npcs.

import { N } from '../../story/stageOne.js';
import {
  potOnQuay, felixTalk, potTalk, readPotNotice, readRentalNotice, primusTalk,
  readRivalWall, successusTalk, irisTalk, severusTalk, bathDoor, institorTalk,
} from '../../story/sideQuests.js';

const stage2 = (s) => Boolean(s.flags.stage2);
const BATH_DOOR = 27; // via, south side

const PATCHES = {
  via: {
    // the door to the Stabian Baths
    patch: (rows) => rows.map((r, y) => (y === 10 ? r.slice(0, BATH_DOOR) + 'δ' + r.slice(BATH_DOOR + 1) : r)),
    labels: [{ text: 'THERMAE', x: 25.6, y: 12.3, w: 2.8, h: 0.5, color: '#efe6d2', bg: '#7c2420' }],
    npcs: [
      // Felix's notice goes up once Sabinus has named his price (see story/sideQuests.js)
      { id: 'tabernarius', char: 'tabernarius', x: 16, y: 5, dir: 'down', name: 'Fēlīx', when: (s) => Boolean(s.flags.knowsPrice), talk: (api, w, npc) => felixTalk(api, w, npc) },
      // Successus pines across the street from the snack bar, where Iris works
      { id: 'successus', char: 'successus', x: 38, y: 9, dir: 'up', name: 'Successus', when: stage2, talk: (api, w, npc) => successusTalk(api, w, npc) },
      { id: 'iris', char: 'iris', x: 38, y: 5, dir: 'down', name: 'Īris', when: stage2, talk: (api, w, npc) => irisTalk(api, w, npc) },
      { id: 'severus', char: 'vigil', x: 33, y: 5, dir: 'right', name: 'Sevērus', when: stage2, talk: (api, w) => severusTalk(api, w) },
    ],
    warps: [{ x: BATH_DOOR, y: 10, script: (api, world) => bathDoor(api, world) }],
    examine: {
      '17,4': (api, world) => readPotNotice(api, world),
      '35,4': (api) => readRivalWall(api),
    },
  },
  forum: {
    props: [{ type: 'album', x: 5, y: 8, examine: (api, world) => readRentalNotice(api, world) }],
    npcs: [
      { id: 'primus', char: 'primus', x: 7, y: 8, dir: 'left', name: 'Prīmus', when: stage2, talk: (api, w, npc) => primusTalk(api, w, npc) },
    ],
  },
  portus: {
    props: [{ type: 'garumJars', x: 3, y: 3, examine: [N('Scaurus’s jars of garum, each with a painted label. The smell reaches the boats.')] }],
    labels: [{ text: 'SCAVRVS', x: 2.6, y: 2.3, w: 2.8, h: 0.5, color: '#efe6d2', bg: '#7c2420' }],
    npcs: [
      { id: 'institor', char: 'institor', x: 5, y: 4, dir: 'down', name: 'Īnstitor', when: stage2, talk: (api, w, npc) => institorTalk(api, w, npc) },
      { id: 'urna', char: 'urna', x: 11, y: 9, dir: 'down', name: 'Urna', when: potOnQuay, talk: (api, w) => potTalk(api, w) },
    ],
  },
};

export function patchSideQuests(maps) {
  for (const [id, d] of Object.entries(PATCHES)) {
    const def = maps[id];
    if (!def) continue;
    if (d.patch) {
      const grid = def.grid;
      const rows = () => (typeof grid === 'function' ? grid() : grid);
      def.grid = () => d.patch(rows().map((r) => r));
    }
    if (d.props) def.props = [...(def.props ?? []), ...d.props];
    if (d.npcs) def.npcs = [...(def.npcs ?? []), ...d.npcs];
    if (d.warps) def.warps = [...d.warps, ...(def.warps ?? [])];
    if (d.labels) def.labels = [...(def.labels ?? []), ...d.labels];
    if (d.examine) def.examine = { ...(def.examine ?? {}), ...d.examine };
  }
}
