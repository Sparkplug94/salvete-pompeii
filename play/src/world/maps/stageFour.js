// Stage 4 helpers: the flight home (to the player's own country),
// the "last day" hand-off (breakfast at 爷爷's), and the Shanghai Tower lift.

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });

// The flight home goes to the player's own country (story/profile.js).
export { homeOf } from '../../story/profile.js';

export async function chooseHome(api) {
  await api.choose(
    L('小李', '你今天晚上的飞机回{C}，对吧？', 'nǐ jīntiān wǎnshang de fēijī huí {Cpy}, duì ba?', 'Your flight home to {Cen} is tonight, right?'),
    ['对！晚上八点，飞{CITY}。 · Yes! 8 p.m. to {CITYen}'],
  );
  await api.say([L('小李', '飞{CITY}？好远啊！那我们还有一整天！', 'fēi {CITYpy}? hǎo yuǎn a! nà wǒmen hái yǒu yì zhěng tiān!', 'To {CITYen}? That’s far! Then we still have the whole day!')]);
}

// The last day starts with breakfast at 爷爷's (grandpaHome.js), then 小李
// meets you at 陆家嘴.
export async function startStage4(api) {
  api.flag('stage4');
  await api.card(
    { title: '第四天', sub: 'The last day…', stage: 'Stage 4 · 浦东 & 机场 Pudong & the Airport · HSK 3–4' },
    () => api.loadMap('grandpaHome', 5, 6, 'up'),
  );
}

// Open the lift doors, then the floor-counter overlay; `mid` swaps maps
// while the screen is covered.
export async function liftRide(api, world, { from, to, mid }) {
  for (let t = 0; t <= 1.001; t += 0.125) {
    world.dyn.liftOpen = t;
    await api.wait(35);
  }
  api.sfx('arrivalChime');
  await api.wait(250);
  await world.game.hud.lift({ from, to }, mid);
}
