// Stage I story beats that span several maps: sleeping through to the next
// story day, Lucius's transformation, the robbers, and the bakery chase.
// Map files call these from their scripts.

export const L = (speaker, la, en) => ({ speaker, zh: la, py: '', en });
export const N = (en) => ({ text: en }); // narration

// Story days. Sleeping in Avus's bed moves to the next one that is due.
// `woke`: set after the waking lines, so the quest log moves on only once
// you've heard the news.
const DAYS = [
  { flag: 'day2', after: 'metAvus', woke: 'isisWake', title: 'a.d. III Nōn. Mārt.', sub: '5 March · the Nāvigium Īsidis' },
  { flag: 'errandDay', after: 'miloWelcome', woke: 'photisCalls', title: 'a.d. IX Kal. Apr.', sub: '24 March, nineteen days later · the day before the Hilaria' },
  { flag: 'hilariaDay', after: 'nightDone', woke: 'trialNews', title: 'a.d. VIII Kal. Apr.', sub: '25 March · the Hilaria' },
  { flag: 'owlNext', after: 'sawOwl', woke: 'boxNews', title: 'a.d. VII Kal. Apr.', sub: '26 March · evening' },
];

export async function sleep(api, world) {
  const f = world.state.flags;
  const next = DAYS.find((d) => f[d.after] && !f[d.flag]);
  if (!next) {
    await api.say([N('You are not tired yet. There is still something to do.')]);
    return;
  }
  const i = await api.choose(L(null, 'Dormīre vīs?', 'Do you want to sleep?'), ['Dormiō. (Sleep until the next day.)', 'Nōndum. (Not yet.)']);
  if (i !== 0) return;
  await api.card({ title: next.title, sub: next.sub }, () => api.flag(next.flag));
  if (next.flag === 'day2') {
    await api.say([L('Avus', 'Surge! Lūcius in viā est, cum sacerdōtibus Īsidis. Ī!', 'Get up! Lucius is out in the street with the priests of Isis. Go!')]);
  }
  if (next.flag === 'errandDay') {
    await api.say([L('Avus', 'Surge! Phōtis ad portam est. Tē quaerit!', 'Get up! Photis is at the door. She’s looking for you!')]);
  }
  if (next.flag === 'hilariaDay') {
    await api.say([
      L('Avus', 'Surge! Lūcius in forō est! Hodiē Hilaria sunt, et aedīlis eum accūsat!', 'Get up! Lucius is in the forum! It’s the Hilaria today, and the aedile is accusing him!'),
      L('Avus', 'Hilaria sunt: fēstum rīsūs! Sed Lūcius nōn rīdet.', 'The Hilaria: the festival of laughter! But Lucius isn’t laughing.'),
      N('The Hilaria is the spring festival of laughter: a day of jokes and games, when anyone may wear any disguise and nobody is quite sure what is serious.'),
    ]);
  }
  if (next.flag === 'owlNext') {
    await api.say([N('Evening. Photis sends a boy with a message: Lucius has the box, and he is going to try it. Tonight.')]);
  }
  api.flag(next.woke);
}

// In Milo's house on the evening of the 26th: the ointment, the donkey.
export async function transformation(api, world) {
  const f = world.state.flags;
  if (f.luciusDonkey) return;
  await api.wait(400);
  await api.say([
    L('Lūcius', 'Ecce pyxis! Nunc avis erō. Spectā!', 'Here’s the box! Now I’ll be a bird. Watch!'),
    N('Lucius rubs the ointment on his arms. Nothing happens. Then his ears start to grow.'),
    L('Lūcius', 'Ō... Ō... Ō!', 'O… O… O!'),
  ]);
  api.sfx('flash');
  api.flag('luciusDonkey');
  world.refreshNpcs();
  await api.wait(500);
  await api.say([N('Where Lucius was standing, there is a grey donkey with very large ears. It looks at you. It says “Ō!”')]);
  const photis = world.npcs.find((n) => n.id === 'photis');
  await api.encounter('asinus', photis);
}

// At Avus's: the donkey settles into the stable, then the robbers come.
export async function robbers(api, world) {
  await api.say([
    L('Avus', 'Asinus? Hic est Lūcius?! Hmm. Mīles multa vīdit... sed hoc numquam.', 'A donkey? This is Lucius?! Hmm. A soldier has seen many things… but never this.'),
    L('Avus', 'Asinus in stabulō dormit. Nōs quoque dormīmus. Crās rosās quaerimus.', 'The donkey sleeps in the stable. We sleep too. Tomorrow we look for roses.'),
  ]);
  await api.card({ title: 'Nox', sub: 'Night' }, () => {
    api.flag('robbed');
    world.refreshNpcs();
  });
  api.sfx('door');
  await api.say([
    N('Crashes in the dark. Torches. Men in the street, laughing. Hooves on the stones.'),
    L('Avus', 'LATRŌNĒS! Asinum capiunt!', 'ROBBERS! They are taking the donkey!'),
    N('By the time you reach the door, the street is empty. Far away, toward Vesuvius, someone is shouting “Ō! Ō!”'),
    L('Avus', 'Ad Vesuvium eunt. Latrōnēs in monte habitant.', 'They are going to Vesuvius. Robbers live on the mountain.'),
  ]);
}

// The bakery chase: Severus spawns by the bakery and follows you; see
// worldScene.updateChase. Reaching any door loses him; he starts between
// you and Avus's door, so you have to go round him.
export function startChase(world) {
  world.startChase({ id: 'vigil', char: 'vigil', name: 'Sevērus', x: 9, y: 7, dir: 'left', task: 'excusatio' });
}
