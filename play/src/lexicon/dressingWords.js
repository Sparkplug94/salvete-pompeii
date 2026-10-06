// Words for the townspeople of the set dressing (world/maps/dressing/): the
// crier, the schoolmaster, the dog. Same row shape as latinData.js; appended
// to its ROWS there. Kept small on purpose: every new form goes into the
// form index, so each one was checked against the existing forms.

const W = (id, lemma, dict, par, en, level, cat, x = {}) => ({ id, lemma, dict, par, en, level, cat, ...x });

export const DRESSING_ROWS = [
  W('praeco', 'praecō', 'praecō, -ōnis m.', 'n3', 'herald, town crier', 1, 'people', { stem: 'praecōn', gl: 'Praecō in forō clāmat.' }),
  W('clamo', 'clāmō', 'clāmō, -āre, -āvī', 'v1', 'shout', 1, 'verb', { stem: 'clāmā', perf: 'clāmāv', gl: 'clāmāre ↔ tacēre' }),
  W('canis', 'canis', 'canis, -is m./f.', 'n3', 'dog', 1, 'animal', { stem: 'can', gl: 'Canis in viā dormit.' }),
  W('ludus', 'lūdus', 'lūdus, -ī m.', 'n2', 'game; the games (lūdī); school', 1, 'place', { gl: 'In lūdō puerī cum magistrō sunt. Lūdī: gladiātōrēs pugnant.' }),
  W('magister', 'magister', 'magister, -trī m.', 'n2r', 'teacher, schoolmaster', 1, 'people', { stem: 'magistr', gl: 'Magister in lūdō est.' }),
  W('gladiator', 'gladiātor', 'gladiātor, -ōris m.', 'n3', 'gladiator', 1, 'people', { stem: 'gladiātōr' }),
];
