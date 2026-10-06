import salve from './salve.js';
import via from './via.js';
import avus from './avus.js';
import lucerna from './lucerna.js';
import miloDoor from './miloDoor.js';
import iudicium from './iudicium.js';
import noctua from './noctua.js';
import asinus from './asinus.js';
import pistrinum from './pistrinum.js';
import excusatio from './excusatio.js';

export const TASKS = Object.fromEntries(
  [salve, via, avus, lucerna, miloDoor, iudicium, noctua, asinus, pistrinum, excusatio].map((t) => [t.id, t]),
);

export const TASK_LABELS = {
  salve: '⚓ Salvē!',
  via: '🧭 Asking the way',
  avus: '🏛️ Avus',
  lucerna: '🪔 Isis’s ship',
  milo_door: '🚪 Milo’s door',
  iudicium: '🎭 The Hilaria',
  noctua: '🦉 The owl',
  asinus: '🫏 The wrong box',
  pistrinum: '🍞 Modestus’s bread',
  excusatio: '⚖️ Caught!',
};
