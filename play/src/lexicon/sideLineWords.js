// Words for the Gradus II side lines (story/sideLines.js): the games notice
// and Celadus, Photis's savings, Publius's sparrow and dinner, the hat boy,
// the baker's wife. Same row shape as latinData.js; appended to STAGE2_ROWS
// in latinDataStage2.js.

const W = (id, lemma, dict, par, en, level, cat, x = {}) => ({ id, lemma, dict, par, en, level, cat, ...x });
const F = (...pairs) => pairs;

export const SIDE_LINE_ROWS = [
  // the games notice (CIL IV 1189, 3884)
  W('pridie', 'prīdiē', 'prīdiē', 'inv', 'on the day before (prīdiē Kalendās = the last day of the month before)', 2, 'time', { gl: 'prīdiē ↔ postrīdiē' }),
  W('pingo', 'pingō', 'pingō, -ere, pīnxī', 'v3', 'paint', 2, 'verb', { stem: 'ping', perf: 'pīnx' }),
  W('solus', 'sōlus', 'sōlus, -a, -um', 'a12', 'alone, only', 2, 'adjective'),
  W('alius', 'alius', 'alius, alia, aliud', 'forms', 'other, another (nihil aliud = nothing else)', 2, 'pronoun', { forms: F(['alius', 'm.nom.sg'], ['alia', 'f.nom.sg'], ['aliud', 'nt.nom.sg'], ['alium', 'm.acc.sg'], ['aliam', 'f.acc.sg'], ['aliī', 'm.nom.pl']) }),
  W('decimus', 'decimus', 'decimus, -a, -um', 'a12', 'tenth', 2, 'number'),
  W('nonus', 'nōnus', 'nōnus, -a, -um', 'a12', 'ninth', 2, 'number'),
  W('quattuordecim', 'quattuordecim', 'quattuordecim', 'inv', 'fourteen', 2, 'number'),
  W('exerceo', 'exerceō', 'exerceō, -ēre, exercuī', 'v2', 'train, exercise (sē exercēre = to train)', 2, 'verb', { stem: 'exercē', perf: 'exercu' }),
  // Celadus (CIL IV 4397, 4345)
  W('thraex', 'Thraex', 'Thraex (Thrāx), -aecis m.', 'forms', 'a Thracian; a “Thracian” gladiator (small shield, curved sword)', 2, 'people', { forms: F(['Thraex', 'n.nom.sg'], ['Thrāx', 'n.nom.sg'], ['Thraecem', 'n.acc.sg'], ['Thraecēs', 'n.nom.pl']) }),
  W('bracchium', 'bracchium', 'bracchium, -ī n.', 'n2n', 'arm', 2, 'body'),
  W('liber_adj', 'līber', 'līber, -era, -erum', 'a12', 'free', 2, 'adjective', { stem: 'līber', gl: 'līber ↔ servus' }),
  W('hordearius', 'hordeārius', 'hordeārius, -ī m.', 'n2', '“barley man” (a nickname for gladiators)', 2, 'people', { gl: 'hordeum → hordeārius' }),
  W('caro', 'carō', 'carō, carnis f.', 'n3', 'meat', 2, 'food', { stem: 'carn' }),
  W('feriae', 'fēriae', 'fēriae, -ārum f. pl.', 'forms', 'holiday, days off', 2, 'time', { forms: F(['fēriae', 'n.nom.pl'], ['fēriās', 'n.acc.pl'], ['fēriīs', 'n.abl.pl']) }),
  W('eheu', 'ēheu', 'ēheu', 'inv', 'alas! oh no!', 2, 'word'),
  W('celadus', 'Celadus', 'Celadus, -ī m.', 'n2', 'Celadus (a Thracian gladiator, famous on Pompeii’s walls)', 0, 'name'),
  // Photis's savings
  W('peculium', 'pecūlium', 'pecūlium, -ī n.', 'n2n', 'savings (the money an enslaved person may keep)', 2, 'thing'),
  W('pretium', 'pretium', 'pretium, -ī n.', 'n2n', 'price', 2, 'thing'),
  W('augeo', 'augeō', 'augeō, -ēre, auxī', 'v2', 'increase, raise', 2, 'verb', { stem: 'augē', perf: 'aux' }),
  W('iocus', 'iocus', 'iocus, -ī m.', 'n2', 'joke', 2, 'thing', { gl: 'iocōsus = full of jokes' }),
  // Publius, the sparrow and the dinner (Catullus 2, 3, 13)
  W('publius', 'Pūblius', 'Pūblius, -ī m.', 'n2', 'Publius (a young poet in love)', 0, 'name'),
  W('lesbia', 'Lesbia', 'Lesbia, -ae f.', 'n1', 'Lesbia (Catullus’s name for his beloved; Publius borrows it)', 0, 'name'),
  W('catullus', 'Catullus', 'Catullus, -ī m.', 'n2', 'Catullus (a love poet, dead for over a century)', 0, 'name'),
  W('poeta', 'poēta', 'poēta, -ae m.', 'n1', 'poet', 2, 'people'),
  W('poema', 'poēma', 'poēma, -atis n.', 'n3n', 'poem', 2, 'thing', { stem: 'poēmat' }),
  W('versus', 'versus', 'versus, -ūs m.', 'n4', 'line of verse; versūs = verses', 2, 'thing'),
  W('passer', 'passer', 'passer, -eris m.', 'n3', 'sparrow', 2, 'animal', { stem: 'passer' }),
  W('deliciae', 'dēliciae', 'dēliciae, -ārum f. pl.', 'forms', 'darling, delight', 2, 'people', { forms: F(['dēliciae', 'n.nom.pl'], ['dēliciās', 'n.acc.pl'], ['dēliciārum', 'n.gen.pl']) }),
  W('tristis', 'trīstis', 'trīstis, -e', 'a3', 'sad', 2, 'adjective', { gl: 'trīstis ↔ laetus' }),
  W('fuscus', 'fuscus', 'fuscus, -a, -um', 'a12', 'dark, brown', 2, 'adjective'),
  W('ruber', 'ruber', 'ruber, -bra, -brum', 'a12', 'red', 2, 'adjective', { stem: 'rubr' }),
  W('filum', 'fīlum', 'fīlum, -ī n.', 'n2n', 'thread', 2, 'thing'),
  W('pes', 'pēs', 'pēs, pedis m.', 'n3', 'foot', 2, 'body', { stem: 'ped' }),
  W('pipi', 'pīpī', 'pīpī', 'inv', 'pip-pip! (a sparrow; Catullus: pīpiābat)', 2, 'word'),
  W('lugeo', 'lūgeō', 'lūgeō, -ēre, lūxī', 'v2', 'mourn', 2, 'verb', { stem: 'lūgē', perf: 'lūx' }),
  W('funus', 'fūnus', 'fūnus, -eris n.', 'n3n', 'funeral', 2, 'thing', { stem: 'fūner' }),
  W('durus', 'dūrus', 'dūrus, -a, -um', 'a12', 'hard; hard-hearted', 2, 'adjective'),
  W('ceno', 'cēnō', 'cēnō, -āre, -āvī', 'v1', 'dine, have dinner', 2, 'verb', { stem: 'cēnā', perf: 'cēnāv', gl: 'cēna → cēnāre' }),
  W('atque', 'atque', 'atque', 'inv', 'and (also)', 2, 'word'),
  W('affero', 'afferō', 'afferō, afferre, attulī', 'forms', 'bring (with you)', 2, 'verb', { forms: F(['afferō', 'v.pres.1sg'], ['affert', 'v.pres.3sg'], ['affer', 'v.imp.sg'], ['afferre', 'v.inf'], ['attulī', 'v.perf.1sg'], ['attuleris', 'v.futp.2sg']) }),
  W('plenus', 'plēnus', 'plēnus, -a, -um', 'a12', 'full (+ gen.: full of)', 2, 'adjective', { gl: 'plēnus ↔ vacuus' }),
  W('sacculus', 'sacculus', 'sacculus, -ī m.', 'n2', 'little bag, purse', 2, 'thing'),
  W('aranea', 'arānea', 'arānea, -ae f.', 'n1', 'spider; cobweb', 2, 'animal'),
  W('sal', 'sāl', 'sāl, salis m.', 'n3', 'salt; wit', 2, 'food', { stem: 'sal' }),
  W('macellum', 'macellum', 'macellum, -ī n.', 'n2n', 'market hall (for meat and fish)', 2, 'place'),
  W('memini', 'meminī', 'meminī, meminisse', 'forms', 'remember', 2, 'verb', { forms: F(['meminī', 'v.perf.1sg'], ['meministī', 'v.perf.2sg'], ['meminit', 'v.perf.3sg']) }),
  // the hat boy
  W('vectura', 'vectūra', 'vectūra, -ae f.', 'n1', 'a ride; carrying', 2, 'thing'),
  W('pilleus', 'pilleus', 'pilleus, -ī m.', 'n2', 'felt cap (worn by freed slaves)', 2, 'clothing'),
  W('galea', 'galea', 'galea, -ae f.', 'n1', 'helmet', 2, 'clothing'),
  W('placeo', 'placeō', 'placeō, -ēre, placuī + dat.', 'v2', 'please (tibi placet = you like it)', 2, 'verb', { stem: 'placē', perf: 'placu' }),
  W('quasso', 'quassō', 'quassō, -āre, -āvī', 'v1', 'shake', 2, 'verb', { stem: 'quassā', perf: 'quassāv' }),
  W('equito', 'equitō', 'equitō, -āre, -āvī', 'v1', 'ride', 2, 'verb', { stem: 'equitā', perf: 'equitāv' }),
  // the baker's wife
  W('alveus', 'alveus', 'alveus, -ī m.', 'n2', 'trough (for kneading dough)', 2, 'thing'),
  W('feles', 'fēlēs', 'fēlēs, -is f.', 'n3', 'cat', 2, 'animal', { stem: 'fēl', i: true }),
  W('sternuo', 'sternuō', 'sternuō, -ere, sternuī', 'v3', 'sneeze', 2, 'verb', { stem: 'sternu', perf: 'sternu' }),
  W('mola', 'mola', 'mola, -ae f.', 'n1', 'millstone', 2, 'thing'),
  W('verso', 'versō', 'versō, -āre, -āvī', 'v1', 'turn (round and round)', 2, 'verb', { stem: 'versā', perf: 'versāv' }),
];
