// Stage hand-offs: a full-screen "next day" title card, then the next
// stage's first map (at its metro exit). Metro travel itself lives in
// metroStations.js (walkable stations) and metro/network.js (the network).

import { STATIONS } from '../../metro/network.js';

const exitOf = (id) => STATIONS[id].explore;

export async function startStage2(api) {
  api.flag('stage2');
  const e = exitOf('xintiandi');
  await api.card(
    { title: '第二天', sub: 'The next day…', stage: 'Stage 2 · 法租界 French Concession · HSK 2' },
    () => api.loadMap(e.map, e.tx, e.ty, 'down'),
  );
}

export async function startStage3(api) {
  api.flag('stage3');
  const e = exitOf('jingansi');
  await api.card(
    { title: '第三天', sub: 'The third day…', stage: 'Stage 3 · 静安 & 外滩 Jing’an & the Bund · HSK 3' },
    () => api.loadMap(e.map, e.tx, e.ty, 'down'),
  );
}
