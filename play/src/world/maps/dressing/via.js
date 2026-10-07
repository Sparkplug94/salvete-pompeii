// The main street: a snack bar, a sign painter at work on the election
// notices, neighbours gossiping, hens, a dog asleep on the pavement, and the
// walls themselves, covered in graffiti (most of it real, from Pompeii).

import { L, N } from '../../../story/stageOne.js';
import { rotating } from './util.js';

const procession = (s) => s.flags.day2 && !s.flags.sawProcession;
// The night of the 24th (walking drunk Lucius home): the street is empty but
// for a drunk and the sleeping dog.
const night = (s) => s.flags.nightWalk && !s.flags.hilariaDay;
const day = (s) => !night(s);
const quiet = (s) => !procession(s) && !night(s);

const graffiti = rotating(
  [N('Scratched into the plaster: “I am amazed, O wall, that you have not fallen down, holding up the boring scribbles of so many writers.”')],
  [N('“Successus the weaver loves the innkeeper’s slave girl, Iris. She does not love him.” Underneath, in another hand: “Jealous!”')],
  [N('In big, angry letters: “EPAPHRA, YOU ARE BALD!”')],
  [N('A painted notice: “The fruit sellers, all of them, ask you to elect Marcus Holconius Priscus.”')],
  [N('A drawing of a gladiator with his name and his number of wins. Next to it, a much worse drawing of the same gladiator, losing.')],
  [N('“Whoever loves, may he flourish. May he perish who does not know how to love.”')],
  [N('A neat little line: “Gaius Pumidius Dipilus was here.” He seems to have been everywhere.')],
);

export default {
  map: 'via',
  restyle: {
    '2,5': { examine: [N('A plane tree, planted for shade. The pavement under it is covered in its spiky seed balls, and so is anyone who sits there.')] },
  },
  props: [
    { type: 'thermopolium', x: 36, y: 4, talkTo: 'amb_caupona' },
    { type: 'ladder', x: 24, y: 4, examine: [N('The sign painter’s ladder, spotted with red paint.')] },
  ],
  npcs: [
    { id: 'caupona', char: 'caupona', x: 37, y: 3, dir: 'down', name: 'Caupōna', when: day, keepFacing: true, talk: rotating(
      [L('Caupōna', 'Salvē! Vīnum bonum habeō, et pānem, et piscem!', 'Hello! I have good wine, and bread, and fish!')],
      [N('Three jars are sunk into the marble counter. Chickpeas in one, hot spiced wine in another. Nobody will tell you what is in the third.')],
      [N('Pompeii has a snack bar on nearly every corner. Most people’s flats have no kitchen, so the whole town eats out.')],
    ) },
    { id: 'ebrius', char: 'ebrius', x: 34, y: 5, dir: 'right', name: 'Ēbrius', emote: '♪', talk: rotating(
      [L('Ēbrius', 'Vīnum bonum... vīnum... ubi est vīnum meum?', 'Good wine… wine… where is my wine?')],
      [N('He waves at you very warmly, then at the fountain, then at a wall.')],
    ) },
    { id: 'scriptor', char: 'scriptor', x: 23, y: 5, dir: 'up', name: 'Scrīptor', keepFacing: true, when: quiet, talk: rotating(
      [N('A sign painter, finishing an election notice in red: “Make Gnaeus Helvius Sabinus aedile, I beg you.” Underneath, smaller: “All the late-night drinkers support him.”')],
      [L('Scrīptor', 'Litterae magnae, litterae pulchrae!', 'Big letters, beautiful letters!')],
    ) },
    { id: 'anus', char: 'garrula1', x: 2, y: 9, dir: 'right', name: 'Anus', when: day, keepFacing: true, talk: rotating(
      [L('Anus', 'Mīlō avārus est! Lucernam nūllam accendit!', 'Milo is a miser! He won’t light a single lamp!')],
      [L('Anus', 'Et Pamphilē... sst!', 'And Pamphile… shh!')],
    ) },
    { id: 'vicina2', char: 'garrula2', x: 3, y: 9, dir: 'left', name: 'Vīcīna', when: day, keepFacing: true, talk: rotating(
      [L('Vīcīna', 'Ita, ita! Nēmō Mīlōnem amat.', 'Yes, yes! Nobody likes Milo.')],
      [N('Two neighbours who have stood on this exact spot every morning for thirty years. They know everything that happens on this street, and some things that don’t.')],
    ) },
    { id: 'matrona', char: 'matrona', x: 35, y: 9, dir: 'left', name: 'Mātrōna', when: day, wander: 2, lines: [N('A lady in a fine blue stola, her veil drawn up against the dust of the street. She does not look at you. Her maid does, and grins.')] },
    { id: 'ancilla', char: 'ancilla', x: 37, y: 9, dir: 'left', name: 'Ancilla', when: day, wander: 2, lines: [L('Ancilla', 'Gallīna mea nōn tacet!', 'My hen won’t be quiet!')] },
    { id: 'gallina1', char: 'gallina1', x: 7, y: 9, dir: 'left', name: 'Gallīna', when: day, wander: 1, lines: [N('A hen, pecking between the paving stones for crumbs from the bakery.')] },
    { id: 'gallina2', char: 'gallina2', x: 9, y: 9, dir: 'down', name: 'Gallīna', when: day, wander: 1, lines: [N('A brown hen. She looks at you with one eye, then the other, and finds you wanting both times.')] },
    { id: 'canis2', char: 'canis2', x: 17, y: 9, dir: 'down', name: 'Canis', emote: '…', lines: [N('A black dog asleep across the pavement. Half the doorways in Pompeii have a mosaic saying CAVE CANEM, “beware of the dog”. This dog could not care less about you.')] },
  ],
  examineTiles: {
    ω: graffiti,
    ρ: graffiti,
  },
  pigeons: [[16, 8], [35, 6]],
};
