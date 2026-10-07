// The Forum on an ordinary day: the crier on the temple steps, a legionary
// changing his pay, school under the south colonnade, masons still at work
// on the temple, stalls by the market hall.

import { L, N } from '../../../story/stageOne.js';
import { rotating } from './util.js';

// The trial morning lasts until the crowd goes home (trialOver, under a card).
const trial = (s) => s.flags.hilariaDay && !s.flags.trialOver;
const notTrial = (s) => !trial(s);

const crier = rotating(
  [L('Praecō', 'Audīte, cīvēs! Crās sunt lūdī! Multī gladiātōrēs pugnant!', 'Hear ye, citizens! Tomorrow there are games! Many gladiators will fight!')],
  [L('Praecō', 'Canis aedīlis errat! Quis canem vīdit? Pecūnia est!', 'The aedile’s dog has wandered off! Who has seen the dog? There’s a reward!')],
  [L('Praecō', 'Nāvis ex Hispāniā in portū est! Vīnum bonum, oleum bonum!', 'A ship from Spain is in the harbour! Good wine, good oil!')],
  [L('Praecō', 'Praecō sum. Clāmō, clāmō, clāmō... et numquam taceō.', 'I am the crier. I shout, shout, shout… and I am never quiet.')],
);

export default {
  map: 'forum',
  // The Temple of Jupiter: a marble front on its podium, and steps down to
  // the square.
  patch(rows) {
    return rows.map((r, y) => {
      if (y === 2 || y === 3) return r.slice(0, 9) + 'Ϛ'.repeat(12) + r.slice(21);
      if (y === 5) return r.slice(0, 9) + 'ϟ'.repeat(12) + r.slice(21);
      return r;
    });
  },
  restyle: {
    '9,14': { type: 'statueGarland' },
    '20,14': { type: 'statueDonor' },
    '6,6': { type: 'statueBronze' },
    '23,6': { type: 'statueEmperor' },
  },
  props: [
    { type: 'scaffold', x: 20, y: 4, examine: [N('Scaffolding up the front of the temple. The earthquake was seventeen years ago. The masons say they will finish next year. They said that last year, too.')] },
    { type: 'equestrian', x: 4, y: 3, seed: 0, examine: [N('A general on horseback, in bronze gone green. Nobody remembers which general. The pigeons don’t mind.')] },
    { type: 'equestrian', x: 24, y: 3, seed: 1, examine: [N('A marble rider, his arm raised to the crowd. When a rich man pays for a road or a bath house, the town thanks him with a statue. Some of them paid for very small roads.')] },
    { type: 'album', x: 7, y: 2, examine: [
      N('The notice board, freshly whitewashed. Twenty pairs of gladiators at the amphitheatre, with awnings against the sun. A reward for a stolen bronze pot.'),
      N('And, at the bottom: “To let: a fine bath house, shops with rooms above, upper floors. Apply to the agent of Julia Felix.”'),
    ] },
    { type: 'mensa', x: 4, y: 13, examine: [N('The town’s official measures: hollows cut into a stone table, each the exact size of a measure of grain or oil. If a merchant cheats you, you bring your grain here and prove it.')] },
    { type: 'mensaArgentaria', x: 23, y: 9, examine: [N('A money changer’s table: stacks of bronze asses, silver denarii, and a little balance for weighing coins that look too light.')] },
    { type: 'stallFruit', x: 12, y: 15, examine: [N('Figs, apples, onions, and a heap of walnuts. It all comes from the farms on the slopes of Vesuvius, where the soil is black and rich.')] },
    { type: 'stallPots', x: 16, y: 15, examine: [N('Cooking pots, and little clay oil lamps, three for an as. One lamp has a gladiator on it; another, a very smug cat.')] },
    { type: 'stallFish', x: 23, y: 15, examine: [N('This morning’s catch from the mouth of the Sarno: mullet, sardines, and something with too many teeth. The fishmonger swears it was swimming at dawn.')] },
    { type: 'bench', x: 21, y: 17, examine: [N('A stone bench in the shade of the colonnade. It is taken.')] },
  ],
  npcs: [
    { id: 'praeco', char: 'praeco', x: 15, y: 5, dir: 'down', name: 'Praecō', emote: '!', talk: (api, w) => (trial(w.state)
      ? api.say([L('Praecō', 'Audīte! Hodiē iūdicium in forō! Reus trēs cīvēs necāvit!', 'Hear ye! A trial in the forum, today! The accused has killed three citizens!')])
      : crier(api)) },
    { id: 'faber', char: 'faber', x: 18, y: 4, dir: 'down', name: 'Faber', talk: rotating(
      [L('Faber', 'Templum Iovis reficimus. Nōndum... sed mox!', 'We are repairing the Temple of Jupiter. Not finished yet… but soon!')],
      [N('He taps a block of marble with his chisel, listens, and frowns at it, as if it had said something rude.')],
    ) },
    { id: 'legionarius', char: 'legionarius', x: 22, y: 9, dir: 'right', name: 'Mīles', when: notTrial, talk: rotating(
      [L('Mīles', 'Salvē! Mīles sum. Ex Germāniā veniō.', 'Hello! I’m a soldier. I’ve come from Germania.')],
      [L('Mīles', 'Pecūniam habeō! Hodiē vīnum bibō. Crās... crās dormiō.', 'I have money! Today I drink wine. Tomorrow… tomorrow I sleep.')],
      [N('A legionary on leave, still in his armour, because a man in armour gets a better rate from the money changer. He keeps one hand on his purse.')],
    ) },
    { id: 'argentarius', char: 'argentarius', x: 25, y: 9, dir: 'left', name: 'Argentārius', talk: rotating(
      [N('The money changer bites a coin, weighs it, bites it again, and looks at the legionary as if the legionary had made it himself.')],
      [L('Argentārius', 'Pecūniam tuam spectō... hmm. Bona est.', 'I am looking at your money… hmm. It is good.')],
    ) },
    { id: 'magister', char: 'magister', x: 7, y: 17, dir: 'right', name: 'Magister', talk: rotating(
      [L('Magister', 'Ūnus, duo, trēs, quattuor... Puer! Nōlī dormīre!', 'One, two, three, four… Boy! Don’t sleep!')],
      [N('A Greek schoolmaster. School is held here, under the colonnade, in the noise of the whole forum. He shouts louder than the forum.')],
    ) },
    { id: 'discipulus1', char: 'discipulus1', x: 9, y: 17, dir: 'left', name: 'Discipulus', talk: rotating(
      [L('Discipulus', 'Sst! Magister nōs spectat!', 'Shh! The teacher is watching us!')],
      [N('A boy in a little bordered toga, with a gold charm on a cord round his neck to keep bad luck away. It is not working on the arithmetic.')],
    ) },
    { id: 'discipulus2', char: 'discipulus2', x: 10, y: 17, dir: 'left', name: 'Discipulus', talk: rotating(
      [L('Discipulus', 'Ūnus, duo, trēs... quīnque?', 'One, two, three… five?')],
      [N('He is copying letters into the wax of his tablet with a stylus. The letters are getting bigger. The tablet is not.')],
    ) },
    { id: 'senex', char: 'senex', x: 23, y: 17, dir: 'down', name: 'Senex', emote: '…', lines: [N('An old man in a toga, asleep on his feet beside the bench, snoring in time with the schoolboys’ counting.')] },
    { id: 'pomaria', char: 'pomaria', x: 8, y: 10, dir: 'down', name: 'Pōmāria', wander: 2, when: notTrial, talk: rotating(
      [L('Pōmāria', 'Ecce! Ex Vesuviō! Bona et pulchra!', 'Look! From Vesuvius! Good and beautiful!')],
      [N('She sells figs from the basket on her head, and never once puts a hand up to steady it.')],
    ) },
    { id: 'canis', char: 'canis', x: 14, y: 11, dir: 'left', name: 'Canis', wander: 2, when: notTrial, lines: [N('A brown dog in an expensive red collar. He sniffs your hand, decides you have no food, and trots off. Where have you heard about a lost dog?')] },
  ],
  examineTiles: {
    Ϛ: [N('The Temple of Jupiter, Juno and Minerva, high on its podium. Through the doorway it is dark, and smells of old incense.')],
  },
  pigeons: [[21, 11], [10, 7]],
};
