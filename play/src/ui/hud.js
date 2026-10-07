// Overworld HUD: location banner, objective, wallet, phone button, the
// contextual "Space · Talk to …" prompt, toasts, the town crier,
// announcement subtitles and modals (touch controls: touchControls.js).

import { currentObjective } from '../core/gameState.js';
import { roman } from '../lexicon/latin.js';
import { renderHanzi } from '../dialogue/hanziText.js';
import { rec, sync } from '../core/transcript.js';

const STAGES = {
  1: {
    title: 'Gradus prīmus perfectus!',
    sub: 'Stage I complete · the harbour · the main street · the Forum · Milo’s house',
    blurb: 'You stepped off the boat, found your grandfather, bought a lamp at Isis’s festival, talked your way past a miser, defended Lucius at the Hilaria and watched a witch turn into an owl, all in Latin. Then Lucius tried the wrong box. Bene fēcistī!',
    next: '<b>Stage II · Aestās</b>: up Vesuvius after the robbers, a kidnapped bride, an auction, fake priests and a bakery mill.',
    buttons: [{ label: 'Start Stage II ▶', value: 'next', primary: true }, { label: 'Keep exploring Pompeii', value: 'stay' }],
  },
  2: {
    title: 'Gradus secundus perfectus!',
    sub: 'Stage II complete · Vesuvius · the robbers’ cave · the Forum · Sabinus’s mill',
    blurb: 'You climbed Spartacus’s mountain, drugged a cave full of robbers, witnessed a wedding, bid at an auction, caught a fake oracle red-handed, earned your money the way Vespasian did, and heard that the emperor is dead. Then a Greek gardener walked off with Lucius. Optimē!',
    next: '<b>Stage III · Autumnus</b> (not built yet): a marine, the fleet at Misenum, Pliny the Elder, a duel for a donkey, and roses from Paestum.',
    buttons: [{ label: 'Keep exploring Pompeii ▶', value: 'stay', primary: true }],
  },
};
const ROMAN = ['', 'I', 'II', 'III', 'IV'];

export class Hud {
  constructor(game, parent) {
    this.game = game;
    const el = (this.el = document.createElement('div'));
    el.className = 'hud hidden';
    el.innerHTML = `
      <div class="hud-tl">
        <div class="hud-loc"><span class="zh"></span><span class="py"></span><span class="en"></span></div>
        <div class="hud-obj"><span class="hud-obj-ic">🎯</span><span class="hud-obj-t"></span></div>
      </div>
      <div class="hud-tr">
                <div class="hud-money" title="Purse, in asses">🪙<b>0</b></div>
        <button class="hud-phone" title="Wax tablet (Tab)">📜<span class="hud-badge hidden">0</span><kbd>Tab</kbd></button>
      </div>
      <div class="hud-prompt hidden"><kbd data-touch="A">Space</kbd><span></span></div>
      <div class="hud-help">Move <kbd>WASD</kbd>/<kbd>←↑→↓</kbd> · Run <kbd>Shift</kbd> · Talk <kbd>Space</kbd> · Tablet <kbd>Tab</kbd> · Macrons <kbd>M</kbd></div>
      <div class="hud-announce hidden"><div class="ann-tag">📢 Praecō</div><div class="ann-hz"></div><div class="ann-py py"></div><div class="ann-en"></div></div>`;
    parent.appendChild(el);
    this.toasts = document.createElement('div');
    this.toasts.className = 'toasts';
    parent.appendChild(this.toasts);
    this.$ = (s) => el.querySelector(s);
    this.$('.hud-phone').addEventListener('click', () => game.world?.openPhone());
    this.newWords = 0;
    this.visible = false;

    game.bus.on('lexicon:discovered', ({ ids }) => {
      this.newWords += ids.length;
      this.updateBadge();
      if (!this.visible) return;
      const words = ids.map((id) => game.lexicon.get(id));
      if (words.length === 1) {
        const w = words[0];
        this.toast({ icon: '📖', text: `New word · <b class="zh">${w.dict}</b> — ${w.en}`, html: true });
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
    this.$('.hud-money b').textContent = `${roman(s.money) || 0} assēs`;
    this.$('.hud-obj-t').textContent = currentObjective(s);
    sync();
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
    rec({ type: 'toast', text: opts.text });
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
  announce(line) {
    const a = this.$('.hud-announce');
    renderHanzi(a.querySelector('.ann-hz'), line.zh, this.game);
    a.querySelector('.ann-py').textContent = line.py;
    a.querySelector('.ann-en').textContent = line.en;
    a.classList.remove('hidden');
    this.game.speech.speak(line.zh, line.py, { speaker: line.speaker ?? 'Praecō' });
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
        <p class="sc-levels">Gradus ${ROMAN[stage]} words <b>${lv(stage).known}/${lv(stage).total}</b> · names and places <b>${lv(0).known}/${lv(0).total}</b></p>
        <p>${S.blurb}</p>
        <p class="sc-next">${S.next}</p>
        <p class="sc-tip">Tip: replay tasks without hints to push words to <b>Mastered</b>.</p>`,
      buttons: S.buttons,
    });
    g.music.play(g.world?.map.def.music ?? 'lujiazui');
    return choice;
  }

  // the screen is fully covered, so maps can be swapped behind it.
  card({ title, sub = '', stage = '' }, mid) {
    rec({ type: 'transition', kind: 'card', title, sub });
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
