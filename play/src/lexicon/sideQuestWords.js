// Words for the Gradus II town side quests (story/sideQuests.js): the bronze
// pot, Primus's flats, Successus and Iris, the baths and the sundial,
// Scaurus's garum. Same row shape as latinData.js; appended to
// STAGE2_ROWS in latinDataStage2.js. Each new form was checked against the
// existing ones (servō is both "I keep" and "slave" in the dative: the
// side quests avoid "servō").

const W = (id, lemma, dict, par, en, level, cat, x = {}) => ({ id, lemma, dict, par, en, level, cat, ...x });
const F = (...pairs) => pairs;

export const SIDE_QUEST_ROWS = [
  // the bronze pot (CIL IV 64)
  W('urna', 'urna', 'urna, -ae f.', 'n1', 'pot, jar (for water)', 2, 'thing'),
  W('ansa', 'ānsa', 'ānsa, -ae f.', 'n1', 'handle', 2, 'thing'),
  W('scribo', 'scrībō', 'scrībō, -ere, scrīpsī', 'v3', 'write', 2, 'verb', { stem: 'scrīb', perf: 'scrīps', sup: 'scrīpt', gl: 'scrībere ↔ legere' }),
  W('sexaginta', 'sexāgintā', 'sexāgintā', 'inv', 'sixty', 2, 'number'),
  // Primus and the rental notice (CIL IV 138)
  W('primus', 'prīmus', 'prīmus, -a, -um', 'a12', 'first; Prīmus (a name: “First”)', 2, 'number', { gl: 'prīmus, secundus, tertius…' }),
  W('sextus', 'sextus', 'sextus, -a, -um', 'a12', 'sixth', 2, 'number'),
  W('septimus', 'septimus', 'septimus, -a, -um', 'a12', 'seventh', 2, 'number'),
  W('duodecimus', 'duodecimus', 'duodecimus, -a, -um', 'a12', 'twelfth', 2, 'number'),
  W('servus', 'servus', 'servus, -ī m.', 'n2', 'slave', 2, 'people', { gl: 'servus ↔ dominus' }),
  W('dominus', 'dominus', 'dominus, -ī m.', 'n2', 'master, owner', 2, 'people', { gl: 'dominus ↔ servus' }),
  W('libertus', 'lībertus', 'lībertus, -ī m.', 'n2', 'freedman (a slave who has been freed)', 2, 'people'),
  W('cenaculum', 'cēnāculum', 'cēnāculum, -ī n.', 'n2n', 'flat, upstairs rooms', 2, 'place'),
  W('thermae', 'thermae', 'thermae, -ārum f. pl.', 'forms', 'the baths', 2, 'place', { forms: F(['thermae', 'n.nom.pl'], ['thermārum', 'n.gen.pl'], ['thermīs', 'n.abl.pl'], ['thermās', 'n.acc.pl']) }),
  W('vacuus', 'vacuus', 'vacuus, -a, -um', 'a12', 'empty, free', 2, 'adjective'),
  W('equester', 'equester', 'equester, -tris, -tre', 'forms', 'of a knight; fit for a knight', 2, 'adjective', { forms: F(['equester', 'm.nom.sg'], ['equestris', 'mf.nom.sg'], ['equestre', 'nt.nom.sg'], ['equestria', 'nt.nom.pl']) }),
  W('mille', 'mīlle', 'mīlle', 'inv', 'a thousand', 2, 'number'),
  W('pauper', 'pauper', 'pauper, -eris', 'forms', 'poor', 2, 'adjective', { forms: F(['pauper', 'mf.nom.sg'], ['pauperis', 'gen.sg'], ['pauperem', 'mf.acc.sg'], ['pauperēs', 'mf.nom.pl']), gl: 'pauper ↔ dīves' }),
  W('nimis', 'nimis', 'nimis', 'inv', 'too, too much', 2, 'word'),
  W('dies', 'diēs', 'diēs, -ēī m.', 'n5', 'day', 2, 'time', { gl: 'diēs ↔ nox' }),
  W('maius_nomen', 'Maius', 'Maius, -ī m.', 'n2', 'Maius (Gnaeus Alleius Nigidius Maius, the richest man in Pompeii)', 0, 'name'),
  // Successus, Iris and the rival (CIL IV 8258–8259)
  W('successus', 'Successus', 'Successus, -ī m.', 'n2', 'Successus (a weaver in love)', 0, 'name'),
  W('iris', 'Īris', 'Īris, -idis f.', 'forms', 'Iris (the innkeeper’s maid; Hiredem on the wall)', 0, 'name', { forms: F(['Īris', 'n.nom.sg'], ['Īridis', 'n.gen.sg'], ['Īridī', 'n.dat.sg'], ['Īridem', 'n.acc.sg'], ['Īride', 'n.abl.sg']) }),
  W('textor', 'textor', 'textor, -ōris m.', 'n3', 'weaver', 2, 'people', { stem: 'textōr' }),
  W('rivalis', 'rīvālis', 'rīvālis, -is m.', 'n3', 'rival (in love)', 2, 'people', { stem: 'rīvāl', i: true }),
  W('paries', 'pariēs', 'pariēs, -etis m.', 'n3', 'wall (of a house)', 2, 'place', { stem: 'pariet', gl: 'In pariete scrībunt.' }),
  W('curo', 'cūrō', 'cūrō, -āre, -āvī', 'v1', 'care about, look after', 2, 'verb', { stem: 'cūrā', perf: 'cūrāv' }),
  W('respondeo', 'respondeō', 'respondeō, -ēre, respondī', 'v2', 'answer', 2, 'verb', { stem: 'respondē', perf: 'respond' }),
  // the baths and the sundial
  W('palaestra', 'palaestra', 'palaestra, -ae f.', 'n1', 'exercise yard (at the baths)', 2, 'place'),
  W('vir', 'vir', 'vir, -ī m.', 'n2r', 'man, husband', 2, 'people', { stem: 'vir' }),
  W('parvus', 'parvus', 'parvus, -a, -um', 'a12', 'small', 2, 'adjective', { gl: 'parvus ↔ magnus' }),
  W('gero', 'gerō', 'gerō, -ere, gessī', 'v3', 'wear; carry', 2, 'verb', { stem: 'ger', perf: 'gess' }),
  W('reddo', 'reddō', 'reddō, -ere, reddidī', 'v3', 'give back', 2, 'verb', { stem: 'redd', perf: 'reddid' }),
  W('spiro', 'spīrō', 'spīrō, -āre, -āvī', 'v1', 'breathe', 2, 'verb', { stem: 'spīrā', perf: 'spīrāv' }),
  W('qualis', 'quālis', 'quālis, -e', 'a3', 'what kind of? what … like?', 2, 'question'),
  W('an', 'an', 'an', 'inv', 'or (in a question)', 2, 'word', { gl: 'Magna an parva?' }),
  W('ab', 'ab', 'ab + abl.', 'inv', 'from', 2, 'preposition', { gl: 'ab ↔ ad' }),
  W('hora', 'hōra', 'hōra, -ae f.', 'n1', 'hour (a twelfth of the day)', 2, 'time', { gl: 'Quota hōra est? Hōra sexta est.' }),
  W('quotus', 'quotus', 'quotus, -a, -um', 'a12', 'which (in order)? quota hōra est? = what time is it?', 2, 'question'),
  W('nuntio', 'nūntiō', 'nūntiō, -āre, -āvī', 'v1', 'announce', 2, 'verb', { stem: 'nūntiā', perf: 'nūntiāv' }),
  W('solarium', 'sōlārium', 'sōlārium, -ī n.', 'n2n', 'sundial', 2, 'thing'),
  W('umbra', 'umbra', 'umbra, -ae f.', 'n1', 'shadow, shade', 2, 'thing'),
  W('linea', 'līnea', 'līnea, -ae f.', 'n1', 'line', 2, 'thing'),
  W('cena', 'cēna', 'cēna, -ae f.', 'n1', 'dinner (the main meal, in the afternoon)', 2, 'food'),
  W('venter', 'venter', 'venter, -tris m.', 'n3', 'belly', 2, 'body', { stem: 'ventr' }),
  W('sol', 'sōl', 'sōl, sōlis m.', 'n3', 'sun', 2, 'thing', { stem: 'sōl' }),
  W('aestas', 'aestās', 'aestās, -ātis f.', 'n3', 'summer', 2, 'time', { stem: 'aestāt', gl: 'aestās ↔ hiems' }),
  W('hiems', 'hiems', 'hiems, -emis f.', 'n3', 'winter', 2, 'time', { stem: 'hiem', gl: 'hiems ↔ aestās' }),
  W('brevis', 'brevis', 'brevis, -e', 'a3', 'short', 2, 'adjective', { gl: 'brevis ↔ longus' }),
  // Scaurus's garum
  W('garum', 'garum', 'garum, -ī n.', 'n2n', 'garum, fish sauce', 2, 'food', { gl: 'Garum ex piscibus fit.' }),
  W('flos', 'flōs', 'flōs, flōris m.', 'n3', 'flower; the best of something', 2, 'thing', { stem: 'flōr' }),
  W('scomber', 'scomber', 'scomber, -brī m.', 'n2r', 'mackerel', 2, 'animal', { stem: 'scombr' }),
  W('urceus', 'urceus', 'urceus, -ī m.', 'n2', 'jug, jar', 2, 'thing'),
  W('carus', 'cārus', 'cārus, -a, -um', 'a12', 'dear (costly; loved)', 2, 'adjective'),
  W('scaurus', 'Scaurus', 'Scaurus, -ī m.', 'n2', 'Scaurus (Aulus Umbricius Scaurus, who made garum)', 0, 'name'),
  W('roma', 'Rōma', 'Rōma, -ae f.', 'n1', 'Rome (Rōmae = in Rome)', 0, 'place'),
];
