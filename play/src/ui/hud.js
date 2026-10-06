// Overworld HUD: location banner, objective, wallet, phone button, the
// contextual "Space · Talk to …" prompt, toasts, the metro ride bar,
// announcement subtitles and modals (touch controls: touchControls.js).

import { currentObjective } from '../core/gameState.js';
import { renderHanzi } from '../dialogue/hanziText.js';
import { tripGuidance } from '../metro/metroState.js';

const STAGES = {
  1: {
    title: '第一关完成！',
    sub: 'HSK 1 complete · 陆家嘴 · 江苏路 · 浦东机场 · 老西门',
    blurb: 'You rode Line 2 across the river, met 小李 and walked him home, talked your way past a 保安, had dumplings with 李妈妈, picked 丽丽 up at the airport and listened to 爷爷’s stories of old Shanghai — all in Mandarin. 太好了！',
    next: '<b>Stage 2 · 法租界 French Concession</b> — directions, ordering lunch, basketball in the park, finding 丽丽 when she’s lost and buying medicine for 爷爷 (HSK 2).',
    buttons: [{ label: 'Start Stage 2 ▶', value: 'next', primary: true }, { label: 'Keep exploring', value: 'stay' }],
  },
  2: {
    title: '第二关完成！',
    sub: 'HSK 2 complete · 新天地 · 复兴公园 · 上海图书馆 · 老西门',
    blurb: 'You asked for directions, ordered lunch from a Chinese menu, shot hoops in Fuxing Park, guided a lost 丽丽 by phone and explained 爷爷’s cold at the pharmacy — 一天三次，每次两片. 很棒！',
    next: '<b>Stage 3 · 静安 & 外滩 Jing’an & the Bund</b> — metro transfers, 比 and 虽然…但是, a lost phone, 爷爷’s old photo of the Bund and renting a room for 丽丽 (HSK 3).',
    buttons: [{ label: 'Start Stage 3 ▶', value: 'next', primary: true }, { label: 'Keep exploring', value: 'stay' }],
  },
  3: {
    title: '第三关完成！',
    sub: 'HSK 3 complete · 静安寺 · 豫园 · 外滩 · 交通大学',
    blurb: 'You planned a transfer, compared dumplings with 比, tracked down a lost phone, stood on the Bund with 爷爷 comparing 1960 with today, and negotiated a flat for 丽丽 — real problems, solved in Mandarin. 太棒了！',
    next: '<b>Stage 4 · 浦东 & 机场 Pudong & the Airport</b> — your last day: breakfast with 爷爷, the Shanghai Tower, the Maglev, checking in and saying goodbye (HSK 3–4).',
    buttons: [{ label: 'Start Stage 4 ▶', value: 'next', primary: true }, { label: 'Keep exploring', value: 'stay' }],
  },
  4: {
    title: '全部完成！',
    sub: 'Stage 4 complete · 上海中心 → 磁悬浮 → 浦东机场',
    blurb: 'Breakfast with 爷爷, tickets to the 118th floor, a Maglev at 300 km/h, an overweight suitcase, a gate change announced only in Mandarin — and goodbyes to 小李 and 丽丽. 一路平安！',
    next: '🎉 <b>You’ve finished Nǐ Hǎo, Shanghai!</b> Come back any time: ride the metro to every station, replay tasks without hints, and use the phone’s <b>练 Trainer</b> to master every word.',
    buttons: [{ label: 'Keep exploring Shanghai ▶', value: 'stay', primary: true }],
  },
};

export class Hud {
  constructor(game, parent) {
    this.game = game;
    const el = (this.el = document.createElement('div'));
    el.className = 'hud hidden';
    el.innerHTML = `
      <div class="hud-tl">
        <div class="hud-loc"><span class="zh"></span><span class="py"></span><span class="en"></span></div>
        <div class="hud-obj"><span class="hud-obj-ic">🎯</span><span class="hud-obj-t"></span></div>
        <div class="hud-trip hidden"><span class="hud-trip-ic">🚇</span><span class="hud-trip-t"><span class="zh"></span><small></small></span></div>
      </div>
      <div class="hud-tr">
        <button class="hud-bike hidden" title="Shared bike — get on / park (B)">🚲<kbd>B</kbd></button>
        <div class="hud-card hidden" title="交通卡 transit card balance">💳<b>0</b></div>
        <div class="hud-money">¥<b>0</b></div>
        <button class="hud-phone" title="Phone (Tab / M)">📱<span class="hud-badge hidden">0</span><kbd>Tab</kbd></button>
      </div>
      <div class="hud-prompt hidden"><kbd data-touch="A">Space</kbd><span></span></div>
      <div class="hud-help">Move <kbd>WASD</kbd>/<kbd>←↑→↓</kbd> · Run <kbd>Shift</kbd> · Talk <kbd>Space</kbd> · Phone <kbd>Tab</kbd> · Pinyin <kbd>P</kbd></div>
      <div class="hud-led hidden" aria-live="polite">
        <div class="led-top"><b class="led-num"></b><span class="led-toward"></span><span class="led-ff"><kbd data-touch="B">Shift</kbd> ⏩ fast-forward</span></div>
        <div class="led-main"><span class="led-phase"></span><span class="led-hz"></span><span class="led-sub"><span class="led-py py"></span><span class="led-en"></span></span></div>
        <div class="led-meta"><span class="led-xfer"></span><span class="led-door"></span><span class="led-dest"></span></div>
        <div class="led-strip"></div>
      </div>
      <div class="hud-announce hidden"><div class="ann-tag">📢 广播</div><div class="ann-hz"></div><div class="ann-py py"></div><div class="ann-en"></div></div>`;
    parent.appendChild(el);
    this.toasts = document.createElement('div');
    this.toasts.className = 'toasts';
    parent.appendChild(this.toasts);
    this.$ = (s) => el.querySelector(s);
    this.$('.hud-phone').addEventListener('click', () => game.world?.openPhone());
    this.$('.hud-bike').addEventListener('click', () => game.world?.toggleBike());
    this.newWords = 0;
    this.visible = false;

    game.bus.on('lexicon:discovered', ({ ids }) => {
      this.newWords += ids.length;
      this.updateBadge();
      if (!this.visible) return;
      const words = ids.map((id) => game.lexicon.get(id));
      if (words.length === 1) {
        const w = words[0];
        this.toast({ icon: '📖', text: `New word · <b class="zh">${w.hanzi}</b> ${w.pinyin} — ${w.en}`, html: true });
      } else {
        this.toast({ icon: '📖', text: `+${words.length} new words · <b class="zh">${words.map((w) => w.hanzi).join(' · ')}</b>`, html: true });
      }
      game.sfx.discover();
    });
    game.bus.on('lexicon:mastered', ({ ids }) => {
      const words = ids.map((id) => game.lexicon.get(id).hanzi).join(' · ');
      this.toast({ icon: '★', text: `Mastered · <b class="zh">${words}</b>`, html: true, kind: 'gold' });
      setTimeout(() => game.sfx.mastered(), 400);
    });
    game.bus.on('toast', (t) => this.toast(t));
    game.bus.on('money:changed', () => this.refresh());

  }

  setVisible(v) {
    this.visible = v;
    this.el.classList.toggle('hidden', !v);
    if (v) this.refresh();
  }

  refresh() {
    const s = this.game.state;
    this.$('.hud-money b').textContent = s.money;
    this.$('.hud-obj-t').textContent = currentObjective(s);
    const bike = this.$('.hud-bike');
    bike.classList.toggle('hidden', !s.flags.bikePass);
    bike.classList.toggle('on', Boolean(s.riding));
    bike.classList.toggle('off', Boolean(this.game.world && !this.game.world.bikeAllowed?.()));
    const card = this.$('.hud-card');
    card.classList.toggle('hidden', !(s.flags.transitCard && s.card));
    if (s.card) {
      card.querySelector('b').textContent = `¥${s.card.balance}`;
      card.classList.toggle('neg', s.card.balance < 0);
    }
    // Metro trip guidance (hidden while riding — the LED board takes over).
    const here = this.game.world?.map?.def.station ?? null;
    const guide = s.ride ? null : tripGuidance(s, here);
    const trip = this.$('.hud-trip');
    trip.classList.toggle('hidden', !guide);
    if (guide) {
      trip.querySelector('.zh').textContent = guide.zh;
      trip.querySelector('small').textContent = guide.en;
    }
    this.updateBadge();
  }

  updateBadge() {
    const b = this.$('.hud-badge');
    b.textContent = this.newWords > 99 ? '99+' : this.newWords;
    b.classList.toggle('hidden', this.newWords === 0);
  }

  clearBadge() {
    this.newWords = 0;
    this.updateBadge();
  }

  banner(name) {
    const loc = this.$('.hud-loc');
    loc.querySelector('.zh').textContent = name.zh;
    loc.querySelector('.py').textContent = name.py;
    loc.querySelector('.en').textContent = name.en;
    loc.classList.remove('show');
    void loc.offsetWidth;
    loc.classList.add('show');
    clearTimeout(this.bannerT);
    this.bannerT = setTimeout(() => loc.classList.remove('show'), 3200);
  }

  prompt(text) {
    if (text === this.lastPrompt) return;
    this.lastPrompt = text;
    const p = this.$('.hud-prompt');
    p.classList.toggle('hidden', !text);
    if (text) p.querySelector('span').textContent = text;
  }

  // Toasts wait while a dialogue, conversation or the tablet covers the
  // screen, so they never sit on top of text you're reading.
  toast(opts) {
    this.pending ??= [];
    this.pending.push(opts);
    if (this.pending.length > 3) this.pending.shift();
    this.flushToasts();
  }

  flushToasts() {
    const g = this.game;
    const busy = (g.world && g.router.top !== g.world) || g.world?.dialog?.active;
    if (busy) {
      clearTimeout(this.toastWait);
      this.toastWait = setTimeout(() => this.flushToasts(), 400);
      return;
    }
    while (this.pending?.length) this.showToast(this.pending.shift());
  }

  showToast({ icon = '💬', text, html = false, kind = '' }) {
    const t = document.createElement('div');
    t.className = `toast ${kind}`;
    const ic = document.createElement('span');
    ic.className = 'toast-ic';
    ic.textContent = icon;
    const body = document.createElement('span');
    if (html) body.innerHTML = text;
    else body.textContent = text;
    t.append(ic, body);
    this.toasts.appendChild(t);
    while (this.toasts.children.length > 3) this.toasts.firstChild.remove();
    setTimeout(() => t.classList.add('out'), 3000);
    setTimeout(() => t.remove(), 3500);
  }

  // In-car LED passenger information display (null hides it).
  metroBoard(info) {
    const b = this.$('.hud-led');
    this.el.classList.toggle('riding', Boolean(info));
    if (!info) {
      b.classList.add('hidden');
      this.refresh();
      return;
    }
    b.classList.remove('hidden');
    b.style.setProperty('--line', info.line.color);
    b.querySelector('.led-num').textContent = info.line.num;
    b.querySelector('.led-toward').innerHTML = `往 <span class="zh">${info.toward.zh}</span> <small>to ${info.toward.en}</small>`;
    const phase = { next: ['下一站', 'Next station'], arriving: ['即将到达', 'Arriving at'], here: ['本站', 'This station'] }[info.phase];
    b.querySelector('.led-phase').innerHTML = `${phase[0]}<small>${phase[1]}</small>`;
    b.querySelector('.led-hz').textContent = info.station.zh;
    b.querySelector('.led-py').textContent = info.station.py;
    b.querySelector('.led-en').textContent = info.station.en;
    b.querySelector('.led-xfer').innerHTML = info.transfers.length
      ? `换乘 ${info.transfers.map((l) => `<i style="--c:${l.color}">${l.num}</i>`).join('')}`
      : '';
    b.querySelector('.led-door').textContent = info.phase === 'next' ? '' : `${info.side.zh}侧开门 · doors ${info.side.en}`;
    b.querySelector('.led-dest').innerHTML = info.dest.id === info.station.id && info.phase !== 'next'
      ? '🎯 <b>你的目的地</b> · your stop'
      : `🎯 ${info.dest.zh} · ${info.stopsLeft} stop${info.stopsLeft === 1 ? '' : 's'}`;
    b.querySelector('.led-strip').innerHTML = info.upcoming.map((st, i) => `
      <span class="led-stn ${i === 0 ? 'cur' : ''} ${st.id === info.dest.id ? 'dest' : ''}"><i></i><em>${st.zh}</em></span>`).join('');
    b.classList.toggle('ff', Boolean(info.ff));
  }

  metroBoardFF(on) {
    this.$('.hud-led').classList.toggle('ff', on);
  }

  announce(line) {
    const a = this.$('.hud-announce');
    renderHanzi(a.querySelector('.ann-hz'), line.zh, this.game);
    a.querySelector('.ann-py').textContent = line.py;
    a.querySelector('.ann-en').textContent = line.en;
    a.classList.remove('hidden');
    this.game.speech.speak(line.zh, line.py, { speaker: line.speaker ?? '广播' });
    clearTimeout(this.annT);
    this.annT = setTimeout(() => a.classList.add('hidden'), 5200);
  }

  modal({ title, body, buttons }) {
    return new Promise((resolve) => {
      const m = document.createElement('div');
      m.className = 'modal-wrap';
      m.innerHTML = `<div class="modal"><h2>${title}</h2><div class="modal-body">${body}</div><div class="modal-actions"></div></div>`;
      const actions = m.querySelector('.modal-actions');
      const close = (v) => {
        offKey();
        m.remove();
        resolve(v);
      };
      buttons.forEach((b, i) => {
        const btn = document.createElement('button');
        btn.className = `btn ${b.primary ? 'primary' : 'ghost'}`;
        btn.innerHTML = b.label;
        btn.addEventListener('click', () => close(b.value ?? i));
        actions.appendChild(btn);
      });
      const offKey = this.game.input.onRawKey((e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          const primary = buttons.find((b) => b.primary) ?? buttons[0];
          const pick = e.key === 'Escape' ? buttons.find((b) => !b.primary) ?? primary : primary;
          close(pick.value ?? buttons.indexOf(pick));
          return true;
        }
        return true;
      });
      this.game.ui.appendChild(m);
    });
  }

  // Stage results screen. Resolves with the chosen button's value
  // ('next' to continue to the next stage, 'stay' to keep exploring).
  async stageComplete(stage = 1) {
    const g = this.game;
    const c = g.lexicon.counts();
    const mins = Math.max(1, Math.round(g.state.stats.playTime / 60));
    const stars = Object.values(g.state.stats.tasks).reduce((s, t) => s + (t.best ?? 0), 0);
    const lv = (L) => c.levels[L] ?? { known: 0, total: 0 };
    const S = STAGES[stage];
    g.sfx.fanfare();
    g.music.play('title');
    const choice = await this.modal({
      title: `${S.title}<small>${S.sub}</small>`,
      body: `
        <div class="sc-stats">
          <div><b>${c.known}</b><span>words found</span></div>
          <div><b>${c.practiced + c.mastered}</b><span>practiced</span></div>
          <div><b>${c.mastered}</b><span>mastered</span></div>
          <div><b>${stars}</b><span>task stars</span></div>
          <div><b>${mins}′</b><span>play time</span></div>
        </div>
        <p class="sc-levels">HSK 1 <b>${lv(1).known}/${lv(1).total}</b> · HSK 2 <b>${lv(2).known}/${lv(2).total}</b> · HSK 3 <b>${lv(3).known}/${lv(3).total}</b> · HSK 4 <b>${lv(4).known}/${lv(4).total}</b></p>
        <p>${S.blurb}</p>
        <p class="sc-next">${S.next}</p>
        <p class="sc-tip">Tip: replay tasks without hints to push words to <b>Mastered</b>.</p>`,
      buttons: S.buttons,
    });
    g.music.play(g.world?.map.def.music ?? 'lujiazui');
    return choice;
  }

  // Lift ride overlay: a floor counter racing from `from` to `to`; `mid`
  // runs once the screen is covered (swap maps behind it).
  lift({ from, to }, mid) {
    return new Promise((resolve) => {
      const g = this.game;
      const el = document.createElement('div');
      el.className = 'lift-card';
      el.innerHTML = `<div class="lift-inner"><div class="lift-dir">${to > from ? '▲' : '▼'}</div><div class="lift-floor"><b>${from}</b><small>层 F</small></div><div class="lift-speed">18 米/秒 · 18 m/s</div><div class="lift-note"></div></div>`;
      g.ui.appendChild(el);
      g.sfx.startRumble();
      const $f = el.querySelector('b');
      const $n = el.querySelector('.lift-note');
      const dur = 4200;
      const t0 = performance.now();
      let swapped = false;
      const tick = setInterval(() => {
        const k = Math.min(1, (performance.now() - t0) / dur);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        $f.textContent = Math.round(from + (to - from) * e);
        g.sfx.setRumble(Math.sin(k * Math.PI) * 0.8);
        if (k > 0.45 && !$n.textContent) $n.textContent = to > from ? '耳朵……你的耳朵有点儿不舒服。 Your ears pop!' : '下降中…… Going down…';
        if (!swapped && k > 0.15) {
          swapped = true;
          try { mid?.(); } catch (err) { console.error('[lift]', err); }
        }
        if (k >= 1) {
          clearInterval(tick);
          g.sfx.stopRumble();
          g.sfx.arrivalChime();
          setTimeout(() => el.classList.add('out'), 500);
          setTimeout(() => {
            el.remove();
            resolve();
          }, 1000);
        }
      }, 40);
    });
  }

  // Maglev speed display (km/h); null hides it.
  speedo(kmh) {
    let el = this.$('.hud-speedo');
    if (!el) {
      el = document.createElement('div');
      el.className = 'hud-speedo hidden';
      el.innerHTML = '<div class="sp-tag">磁浮 · 当前速度 Current speed</div><div class="sp-num"><b>0</b><small>km/h</small></div><div class="sp-bar"><i></i></div>';
      this.el.appendChild(el);
    }
    const off = kmh === null || kmh === undefined;
    el.classList.toggle('hidden', off);
    this.el.classList.toggle('riding', !off);
    if (off) return;
    el.querySelector('b').textContent = Math.round(kmh);
    el.querySelector('i').style.width = `${Math.min(100, (kmh / 431) * 100)}%`;
    el.classList.toggle('top', kmh >= 299);
  }

  // Full-screen title card (e.g. "第二天 · The next day"). `mid` runs while
  // the screen is fully covered, so maps can be swapped behind it.
  card({ title, sub = '', stage = '' }, mid) {
    return new Promise((resolve) => {
      const el = document.createElement('div');
      el.className = 'day-card';
      el.innerHTML = `<div class="dc-inner"><div class="dc-title">${title}</div><div class="dc-sub">${sub}</div>${stage ? `<div class="dc-stage">${stage}</div>` : ''}</div>`;
      this.game.ui.appendChild(el);
      this.game.sfx.arrivalChime();
      setTimeout(() => {
        try {
          mid?.();
        } catch (err) {
          console.error('[card]', err);
        }
      }, 400);
      setTimeout(() => el.classList.add('out'), 2600);
      setTimeout(() => {
        el.remove();
        resolve();
      }, 3200);
    });
  }

}
