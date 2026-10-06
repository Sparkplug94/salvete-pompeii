// Set dressing: townspeople, animals, props and descriptions that make
// Pompeii feel lived in but carry none of the story. Each map's extras live
// in their own file and are merged into the map definition here, so the
// story's map files stay small.
//
// A dressing file exports { map, patch?, props?, restyle?, npcs?, examine?,
// examineTiles?, labels?, pigeons? }:
//   patch(rows) → rows   repaint tiles (rows are strings)
//   restyle['x,y']        change an existing prop's type, or give it a
//                         description if it has none
//   examine / examineTiles only add keys the map doesn't already define
// Ambient NPC ids get the prefix 'amb_'.

import '../../../assets/romanProps.js';
import '../../../assets/romanCast.js';
import forum from './forum.js';
import via from './via.js';
import portus from './portus.js';
import houses from './houses.js';

const ALL = [forum, via, portus, ...houses];

export function dress(def) {
  for (const d of ALL.filter((x) => x.map === def.id)) apply(def, d);
  return def;
}

function apply(def, d) {
  if (d.patch) {
    const grid = def.grid;
    const rows = () => (typeof grid === 'function' ? grid() : grid);
    def.grid = () => d.patch(rows().map((r) => r));
  }
  def.props = [...(def.props ?? [])];
  for (const [key, change] of Object.entries(d.restyle ?? {})) {
    const i = def.props.findIndex((p) => `${p.x},${p.y}` === key);
    if (i < 0) continue;
    const p = { ...def.props[i] };
    if (change.type) p.type = change.type;
    if (change.examine && !p.examine) p.examine = change.examine;
    def.props[i] = p;
  }
  def.props.push(...(d.props ?? []));
  def.npcs = [...(def.npcs ?? []), ...(d.npcs ?? []).map((n) => ({ ...n, id: `amb_${n.id}` }))];
  def.examine = { ...(d.examine ?? {}), ...(def.examine ?? {}) };
  def.examineTiles = { ...(d.examineTiles ?? {}), ...(def.examineTiles ?? {}) };
  if (d.labels) def.labels = [...(def.labels ?? []), ...d.labels];
  if (d.pigeons) def.pigeons = [...(def.pigeons ?? []), ...d.pigeons];
}

