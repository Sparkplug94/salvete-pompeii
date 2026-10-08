import portus from './portus.js';
import via from './via.js';
import forum from './forum.js';
import avusDomus from './avusDomus.js';
import miloDomus from './miloDomus.js';
import pistrinumMap from './pistrinumMap.js';
import mons from './mons.js';
import spelunca from './spelunca.js';
import sabiniPistrinum from './sabiniPistrinum.js';

export const MAPS = Object.fromEntries(
  [portus, via, forum, avusDomus, miloDomus, pistrinumMap, mons, spelunca, sabiniPistrinum].map((m) => [m.id, m]),
);

// ---- Mārcus philosophus: the street east of the Forum, and Salvius's tavern
import vicus from './vicus.js';
import cauponaSalvii from './cauponaSalvii.js';
for (const m of [vicus, cauponaSalvii]) MAPS[m.id] = m;

// Map ids from older saves → their replacements (the saved position is
// dropped and the new map's spawn is used).
export const MAP_ALIASES = {};

// Set dressing (townspeople, animals, props, descriptions): ./dressing/
import { dress } from './dressing/index.js';
for (const m of Object.values(MAPS)) dress(m);

// ---- side quests: the Stabian Baths, and the side quests' people on the
// story maps (./sideQuests.js, story/sideQuests.js)
import thermae from './thermae.js';
import { patchSideQuests } from './sideQuests.js';
MAPS[thermae.id] = dress(thermae);
patchSideQuests(MAPS);
// ---- end side quests
// ---- side lines: Publius, the games notice, Celadus, the hat boy and the
// baker's wife (./sideLines.js, story/sideLines.js)
import { patchSideLines } from './sideLines.js';
patchSideLines(MAPS);
// ---- end side lines
