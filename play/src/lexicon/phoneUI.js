// The wax tablet (Tab): Verba (the word list), the Trainer, Letters, Quests
// and Settings. A non-opaque scene, so the frozen world stays visible.
// (The file keeps Nǐ Hǎo's name: it was a smartphone there.)

import { UI_SIZES } from '../ui/uiScale.js';
import { hasCats, isGrown, coatOf, catPortrait, feedCats, petCat, shopItem, GROW_MINUTES } from '../story/cats.js';
import { LEVEL_LABEL } from './hskData.js';
import { STATUS, STATUS_LABEL } from './lexicon.js';
import { QUESTS, WHO, LEVELS, questOpen, questDone, questActive, currentStage, nextStageReady } from '../core/gameState.js';
import { startNextStage } from '../story/chapter.js';
import { TASK_LABELS } from '../dialogue/tasks/index.js';
import { renderHanzi, hideWordPopover } from '../dialogue/hanziText.js';
import { MASTERY_CLEAN_RUNS, WORLD_ZOOMS, DEFAULT_WORLD_ZOOM } from '../config.js';
import { Trainer } from './trainer.js';
import { networkSvg } from '../metro/metroMapUI.js';
import { tripGuidance } from '../metro/metroState.js';

const TABS = [
  { id: 'lexicon', icon: 'V', label: 'Verba' },
  { id: 'trainer', icon: 'E', label: 'Trainer' },
  { id: 'messages', icon: 'L', label: 'Letters' },
  { id: 'quests', icon: 'N', label: 'Quests' },
  { id: 'settings', icon: 'O', label: 'Settings' },
];

// Notes on your wax tablet from the story's people. Each entry: [la, '', en].
function messages(flags) {
  const avus = [];
  if (flags.arrived) avus.push(['Venī ad domum meam! Prope fontem habitō.', '', 'Come to my house! I live by the fountain.']);
  if (flags.metAvus && !flags.day2) avus.push(['Crās est fēstum Īsidis. Dormī bene!', '', 'Tomorrow is the festival of Isis. Sleep well!']);
  if (flags.robbed) avus.push(['Latrōnēs in Vesuviō habitant. Mīles nōn timet!', '', 'The robbers live on Vesuvius. A soldier is not afraid!']);
  const lucius = [];
  if (flags.metAvus) lucius.push(['Salvē! Crās in viā sum, cum sacerdōtibus Īsidis!', '', 'Hello! Tomorrow I’m in the street with the priests of Isis!']);
  if (flags.sawProcession && !flags.metMilo) lucius.push(['Venī ad domum Milōnis! Trāns viam est.', '', 'Come to Milo’s house! It’s across the street.']);
  if (flags.hilaria && !flags.sawOwl) lucius.push(['Statuam habeō! Hahae! Sed Pamphilē... venī vesperī.', '', 'I have a statue! Ha! But Pamphile… come in the evening.']);
  if (flags.sawOwl && !flags.luciusDonkey) lucius.push(['Crās avis erō!', '', 'Tomorrow I’ll be a bird!']);
  if (flags.luciusDonkey) lucius.push(['Ō!', '', '(The tablet just says “O!” in large, wobbly letters.)']);
  const photis = [];
  if (flags.metMilo) photis.push(['Lūcius stultus est, sed bonus.', '', 'Lucius is a fool, but a good one.']);
  if (flags.sawOwl && !flags.owlNext) photis.push(['Vesperī venī. Lūcius pyxidem habet!', '', 'Come in the evening. Lucius has the box!']);
  if (flags.knowsCure) photis.push(['Rosae! Rosās quaere!', '', 'Roses! Look for roses!']);
  return { avus, lucius, photis };
}

const CONTACTS = [
  { id: 'avus', zh: 'Avus', speaker: 'Avus' },
  { id: 'lucius', zh: 'Lūcius', speaker: 'Lūcius' },
  { id: 'photis', zh: 'Phōtis', speaker: 'Phōtis' },
];

function memoryNote(rec) {
  if (!rec.drill && !rec.miss) return 'not trained yet: try the Trainer';
  const ms = (rec.due ?? 0) - Date.now();
  if (ms <= 0) return 'due for review now';
  const mins = Math.round(ms / 60e3);
  if (mins < 60) return `next review in ${mins} min`;
  const hours = Math.round(mins / 60);
  return hours < 36 ? `next review in ${hours} h` : `next review in ${Math.round(hours / 24)} days`;
}

export class PhoneScene {
  constructor(game, tab) {
    this.game = game;
    this.opaque = false;
    this.tab = tab ?? (game.state.flags.readMessage ? 'lexicon' : 'messages');
    this.filter = { level: 'all', status: 'all', q: '' };
    this.detail = null;
  }

  enter() {
    const g = this.game;
    g.sfx.phoneOpen();
    g.hud.clearBadge();
    g.hud.prompt(null);
    const wrap = (this.wrap = document.createElement('div'));
    wrap.className = 'phone-wrap';
    wrap.innerHTML = `
      <div class="phone">
        <div class="phone-status"><span class="ph-time"></span><span class="ph-notch"></span><span>Tabella</span></div>
        <div class="phone-body"></div>
        <nav class="phone-tabs">${TABS.filter((t) => t.id !== 'cats' || hasCats(g.state)).map((t) => `<button data-tab="${t.id}"><span class="zh">${t.icon}</span>${t.label}${t.id === 'trainer' ? '<i class="tab-badge hidden"></i>' : ''}</button>`).join('')}</nav>
        <div class="phone-home" title="Close (Esc / Tab)"></div>
      </div>`;
    g.ui.appendChild(wrap);
    this.body = wrap.querySelector('.phone-body');
    wrap.querySelector('.ph-time').textContent = 'AD LXXIX';
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap || e.target.classList.contains('phone-home')) this.close();
      const tab = e.target.closest('[data-tab]')?.dataset.tab;
      if (tab) {
        this.tab = tab;
        this.detail = null;
        g.sfx.menu();
        this.show();
      }
    });
    this.trainer = new Trainer(g, this.body);
    this.keyOff = g.input.onRawKey((e) => {
      // An overlay opened from the phone (the metro map) owns the keys.
      if (g.router.top !== this) return false;
      // The trainer handles its own keys (answers, flip, Esc = back to its menu).
      if (this.tab === 'trainer' && e.target.tagName !== 'INPUT' && e.key !== 'Tab' && e.key.toLowerCase() !== 'm') {
        if (e.key === 'Escape' && this.trainer.view === 'home') {
          this.close();
          return true;
        }
        if (this.trainer.onKey(e)) return true;
      }
      if (e.key === 'Escape' || (e.key === 'Tab' && !e.shiftKey) || (e.key.toLowerCase() === 'm' && e.target.tagName !== 'INPUT')) {
        if (this.detail && e.key === 'Escape') {
          this.detail = null;
          this.show();
          return true;
        }
        this.close();
        return true;
      }
      if (e.target.tagName === 'INPUT') return false;
      return true; // phone swallows game keys
    });
    this.show();
  }

  exit() {
    this.keyOff?.();
    this.wrap.remove();
    hideWordPopover();
    this.game.sfx.phoneClose();
    this.game.input.reset();
    this.game.save();
  }

  close() {
    if (this.game.router.top === this) this.game.router.pop();
  }

  update() {}

  // Canvas pass from the scene router: the phone is pure DOM, nothing to draw.
  render() {}

  // Rebuild the DOM for the current tab.
  show() {
    this.wrap.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === this.tab));
    this.body.scrollTop = 0;
    const due = this.game.lexicon.dueWords().length;
    const badge = this.wrap.querySelector('.tab-badge');
    badge.textContent = due > 99 ? '99+' : due;
    badge.classList.toggle('hidden', !due);
    if (this.tab === 'lexicon') this.detail ? this.renderDetail() : this.renderLexicon();
    if (this.tab === 'trainer') this.trainer.render();
    if (this.tab === 'messages') this.renderMessages();
    if (this.tab === 'quests') this.renderQuests();
    if (this.tab === 'cats') this.renderCats();
    if (this.tab === 'metro') this.renderMetro();
    if (this.tab === 'settings') this.renderSettings();
  }

  // ------------------------------------------------------------- lexicon

  renderLexicon() {
    const g = this.game;
    const lex = g.lexicon;
    const c = lex.counts();
    const f = this.filter;
    const levels = [1, 0].map((L) => {
      const lv = c.levels[L] ?? { known: 0, total: 0 };
      return `<div class="lv"><span>${LEVEL_LABEL[L]}</span><div class="lv-bar"><i style="width:${(lv.known / Math.max(1, lv.total)) * 100}%"></i></div><small>${lv.known}/${lv.total}</small></div>`;
    }).join('');
    this.body.innerHTML = `
      <div class="app-head"><h3><span class="zh">Verba</span> Words</h3>
        <button class="chip ${g.state.settings.macrons !== false ? 'on' : ''}" data-act="pinyin" title="Show or hide macrons (M)">ā Macrons</button></div>
      <div class="lex-sum">
        <div class="st-discovered"><b>${c.discovered}</b>Discovered</div>
        <div class="st-practiced"><b>${c.practiced}</b>Practiced</div>
        <div class="st-mastered"><b>${c.mastered}</b>Mastered</div>
      </div>
      <div class="lv-list">${levels}</div>
      <input class="lex-search" type="search" placeholder="Search Latin (any form) or English" value="${f.q.replace(/"/g, '&quot;')}">
      <div class="chips">
        ${['all', 1, 0].map((L) => `<button class="chip ${String(f.level) === String(L) ? 'on' : ''}" data-level="${L}">${L === 'all' ? 'All' : LEVEL_LABEL[L]}</button>`).join('')}
      </div>
      <div class="chips">
        ${['all', ...STATUS.slice(1)].map((s) => `<button class="chip st-${s} ${f.status === s ? 'on' : ''}" data-status="${s}">${s === 'all' ? 'Any status' : STATUS_LABEL[s]}</button>`).join('')}
      </div>
      <div class="lex-list"></div>`;
    this.renderList();
    const input = this.body.querySelector('.lex-search');
    input.addEventListener('input', () => {
      f.q = input.value;
      this.renderList();
    });
    this.body.querySelectorAll('[data-level]').forEach((b) => b.addEventListener('click', () => { f.level = b.dataset.level; g.sfx.menu(); this.show(); }));
    this.body.querySelectorAll('[data-status]').forEach((b) => b.addEventListener('click', () => { f.status = b.dataset.status; g.sfx.menu(); this.show(); }));
    this.body.querySelector('[data-act="pinyin"]').addEventListener('click', () => { g.togglePinyin(); this.show(); });
  }

  renderList() {
    const g = this.game;
    const lex = g.lexicon;
    const list = this.body.querySelector('.lex-list');
    const words = lex.search(this.filter.q, this.filter);
    const hidden = lex.words.length - lex.known().length;
    if (!words.length) {
      list.innerHTML = `<div class="empty">${lex.known().length ? 'No words match.' : 'No words yet — read signs and talk to people!'}</div>`;
    } else {
      list.innerHTML = words.map((w) => {
        const st = lex.status(w.id);
        return `<button class="lex-row" data-word="${w.id}">
          <span class="lr-hz">${w.lemma}</span>
          <span class="lr-mid"><span class="lr-py">${w.dict}</span><span class="lr-en">${w.en}</span></span>
          <span class="lr-side"><span class="badge lvl-${w.level}">${LEVEL_LABEL[w.level]}</span><span class="dot st-${st}" title="${STATUS_LABEL[st]}"></span></span>
          <span class="lr-say" data-say="${w.id}" title="Play">🔊</span>
        </button>`;
      }).join('');
    }
    list.insertAdjacentHTML('beforeend', `<div class="lex-hidden">🔒 ${hidden} more words are waiting somewhere in Shanghai…</div>`);
    list.querySelectorAll('.lex-row').forEach((row) => row.addEventListener('click', (e) => {
      const id = row.dataset.word;
      const w = lex.get(id);
      if (e.target.closest('[data-say]')) {
        g.speech.speak(w.lemma);
        return;
      }
      g.sfx.menu();
      this.detail = id;
      this.show();
    }));
  }

  renderDetail() {
    const g = this.game;
    const lex = g.lexicon;
    const w = lex.get(this.detail);
    const st = lex.status(w.id);
    const rec = lex.record(w.id) ?? { seen: 0, used: 0, clean: 0 };
    const stepIdx = STATUS.indexOf(st);
    this.body.innerHTML = `
      <div class="app-head"><button class="chip" data-act="back">‹ Back</button><span class="badge lvl-${w.level}">${LEVEL_LABEL[w.level]}</span></div>
      <div class="wd">
        <div class="wd-hz">${w.lemma}</div>
        <div class="wd-py">${w.dict}</div>
        ${w.gl ? `<div class="wd-gl">${w.gl}</div>` : ''}
        <div class="wd-en">${w.en}</div>
        <button class="btn primary" data-act="say">🔊 Play</button>
      </div>
      <div class="wd-track">
        ${STATUS.slice(1).map((s, i) => `<div class="wd-step ${stepIdx >= i + 1 ? 'on' : ''} st-${s}"><i></i>${STATUS_LABEL[s]}</div>`).join('')}
      </div>
      <div class="wd-stats">Seen <b>${rec.seen}</b>× · Used in tasks <b>${rec.used}</b>× · Hint-free runs <b>${Math.min(rec.clean, MASTERY_CLEAN_RUNS)}/${MASTERY_CLEAN_RUNS}</b></div>
      <div class="wd-mem">Memory ${[0, 1, 2, 3, 4].map((i) => `<i class="${i < (rec.box ?? 0) ? 'on' : ''}"></i>`).join('')} <small>${memoryNote(rec)}</small></div>
      <p class="wd-how">${st === 'discovered' ? 'Use it correctly in a task to mark it <b>Practiced</b>.' : st === 'practiced' ? `Finish ${MASTERY_CLEAN_RUNS - Math.min(rec.clean, MASTERY_CLEAN_RUNS)} more task(s) using it <b>without hints</b> to master it.` : 'Perfectum! You’ve mastered this word.'}</p>
      ${w.example ? `<div class="wd-ex"><div class="wd-ex-hz"></div><div class="py">${w.example.py}</div><div class="wd-ex-en">${w.example.en}</div><button class="chip" data-act="ex">🔊</button></div>` : ''}`;
    if (w.example) renderHanzi(this.body.querySelector('.wd-ex-hz'), w.example.zh, g);
    this.body.querySelector('[data-act="back"]').addEventListener('click', () => { this.detail = null; this.show(); });
    this.body.querySelector('[data-act="say"]').addEventListener('click', () => g.speech.speak(w.lemma));
    this.body.querySelector('[data-act="ex"]')?.addEventListener('click', () => g.speech.speak(w.example.zh, w.example.py));
    g.speech.speak(w.lemma);
  }

  // ------------------------------------------------------------ messages

  renderMessages() {
    const g = this.game;
    const st = g.state;
    const all = messages(st.flags);
    const seen = (st.stats.msgSeen ??= {});
    const contacts = CONTACTS.filter((c) => all[c.id].length);
    // Open the chat with something new in it (else the last one viewed).
    const fresh = contacts.find((c) => all[c.id].length > (seen[c.id] ?? 0));
    if (!this.thread || !all[this.thread]?.length) this.thread = fresh?.id ?? 'avus';
    const C = CONTACTS.find((c) => c.id === this.thread);
    const list = all[C.id];
    seen[C.id] = list.length;
    this.body.innerHTML = `
      <div class="app-head"><h3><span class="zh">Epistulae</span> Letters</h3><button class="chip" data-act="en">EN</button></div>
      <div class="chips contacts">${contacts.map((c) => `<button class="chip ${c.id === C.id ? 'on' : ''}" data-thread="${c.id}">${WHO[c.id].icon} ${c.zh}${all[c.id].length > (seen[c.id] ?? 0) ? '<i class="dot"></i>' : ''}</button>`).join('')}</div>
      <div class="chat"></div>
      <div class="chat-actions"></div>`;
    const chat = this.body.querySelector('.chat');
    for (const [zh, py, en] of list) {
      const b = document.createElement('div');
      b.className = 'bubble';
      b.innerHTML = `<div class="b-hz"></div><div class="py">${py}</div><div class="b-en hidden">${en}</div><button class="b-say" title="Play">🔊</button>`;
      renderHanzi(b.querySelector('.b-hz'), zh, g);
      b.querySelector('.b-say').addEventListener('click', () => g.speech.speak(zh, py, { speaker: C.speaker }));
      chat.appendChild(b);
    }
    const actions = this.body.querySelector('.chat-actions');
    const world = g.world;
    const action = (label, fn) => {
      const btn = document.createElement('button');
      btn.className = 'btn primary';
      btn.innerHTML = label;
      btn.addEventListener('click', () => {
        this.close();
        world?.run((api) => fn(api, world));
      });
      actions.appendChild(btn);
    };
    if (C.id === 'avus' && nextStageReady(st)) {
      action(`▶ Start Stage ${nextStageReady(st)}`, (api, w) => startNextStage(api, w));
    }
    this.body.querySelectorAll('[data-thread]').forEach((b) => b.addEventListener('click', () => {
      this.thread = b.dataset.thread;
      g.sfx.menu();
      this.show();
    }));
    this.body.querySelector('[data-act="en"]').addEventListener('click', (e) => {
      e.currentTarget.classList.toggle('on');
      chat.querySelectorAll('.b-en').forEach((x) => x.classList.toggle('hidden'));
    });
    chat.lastElementChild?.scrollIntoView({ block: 'end' });
    if (!st.flags.readMessage) {
      st.flags.readMessage = true;
      g.hud.refresh();
    }
  }

  // -------------------------------------------------------------- quests

  renderQuests() {
    const s = this.game.state;
    const stage = currentStage(s);
    const levels = LEVELS.map((L) => {
      const qs = QUESTS.filter((q) => q.level === L);
      const done = qs.filter((q) => questDone(s, q)).length;
      if (L > stage) return `<div class="quest-level locked"><h4>Stage ${L} <small>${qs.length} quests · locked</small></h4></div>`;
      const items = qs.map((q) => {
        if (!questOpen(s, q)) return '<div class="quest locked"><h4>🔒 <small>A new quest will appear here…</small></h4></div>';
        const ok = questDone(s, q);
        return `<div class="quest ${ok ? 'done' : ''}">
          <h4>${ok ? '✅' : WHO[q.who].icon} ${q.title}${q.optional ? ' <small>optional</small>' : ''}</h4>
          <ol>${q.steps.map((st) => `<li class="${st.done(s) ? 'ok' : ''}">${st.text}</li>`).join('')}</ol>
        </div>`;
      }).join('');
      return `<div class="quest-level ${L === stage ? 'current' : ''}"><h4>Stage ${L} <small>${done}/${qs.length} quests</small></h4>${items}</div>`;
    }).reverse().join('');
    this.body.innerHTML = `
      <div class="app-head"><h3><span class="zh">Negōtia</span> Quests</h3></div>
      ${levels}
      <div class="quest-stats">${Object.entries(s.stats.tasks).map(([id, t]) => `<div>${TASK_LABELS[id] ?? id} · best ${'★'.repeat(t.best)}${'☆'.repeat(3 - t.best)} · ${t.wins}/${t.runs} cleared</div>`).join('')}</div>`;
  }

  // --------------------------------------------------------------- metro

  renderMetro() {
    const g = this.game;
    const s = g.state;
    const here = g.world?.map?.def.station ?? null;
    const guide = tripGuidance(s, here);
    this.body.innerHTML = `
      <div class="metro-app">
        <div class="app-head"><h3><span class="zh">地铁</span> Metro</h3></div>
        ${s.flags.transitCard && s.card
          ? `<div class="ma-card"><div><small>上海公共交通卡 · Transit card</small><b>¥${s.card.balance}</b></div><span class="ma-chip">💳</span></div>`
          : '<div class="ma-card"><div><small>No transit card yet</small><b>单程票</b></div><span class="ma-chip">🎫</span></div>'}
        ${s.flags.bikePass ? `<div class="ma-card bike"><div><small>骑行卡 · Shared-bike pass</small><b>${s.riding ? '骑行中 · riding' : '随便骑 · unlimited'}</b></div><span class="ma-chip">🚲</span></div>` : ''}
        <div class="ma-map">${networkSvg({ here, trip: s.trip?.dest })}</div>
        <div class="ma-trip">${guide
          ? `🚇 <span class="zh">${guide.zh}</span><br><small>${guide.en}</small>`
          : 'No trip planned. Plan one here, or at any station’s ticket machines.'}</div>
        <div class="ma-actions">
          <button class="btn primary" data-act="plan">🗺️ Plan a trip</button>
          ${s.trip ? '<button class="btn ghost" data-act="clear">Clear trip</button>' : ''}
        </div>
        <p class="ma-tip">Tip: 🚶 walk & ride for the full metro experience — tap in at the gates, follow the coloured floor lines, check the direction (往…方向) and listen for your stop. At any ticket machine you can also take a ⏩ quick trip.</p>
      </div>`;
    this.body.querySelector('[data-act="plan"]').addEventListener('click', () => {
      g.sfx.menu();
      g.world?.openMetroMap({ here, mode: 'phone' }).then(() => {
        if (g.router.top === this) this.show();
      });
    });
    this.body.querySelector('[data-act="clear"]')?.addEventListener('click', () => {
      s.trip = null;
      g.hud.refresh();
      this.show();
    });
  }

  // ------------------------------------------------------------ cats

  renderCats() {
    const g = this.game;
    const C = g.state.cats;
    if (!C) {
      this.tab = 'lexicon';
      return this.show();
    }
    const withYou = C.where === 'you';
    const bar = (label, zh, v, cls) => `<div class="cat-bar ${cls}"><span><b lang="zh">${zh}</b> ${label}</span><i><em style="width:${Math.round(v)}%"></em></i><small>${Math.round(v)}</small></div>`;
    const card = (cat, i) => {
      const grown = isGrown(cat);
      const coat = coatOf(cat);
      const hats = ['', ...C.hats];
      return `
        <div class="cat-card">
          <canvas width="48" height="44" data-portrait="${i}"></canvas>
          <div class="cat-info">
            <div class="cat-name"><b>${cat.name}</b><span lang="zh">${coat.zh}</span> · ${grown ? '大猫 grown-up' : `小猫 kitten · grows up in ${Math.max(1, Math.ceil(GROW_MINUTES - cat.age))} min of play`}</div>
            ${bar('Health', '健康', cat.health, cat.health < 30 ? 'low' : 'ok')}
            ${bar('Happiness', '开心', cat.happy, cat.happy < 30 ? 'low' : 'ok')}
            ${bar('Fullness', '饱', cat.full, cat.full < 25 ? 'low' : 'ok')}
            <div class="cat-row">
              <button class="chip" data-pet="${i}" ${withYou ? '' : 'disabled'}>🤚 摸摸 Pet</button>
              ${C.hats.length ? `<span class="cat-hats">${hats.map((h) => `<button class="chip ${cat.hat === (h || null) ? 'on' : ''}" data-hat="${h}" data-i="${i}">${h ? `${shopItem(h).icon} ${shopItem(h).en}` : 'No hat'}</button>`).join('')}</span>` : ''}
            </div>
          </div>
        </div>`;
    };
    this.body.innerHTML = `
      <div class="app-head"><h3><span class="zh">小猫</span> Your cats</h3><span class="cat-where">${withYou ? '🐾 跟着你 · with you' : '🏠 在爷爷家 · at 爷爷’s'}</span></div>
      <div class="cat-list">${C.list.map(card).join('')}</div>
      <div class="cat-feed">
        <button class="btn primary" data-act="feed" ${withYou ? '' : 'disabled'}>🍚 喂猫粮 Feed them</button>
        <span>猫粮 cat food: <b>${C.food}</b> meal${C.food === 1 ? '' : 's'} left${C.food <= 2 ? ' · more at the cat pop-up store' : ''}</span>
      </div>
      <p class="set-note">${withYou
        ? 'They follow you everywhere. Feed them when they’re hungry and pet them (here, or walk up to them and press A) to keep them happy. Busy day? Leave them in 爷爷’s cat basket (老西门, 108弄 5号).'
        : '爷爷 feeds them while they stay with him — but they miss you. Pick them up at his cat basket (老西门, 108弄 5号).'}</p>`;
    this.body.querySelectorAll('[data-portrait]').forEach((cv) => {
      const cat = C.list[cv.dataset.portrait];
      cv.getContext('2d').drawImage(catPortrait(cat.coat, isGrown(cat), cat.hat), 0, 0);
    });
    const say = (icon, text) => g.bus.emit('toast', { icon, text });
    this.body.querySelector('[data-act="feed"]').addEventListener('click', () => {
      const r = feedCats(g.state);
      if (r === 'nofood') say('🍚', 'No cat food left — buy a bag at the cat pop-up store (交通大学).');
      else if (r === 'ok') {
        g.sfx.coin();
        g.speech.speak('喵～', 'miāo');
        say('🐱', `${C.list.map((c) => c.name).join(' & ')}: 吃饱了！`);
      }
      this.renderCats();
    });
    this.body.querySelectorAll('[data-pet]').forEach((b) => b.addEventListener('click', () => {
      const cat = C.list[b.dataset.pet];
      if (petCat(g.state, cat)) {
        g.sfx.coin();
        g.speech.speak('喵～', 'miāo');
        say('♥', `${cat.name} purrs — 好开心！`);
      } else say('💤', `${cat.name} wants a little nap first.`);
      this.renderCats();
    }));
    this.body.querySelectorAll('[data-hat]').forEach((b) => b.addEventListener('click', () => {
      C.list[b.dataset.i].hat = b.dataset.hat || null;
      g.sfx.menu();
      this.renderCats();
    }));
  }

  // ------------------------------------------------------------ settings

  renderSettings() {
    const g = this.game;
    const s = g.state.settings;
    this.body.innerHTML = `
      <div class="app-head"><h3><span class="zh">Optiōnēs</span> Settings</h3></div>
      <label class="set-row"><span>Show macrons (long-vowel marks: ā ē ī ō ū)</span><input type="checkbox" data-set="macrons" ${s.macrons !== false ? 'checked' : ''}></label>
      <label class="set-row"><span>Speak word tiles when tapped</span><input type="checkbox" data-set="speakTiles" ${s.speakTiles ? 'checked' : ''}></label>
      <label class="set-row col"><span>Music <small>${Math.round(s.music * 100)}%</small></span><input type="range" min="0" max="1" step="0.05" data-set="music" value="${s.music}"></label>
      <label class="set-row col"><span>Sound effects <small>${Math.round(s.sfx * 100)}%</small></span><input type="range" min="0" max="1" step="0.05" data-set="sfx" value="${s.sfx}"></label>
      <label class="set-row col"><span>Voice speed <small>${s.voiceRate.toFixed(2)}×</small></span><input type="range" min="0.5" max="1.2" step="0.05" data-set="voiceRate" value="${s.voiceRate}"></label>
      <div class="set-row col"><span>World zoom <small>tile size on screen · − / + keys or pinch</small></span>
        <div class="chips">${WORLD_ZOOMS.map((z) => `<button class="chip ${s.zoom === z ? 'on' : ''}" data-zoom="${z}">${z === DEFAULT_WORLD_ZOOM ? `${z}× Pokémon` : `${z}×`}</button>`).join('')}</div></div>
      <div class="set-row col"><span>On-screen controls <small>joystick + A/B buttons</small></span>
        <div class="chips">${[['auto', 'Auto'], ['on', 'On'], ['off', 'Off']].map(([v, l]) => `<button class="chip ${(s.touch ?? 'auto') === v ? 'on' : ''}" data-touch="${v}">${l}</button>`).join('')}</div></div>
      <div class="set-row col"><span>Menu & text size <small>conversations, tablet, dialogue · Auto = small on phones</small></span>
        <div class="chips">${UI_SIZES.map(([v, l]) => `<button class="chip ${(s.uiSize ?? 'auto') === v ? 'on' : ''}" data-uisize="${v}">${l}</button>`).join('')}</div></div>
      <div class="set-voice">🗣️ Voice: ${g.speech.voiceName}<button class="chip" data-act="test">Test: Salvē!</button></div>
      ${g.speech.hasVoice ? '' : '<p class="set-note">No voice found. Listening steps will show their text instead. An Italian system voice can read the Latin aloud; recorded voices will replace it.</p>'}
      <div class="set-actions">
        <button class="btn ghost" data-act="export">⬇ Export save</button>
        <label class="btn ghost">⬆ Import save<input type="file" accept="application/json" hidden data-act="import"></label>
        <button class="btn danger" data-act="reset">Reset progress</button>
      </div>`;
    this.body.querySelectorAll('[data-set]').forEach((el) => {
      el.addEventListener(el.type === 'range' ? 'input' : 'change', () => {
        const key = el.dataset.set;
        s[key] = el.type === 'checkbox' ? el.checked : Number(el.value);
        g.applySettings();
        const small = el.closest('.set-row')?.querySelector('small');
        if (small) small.textContent = key === 'voiceRate' ? `${s[key].toFixed(2)}×` : `${Math.round(s[key] * 100)}%`;
        if (el.type === 'range' && key === 'sfx') g.sfx.menu();
      });
    });
    this.body.querySelector('[data-act="test"]').addEventListener('click', () => g.speech.speak('Salvē, amīce!'));
    this.body.querySelectorAll('[data-zoom]').forEach((b) => b.addEventListener('click', () => {
      s.zoom = Number(b.dataset.zoom);
      g.applySettings();
      g.sfx.menu();
      this.show();
    }));
    this.body.querySelectorAll('[data-uisize]').forEach((b) => b.addEventListener('click', () => {
      s.uiSize = b.dataset.uisize;
      g.applySettings();
      g.sfx.menu();
      this.show();
    }));
    this.body.querySelectorAll('[data-touch]').forEach((b) => b.addEventListener('click', () => {
      s.touch = b.dataset.touch;
      g.sfx.menu();
      this.show();
    }));
    this.body.querySelector('[data-act="export"]').addEventListener('click', () => { g.save(); g.saves.exportFile(g.state); });
    this.body.querySelector('[data-act="import"]').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const data = await g.saves.importFile(file);
        this.close();
        g.loadState(data);
      } catch (err) {
        g.bus.emit('toast', { icon: '⚠️', text: err.message });
      }
    });
    this.body.querySelector('[data-act="reset"]').addEventListener('click', (e) => {
      const b = e.currentTarget;
      if (!b.dataset.armed) {
        b.dataset.armed = '1';
        b.textContent = 'Click again to erase everything';
        return;
      }
      this.close();
      g.resetProgress();
    });
  }
}
