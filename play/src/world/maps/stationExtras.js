// Story hooks inside generated metro stations. 人民广场站 is where Stage 1
// happens: 王阿姨 at the 服务中心 sells the single-journey ticket to 陆家嘴
// (the metro_ticket task), which also plans the trip.

import { stationExtras, staffTalk } from './metroStations.js';
import { setTrip } from '../../metro/metroState.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });

stationExtras('renminguangchang', {
  staff: {
    id: 'attendant', char: 'attendant', x: 22, y: 2, dir: 'down', name: '王阿姨',
    talk: async (api, w, npc) => {
      const f = w.state.flags;
      if (!f.hasTicket) {
        const r = await api.encounter('metro_ticket', npc);
        if (r?.success) {
          setTrip(w.state, 'lujiazui');
          w.game.hud.refresh();
          await api.say([
            L('王阿姨', '二号线，往浦东国际机场方向，坐两站。', 'èr hào xiàn, wǎng Pǔdōng Guójì Jīchǎng fāngxiàng, zuò liǎng zhàn.', 'Line 2, toward Pudong Airport — two stops.'),
            { text: 'Go through the fare gates, then follow the green floor line to the stairs signed 往 浦东国际机场.' },
          ]);
        }
        return;
      }
      if (!f.transitCard) {
        await api.say([L('王阿姨', '你有票了！二号线在下面，往浦东国际机场方向。', 'nǐ yǒu piào le! èr hào xiàn zài xiàmiàn, wǎng Pǔdōng Guójì Jīchǎng fāngxiàng.', 'You have a ticket! Line 2 is downstairs — toward Pudong Airport.')]);
      }
      const again = await api.choose({ text: 'Practice buying a ticket again? (Hint-free runs count toward Mastery.)' }, ['再来一次 · Again', f.transitCard ? '交通卡 · Card services' : '不用了 · No thanks']);
      if (again === 0) await api.encounter('metro_ticket', npc);
      else if (f.transitCard) await staffTalk(api, w, npc, 'renminguangchang', '王阿姨');
    },
  },
  onEnter(world, api) {
    if (!world.state.flags.enteredStation) api.flag('enteredStation');
  },
});
