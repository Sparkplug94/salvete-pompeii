// The Shanghai Metro network map / route planner (ticket machines, wall
// maps, boarding without a plan, and the phone's 地铁 app). A DOM overlay
// scene with an SVG schematic: tap a destination (or press its number) to
// see the route, transfers, stops, time and fare; then set it as your trip
// or — with a 交通卡 at a station — take a quick trip.
//
// opts: { here, mode: 'machine' | 'board' | 'phone', onClose(result) }
// result: { dest, action: 'plan' | 'quick' } or null.

import { LINES, STATIONS, isOpen, findRoute, fare, routeSummary, unlockHint, legText } from './network.js';
import { cityscapeSvg } from './cityscape.js';

const DEST_ORDER = [
  'renminguangchang', 'nanjingdonglu', 'lujiazui', 'jingansi', 'zhongshangongyuan', 'xintiandi', 'yuyuan', 'xujiahui', 'longyanglu', 'pudongjichang',
  'jiangsulu', 'laoximen', 'nanjingxilu', 'jiaotongdaxue', 'shanghaitushuguan',
];
// Where the story's people live (shown on the planner once you know them).
const PEOPLE = {
  jiangsulu: { tag: '小李家', when: (f) => f.metFriend },
  laoximen: { tag: '爷爷家', when: (f) => f.transitCard },
  nanjingxilu: { tag: '丽丽的酒店', when: (f) => f.metLili },
  jiaotongdaxue: { tag: '丽丽的大学', when: (f) => f.metLili },
};

let svgCount = 0;

export function networkSvg({ here = null, selected = null, trip = null } = {}) {
  const route = here && selected && here !== selected ? findRoute(here, selected) : null;
  const pts = (ids) => ids.map((id) => `${STATIONS[id].x},${STATIONS[id].y}`).join(' ');
  const uid = `mm${++svgCount}`;
  let out = `<svg class="mm-svg" viewBox="20 140 1160 560" xmlns="http://www.w3.org/2000/svg">`;
  // the city behind the lines: rivers, parks, landmarks
  out += cityscapeSvg();
  // route highlight under the lines
  if (route) {
    for (const leg of route.legs) {
      const st = LINES[leg.line].stations;
      const a = st.indexOf(leg.from), b = st.indexOf(leg.to);
      const seg = a < b ? st.slice(a, b + 1) : st.slice(b, a + 1);
      out += `<polyline points="${pts(seg)}" class="mm-hl"/>`;
    }
  }
  // lines on a paper casing so they read over the city
  for (const line of Object.values(LINES)) out += `<polyline points="${pts(line.stations)}" class="mm-case"/>`;
  for (const [key, line] of Object.entries(LINES)) {
    out += `<path id="${uid}-${key}" d="M${pts(line.stations).replace(/ /g, ' L')}" stroke="${line.color}" class="mm-line${line.separate ? ' mag' : ''}"/>`;
  }
  // little trains running both ways along each line
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const [key, line] of Object.entries(LINES)) {
      let len = 0;
      for (let i = 1; i < line.stations.length; i++) {
        const a = STATIONS[line.stations[i - 1]], b = STATIONS[line.stations[i]];
        len += Math.hypot(b.x - a.x, b.y - a.y);
      }
      const dur = Math.max(10, len / (line.separate ? 90 : 38)).toFixed(1);
      for (const [rev, begin] of [[false, 0], [true, dur / 2]]) {
        out += `<rect x="-6" y="-3" width="12" height="6" rx="3" class="mm-train" fill="${line.color}"><animateMotion dur="${dur}s" begin="-${begin}s" repeatCount="indefinite" rotate="auto"${rev ? ' keyPoints="1;0" keyTimes="0;1" calcMode="linear"' : ''}><mpath href="#${uid}-${key}"/></animateMotion></rect>`;
      }
    }
  }
  // line tags at the ends
  const tag = (line, id, dx, dy) => {
    const s = STATIONS[id];
    out += `<g transform="translate(${s.x + dx},${s.y + dy})"><rect x="-13" y="-10" width="26" height="20" rx="4" fill="${line.color}"/><text class="mm-tag" y="5">${line.num}</text></g>`;
  };
  tag(LINES.L1, 'shanghaihuochezhan', 0, -24);
  tag(LINES.L2, 'xujingdong', -2, -24);
  tag(LINES.L10, 'hailunlu', 0, -24);
  tag(LINES.L8, 'xizangbeilu', 0, -24);
  tag(LINES.L9, 'yishanlu', -24, 8);
  tag(LINES.L11, 'caoyanglu', 0, -24);
  tag(LINES.MAG, 'longyanglu', 26, 26);
  for (const s of Object.values(STATIONS)) {
    const multi = s.lines.length > 1;
    const exp = Boolean(s.explore && !s.explore.gen);
    const cls = ['mm-stn', multi ? 'x' : '', exp ? 'exp' : 'gen', s.id === here ? 'here' : '', s.id === selected ? 'sel' : '', s.id === trip ? 'trip' : ''].join(' ');
    const color = LINES[s.lines[0]].color;
    out += `<g class="${cls}" data-stn="${s.id}" transform="translate(${s.x},${s.y})">`;
    if (exp) out += '<circle r="13" class="mm-halo"/>';
    out += `<circle r="${multi ? 6.5 : exp ? 5.5 : 3.6}" stroke="${multi ? '#2b1d2a' : color}" class="mm-dot"/>`;
    if (exp) out += `<text class="mm-lbl big" x="10" y="-9">${s.zh}</text><text class="mm-lbl en" x="10" y="3">${s.en}</text>`;
    else out += `<text class="mm-lbl" transform="rotate(-38) translate(7,-3)">${s.zh}</text>`;
    if (s.id === here) out += '<circle r="16" class="mm-here"/><text class="mm-here-t" y="30">你在这儿</text>';
    out += '</g>';
  }
  out += '</svg>';
  return out;
}

export class MetroMapScene {
  constructor(game, opts = {}) {
    this.game = game;
    this.opts = opts;
    this.opaque = false;
    this.here = opts.here ?? null;
    this.selected = game.state.trip?.dest ?? null;
    this.result = null;
  }

  get dests() {
    const f = this.game.state.flags;
    return DEST_ORDER.map((id) => STATIONS[id]).filter((s) => s?.explore && (!PEOPLE[s.id] || PEOPLE[s.id].when(f) || !s.explore.gen));
  }

  enter() {
    const g = this.game;
    g.sfx.phoneOpen();
    g.hud.prompt(null);
    const wrap = (this.wrap = document.createElement('div'));
    wrap.className = 'mm-wrap';
    wrap.innerHTML = `
      <div class="mm" role="dialog" aria-label="Shanghai Metro map">
        <div class="mm-head">
          <div class="mm-title"><span class="zh">上海地铁</span> Shanghai Metro <small>线路图 · Route planner</small></div>
          <div class="mm-card"></div>
          <button class="mm-x" title="Close (Esc)">✕</button>
        </div>
        <div class="mm-body">
          <div class="mm-mapwrap"></div>
          <aside class="mm-side">
            <div class="mm-legend">${Object.values(LINES).map((l) => `<span style="--c:${l.color}"><b>${l.num}</b>${l.zh}</span>`).join('')}</div>
            <div class="mm-now"></div>
            <h4>目的地 · Destinations</h4>
            <div class="mm-dests"></div>
            <div class="mm-route"></div>
            <div class="mm-actions"></div>
          </aside>
        </div>
      </div>`;
    g.ui.appendChild(wrap);
    this.$ = (q) => wrap.querySelector(q);
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap || e.target.closest('.mm-x')) return this.close(null);
      const stn = e.target.closest('[data-stn]')?.dataset.stn;
      if (stn) this.select(stn);
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (act) this.act(act);
    });
    this.keyOff = g.input.onRawKey((e) => this.onKey(e));
    this.show();
    // Centre the scrollable map on where you are.
    const focus = STATIONS[this.selected ?? this.here ?? 'renminguangchang'];
    const mw = this.$('.mm-mapwrap');
    requestAnimationFrame(() => {
      const svg = mw.querySelector('svg');
      if (!svg || !focus) return;
      const k = svg.clientWidth / 1160;
      mw.scrollLeft = Math.max(0, (focus.x - 20) * k - mw.clientWidth / 2);
      mw.scrollTop = Math.max(0, (focus.y - 140) * k - mw.clientHeight / 2);
    });
  }

  exit() {
    this.keyOff?.();
    this.wrap.remove();
    this.game.sfx.phoneClose();
    this.game.input.reset();
    this.opts.onClose?.(this.result);
  }

  close(result) {
    this.result = result;
    if (this.game.router.top === this) this.game.router.pop();
  }

  update() {}

  // DOM-only scene: nothing to draw on the canvas (see SceneRouter.render).
  render() {}

  select(id) {
    const s = STATIONS[id];
    if (!s) return;
    this.game.sfx.menu();
    this.selected = id;
    this.game.speech.speak(s.zh, s.py);
    this.show();
  }

  canQuick() {
    const st = this.game.state;
    return Boolean(this.here && st.flags.transitCard && this.opts.mode !== 'phone');
  }

  act(a) {
    const id = this.selected;
    const st = this.game.state;
    if (a === 'cancel') return this.close(null);
    if (a === 'clear') {
      st.trip = null;
      this.game.hud.refresh();
      this.game.sfx.menu();
      return this.show();
    }
    if (!id || !isOpen(st, id) || id === this.here) {
      this.game.sfx.error();
      return;
    }
    if (a === 'plan') {
      if (this.opts.mode === 'phone') {
        st.trip = { dest: id };
        this.game.hud.refresh();
        this.game.bus.emit('toast', { icon: '🚇', text: `Trip planned: ${STATIONS[id].zh} (${STATIONS[id].en}). Enter any metro station.` });
      }
      return this.close({ dest: id, action: 'plan' });
    }
    if (a === 'quick' && this.canQuick()) return this.close({ dest: id, action: 'quick' });
  }

  onKey(e) {
    if (e.key === 'Escape' || e.key === 'Tab' || e.key.toLowerCase() === 'm') {
      this.close(null);
      return true;
    }
    const dests = this.dests;
    const n = e.key === '0' ? 10 : Number(e.key);
    if (n >= 1 && n <= dests.length) {
      this.select(dests[n - 1].id);
      return true;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      this.act('plan');
      return true;
    }
    if (e.key.toLowerCase() === 'q') {
      this.act('quick');
      return true;
    }
    return true; // swallow game keys while the map is open
  }

  // Rebuild the DOM (map + side panel).
  show() {
    this.renderMap();
    this.renderSide();
  }

  renderMap() {
    const st = this.game.state;
    this.$('.mm-mapwrap').innerHTML = networkSvg({ here: this.here, selected: this.selected, trip: st.trip?.dest });
  }

  renderSide() {
    const g = this.game;
    const st = g.state;
    this.$('.mm-card').innerHTML = st.flags.transitCard && st.card
      ? `💳 交通卡 <b>¥${st.card.balance}</b>`
      : st.flags.hasTicket && !st.flags.ticketUsed ? '🎫 单程票 Single ticket' : '';
    const H = this.here && STATIONS[this.here];
    this.$('.mm-now').innerHTML = H
      ? `<span class="mm-pin">📍</span> 现在 <b class="zh">${H.zh}</b> ${H.en}`
      : `<span class="mm-pin">📍</span> Not in a station — plan ahead, then walk into any metro entrance.`;
    this.$('.mm-dests').innerHTML = this.dests.map((s, i) => {
      const open = isOpen(st, s.id);
      const lines = s.lines.map((l) => `<i style="--c:${LINES[l].color}">${LINES[l].num}</i>`).join('');
      return `<button class="mm-dest ${s.id === this.selected ? 'on' : ''} ${open ? '' : 'locked'} ${s.id === this.here ? 'is-here' : ''}" data-stn="${s.id}">
        ${i < 10 ? `<kbd>${(i + 1) % 10}</kbd>` : '<kbd>·</kbd>'}<span class="mm-d-hz">${s.zh}</span><span class="mm-d-en">${s.en}</span><span class="mm-d-lines">${lines}</span>
        ${PEOPLE[s.id]?.when(st.flags) ? `<span class="mm-who">🏠 ${PEOPLE[s.id].tag}</span>` : ''}
        ${open ? '' : `<span class="mm-lock">🔒 ${unlockHint(s.id)}</span>`}${s.id === this.here ? '<span class="mm-lock">你在这儿</span>' : ''}
      </button>`;
    }).join('');
    const route = this.renderRoute();
    const id = this.selected;
    const open = id && isOpen(st, id) && id !== this.here;
    const actions = [];
    if (this.opts.mode === 'phone') {
      actions.push(`<button class="btn primary" data-act="plan" ${open ? '' : 'disabled'}>🚇 Plan this trip <kbd>Enter</kbd></button>`);
      if (st.trip) actions.push('<button class="btn ghost" data-act="clear">Clear trip</button>');
    } else {
      actions.push(`<button class="btn primary" data-act="plan" ${open && route ? '' : 'disabled'}>🚶 Walk & ride <kbd>Enter</kbd></button>`);
      if (this.canQuick()) actions.push(`<button class="btn ghost" data-act="quick" ${open && route ? '' : 'disabled'}>⏩ Quick trip <kbd>Q</kbd></button>`);
    }
    actions.push('<button class="btn ghost" data-act="cancel">Close <kbd>Esc</kbd></button>');
    this.$('.mm-actions').innerHTML = actions.join('');
  }

  renderRoute() {
    const box = this.$('.mm-route');
    const id = this.selected;
    const st = this.game.state;
    if (!id) {
      box.innerHTML = '<p class="mm-hint">Tap any station on the map (or a destination below) to plan a route. Every station has a street to explore.</p>';
      return null;
    }
    const S = STATIONS[id];
    if (!isOpen(st, id)) {
      box.innerHTML = `<p class="mm-hint">🔒 <b class="zh">${S.zh}</b> ${S.en} opens ${unlockHint(id)}.</p>`;
      return null;
    }
    if (!this.here) {
      box.innerHTML = `<p class="mm-hint">Destination: <b class="zh">${S.zh}</b> ${S.en}. The route is worked out from whichever station you enter.</p>`;
      return true;
    }
    if (id === this.here) {
      box.innerHTML = `<p class="mm-hint">You’re at <b class="zh">${S.zh}</b> already!</p>`;
      return null;
    }
    const r = findRoute(this.here, id);
    if (!r) {
      box.innerHTML = '<p class="mm-hint">No metro route found.</p>';
      return null;
    }
    const sum = routeSummary(r);
    const legs = r.legs.map((leg, i) => {
      const Ln = LINES[leg.line];
      const lt = legText(leg);
      return `${i ? `<div class="mm-xfer">换乘 Change at <b class="zh">${STATIONS[leg.from].zh}</b></div>` : ''}
        <div class="mm-leg" style="--c:${Ln.color}"><b>${Ln.num}</b><span><span class="zh">${lt.zh}</span><small>${lt.en} · ${leg.stops} stop${leg.stops === 1 ? '' : 's'} → ${STATIONS[leg.to].zh}</small></span></div>`;
    }).join('');
    box.innerHTML = `
      <div class="mm-r-head"><b class="zh">${STATIONS[this.here].zh}</b> → <b class="zh">${S.zh}</b></div>
      ${legs}
      <div class="mm-r-meta"><span>🚉 ${r.stops} stops</span><span>🔁 ${r.transfers} transfer${r.transfers === 1 ? '' : 's'}</span><span>⏱ ~${r.minutes} min</span><span>💴 ¥${fare(this.here, id)}</span></div>
      <p class="mm-r-zh zh" title="${sum.en}">${sum.zh}</p>`;
    return r;
  }
}
