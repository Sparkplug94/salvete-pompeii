// Chapter flow: when every required quest of the current HSK level is done,
// show the stage-complete screen (once) and offer to start the next stage.
// WorldScene checks this after every script, so it works wherever the last
// quest happens to finish.

import { pendingChapter, nextStageReady } from '../core/gameState.js';
import { startStage2, startStage3 } from '../world/maps/travel.js';
import { startStage4 } from '../world/maps/stageFour.js';

export function startStage(api, n) {
  if (n === 2) return startStage2(api);
  if (n === 3) return startStage3(api);
  if (n === 4) return startStage4(api);
  return null;
}

export async function completeChapter(api, world) {
  const L = pendingChapter(world.state);
  if (!L) return;
  api.flag(`chapter${L}Shown`);
  await api.wait(300);
  const choice = await api.stageComplete(L);
  if (choice === 'next') await startStage(api, L + 1);
}

// "Start the next stage" from the phone or from talking to 小李.
export async function startNextStage(api, world) {
  const n = nextStageReady(world.state);
  if (n) await startStage(api, n);
}
