// Shared bikes (共享单车): the bike racks and the bike worker at 人民广场
// who sells the 骑行卡 (bike pass). Riding itself lives in WorldScene
// (toggleBike, bikeAllowed): B / the HUD 🚲 button gets on and parks
// anywhere outdoors; going indoors parks the bike automatically.

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });

// A rack prop's `use`: unlock a bike here (with a pass), else explain.
export function rackUse(world) {
  const f = world.state.flags;
  if (f.bikePass && !world.state.riding) {
    world.toggleBike();
    return;
  }
  world.run((api) => api.say(world.state.riding
    ? [{ text: 'You’re already on a bike. Press B (or 🚲) to park it.' }]
    : [
      { text: 'A row of shared bikes (共享单车), each with a QR code (二维码) on the handlebars.' },
      { text: 'You need a 骑行卡 (bike pass) to unlock one — the bike worker by 人民广场’s metro exit sells them.' },
    ]));
}

export async function bikeWorkerTalk(api, world, npc) {
  const f = world.state.flags;
  if (!f.bikePass) {
    const r = await api.encounter('bike_pass', npc);
    if (r?.success) {
      await api.say([
        L('单车师傅', '试试吧！这儿就有车。', 'shìshi ba! zhèr jiù yǒu chē.', 'Give it a go! There are bikes right here.'),
        { text: 'Press B (or tap 🚲) anywhere outdoors to hop on a bike, and again to park. No cycling on pedestrian streets like 南京东路 or the Bund promenade.' },
      ]);
    }
    return;
  }
  await api.say([L('单车师傅', '骑车小心！靠右边骑。', 'qí chē xiǎoxīn! kào yòubian qí.', 'Ride safely! Keep to the right.')]);
  const c = await api.choose({ text: 'Practise the bike conversation again?' }, ['再来一次 · Again', '不用了 · No thanks']);
  if (c === 0) await api.encounter('bike_pass', npc);
}
