// Chapter flow: when every required quest of the current stage is done,
// show the stage-complete screen (once) and offer to start the next stage.
// WorldScene checks this after every script, so it works wherever the last
// quest happens to finish.

import { pendingChapter, nextStageReady } from '../core/gameState.js';
import { startStageTwo } from './stageTwo.js';

// Stage III onward is not built yet (MAX_STAGE in gameState.js).
export function startStage(api, n, world) {
  if (n === 2) return startStageTwo(api, world);
  return null;
}

export async function completeChapter(api, world) {
  const L = pendingChapter(world.state);
  if (!L) return;
  api.flag(`chapter${L}Shown`);
  await api.wait(300);
  const choice = await api.stageComplete(L);
  if (choice === 'next') await startStage(api, L + 1, world);
}

// "Start the next stage" from the tablet.
export async function startNextStage(api, world) {
  const n = nextStageReady(world.state);
  if (n) await startStage(api, n, world);
}
