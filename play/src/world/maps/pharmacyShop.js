// 老西门's neighbourhood pharmacy (药店): shelves of boxes, a counter and a
// pharmacist who gives very precise instructions (HSK 2 task "pharmacy").

import { questActive } from '../../core/gameState.js';
import { STORY_SPOTS } from './streetGen.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });

export default {
  id: 'pharmacyShop',
  name: { zh: '药店', py: 'yàodiàn', en: 'Pharmacy · 老西门' },
  music: 'store',
  ambient: 'indoor',
  edge: 'void',
  grid: [
    ' JJJJJJJJJ ',
    ' HHHJJJHHH ',
    ' qqqqqqqqq ',
    ' qqKKKKqqq ',
    ' qqqqqqqqq ',
    ' qHqqqqqHq ',
    ' qHqqqqqHq ',
    ' qqqqqqqqq ',
    '     q     ',
  ],
  spawn: { x: 5, y: 7, dir: 'up' },
  decals: [
    { type: 'sign', x: 3.2, y: 0.15, w: 4.6, h: 0.6, bg: '#2f9a4a', border: '#1f6a32' },
    { type: 'mat', x: 5, y: 8 },
  ],
  labels: [{ text: '药店 · Pharmacy', x: 3.2, y: 0.15, w: 4.6, h: 0.6, color: '#ffffff' }],
  props: [
    { type: 'pharmacySign', x: 1, y: 2 },
    { type: 'pottedPlant', x: 9, y: 2 },
  ],
  npcs: [
    {
      id: 'pharmacist', char: 'pharmacist', x: 5, y: 2, dir: 'down', name: '药店',
      talk: async (api, w, npc) => {
        const s = w.state;
        const f = s.flags;
        if (questActive(s, 'h2_yeye') && f.yeyeSick && !f.gotMedicine) {
          const r = await api.encounter('pharmacy', npc);
          if (r?.success) await api.say([{ text: 'New objective: bring the medicine back to 爷爷 (108弄, No. 5).' }]);
          return;
        }
        if (f.gotMedicine) {
          await api.say([L('药店', '你爷爷好一点儿了吗？让他多休息！', 'nǐ yéye hǎo yìdiǎnr le ma? ràng tā duō xiūxi!', 'Is your grandpa a bit better? Make him rest!')]);
          const c = await api.choose({ text: 'Practise the pharmacy conversation again?' }, ['再来一次 · Again', '不用了 · No thanks']);
          if (c === 0) await api.encounter('pharmacy', npc);
          return;
        }
        await api.say([L('药店', '你好！你哪儿不舒服？', 'nǐ hǎo! nǐ nǎr bù shūfu?', 'Hello! What seems to be the problem?'), { text: '(You feel fine — you’re just looking.)' }]);
      },
    },
  ],
  warps: [{ x: 5, y: 8, script: (api, w) => api.warp({ to: 'street_laoximen', tx: STORY_SPOTS.pharmacyDoor ?? 10, ty: 5, dir: 'down', style: 'fade' }) }],
  examineTiles: {
    H: [L('Shelf', '感冒药 · 头疼药 · 维生素C', 'gǎnmào yào · tóuténg yào · wéishēngsù C', 'Cold medicine · headache tablets · vitamin C')],
    J: [{ text: 'Posters about washing your hands and drinking hot water.' }],
  },
};
