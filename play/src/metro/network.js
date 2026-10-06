// The Shanghai Metro as the game models it: real station sequences for
// Lines 1, 2, 8, 9, 10 and 11 (central sections) plus the Maglev, a schematic layout
// for the network-map UI, route finding with transfers, and distance fares.
//
// Direction: dir 0 runs toward stations[0] (terminus termini[0]), dir 1
// toward the last station (termini[1]). Termini may lie beyond the modelled
// section (Line 10 → 新江湾城), exactly like the real direction signs.
//
// Every station is walkable (`hub`: concourse + platforms) and has a street
// above ground (`explore`): hand-made maps for the story's places, generated
// neighbourhoods (explore.gen) everywhere else.

export const LINES = {
  L1: {
    id: 'L1', num: '1', zh: '1号线', py: 'yī hào xiàn', en: 'Line 1',
    color: '#e3002b', dark: '#a30020', light: '#ff8a95', ink: '#ffffff',
    stations: ['shanghaihuochezhan', 'hanzhonglu', 'xinzhalu', 'renminguangchang', 'huangpinanlu', 'shaanxinanlu', 'changshulu', 'hengshanlu', 'xujiahui'],
    termini: [
      { zh: '富锦路', py: 'Fùjǐn Lù', en: 'Fujin Road' },
      { zh: '莘庄', py: 'Xīnzhuāng', en: 'Xinzhuang' },
    ],
  },
  L2: {
    id: 'L2', num: '2', zh: '2号线', py: 'èr hào xiàn', en: 'Line 2',
    color: '#8cc63e', dark: '#679a26', light: '#c4e98f', ink: '#ffffff',
    stations: [
      'xujingdong', 'hongqiaohuochezhan', 'hongqiao2', 'songhonglu', 'beixinjing', 'weininglu', 'loushanguanlu',
      'zhongshangongyuan', 'jiangsulu', 'jingansi', 'nanjingxilu', 'renminguangchang', 'nanjingdonglu', 'lujiazui',
      'dongchanglu', 'shijidadao', 'kejiguan', 'shijigongyuan', 'longyanglu', 'zhangjianggaoke', 'jinkelu',
      'guanglanlu', 'tangzhen', 'chuangxinzhonglu', 'huaxiadonglu', 'chuansha', 'lingkonglu', 'yuandongdadao',
      'haitiansanlu', 'pudongjichang',
    ],
    termini: [
      { zh: '徐泾东', py: 'Xújīng Dōng', en: 'Xujing East' },
      { zh: '浦东国际机场', py: 'Pǔdōng Guójì Jīchǎng', en: 'Pudong Int’l Airport' },
    ],
  },
  L10: {
    id: 'L10', num: '10', zh: '10号线', py: 'shí hào xiàn', en: 'Line 10',
    color: '#b89ed2', dark: '#7e62a0', light: '#e2d5ef', ink: '#ffffff',
    stations: [
      'hailunlu', 'sichuanbeilu', 'tiantonglu', 'nanjingdonglu', 'yuyuan', 'laoximen', 'xintiandi', 'shaanxinanlu',
      'shanghaitushuguan', 'jiaotongdaxue', 'hongqiaolu', 'songyuanlu', 'yililu', 'shuichenglu', 'longxilu',
      'dongwuyuan', 'hongqiao1', 'hongqiao2', 'hongqiaohuochezhan',
    ],
    termini: [
      { zh: '新江湾城', py: 'Xīnjiāngwānchéng', en: 'Xinjiangwancheng' },
      { zh: '虹桥火车站', py: 'Hóngqiáo Huǒchēzhàn', en: 'Hongqiao Railway Stn' },
    ],
  },
  L8: {
    id: 'L8', num: '8', zh: '8号线', py: 'bā hào xiàn', en: 'Line 8',
    color: '#00a0e9', dark: '#0077b0', light: '#9bd8f6', ink: '#ffffff',
    stations: ['xizangbeilu', 'zhongxinglu', 'qufulu', 'renminguangchang', 'dashijie', 'laoximen', 'lujiabanglu', 'xizangnanlu', 'zhonghuayishugong', 'yaohualu'],
    termini: [
      { zh: '市光路', py: 'Shìguāng Lù', en: 'Shiguang Road' },
      { zh: '沈杜公路', py: 'Shěndù Gōnglù', en: 'Shendu Highway' },
    ],
  },
  L9: {
    id: 'L9', num: '9', zh: '9号线', py: 'jiǔ hào xiàn', en: 'Line 9',
    color: '#71c5e8', dark: '#3a93bd', light: '#c3e7f6', ink: '#ffffff',
    stations: ['yishanlu', 'xujiahui', 'zhaojiabanglu', 'jiashanlu', 'dapuqiao', 'madanglu', 'lujiabanglu', 'xiaonanmen', 'shangchenglu', 'shijidadao', 'yanggaozhonglu'],
    termini: [
      { zh: '松江南站', py: 'Sōngjiāng Nánzhàn', en: 'Songjiang South Stn' },
      { zh: '曹路', py: 'Cáo Lù', en: 'Caolu' },
    ],
  },
  L11: {
    id: 'L11', num: '11', zh: '11号线', py: 'shíyī hào xiàn', en: 'Line 11',
    color: '#7c2230', dark: '#561520', light: '#d29aa3', ink: '#ffffff',
    stations: ['caoyanglu', 'longdelu', 'jiangsulu', 'jiaotongdaxue', 'xujiahui', 'shanghaiyouyongguan', 'longhua', 'yunjinlu'],
    termini: [
      { zh: '嘉定北', py: 'Jiādìng Běi', en: 'North Jiading' },
      { zh: '康新公路', py: 'Kāngxīn Gōnglù', en: 'Kangxin Highway' },
    ],
  },
  MAG: {
    id: 'MAG', num: '磁', zh: '磁浮线', py: 'cífú xiàn', en: 'Maglev',
    color: '#1f78c8', dark: '#155591', light: '#9fcdf2', ink: '#ffffff', separate: true,
    stations: ['longyanglu', 'pudongjichang'],
    termini: [
      { zh: '龙阳路', py: 'Lóngyáng Lù', en: 'Longyang Road' },
      { zh: '浦东国际机场', py: 'Pǔdōng Guójì Jīchǎng', en: 'Pudong Int’l Airport' },
    ],
  },
};

// Schematic coordinates (x → east, y → south) on a 1200 × 760 canvas.
const S = (zh, py, en, x, y, extra = {}) => ({ zh, py, en, x, y, ...extra });

export const STATIONS = {
  // ---- Line 2, west → east
  xujingdong: S('徐泾东', 'Xújīng Dōng', 'Xujing East', 44, 398),
  hongqiaohuochezhan: S('虹桥火车站', 'Hóngqiáo Huǒchēzhàn', 'Hongqiao Railway Station', 86, 398),
  hongqiao2: S('虹桥2号航站楼', 'Hóngqiáo èr hào Hángzhànlóu', 'Hongqiao Airport T2', 128, 390),
  songhonglu: S('淞虹路', 'Sōnghóng Lù', 'Songhong Road', 168, 372),
  beixinjing: S('北新泾', 'Běixīnjīng', 'Beixinjing', 204, 360),
  weininglu: S('威宁路', 'Wēiníng Lù', 'Weining Road', 240, 352),
  loushanguanlu: S('娄山关路', 'Lóushānguān Lù', 'Loushanguan Road', 278, 348),
  zhongshangongyuan: S('中山公园', 'Zhōngshān Gōngyuán', 'Zhongshan Park', 322, 346, {
    explore: { map: 'zhongshanPark', tx: 5, ty: 32 }, hub: true, door: 'right',
  }),
  jiangsulu: S('江苏路', 'Jiāngsū Lù', 'Jiangsu Road', 368, 342),
  jingansi: S('静安寺', 'Jìng’ān Sì', 'Jing’an Temple', 418, 336, {
    explore: { map: 'jingan', tx: 5, ty: 20 }, hub: true, door: 'left',
  }),
  nanjingxilu: S('南京西路', 'Nánjīng Xī Lù', 'West Nanjing Road', 478, 332),
  renminguangchang: S('人民广场', 'Rénmín Guǎngchǎng', 'People’s Square', 548, 330, {
    explore: { map: 'peoplesSquare', tx: 5, ty: 19 }, hub: true, door: 'right',
  }),
  nanjingdonglu: S('南京东路', 'Nánjīng Dōng Lù', 'East Nanjing Road', 624, 330, {
    explore: { map: 'nanjingRoad', tx: 5, ty: 12 }, hub: true, door: 'left',
  }),
  lujiazui: S('陆家嘴', 'Lùjiāzuǐ', 'Lujiazui', 716, 330, {
    explore: { map: 'lujiazui', tx: 5, ty: 27 }, hub: true, door: 'right',
  }),
  dongchanglu: S('东昌路', 'Dōngchāng Lù', 'Dongchang Road', 764, 344),
  shijidadao: S('世纪大道', 'Shìjì Dàdào', 'Century Avenue', 806, 364),
  kejiguan: S('上海科技馆', 'Shànghǎi Kējìguǎn', 'Science & Technology Museum', 842, 388),
  shijigongyuan: S('世纪公园', 'Shìjì Gōngyuán', 'Century Park', 872, 410),
  longyanglu: S('龙阳路', 'Lóngyáng Lù', 'Longyang Road', 902, 432, {
    explore: { map: 'maglevStation', tx: 16, ty: 19 }, hub: true, door: 'left',
  }),
  zhangjianggaoke: S('张江高科', 'Zhāngjiāng Gāokē', 'Zhangjiang Hi-Tech Park', 940, 444),
  jinkelu: S('金科路', 'Jīnkē Lù', 'Jinke Road', 972, 448),
  guanglanlu: S('广兰路', 'Guǎnglán Lù', 'Guanglan Road', 1004, 452),
  tangzhen: S('唐镇', 'Tángzhèn', 'Tangzhen', 1036, 458),
  chuangxinzhonglu: S('创新中路', 'Chuàngxīn Zhōng Lù', 'Middle Chuangxin Road', 1066, 470),
  huaxiadonglu: S('华夏东路', 'Huáxià Dōng Lù', 'East Huaxia Road', 1092, 490),
  chuansha: S('川沙', 'Chuānshā', 'Chuansha', 1112, 516),
  lingkonglu: S('凌空路', 'Língkōng Lù', 'Lingkong Road', 1126, 548),
  yuandongdadao: S('远东大道', 'Yuǎndōng Dàdào', 'Yuandong Avenue', 1136, 582),
  haitiansanlu: S('海天三路', 'Hǎitiān Sān Lù', 'Haitian 3rd Road', 1142, 618),
  pudongjichang: S('浦东国际机场', 'Pǔdōng Guójì Jīchǎng', 'Pudong International Airport', 1146, 660, {
    explore: { map: 'arrivals', tx: 5, ty: 13 }, hub: true, door: 'left',
  }),

  // ---- Line 10 (north → south-west)
  hailunlu: S('海伦路', 'Hǎilún Lù', 'Hailun Road', 650, 176),
  sichuanbeilu: S('四川北路', 'Sìchuān Běi Lù', 'North Sichuan Road', 640, 222),
  tiantonglu: S('天潼路', 'Tiāntóng Lù', 'Tiantong Road', 632, 272),
  yuyuan: S('豫园', 'Yùyuán', 'Yuyuan Garden', 628, 392, {
    explore: { map: 'bund', tx: 15, ty: 19 }, hub: true, door: 'right',
  }),
  laoximen: S('老西门', 'Lǎo Xīmén', 'Laoximen', 598, 430),
  xintiandi: S('新天地', 'Xīntiāndì', 'Xintiandi', 552, 444, {
    explore: { map: 'frenchConcession', tx: 17, ty: 28 }, hub: true, door: 'left',
  }),
  shaanxinanlu: S('陕西南路', 'Shǎnxī Nán Lù', 'South Shaanxi Road', 494, 448, { hub: true, door: 'right' }),
  shanghaitushuguan: S('上海图书馆', 'Shànghǎi Túshūguǎn', 'Shanghai Library', 446, 464),
  jiaotongdaxue: S('交通大学', 'Jiāotōng Dàxué', 'Jiaotong University', 404, 474),
  hongqiaolu: S('虹桥路', 'Hóngqiáo Lù', 'Hongqiao Road', 364, 482),
  songyuanlu: S('宋园路', 'Sòngyuán Lù', 'Songyuan Road', 326, 486),
  yililu: S('伊犁路', 'Yīlí Lù', 'Yili Road', 290, 488),
  shuichenglu: S('水城路', 'Shuǐchéng Lù', 'Shuicheng Road', 254, 488),
  longxilu: S('龙溪路', 'Lóngxī Lù', 'Longxi Road', 218, 484),
  dongwuyuan: S('上海动物园', 'Shànghǎi Dòngwùyuán', 'Shanghai Zoo', 184, 474),
  hongqiao1: S('虹桥1号航站楼', 'Hóngqiáo yī hào Hángzhànlóu', 'Hongqiao Airport T1', 156, 446),

  // ---- Line 1 (north → south-west)
  shanghaihuochezhan: S('上海火车站', 'Shànghǎi Huǒchēzhàn', 'Shanghai Railway Station', 520, 176),
  hanzhonglu: S('汉中路', 'Hànzhōng Lù', 'Hanzhong Road', 528, 226),
  xinzhalu: S('新闸路', 'Xīnzhá Lù', 'Xinzha Road', 538, 278),
  huangpinanlu: S('黄陂南路', 'Huángpí Nán Lù', 'South Huangpi Road', 540, 392),
  changshulu: S('常熟路', 'Chángshú Lù', 'Changshu Road', 470, 504),
  hengshanlu: S('衡山路', 'Héngshān Lù', 'Hengshan Road', 448, 548),
  xujiahui: S('徐家汇', 'Xújiāhuì', 'Xujiahui', 424, 594, {
    explore: { map: 'xujiahui', tx: 5, ty: 25 }, hub: true, door: 'left',
  }),
  // ---- Line 8, north → south (People's Square, the old town, across to the Expo site)
  xizangbeilu: S('西藏北路', 'Xīzàng Běi Lù', 'North Xizang Road', 586, 196),
  zhongxinglu: S('中兴路', 'Zhōngxīng Lù', 'Zhongxing Road', 574, 238),
  qufulu: S('曲阜路', 'Qūfù Lù', 'Qufu Road', 562, 284),
  dashijie: S('大世界', 'Dàshìjiè', 'Great World', 574, 380),
  lujiabanglu: S('陆家浜路', 'Lùjiābāng Lù', 'Lujiabang Road', 608, 468),
  xizangnanlu: S('西藏南路', 'Xīzàng Nán Lù', 'South Xizang Road', 598, 506),
  zhonghuayishugong: S('中华艺术宫', 'Zhōnghuá Yìshùgōng', 'China Art Museum', 660, 546),
  yaohualu: S('耀华路', 'Yàohuá Lù', 'Yaohua Road', 702, 580),
  // ---- Line 9, west → east (Xujiahui, south of Xintiandi, under the river to Pudong)
  yishanlu: S('宜山路', 'Yíshān Lù', 'Yishan Road', 378, 616),
  zhaojiabanglu: S('肇嘉浜路', 'Zhàojiābāng Lù', 'Zhaojiabang Road', 468, 574),
  jiashanlu: S('嘉善路', 'Jiāshàn Lù', 'Jiashan Road', 502, 552),
  dapuqiao: S('打浦桥', 'Dǎpǔqiáo', 'Dapuqiao', 532, 528),
  madanglu: S('马当路', 'Mǎdāng Lù', 'Madang Road', 566, 496),
  xiaonanmen: S('小南门', 'Xiǎonánmén', 'Xiaonanmen', 640, 448),
  shangchenglu: S('商城路', 'Shāngchéng Lù', 'Shangcheng Road', 744, 398),
  yanggaozhonglu: S('杨高中路', 'Yánggāo Zhōng Lù', 'Middle Yanggao Road', 858, 344),
  // ---- Line 11, north-west → south (Jiangsu Road, Jiaotong University, Xujiahui, the West Bund)
  caoyanglu: S('曹杨路', 'Cáoyáng Lù', 'Caoyang Road', 328, 258),
  longdelu: S('隆德路', 'Lóngdé Lù', 'Longde Road', 346, 300),
  shanghaiyouyongguan: S('上海游泳馆', 'Shànghǎi Yóuyǒngguǎn', 'Shanghai Swimming Center', 440, 638),
  longhua: S('龙华', 'Lónghuá', 'Longhua', 478, 664),
  yunjinlu: S('云锦路', 'Yúnjǐn Lù', 'Yunjin Road', 520, 684),
};

// Line membership (a station can be on several lines).
for (const st of Object.values(STATIONS)) st.lines = [];
for (const [id, st] of Object.entries(STATIONS)) st.id = id;
// Every other station gets a generated street above ground (streetGen.js)
// and a walkable concourse + platforms below.
for (const st of Object.values(STATIONS)) {
  if (!st.explore) st.explore = { map: `street_${st.id}`, tx: 5, ty: 15, gen: true };
  st.hub = true;
}
for (const line of Object.values(LINES)) for (const id of line.stations) STATIONS[id].lines.push(line.id);

// Which destinations can be reached (walked out of) at this point in the story.
const UNLOCK = {
  renminguangchang: () => true,
  lujiazui: () => true,
  nanjingdonglu: (f) => f.transitCard,
  zhongshangongyuan: (f) => f.transitCard,
  xujiahui: (f) => f.transitCard,
  xintiandi: (f) => f.stage2,
  jingansi: (f) => f.stage3,
  yuyuan: (f) => f.knowsRoute || f.stage3Done || f.yeyePhoto,
  longyanglu: (f) => f.stage4,
  pudongjichang: (f) => f.transitCard,
};
// Generated neighbourhoods open once you have a transit card.
const GEN_UNLOCK = (f) => f.transitCard;

export const UNLOCK_HINT = {
  nanjingdonglu: 'after Stage 1',
  zhongshangongyuan: 'after Stage 1',
  xujiahui: 'after Stage 1',
  xintiandi: 'in Stage 2',
  jingansi: 'in Stage 3',
  yuyuan: 'in Stage 3',
  longyanglu: 'in Stage 4',
  pudongjichang: 'after Stage 1',
};

export function isOpen(state, id) {
  const S = STATIONS[id];
  if (!S?.explore) return false;
  const rule = UNLOCK[id] ?? (S.explore.gen ? GEN_UNLOCK : null);
  return Boolean(rule?.(state.flags));
}

export const unlockHint = (id) => UNLOCK_HINT[id] ?? (STATIONS[id]?.explore?.gen ? 'once you have a 交通卡 (after meeting 小李)' : 'in a later stage');

export const explorable = () => Object.values(STATIONS).filter((s) => s.explore);
// Stations with a hand-made map (the story's landmarks).
export const landmarks = () => Object.values(STATIONS).filter((s) => s.explore && !s.explore.gen);
export const hubs = () => Object.values(STATIONS).filter((s) => s.hub);

export function stationName(id) {
  const s = STATIONS[id];
  return s ? `${s.zh}` : id;
}

// Direction index to travel from station a to station b along `line`.
export function dirBetween(lineId, a, b) {
  const st = LINES[lineId].stations;
  return st.indexOf(b) > st.indexOf(a) ? 1 : 0;
}

// Stations passed going from a to b (exclusive a, inclusive b).
export function stopsBetween(lineId, a, b) {
  const st = LINES[lineId].stations;
  const i = st.indexOf(a), j = st.indexOf(b);
  return i < j ? st.slice(i + 1, j + 1) : st.slice(j, i).reverse();
}

// The next station after `id` travelling `dir` on `line` (null at the end).
export function nextStation(lineId, id, dir) {
  const st = LINES[lineId].stations;
  const i = st.indexOf(id) + (dir ? 1 : -1);
  return st[i] ?? null;
}

export function terminus(lineId, dir) {
  return LINES[lineId].termini[dir];
}

// Transfers are only offered where the game has a walkable station.
function canTransferAt(id) {
  return Boolean(STATIONS[id].hub);
}

// Fewest stops + a transfer penalty, over the metro lines (the Maglev is a
// separate system with its own ticket, so it is never part of a route).
export function findRoute(from, to) {
  if (from === to) return { legs: [], stops: 0, transfers: 0 };
  const TRANSFER_COST = 4;
  const key = (st, line) => `${st}|${line}`;
  const dist = new Map();
  const prev = new Map();
  const queue = [];
  for (const line of STATIONS[from].lines) {
    if (LINES[line].separate) continue;
    dist.set(key(from, line), 0);
    queue.push({ st: from, line, d: 0 });
  }
  while (queue.length) {
    queue.sort((a, b) => a.d - b.d);
    const cur = queue.shift();
    if (cur.d > (dist.get(key(cur.st, cur.line)) ?? Infinity)) continue;
    const edges = [];
    const st = LINES[cur.line].stations;
    const i = st.indexOf(cur.st);
    for (const j of [i - 1, i + 1]) if (st[j]) edges.push({ st: st[j], line: cur.line, w: 1 });
    if (canTransferAt(cur.st) || cur.st === from) {
      for (const line of STATIONS[cur.st].lines) {
        if (line !== cur.line && !LINES[line].separate && cur.st !== from) edges.push({ st: cur.st, line, w: TRANSFER_COST });
      }
    }
    for (const e of edges) {
      const k = key(e.st, e.line);
      const d = cur.d + e.w;
      if (d < (dist.get(k) ?? Infinity)) {
        dist.set(k, d);
        prev.set(k, key(cur.st, cur.line));
        queue.push({ st: e.st, line: e.line, d });
      }
    }
  }
  let best = null;
  for (const line of STATIONS[to].lines) {
    const d = dist.get(key(to, line));
    if (d !== undefined && (!best || d < best.d)) best = { d, k: key(to, line) };
  }
  if (!best) return null;
  // Walk back and compress into legs.
  const path = [];
  for (let k = best.k; k; k = prev.get(k)) path.unshift(k.split('|'));
  const legs = [];
  for (let n = 1; n < path.length; n++) {
    const [a, la] = path[n - 1];
    const [b, lb] = path[n];
    if (la !== lb) continue; // a transfer
    const last = legs[legs.length - 1];
    if (last && last.line === la) last.to = b;
    else legs.push({ line: la, from: a, to: b });
  }
  for (const leg of legs) {
    leg.dir = dirBetween(leg.line, leg.from, leg.to);
    leg.stops = stopsBetween(leg.line, leg.from, leg.to).length;
  }
  const stops = legs.reduce((s, l) => s + l.stops, 0);
  return { legs, stops, transfers: legs.length - 1, minutes: Math.round(stops * 2.4 + (legs.length - 1) * 4 + 2) };
}

// Shanghai-style distance fare, approximated by stops: ¥3 for a short hop,
// then ¥1 more every few stations.
export function fare(from, to) {
  const r = findRoute(from, to);
  if (!r || !r.stops) return 0;
  const s = r.stops;
  return s <= 3 ? 3 : s <= 7 ? 4 : s <= 12 ? 5 : s <= 18 ? 6 : s <= 24 ? 7 : 8;
}

// "2号线 往 浦东国际机场方向" style guidance for a leg.
export function legText(leg) {
  const L = LINES[leg.line];
  const T = L.termini[leg.dir];
  return { zh: `${L.zh} 往${T.zh}方向`, en: `${L.en} toward ${T.en}` };
}

export function routeSummary(route) {
  if (!route?.legs.length) return { zh: '', en: '' };
  const zh = route.legs.map((l, i) => `${i ? `在${STATIONS[l.from].zh}换乘 ` : ''}${legText(l).zh}`).join(' → ');
  const en = route.legs.map((l, i) => `${i ? `change at ${STATIONS[l.from].en} to ` : ''}${legText(l).en}`).join(', ');
  return { zh: `${zh} → ${STATIONS[route.legs.at(-1).to].zh}`, en: `${en}, to ${STATIONS[route.legs.at(-1).to].en}` };
}

// Lines other than `lineId` you can change to at `id` (for announcements).
export function transfersAt(id, lineId) {
  return STATIONS[id].lines.filter((l) => l !== lineId).map((l) => LINES[l]);
}
