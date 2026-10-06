// The harbour below the Sea Gate: fishermen, porters carrying amphorae from
// the boats, a customs officer at the gate, and a cat with designs on the
// catch.

import { L, N } from '../../../story/stageOne.js';
import { rotating } from './util.js';

export default {
  map: 'portus',
  restyle: {
    '4,12': { examine: [N('A flat-bottomed river barge. Boats like this carry goods up the Sarno to Nuceria and the farms inland.')] },
    '19,13': { examine: [N('A fishing boat with an eye painted on the bow, so that it can see its way home.')] },
    '25,12': { examine: [N('A little coasting ship, in from Puteoli. Her crew are asleep in the shade of the sail.')] },
    '7,5': { examine: [N('These are marked GAR: garum, the fish sauce Pompeii sells all over the empire. You can smell it through the clay.')] },
    '22,6': { examine: [N('Amphorae from Spain, stamped with the potter’s name. Pompeii drinks Spanish wine, and sends its own wine to Rome.')] },
  },
  props: [
    { type: 'nets', x: 1, y: 8, examine: [N('Nets drying on poles, still dripping. A row of cork floats hangs along the bottom edge.')] },
    { type: 'fishCrate', x: 5, y: 9, seed: 0, examine: [N('A crate of sardines packed in salt. In a month they will be garum.')] },
    { type: 'fishCrate', x: 6, y: 9, seed: 1, examine: [N('Red mullet, still gleaming. A cat is watching it from a safe distance, which is getting less safe.')] },
    { type: 'rope', x: 12, y: 9, examine: [N('A coil of rope, thick as your arm, smelling of tar.')] },
    { type: 'anchor', x: 27, y: 9, examine: [N('A spare anchor: an iron hook with a heavy lead bar across the top, so it lies the right way on the riverbed.')] },
  ],
  npcs: [
    { id: 'piscator', char: 'piscator', x: 3, y: 9, dir: 'up', name: 'Piscātor', talk: rotating(
      [L('Piscātor', 'Hodiē piscēs multōs capiō!', 'Today I’m catching lots of fish!')],
      [N('He is mending a net with a wooden needle, quickly, without looking. His fingers have been doing this for forty years.')],
    ) },
    { id: 'piscatrix', char: 'piscatrix', x: 4, y: 7, dir: 'down', name: 'Piscātrīx', talk: rotating(
      [L('Piscātrīx', 'Piscēs! Piscēs bonī! Ex marī!', 'Fish! Good fish! From the sea!')],
      [N('She guts a mullet in three strokes and throws the insides to the gulls, who were expecting them.')],
    ) },
    { id: 'feles', char: 'feles', x: 7, y: 8, dir: 'left', name: 'Fēlēs', lines: [N('A ginger harbour cat. She is pretending, very hard, not to look at the fish crate.')] },
    { id: 'portitor', char: 'portitor', x: 18, y: 4, dir: 'left', name: 'Portitor', talk: rotating(
      [L('Portitor', 'Quid in amphorīs est? Vīnum? Oleum?', 'What’s in the amphorae? Wine? Oil?')],
      [N('A customs officer. He counts every amphora that comes through the gate and writes it on his tablet: one fortieth of everything goes to Rome.')],
    ) },
    { id: 'baiulus', char: 'baiulus', x: 26, y: 7, dir: 'left', name: 'Bāiulus', wander: 2, talk: rotating(
      [L('Bāiulus', 'Amphora magna est! Ō, ō, ō...', 'The amphora is big! Oh, oh, oh…')],
      [N('He carries a full amphora on one shoulder as if it were a loaf of bread. It weighs as much as a small boy.')],
    ) },
    { id: 'baiulus2', char: 'baiulus2', x: 10, y: 5, dir: 'right', name: 'Bāiulus', wander: 2, lines: [L('Bāiulus', 'Nōlī mē spectāre! Fessus sum!', 'Don’t watch me! I’m tired!')] },
  ],
};
