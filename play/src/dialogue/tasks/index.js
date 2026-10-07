import salve from './salve.js';
import via from './via.js';
import avus from './avus.js';
import lucerna from './lucerna.js';
import lucernaEmere from './lucernaEmere.js';
import lucernaDare from './lucernaDare.js';
import miloDoor from './miloDoor.js';
import iudicium from './iudicium.js';
import noctua from './noctua.js';
import asinus from './asinus.js';
import pistrinum from './pistrinum.js';
import excusatio from './excusatio.js';
import photis from './photis.js';
import pistrinumSolvere from './pistrinumSolvere.js';
import capillus from './capillus.js';

export const TASKS = Object.fromEntries(
  [salve, via, avus, lucerna, lucernaEmere, lucernaDare, miloDoor, iudicium, noctua, asinus, pistrinum, excusatio, photis, pistrinumSolvere, capillus].map((t) => [t.id, t]),
);

export const TASK_LABELS = {
  salve: '⚓ Salvē!',
  via: '🧭 Asking the way',
  avus: '🏛️ Avus',
  lucerna: '🪔 Isis’s ship',
  lucerna_emere: '🪔 The lamp seller',
  lucerna_dare: '🪔 A lamp for Lucius',
  milo_door: '🚪 Milo’s door',
  iudicium: '🎭 The Hilaria',
  noctua: '🦉 The owl',
  asinus: '🫏 The wrong box',
  pistrinum: '🍞 Modestus’s bread',
  excusatio: '⚖️ Caught!',
  photis: '👩 Photis',
  pistrinum_solvere: '🍞 Paying Modestus back',
  capillus: '🐐 Photis’s errand',
};

// Advanced mode (settings.advanced, “Prōvectus”): a node's `adv` block
// replaces its line, task and step. The graph, rewards and outcomes stay.
export function forMode(task, advanced) {
  if (!advanced) return task;
  const nodes = Object.fromEntries(Object.entries(task.nodes).map(([id, n]) => {
    if (!n.adv) return [id, n];
    const { adv, ...rest } = n;
    return [id, { ...rest, ...adv }];
  }));
  return { ...task, nodes };
}
