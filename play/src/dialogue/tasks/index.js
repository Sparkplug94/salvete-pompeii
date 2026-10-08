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
// Stage II
import spartacus from './spartacus.js';
import haemus from './haemus.js';
import caupona from './caupona.js';
import convivium from './convivium.js';
import nuptiae from './nuptiae.js';
import auctio, { auctioDives } from './auctio.js';
import miraculum from './miraculum.js';
import oraculum from './oraculum.js';
import vestalia from './vestalia.js';
import fullonica from './fullonica.js';
import fullonicaIterum, { fullonicaTertium } from './fullonicaIterum.js';
import praeco from './praeco.js';
import hortulanus from './hortulanus.js';
import tiro from './tiro.js';
import vitis from './vitis.js';
import vespasianus from './vespasianus.js';
// Psyche (optional, s2_psyche)
import psyche from './psyche.js';
import psycheGrana from './psycheGrana.js';
import psycheLana from './psycheLana.js';


// ---- side quests (Gradus II town side quests; story/sideQuests.js)
import urna from './urna.js';
import primus from './primus.js';
import successus from './successus.js';
import iris from './iris.js';
import successusResponsum from './successusResponsum.js';
import capsarius from './capsarius.js';
import furBalnearius from './furBalnearius.js';
import horarius from './horarius.js';
import garum from './garum.js';
const SIDE_QUEST_TASKS = [urna, primus, successus, iris, successusResponsum, capsarius, furBalnearius, horarius, garum];
// ---- end side quests
// ---- side lines (Gradus II; story/sideLines.js)
import munus from './munus.js';
import celadus from './celadus.js';
import peculium from './peculium.js';
import passer from './passer.js';
import lugete from './lugete.js';
import cena from './cena.js';
import cenaEmere from './cenaEmere.js';
import pilleus from './pilleus.js';
import pistorisUxor from './pistorisUxor.js';
const SIDE_LINE_TASKS = [munus, celadus, peculium, passer, lugete, cena, cenaEmere, pilleus, pistorisUxor];
// ---- end side lines

export const TASKS = Object.fromEntries(
  [salve, via, avus, lucerna, lucernaEmere, lucernaDare, miloDoor, iudicium, noctua, asinus, pistrinum, excusatio, photis, pistrinumSolvere, capillus,
    spartacus, haemus, tiro, caupona, convivium, nuptiae, auctio, auctioDives, miraculum, oraculum, vestalia, fullonica, fullonicaIterum, fullonicaTertium, vitis,
    praeco, vespasianus, hortulanus,
    psyche, psycheGrana, psycheLana, ...SIDE_QUEST_TASKS, ...SIDE_LINE_TASKS].map((t) => [t.id, t]),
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
  spartacus: '🗺️ Spartacus’s mountain',
  haemus: '🗡️ Haemus',
  caupona: '🍷 The inn',
  convivium: '😴 The robbers’ feast',
  nuptiae: '💍 The wedding',
  auctio: '🔨 The auction',
  auctio_dives: '🔨 The auction (winning)',
  miraculum: '🐐 A miracle',
  oraculum: '🔮 The Syrian goddess',
  vestalia: '🌸 The Vestalia',
  fullonica: '🪣 Pecūnia nōn olet',
  fullonica_iterum: '🪣 Another day at the fullery',
  fullonica_tertium: '🪣 The busiest day at the fullery',
  praeco: '📣 The emperor is dead',
  hortulanus: '🥬 The gardener',
  tiro: '🗡️ A new robber',
  vitis: '🌿 Avus’s vine stick',
  vespasianus: '🏛️ Vespasian’s last joke',
  // Psyche
  psyche: '🦋 Cupid and Psyche',
  psyche_grana: '🐜 Psyche’s grain',
  psyche_lana: '🐑 The golden wool',
  // ---- side quests
  urna: '🏺 The bronze pot',
  primus: '🏠 Rooms to let',
  successus: '💌 Successus the weaver',
  iris: '💌 Iris',
  successus_responsum: '✍️ The rival on the wall',
  capsarius: '👕 Stolen at the baths',
  fur_balnearius: '👕 The bath thief',
  horarius: '☀️ The sundial',
  garum: '🐟 Scaurus’s garum',
  // ---- end side quests
  // ---- side lines
  munus: '⚔️ The games notice',
  celadus: '🌾 Celadus the Thracian',
  peculium: '👛 Photis’s savings',
  passer: '🐦 Lesbia’s sparrow',
  lugete: '🪦 Lūgēte',
  cena: '🧺 Publius’s dinner',
  cena_emere: '🧺 At the market hall',
  pilleus: '🧢 Hats for a donkey',
  pistoris_uxor: '🥖 Under the trough',
  // ---- end side lines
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

// ---- Mārcus philosophus (design doc §III): the Stage II half of the side line
import epistula from './epistula.js';
import hedone from './hedone.js';
import salvius from './salvius.js';
import diodorus from './diodorus.js';
import iulia from './iulia.js';
import salviusSolutio from './salviusSolutio.js';
import hedoneSolutio from './hedoneSolutio.js';
import confessio from './confessio.js';
import '../marcusBackdrops.js';

for (const t of [epistula, hedone, salvius, diodorus, iulia, salviusSolutio, hedoneSolutio, confessio]) TASKS[t.id] = t;
Object.assign(TASK_LABELS, {
  epistula: '📜 The emperor’s letter',
  hedone: '🍷 Hedone’s bar',
  salvius: '🎲 Salvius’s tavern',
  diodorus: '🍷 The drunken schoolmaster',
  iulia: '🤝 Iulia’s bargain',
  salvius_solutio: '🪙 Paying Salvius',
  hedone_solutio: '🪙 Paying Hedone',
  confessio: '🏛️ In front of everyone',
});
