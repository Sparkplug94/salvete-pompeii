// Pokémon-style "task encounter": the NPC portrait on a platform, a Patience
// meter instead of HP, a Confidence meter for you, and a bottom panel with
// the Hanzi display box and the current interaction step.

import { StateMachine } from '../core/stateMachine.js';
import { parseTask, line } from './dialogueTree.js';
import { playerName } from '../story/profile.js';
import { visualRect } from '../ui/uiScale.js';
import { renderHanzi, hideWordPopover } from './hanziText.js';
import { createStep, asses } from './steps.js';
import { showLatin } from './hanziText.js';
import { drawRomanBackdrop, ROMAN_PLATFORM } from './romanBackdrops.js';
import { CHARACTERS } from '../assets/spriteGen.js';
import { portrait } from '../assets/portraits.js';
import { bubbleSprite } from '../assets/propArt.js';
import { P } from '../assets/palette.js';
import { PATIENCE_MAX, PATIENCE_PENALTY, CONFIDENCE_GAIN, MASTERY_CLEAN_RUNS } from '../config.js';
import { STATUS_LABEL } from '../lexicon/lexicon.js';

const DEFAULT_REACT = line(['Hmm… nōn rēctē.', 'Hmm… that’s not right.']);
const HZ_RATE = 42; // Latin letters per second (Nǐ Hǎo typed 14 hanzi/s)

export class EncounterScene {
  constructor(game, taskDef, onEnd) {
    this.game = game;
    this.def = taskDef;
    this.onEnd = onEnd;
    this.opaque = true;
  }

  // ------------------------------------------------------------ lifecycle

  enter() {
    const g = this.game;
    this.task = parseTask(this.def, g.lexicon);
    this.npcSpec = CHARACTERS[this.task.npc];
    this.meSpec = CHARACTERS.player;
    this.time = 0;
    this.alive = true;
    this.buildDom();
    this.reset();
    this.keyOff = g.input.onRawKey((e) => this.onKey(e));
    this.busOff = g.bus.on('lexicon:status', ({ id, to }) => this.changes?.set(id, to));
    this.lookOff = g.bus.on('lexicon:lookup', ({ id }) => this.lookedUp?.add(id));
    g.music.play('encounter');
    g.hud.setVisible(false);
    this.fsm = new StateMachine(this, {
      intro: {
        update(dt, t) {
          if (t > 0.8) this.fsm.go('node', this.task.start);
        },
      },
      node: {
        enter(_, id) {
          this.showNode(id);
        },
      },
      result: {
        enter(_, success) {
          this.showResult(success);
        },
      },
      done: {},
    }, 'intro');
    this.emote('!');
  }

  reset() {
    this.patience = PATIENCE_MAX;
    this.shownPatience = PATIENCE_MAX;
    this.confidence = 0;
    this.shownConf = 0;
    this.hints = 0;
    this.mistakes = 0;
    this.used = new Set(); // words answered right (→ Practiced)
    this.cleanUsed = new Set(); // words answered right on the first try (→ clean credit)
    this.lookedUp = new Set(); // words whose English was looked up this run
    this.nodeMissed = false;
    this.changes = new Map();
    this.mood = 'neutral';
    this.baseMood = 'neutral';
    this.moodUntil = Infinity;
    this.shake = 0;
    this.hop = 0;
    this.locked = false;
    this.translated = false;
    this.timers = [];
    this.root.querySelector('.enc-result')?.remove();
    this.panel.classList.remove('is-result');
  }

  exit() {
    this.alive = false;
    this.root.remove();
    this.keyOff?.();
    this.busOff?.();
    this.lookOff?.();
    hideWordPopover();
    this.game.hud.setVisible(true);
  }

  // ------------------------------------------------------------------ DOM

  buildDom() {
    const t = this.task;
    const root = (this.root = document.createElement('div'));
    root.className = 'enc';
    root.innerHTML = `
      <div class="enc-plate npc">
        <div class="plate-name"><span class="zh">${t.npcName.zh}</span><span class="role">${t.npcName.en}</span></div>
        <div class="meter"><label>PATIENCE</label><div class="bar"><i></i></div><span class="meter-num"></span></div>
      </div>
      <div class="enc-plate me">
        <div class="plate-name"><span class="zh">Tū</span><span class="role">${playerName(this.game.state)} · ${t.title}</span></div>
        <div class="meter"><label>CONFIDENCE</label><div class="bar conf"><i></i></div></div>
        <div class="plate-wallet"></div>
      </div>
      <div class="enc-panel">
        <div class="enc-line">
          <div class="enc-speaker"></div>
          <div class="enc-hz"></div>
          <div class="enc-py py"></div>
          <div class="enc-en"></div>
        </div>
        <div class="enc-me hidden"><span class="enc-me-tag">Tū</span><span class="enc-me-hz"></span><span class="enc-me-py py"></span></div>
        <div class="enc-task"></div>
        <div class="enc-step"></div>
        <div class="enc-cmds">
          <button data-cmd="listen" title="Replay audio (L)">🔊 Listen <kbd>L</kbd></button>
          <button data-cmd="translate" title="Show the English translation (counts as a hint)">EN Translate <kbd>T</kbd></button>
          <button data-cmd="hint" title="Get help with this step (counts as a hint)">💡 Hint <kbd>H</kbd></button>
          <button data-cmd="pinyin" title="Show/hide long-vowel marks (M)">ā Macrons <kbd>M</kbd></button>
          <button data-cmd="leave" title="Leave the conversation (Esc)">Leave <kbd>Esc</kbd></button>
        </div>
      </div>`;
    this.game.ui.appendChild(root);
    const $ = (s) => root.querySelector(s);
    this.panel = $('.enc-panel');
    this.$hz = $('.enc-hz');
    this.$py = $('.enc-py');
    this.$en = $('.enc-en');
    this.$speaker = $('.enc-speaker');
    this.$task = $('.enc-task');
    this.$step = $('.enc-step');
    this.$me = $('.enc-me');
    this.$patBar = $('.npc .bar i');
    this.$patNum = $('.npc .meter-num');
    this.$confBar = $('.me .bar i');
    this.$wallet = $('.plate-wallet');
    root.querySelector('.enc-cmds').addEventListener('click', (e) => {
      const cmd = e.target.closest('[data-cmd]')?.dataset.cmd;
      if (cmd) this.command(cmd);
    });
  }

  command(cmd) {
    if (cmd === 'listen') this.listen();
    if (cmd === 'translate') this.translate();
    if (cmd === 'hint') this.useHint();
    if (cmd === 'pinyin') this.togglePinyin();
    if (cmd === 'leave') this.leave();
  }

  // --------------------------------------------------------------- flow

  showNode(id) {
    if (id === 'end') {
      this.fsm.go('result', true);
      return;
    }
    const node = (this.node = this.task.nodes[id]);
    this.translated = false;
    this.nodeMissed = false;
    this.revealed = !node.listen || !this.game.speech.hasVoice;
    this.setMood(node.mood, 0);
    this.$me.classList.add('hidden');
    this.sayLine(node.say);
    this.$task.textContent = node.task;
    this.mountStep(node);
  }

  mountStep(node) {
    this.stepCtl = createStep(node.step, {
      game: this.game,
      locked: () => this.locked,
      answer: (r) => this.answer(r),
      advance: () => this.advance(),
    });
    this.$step.innerHTML = '';
    this.$step.appendChild(this.stepCtl.el);
    this.$step.dataset.type = node.step.type;
    // Bad-idea buttons: correct Latin that sends the story somewhere else.
    if (node.step.alt?.length) {
      const row = document.createElement('div');
      row.className = 'step-alt';
      row.innerHTML = '<span class="alt-tag">or…</span>';
      for (const o of node.step.alt) {
        const b = document.createElement('button');
        b.className = 'opt alt';
        b.innerHTML = `<span class="o-hz">${showLatin(o.zh, this.game)}</span>`;
        b.title = o.en;
        b.addEventListener('click', () => this.takeOutcome(o));
        row.appendChild(b);
      }
      this.$step.appendChild(row);
    }
  }

  advance() {
    if (this.locked || !this.node) return;
    this.game.sfx.menu();
    this.fsm.go('node', this.node.next);
  }

  // Show an NPC line in the Hanzi box (typewriter + voice).
  sayLine(l, { react = false } = {}) {
    if (!l) return;
    this.currentLine = l;
    this.isReact = react;
    this.$speaker.textContent = this.task.npcName.zh;
    const hidden = !react && !this.revealed;
    this.panel.classList.toggle('is-listen', hidden);
    if (hidden) {
      this.$hz.innerHTML = '<span class="listen-ph">🔊 ？？？ <small>Listen closely… (press L to replay)</small></span>';
      this.hz = null;
      this.$py.textContent = '';
    } else {
      this.hz = renderHanzi(this.$hz, l.zh, this.game);
      this.hzShown = 0;
      this.hz.reveal(0);
      this.$py.textContent = l.py;
    }
    this.$en.textContent = l.en;
    this.$en.classList.toggle('hidden', !(react || this.translated));
    this.talkUntil = this.time + 0.5 + l.zh.length * 0.18;
    this.game.speech.speak(l.zh, l.py, { speaker: this.task.npcName.zh });
  }

  showPlayerLine(l) {
    this.$me.classList.remove('hidden');
    renderHanzi(this.$me.querySelector('.enc-me-hz'), l.zh, this.game);
    this.$me.querySelector('.enc-me-py').textContent = l.py;
  }

  answer(r) {
    if (this.locked || !this.node) return;
    const g = this.game;
    const node = this.node;
    if (r.correct) {
      this.locked = true;
      g.sfx.success();
      this.setMood('happy', 1.6);
      this.hop = 1;
      this.emote('♪');
      this.confidence = Math.min(100, this.confidence + CONFIDENCE_GAIN);
      g.lexicon.practice(node.words);
      node.words.forEach((w) => this.used.add(w));
      // First-try credit: a node answered after a mistake gives no clean credit.
      if (!this.nodeMissed) node.words.forEach((w) => this.cleanUsed.add(w));
      if (!this.revealed) {
        this.revealed = true;
        this.sayLine(node.say);
      }
      if (r.playerLine) {
        this.showPlayerLine(r.playerLine);
        setTimeout(() => this.alive && g.speech.speak(r.playerLine.zh, r.playerLine.py), 350);
      }
      this.after(1.7, () => {
        this.locked = false;
        this.fsm.go('node', node.next);
      });
      return;
    }
    if (r.soft) {
      // Mini-game misses: a friendly reaction, no patience lost.
      this.setMood('confused', 1.2);
      this.emote('…');
      if (r.react) this.sayLine(r.react, { react: true });
      this.after(2.4, () => {
        if (this.node === node && this.isReact && !this.locked) this.sayLineQuiet(node.say);
      });
      return;
    }
    this.mistakes++;
    this.nodeMissed = true;
    this.patience = Math.max(0, this.patience - PATIENCE_PENALTY);
    g.sfx.error();
    setTimeout(() => this.alive && g.sfx.patienceDrop(), 260);
    this.shake = 0.45;
    const cross = this.patience <= 40;
    this.setMood(cross ? 'annoyed' : 'confused', 2.4);
    this.emote(cross ? '…' : '?');
    if (r.playerLine) this.showPlayerLine(r.playerLine);
    this.sayLine(r.react ?? DEFAULT_REACT, { react: true });
    if (this.patience <= 0) {
      this.locked = true;
      this.after(2.2, () => this.fail());
    } else {
      this.after(3.4, () => {
        if (this.node === node && this.isReact && !this.locked) this.sayLineQuiet(node.say);
      });
    }
  }

  // Restore the question text without re-speaking it.
  sayLineQuiet(l) {
    this.isReact = false;
    this.currentLine = l;
    if (this.revealed) {
      this.hz = renderHanzi(this.$hz, l.zh, this.game);
      this.hz.reveal(999);
      this.hzShown = 999;
      this.$py.textContent = l.py;
    } else {
      this.$hz.innerHTML = '<span class="listen-ph">🔊 ？？？ <small>Listen closely… (press L to replay)</small></span>';
      this.$py.textContent = '';
    }
    this.$en.textContent = l.en;
    this.$en.classList.toggle('hidden', !this.translated);
  }

  fail() {
    this.setMood('annoyed', 99);
    this.sayLine(this.task.failLine, { react: true });
    this.after(1.8, () => this.fsm.go('result', false));
  }

  leave() {
    if (this.fsm.is('result', 'done')) return;
    this.locked = true;
    this.setMood('neutral', 0);
    this.sayLine(this.task.leaveLine, { react: true });
    this.$step.innerHTML = '';
    this.after(1.2, () => this.finish({ success: false, left: true }));
  }

  listen() {
    const l = this.isReact ? this.currentLine : this.node?.say ?? this.currentLine;
    if (!l) return;
    this.talkUntil = this.time + 0.5 + l.zh.length * 0.18;
    this.game.speech.speak(l.zh, l.py, { speaker: this.task.npcName.zh });
  }

  // A bad idea, said in correct Latin: the words count as used, then the task
  // ends in a named outcome that the world script handles (worldScene.applyOutcome).
  takeOutcome(o) {
    if (this.locked || !this.node) return;
    this.locked = true;
    const g = this.game;
    g.lexicon.practice(g.lexicon.idsInText(o.zh));
    this.showPlayerLine({ zh: o.zh, py: '', en: o.en });
    g.speech.speak(o.zh);
    this.setMood('annoyed', 99);
    this.emote('!');
    g.sfx.error();
    this.after(1.6, () => this.finish({ success: false, outcome: o.outcome }));
  }

  translate() {
    if (!this.node || this.translated || this.fsm.is('result', 'done')) return;
    this.translated = true;
    this.countHint();
    if (!this.revealed) {
      this.revealed = true;
      this.sayLineQuiet(this.node.say);
    }
    this.$en.classList.remove('hidden');
  }

  useHint() {
    if (!this.stepCtl || this.locked || this.fsm.is('result', 'done')) return;
    let used = this.stepCtl.hint?.() ?? false;
    if (!this.revealed) {
      this.revealed = true;
      this.sayLineQuiet(this.node.say);
      used = true;
    }
    if (used) this.countHint();
    else this.game.sfx.gateDenied();
  }

  countHint() {
    this.hints++;
    this.game.sfx.menu();
    this.root.classList.add('used-hint');
  }

  togglePinyin() {
    this.game.togglePinyin();
  }

  // ---------------------------------------------------------------- result

  showResult(success) {
    const g = this.game;
    this.locked = true;
    const clean = success && this.hints === 0;
    if (clean) g.lexicon.cleanRun([...this.cleanUsed].filter((id) => !this.lookedUp.has(id)));
    const stars = !success ? 0 : this.hints + this.mistakes === 0 ? 3 : this.hints + this.mistakes <= 2 ? 2 : 1;
    const stats = (g.state.stats.tasks[this.task.id] ??= { runs: 0, wins: 0, best: 0 });
    stats.runs++;
    if (success) stats.wins++;
    stats.best = Math.max(stats.best, stars);
    this.result = { success, stars, clean, hints: this.hints, mistakes: this.mistakes };
    if (success) g.sfx.fanfare();

    const words = [...this.used].map((id) => g.lexicon.get(id)).filter(Boolean);
    const chips = words.map((w) => {
      const st = g.lexicon.status(w.id);
      const rec = g.lexicon.record(w.id);
      const changed = this.changes.get(w.id);
      const tag = changed === 'mastered' ? '<em>★ Mastered!</em>' : changed === 'practiced' ? '<em>↑ Practiced</em>' : '';
      const prog = st === 'mastered' ? '' : `<span class="res-prog">${Math.min(rec?.clean ?? 0, MASTERY_CLEAN_RUNS)}/${MASTERY_CLEAN_RUNS}</span>`;
      return `<div class="res-chip st-${st}"><span class="hz">${w.hanzi}</span><span class="py">${w.pinyin}</span><span class="badge st-${st}">${STATUS_LABEL[st]}</span>${prog}${tag}</div>`;
    }).join('');

    const el = document.createElement('div');
    el.className = `enc-result ${success ? 'win' : 'lose'}`;
    el.innerHTML = `
      <div class="res-head">
        <h2>${success ? 'Perfēcistī!<small>Task complete</small>' : 'Nihil est…<small>Out of patience — try again!</small>'}</h2>
        <div class="stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'on' : ''}">★</span>`).join('')}</div>
      </div>
      <div class="res-stats">Mistakes: <b>${this.mistakes}</b> · Hints: <b>${this.hints}</b> · ${clean ? '<span class="clean">Hint-free run ✓ counts toward Mastery</span>' : success ? 'Used hints — no Mastery progress this time' : ''}</div>
      ${words.length ? `<div class="res-words">${chips}</div>` : ''}
      <div class="res-actions">
        ${success ? '' : '<button class="btn ghost" data-r="retry">↺ Try again</button>'}
        <button class="btn primary" data-r="continue">Continue ▶ <kbd>Enter</kbd></button>
      </div>`;
    el.addEventListener('click', (e) => {
      const r = e.target.closest('[data-r]')?.dataset.r;
      if (r === 'retry') this.retry();
      if (r === 'continue') this.finish(this.result);
    });
    this.panel.classList.add('is-result');
    this.panel.appendChild(el);
  }

  retry() {
    this.game.sfx.menu();
    this.reset();
    this.fsm.go('node', this.task.start);
  }

  finish(result) {
    if (this.fsm.is('done')) return;
    this.fsm.go('done');
    this.onEnd?.(result);
  }

  // ------------------------------------------------------------- helpers

  after(sec, fn) {
    (this.timers ??= []).push({ at: this.time + sec, fn });
  }

  // dur = 0 sets the resting mood; otherwise a temporary reaction.
  setMood(mood, dur) {
    if (!dur) this.baseMood = mood;
    this.mood = mood;
    this.moodUntil = dur ? this.time + dur : Infinity;
  }

  emote(kind) {
    this.emoteKind = kind;
    this.emoteUntil = this.time + 1.4;
  }

  onKey(e) {
    if (this.game.router.top !== this || !this.alive) return false;
    const k = e.key;
    if (this.game.transitions.active) return true;
    if (this.fsm.is('result')) {
      if (k === 'Enter' || k === ' ') {
        this.finish(this.result);
        return true;
      }
      if ((k === 'r' || k === 'R') && !this.result?.success) { this.retry(); return true; }
      return k === 'Tab';
    }
    if (this.fsm.is('intro', 'done')) return true;
    if (k === 'Escape') { this.leave(); return true; }
    if (k === 'Tab') return true;
    if (e.metaKey || e.ctrlKey || e.altKey) return false;
    if (this.stepCtl?.onKey?.(e)) return true;
    const lower = k.toLowerCase();
    if (lower === 'h') { this.useHint(); return true; }
    if (lower === 'l') { this.listen(); return true; }
    if (lower === 'm' || lower === 'p') { this.togglePinyin(); return true; }
    if (lower === 't') { this.translate(); return true; }
    return false;
  }

  // ------------------------------------------------------- update/render

  update(dt) {
    this.time += dt;
    this.fsm.update(dt);
    this.stepCtl?.update?.(dt);
    if (this.timers?.length) {
      const due = this.timers.filter((t) => t.at <= this.time);
      this.timers = this.timers.filter((t) => t.at > this.time);
      due.forEach((t) => t.fn());
    }
    if (this.time > this.moodUntil) {
      this.mood = this.baseMood ?? 'neutral';
      this.moodUntil = Infinity;
    }
    if (this.hz && this.hzShown < this.hz.chars.length) {
      const before = Math.floor(this.hzShown);
      this.hzShown += dt * HZ_RATE;
      const now = Math.floor(this.hzShown);
      if (now !== before) this.game.sfx.blip(now % 3);
      this.hz.reveal(now);
    }
    this.shake = Math.max(0, this.shake - dt);
    this.hop = Math.max(0, this.hop - dt * 2.2);
    this.shownPatience += (this.patience - this.shownPatience) * Math.min(1, dt * 5);
    this.shownConf += (this.confidence - this.shownConf) * Math.min(1, dt * 5);
    const pct = Math.max(0, this.shownPatience) / PATIENCE_MAX;
    this.$patBar.style.width = `${pct * 100}%`;
    this.$patBar.className = pct > 0.5 ? 'ok' : pct > 0.25 ? 'mid' : 'low';
    this.$patNum.textContent = `${Math.round(this.shownPatience)}/${PATIENCE_MAX}`;
    this.$confBar.style.width = `${this.shownConf}%`;
    this.$wallet.textContent = `Purse: ${asses(this.game.state.money)}`;
  }

  render(r) {
    r.use('ui');
    const ctx = r.lctx;
    const W = r.viewW, H = r.viewH;
    r.clearLayers();
    const panelTop = Math.min(H - 20, visualRect(this.panel).top * r.cssToWorld);
    const roman = ROMAN_PLATFORM[this.task.backdrop] ?? null;
    if (roman) drawRomanBackdrop(ctx, W, H, panelTop, this.task.backdrop);
    else drawBackdrop(ctx, W, H, panelTop, this.task.backdrop);

    const k = easeOut(Math.min(1, this.time / 0.7));
    const npcX = Math.round(W * 0.7);
    // Stand the NPC above the player's name plate so it is never covered.
    const plateTop = visualRect(this.root.querySelector('.enc-plate.me')).top * r.cssToWorld;
    const npcBase = Math.round(Math.max(70, Math.min(panelTop * 0.8, plateTop - 6)));
    const meX = Math.round(W * 0.24);
    const nx = Math.round(-60 + (npcX + 60) * k);
    const mx = Math.round(W + 60 + (meX - W - 60) * k);

    ellipse(ctx, nx, npcBase, 46, 9, 'rgba(40,30,50,0.18)');
    const [plDk, plHi] = roman ?? PLATFORM[this.task.backdrop] ?? PLATFORM.street;
    ellipse(ctx, nx, npcBase - 1, 44, 8, plDk);
    ellipse(ctx, nx, npcBase - 2, 40, 6, plHi);

    const talking = this.time < this.talkUntil && Math.floor(this.time * 7) % 2 === 0;
    const img = portrait(this.npcSpec, this.mood, talking);
    const sx = this.shake > 0 ? Math.round(Math.sin(this.time * 70) * 3) : 0;
    const bob = Math.round(Math.sin(this.time * 2.2) * 1);
    const hop = Math.round(Math.sin(this.hop * Math.PI) * 6);
    ctx.drawImage(img, nx - 32 + sx, npcBase - 62 + bob - hop);
    if (this.time < this.emoteUntil && this.emoteKind) {
      ctx.drawImage(bubbleSprite(this.emoteKind), nx + 20, npcBase - 74 + bob - hop);
    }

    ellipse(ctx, mx, Math.round(panelTop) + 6, 40, 8, 'rgba(40,30,50,0.2)');
    const me = portrait(this.meSpec, 'back');
    ctx.drawImage(me, mx - 32, Math.round(panelTop) - 50 + Math.round(Math.sin(this.time * 2 + 1)));
    r.present(r.low);
  }
}

function easeOut(t) {
  return 1 - Math.pow(1 - t, 3);
}

function ellipse(ctx, cx, cy, rx, ry, color) {
  ctx.fillStyle = color;
  for (let y = -ry; y <= ry; y++) {
    const half = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry + 0.01)));
    ctx.fillRect(cx - half, cy + y, half * 2, 1);
  }
}

const PLATFORM = {
  metro: ['#c9c5bd', '#dcd9d2'],
  street: ['#cdb38a', '#dcc39a'],
  concession: ['#8f8474', '#b3a795'],
  restaurant: ['#6b3a2a', '#8a4f2a'],
  park: ['#2f5d61', '#467a7e'],
  jingan: ['#b9b09c', '#d8d1c1'],
  yuyuan: ['#6b3a2a', '#8a5a3a'],
  bund: ['#3a3f5a', '#565c7a'],
  nanjing: ['#a5705f', '#c79a88'],
  garden: ['#8f8474', '#b3a795'],
  teashop: ['#c2557f', '#f5d7e3'],
  towerLobby: ['#2f2b36', '#4d4755'],
  deck: ['#b9b3a8', '#d9d4cb'],
  maglev: ['#c9d0d8', '#eef1f4'],
  airport: ['#c9bfae', '#ebe5d8'],
  compound: ['#a8a194', '#c4bdb0'],
  home: ['#946238', '#b9824e'],
  oldhome: ['#6b2a1f', '#8a3a2a'],
  arrivals: ['#c9bfae', '#ebe5d8'],
  phonecall: ['#3a3f4a', '#5a6470'],
  pharmacy: ['#9bd09b', '#cfe8cf'],
  agency: ['#8a96aa', '#bcc3cf'],
  clothes: ['#d9b9bf', '#f3dfe2'],
  bakery: ['#c98a5a', '#e0a874'],
  taxi: ['#3a3f4a', '#5a6470'],
  market: ['#8a8478', '#aaa396'],
};

function lantern(ctx, x, y) {
  ctx.fillStyle = '#3a2d2a';
  ctx.fillRect(x, y - 10, 1, 10);
  ellipse(ctx, x, y + 7, 7, 8, '#d63c3a');
  ellipse(ctx, x - 2, y + 5, 3, 5, '#f06a5b');
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(x - 4, y - 1, 9, 2);
  ctx.fillRect(x - 4, y + 15, 9, 2);
  ctx.fillRect(x, y + 17, 1, 5);
}

// Horizontal floor lines that widen toward the viewer.
function perspectiveFloor(ctx, W, H, floorY, base, line) {
  ctx.fillStyle = base;
  ctx.fillRect(0, floorY, W, H - floorY);
  ctx.fillStyle = line;
  for (let i = 1, y = floorY; y < H; i++) {
    y = floorY + Math.round(i * i * 1.7);
    ctx.fillRect(0, y, W, 1);
  }
}

function blobTrees(ctx, W, baseY, seed, dark, light) {
  for (let x = -10, i = seed; x < W + 20; i++) {
    const r = 14 + ((i * 37) % 9);
    ellipse(ctx, x, baseY - r + 4, r + 6, r, dark);
    ellipse(ctx, x - 3, baseY - r, r, r - 4, light);
    x += r + 10 + ((i * 53) % 12);
  }
}

function sky(ctx, W, floorY, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, floorY);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, floorY);
}

function drawBackdrop(ctx, W, H, panelTop, kind) {
  const floorY = Math.round(panelTop * 0.58);
  if (kind === 'nanjing') {
    sky(ctx, W, floorY, '#9fd0ec', '#f3ead3');
    // department-store facades with vertical neon blades
    for (let x = -6, i = 0; x < W; i++) {
      const w = 40 + ((i * 23) % 20), h = 44 + ((i * 31) % 30);
      ctx.fillStyle = i % 2 ? '#d8d1c1' : '#c9bfae';
      ctx.fillRect(x, floorY - h, w, h);
      ctx.fillStyle = '#f6d897';
      for (let wy = floorY - h + 6; wy < floorY - 12; wy += 10) for (let wx = x + 5; wx < x + w - 6; wx += 8) ctx.fillRect(wx, wy, 4, 6);
      ctx.fillStyle = '#1c1622';
      ctx.fillRect(x + 2, floorY - h - 4, 7, h - 8);
      ctx.fillStyle = ['#ff5a5a', '#7affc0', '#ffd24a', '#9f8aff'][i % 4];
      for (let k = 0; k < 4; k++) ctx.fillRect(x + 4, floorY - h + k * 9, 3, 6);
      x += w + 2;
    }
    perspectiveFloor(ctx, W, H, floorY, '#d3cdc3', '#b8b1a6');
    ctx.fillStyle = '#a5705f';
    ctx.fillRect(0, floorY + 10, W, 5);
  } else if (kind === 'garden') {
    sky(ctx, W, floorY, '#9fd0ec', '#e8f3dc');
    blobTrees(ctx, W, floorY - 10, 4, '#3f7c37', '#5c9c43');
    // lake with a pavilion roof
    ctx.fillStyle = '#6fb8d8';
    ctx.fillRect(0, floorY - 12, W, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let x = 6; x < W; x += 17) ctx.fillRect(x, floorY - 8 + (x % 5), 6, 1);
    const px = Math.round(W * 0.78);
    ctx.fillStyle = '#9f2b2f';
    ctx.fillRect(px - 16, floorY - 34, 3, 22);
    ctx.fillRect(px + 13, floorY - 34, 3, 22);
    ctx.fillStyle = '#2f5d4a';
    for (let y = 0; y < 10; y++) ctx.fillRect(px - 22 - (10 - y), floorY - 44 + y, 44 + (10 - y) * 2, 1);
    perspectiveFloor(ctx, W, H, floorY, '#b3a795', '#8f8474');
  } else if (kind === 'teashop') {
    ctx.fillStyle = '#fff4f8';
    ctx.fillRect(0, 0, W, floorY);
    ctx.fillStyle = '#e06b98';
    ctx.fillRect(0, 0, W, 10);
    for (let x = 0; x < W; x += 8) {
      ctx.fillStyle = Math.floor(x / 8) % 2 ? '#f28cb1' : '#fbf5ef';
      ctx.fillRect(x, 10, 8, 6);
    }
    // menu boards and cups on shelves
    for (let x = 14, i = 0; x < W - 20; x += 70, i++) {
      ctx.fillStyle = '#2b1d2a';
      ctx.fillRect(x, 24, 50, 30);
      ctx.fillStyle = '#f6d3e1';
      for (let y = 30; y < 50; y += 5) ctx.fillRect(x + 5, y, 30 + ((y + i) % 3) * 4, 2);
    }
    ctx.fillStyle = '#e6c9a8';
    for (let x = 10; x < W; x += 14) {
      ctx.fillRect(x, floorY - 24, 8, 12);
      ctx.fillStyle = '#3b2418';
      ctx.fillRect(x + 1, floorY - 15, 6, 3);
      ctx.fillStyle = '#e6c9a8';
    }
    ctx.fillStyle = '#f5d7e3';
    ctx.fillRect(0, floorY - 12, W, 12);
    perspectiveFloor(ctx, W, H, floorY, '#f1e4ea', '#e0c9d3');
  } else if (kind === 'towerLobby') {
    ctx.fillStyle = '#2a2730';
    ctx.fillRect(0, 0, W, floorY);
    // tall glass wall with the twisting tower outside
    for (let x = 0; x < W; x += 22) {
      ctx.fillStyle = '#9fc4dc';
      ctx.fillRect(x + 2, 8, 18, floorY - 20);
      ctx.fillStyle = '#c4dff0';
      ctx.fillRect(x + 4, 10, 4, floorY - 24);
    }
    ctx.fillStyle = '#1c1a21';
    for (let x = 0; x < W; x += 22) ctx.fillRect(x, 0, 2, floorY);
    ctx.fillStyle = '#8b8fa0';
    ctx.fillRect(0, floorY - 12, W, 12);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(Math.round(W * 0.15), floorY - 10, 20, 3);
    perspectiveFloor(ctx, W, H, floorY, '#3b3642', '#4d4755');
  } else if (kind === 'deck') {
    // 546 m up: sky, clouds and the city far below
    sky(ctx, W, floorY, '#6fb4e6', '#d8ecf6');
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (const [cx, cy, r] of [[0.2, 0.2, 16], [0.26, 0.23, 12], [0.7, 0.14, 18], [0.78, 0.18, 12]]) ellipse(ctx, Math.round(W * cx), Math.round(floorY * cy), r * 2, r, 'rgba(255,255,255,0.75)');
    const base = Math.round(floorY * 0.62);
    ctx.fillStyle = '#9db8c8';
    ctx.fillRect(0, base, W, floorY - base);
    ctx.fillStyle = '#6f9fc0';
    ctx.fillRect(0, base + 6, W, 5);
    for (let x = 0, i = 0; x < W; i++) {
      const w = 3 + ((i * 7) % 5), h = 2 + ((i * 11) % 8);
      ctx.fillStyle = i % 3 ? '#b8c8d4' : '#d8e2ea';
      ctx.fillRect(x, base - h + 16, w, h);
      x += w + 1;
    }
    const px = Math.round(W * 0.34);
    ctx.fillStyle = '#c9c6d2';
    ctx.fillRect(px, base - 10, 1, 24);
    ellipse(ctx, px, base + 2, 2, 2, '#e0508e');
    ellipse(ctx, px, base - 5, 2, 2, '#e0508e');
    // window mullions
    ctx.fillStyle = '#56606e';
    for (let x = 0; x < W; x += 48) ctx.fillRect(x, 0, 3, floorY);
    ctx.fillRect(0, floorY - 4, W, 4);
    perspectiveFloor(ctx, W, H, floorY, '#d9d4cb', '#c8c2b7');
  } else if (kind === 'maglev') {
    ctx.fillStyle = '#eef1f4';
    ctx.fillRect(0, 0, W, floorY);
    ctx.fillStyle = '#1f78c8';
    ctx.fillRect(0, Math.round(floorY * 0.3), W, 5);
    // the sleek white train behind glass
    const ty = Math.round(floorY * 0.45);
    ctx.fillStyle = '#f7f9fb';
    ctx.fillRect(0, ty, W, 26);
    ctx.fillStyle = '#233044';
    ctx.fillRect(0, ty + 6, W, 8);
    ctx.fillStyle = '#1f78c8';
    ctx.fillRect(0, ty + 18, W, 3);
    ctx.fillStyle = '#dfe5ec';
    for (let x = 12; x < W; x += 60) ctx.fillRect(x, ty + 2, 18, 22);
    ctx.fillStyle = 'rgba(170,215,240,0.25)';
    ctx.fillRect(0, ty - 6, W, 40);
    ctx.fillStyle = '#9aa3ae';
    for (let x = 0; x < W; x += 40) ctx.fillRect(x, ty - 8, 2, 44);
    perspectiveFloor(ctx, W, H, floorY, '#e8ebef', '#d6dbe1');
  } else if (kind === 'airport') {
    sky(ctx, W, floorY, '#8cc6e6', '#dcecf4');
    // the apron through the curtain wall: a plane tail and a jet bridge
    const ay = Math.round(floorY * 0.7);
    ctx.fillStyle = '#8a8f98';
    ctx.fillRect(0, ay, W, floorY - ay);
    const tx = Math.round(W * 0.7);
    ctx.fillStyle = '#fbf5ef';
    ctx.fillRect(tx - 60, ay - 10, 120, 12);
    for (let y = 0; y < 26; y++) ctx.fillRect(tx + 40 + Math.round(y * 0.4), ay - 10 - y, 12, 1);
    ctx.fillStyle = '#d63c3a';
    ctx.fillRect(tx + 44, ay - 30, 10, 10);
    ctx.fillStyle = '#c9ccd2';
    ctx.fillRect(0, ay - 16, Math.round(W * 0.3), 8);
    ctx.fillStyle = '#56606e';
    for (let x = 0; x < W; x += 32) ctx.fillRect(x, 0, 2, floorY);
    ctx.fillRect(0, Math.round(floorY * 0.35), W, 2);
    // hanging flight board
    ctx.fillStyle = '#0c0f16';
    ctx.fillRect(Math.round(W * 0.12), 10, 90, 24);
    ctx.fillStyle = '#ffd76a';
    for (let y = 15; y < 32; y += 5) ctx.fillRect(Math.round(W * 0.12) + 5, y, 50 + (y % 3) * 8, 2);
    perspectiveFloor(ctx, W, H, floorY, '#ebe5d8', '#d6ccba');
  } else if (kind === 'jingan') {
    const g = ctx.createLinearGradient(0, 0, 0, floorY);
    g.addColorStop(0, '#9fd0ec');
    g.addColorStop(1, '#f3ead3');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, floorY);
    // glass towers behind, golden temple roofs in front
    for (let x = -4, i = 0; x < W; i++) {
      const w = 20 + ((i * 17) % 12), h = 40 + ((i * 37) % 30);
      ctx.fillStyle = i % 2 ? '#8fb3cf' : '#a9c3d6';
      ctx.fillRect(x, floorY - 18 - h, w, h);
      x += w + 10;
    }
    ctx.fillStyle = '#e2b34c';
    ctx.fillRect(0, floorY - 22, W, 22);
    ctx.fillStyle = '#9f2b2f';
    ctx.fillRect(0, floorY - 6, W, 6);
    const cx = Math.round(W * 0.3);
    for (let y = 0; y < 18; y++) {
      const half = Math.round(18 + y * y * 0.12);
      ctx.fillStyle = y % 3 === 0 ? '#f6d670' : '#e8b83a';
      ctx.fillRect(cx - half, floorY - 52 + y, half * 2, 1);
    }
    ctx.fillStyle = '#b8352f';
    ctx.fillRect(cx - 24, floorY - 34, 48, 12);
    perspectiveFloor(ctx, W, H, floorY, '#d8d1c1', '#b9b09c');
  } else if (kind === 'yuyuan') {
    const g = ctx.createLinearGradient(0, 0, 0, floorY);
    g.addColorStop(0, '#2a2350');
    g.addColorStop(1, '#c46a5a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, floorY);
    for (let x = -10, i = 0; x < W; i++) {
      const w = 44 + ((i * 19) % 14);
      ctx.fillStyle = '#6b3a2a';
      ctx.fillRect(x, floorY - 30, w, 30);
      ctx.fillStyle = '#f6d897';
      for (let wx = x + 6; wx < x + w - 6; wx += 10) ctx.fillRect(wx, floorY - 22, 6, 8);
      ctx.fillStyle = '#2f2b3a';
      for (let y = 0; y < 8; y++) ctx.fillRect(x - 4 - (8 - y), floorY - 38 + y, w + 8 + (8 - y) * 2, 1);
      x += w + 4;
    }
    for (let x = 20; x < W; x += 56) lantern(ctx, x, 14);
    perspectiveFloor(ctx, W, H, floorY, '#8f8474', '#6f6656');
  } else if (kind === 'bund') {
    const g = ctx.createLinearGradient(0, 0, 0, floorY);
    g.addColorStop(0, '#0f1330');
    g.addColorStop(1, '#2f2a5a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, floorY);
    // Pudong across the river: towers with lights + the Pearl Tower
    for (let x = 0, i = 0; x < W; i++) {
      const w = 12 + ((i * 23) % 14), h = 20 + ((i * 41) % 46);
      ctx.fillStyle = '#1f2448';
      ctx.fillRect(x, floorY - 14 - h, w, h);
      ctx.fillStyle = '#f6e7b0';
      for (let y = floorY - 12 - h; y < floorY - 16; y += 5) for (let wx = x + 2; wx < x + w - 2; wx += 4) if ((wx + y + i) % 3) ctx.fillRect(wx, y, 1, 2);
      x += w + 3;
    }
    const px = Math.round(W * 0.62);
    ctx.fillStyle = '#c9c6d2';
    ctx.fillRect(px - 1, floorY - 94, 3, 80);
    ellipse(ctx, px, floorY - 40, 8, 8, '#e0508e');
    ellipse(ctx, px, floorY - 70, 6, 6, '#e0508e');
    ellipse(ctx, px, floorY - 86, 3, 3, '#f593bd');
    // river with reflections
    ctx.fillStyle = '#15183a';
    ctx.fillRect(0, floorY - 14, W, 14);
    for (let x = 4; x < W; x += 9) {
      ctx.fillStyle = x % 3 ? 'rgba(246,231,176,0.5)' : 'rgba(224,80,142,0.5)';
      ctx.fillRect(x, floorY - 10 + (x % 7), 4, 1);
    }
    perspectiveFloor(ctx, W, H, floorY, '#6a6f86', '#565c7a');
    ctx.fillStyle = 'rgba(255,220,150,0.25)';
    ctx.fillRect(0, floorY, W, 3);
  } else if (kind === 'concession') {
    const g = ctx.createLinearGradient(0, 0, 0, floorY);
    g.addColorStop(0, '#a9d4ea');
    g.addColorStop(1, '#f3ead3');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, floorY);
    // villa rooftops + brick facades
    for (let x = -6, i = 0; x < W; i++) {
      const w = 34 + ((i * 29) % 16), h = 22 + ((i * 41) % 14);
      ctx.fillStyle = i % 3 === 1 ? '#c7bfac' : '#b3563f';
      ctx.fillRect(x, floorY - h, w, h);
      ctx.fillStyle = '#8a3f30';
      ctx.fillRect(x - 2, floorY - h - 6, w + 4, 6);
      ctx.fillStyle = '#f1ece2';
      for (let wx = x + 5; wx < x + w - 6; wx += 9) ctx.fillRect(wx, floorY - h + 6, 4, 7);
      x += w + 6;
    }
    blobTrees(ctx, W, Math.round(floorY * 0.45), 3, '#4f943f', '#6fb24f');
    perspectiveFloor(ctx, W, H, floorY, '#a69a87', '#8f8474');
  } else if (kind === 'restaurant') {
    ctx.fillStyle = '#f0e2c4';
    ctx.fillRect(0, 0, W, floorY);
    ctx.fillStyle = '#8f2f2a';
    ctx.fillRect(0, Math.round(floorY * 0.62), W, floorY - Math.round(floorY * 0.62));
    ctx.fillStyle = '#c9a24a';
    ctx.fillRect(0, Math.round(floorY * 0.62), W, 2);
    ctx.fillStyle = '#6b3a2a';
    ctx.fillRect(0, 0, W, 8);
    for (let x = 24; x < W; x += 64) {
      ctx.fillStyle = '#3a2d2a';
      ctx.fillRect(x, 8, 1, 10);
      ellipse(ctx, x, 24, 7, 8, '#d63c3a');
      ellipse(ctx, x - 2, 22, 3, 5, '#f06a5b');
      ctx.fillStyle = '#f2c14e';
      ctx.fillRect(x - 4, 15, 9, 2);
      ctx.fillRect(x - 4, 31, 9, 2);
      ctx.fillRect(x, 33, 1, 5);
    }
    perspectiveFloor(ctx, W, H, floorY, '#8a5a3a', '#6b4228');
  } else if (kind === 'park') {
    const g = ctx.createLinearGradient(0, 0, 0, floorY);
    g.addColorStop(0, '#9fd0ec');
    g.addColorStop(1, '#e8f3dc');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, floorY);
    blobTrees(ctx, W, floorY - 4, 7, '#3f7c37', '#5c9c43');
    // chain-link fence
    ctx.fillStyle = 'rgba(200,205,214,0.55)';
    for (let x = 0; x < W; x += 6) ctx.fillRect(x, floorY - 26, 1, 26);
    ctx.fillStyle = '#858c98';
    ctx.fillRect(0, floorY - 27, W, 2);
    // hoop on the right
    const hx = Math.round(W * 0.9);
    ctx.fillStyle = '#858c98';
    ctx.fillRect(hx, floorY - 52, 3, 52);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(hx - 20, floorY - 60, 24, 16);
    ctx.fillStyle = '#d63c3a';
    ctx.fillRect(hx - 13, floorY - 54, 10, 1);
    ctx.fillStyle = '#ec8b32';
    ctx.fillRect(hx - 16, floorY - 43, 12, 2);
    perspectiveFloor(ctx, W, H, floorY, '#3f6f73', '#467a7e');
    ctx.fillStyle = 'rgba(245,242,232,0.85)';
    ctx.fillRect(0, floorY + 6, W, 2);
    ctx.fillRect(Math.round(W * 0.5), floorY + 6, 2, H - floorY);
  } else if (kind === 'compound') {
    // a residential compound: tiled blocks, AC units, the barrier gate
    sky(ctx, W, floorY, '#9fd0ec', '#eaf3ea');
    for (let x = -10, i = 0; x < W; i++) {
      const w = 70, h = 70 + (i % 2) * 14;
      ctx.fillStyle = '#e6e0d3';
      ctx.fillRect(x, floorY - h, w, h);
      for (let wy = floorY - h + 8; wy < floorY - 14; wy += 13) {
        for (let wx = x + 6; wx < x + w - 10; wx += 16) {
          ctx.fillStyle = '#6d9fbd';
          ctx.fillRect(wx, wy, 9, 7);
          if ((wx + wy) % 3 === 0) {
            ctx.fillStyle = '#f4f6f8';
            ctx.fillRect(wx + 1, wy + 8, 7, 3);
          }
        }
      }
      x += w + 14;
    }
    ctx.fillStyle = '#3f7c37';
    ctx.fillRect(0, floorY - 10, W, 10);
    // the barrier arm
    ctx.fillStyle = '#e2b53c';
    ctx.fillRect(Math.round(W * 0.55), floorY - 24, Math.round(W * 0.4), 4);
    ctx.fillStyle = '#1c1622';
    for (let x = Math.round(W * 0.55); x < Math.round(W * 0.95); x += 12) ctx.fillRect(x, floorY - 24, 6, 4);
    ctx.fillStyle = '#c9c2b4';
    ctx.fillRect(Math.round(W * 0.52), floorY - 34, 10, 34);
    perspectiveFloor(ctx, W, H, floorY, '#b7b0a3', '#a8a194');
  } else if (kind === 'home' || kind === 'oldhome') {
    const old = kind === 'oldhome';
    ctx.fillStyle = old ? '#efe8d8' : '#f3e7cf';
    ctx.fillRect(0, 0, W, floorY);
    ctx.fillStyle = old ? '#4a2c1a' : '#c9b48e';
    ctx.fillRect(0, 0, W, 6);
    // a window with the city outside
    const wx = Math.round(W * 0.62), wy = Math.round(floorY * 0.18), ww = Math.round(W * 0.26), wh = Math.round(floorY * 0.48);
    ctx.fillStyle = old ? '#5b3620' : '#f4f1ea';
    ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
    ctx.fillStyle = old ? '#f6c98a' : '#2a3360';
    ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = old ? '#e8a868' : '#3a4278';
    ctx.fillRect(wx, wy + Math.round(wh * 0.6), ww, Math.round(wh * 0.4));
    if (!old) {
      ctx.fillStyle = '#ffd98a';
      for (let i = 0; i < 18; i++) ctx.fillRect(wx + 3 + ((i * 13) % (ww - 6)), wy + 6 + ((i * 7) % (wh - 10)), 1, 1);
    }
    ctx.fillStyle = old ? '#5b3620' : '#f4f1ea';
    ctx.fillRect(wx + Math.round(ww / 2) - 1, wy, 2, wh);
    // a framed photo (and the red 福 at the old house)
    ctx.fillStyle = '#5b3620';
    ctx.fillRect(Math.round(W * 0.12), Math.round(floorY * 0.2), 34, 26);
    ctx.fillStyle = '#d9c9a0';
    ctx.fillRect(Math.round(W * 0.12) + 3, Math.round(floorY * 0.2) + 3, 28, 20);
    if (old) {
      const fx = Math.round(W * 0.38), fy = Math.round(floorY * 0.3);
      ctx.fillStyle = '#d63c3a';
      for (let i = 0; i <= 10; i++) {
        ctx.fillRect(fx - i, fy - 10 + i, i * 2 + 1, 1);
        ctx.fillRect(fx - i, fy + 10 - i, i * 2 + 1, 1);
      }
    }
    ctx.fillStyle = old ? '#6b4228' : P.wood;
    ctx.fillRect(0, floorY - 14, W, 14);
    perspectiveFloor(ctx, W, H, floorY, old ? '#8a3a2a' : '#b9824e', old ? '#6b2a1f' : '#946238');
  } else if (kind === 'arrivals') {
    ctx.fillStyle = '#ebe5d8';
    ctx.fillRect(0, 0, W, floorY);
    ctx.fillStyle = '#56606e';
    ctx.fillRect(0, 0, W, 12);
    // frosted customs doors and the arrivals board
    ctx.fillStyle = '#c9dbe4';
    ctx.fillRect(Math.round(W * 0.3), Math.round(floorY * 0.3), Math.round(W * 0.4), Math.round(floorY * 0.7));
    ctx.fillStyle = '#9ab0bc';
    ctx.fillRect(Math.round(W * 0.5) - 1, Math.round(floorY * 0.3), 2, Math.round(floorY * 0.7));
    ctx.fillStyle = '#2e4068';
    ctx.fillRect(Math.round(W * 0.28), Math.round(floorY * 0.12), Math.round(W * 0.44), 14);
    ctx.fillStyle = '#ffd76a';
    ctx.fillRect(Math.round(W * 0.3), Math.round(floorY * 0.12) + 5, Math.round(W * 0.2), 4);
    // the barrier rail with people waiting
    ctx.fillStyle = '#9aa0aa';
    ctx.fillRect(0, floorY - 12, W, 3);
    for (let x = 6; x < W; x += 30) {
      ctx.fillStyle = ['#d63c3a', '#3d7fc4', '#6d8f5b', '#f2c14e'][(x / 30) % 4 | 0];
      ctx.fillRect(x, floorY - 30, 12, 18);
      ellipse(ctx, x + 6, floorY - 34, 5, 5, '#e9b48b');
    }
    perspectiveFloor(ctx, W, H, floorY, '#ebe5d8', '#d6ccba');
  } else if (kind === 'phonecall') {
    // your phone screen, with 丽丽 on a video call over a street
    sky(ctx, W, floorY, '#5a8ab0', '#d9e8f0');
    ctx.fillStyle = '#c9bfae';
    for (let x = -6, i = 0; x < W; i++) {
      const w = 44 + (i % 3) * 10, h = 40 + ((i * 17) % 30);
      ctx.fillRect(x, floorY - h, w, h);
      x += w + 6;
    }
    ctx.fillStyle = '#1c1622';
    ctx.fillRect(0, 0, W, 14);
    ctx.fillStyle = '#7affc0';
    ctx.fillRect(8, 5, 4, 4);
    ctx.fillStyle = '#fbf5ef';
    ctx.fillRect(16, 6, 30, 2);
    ctx.fillRect(W - 40, 6, 24, 2);
    perspectiveFloor(ctx, W, H, floorY, '#b9b3aa', '#a39d93');
  } else if (kind === 'pharmacy') {
    ctx.fillStyle = '#eef3ee';
    ctx.fillRect(0, 0, W, floorY);
    // shelves of boxes
    for (let y = 16; y < floorY - 16; y += 20) {
      ctx.fillStyle = '#c9d3c9';
      ctx.fillRect(0, y + 14, W, 3);
      for (let x = 4; x < W; x += 9) {
        ctx.fillStyle = ['#f4f6f9', '#8cc6e6', '#f2c14e', '#d6577a', '#9bd09b'][(x * 7 + y) % 5];
        ctx.fillRect(x, y + 4, 7, 10);
      }
    }
    // the green cross
    const cx = Math.round(W * 0.84), cy = 22;
    ctx.fillStyle = '#3fbf5a';
    ctx.fillRect(cx - 4, cy - 12, 8, 24);
    ctx.fillRect(cx - 12, cy - 4, 24, 8);
    perspectiveFloor(ctx, W, H, floorY, '#e8ecef', '#c8d2d8');
  } else if (kind === 'agency') {
    ctx.fillStyle = '#eef0f4';
    ctx.fillRect(0, 0, W, floorY);
    ctx.fillStyle = '#2b4a8a';
    ctx.fillRect(0, 0, W, 10);
    // listing cards on the wall
    for (let y = 18; y < floorY - 20; y += 24) {
      for (let x = 10; x < W - 20; x += 34) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x, y, 26, 18);
        ctx.fillStyle = '#b8dceb';
        ctx.fillRect(x + 2, y + 2, 22, 9);
        ctx.fillStyle = '#d63c3a';
        ctx.fillRect(x + 2, y + 13, 14, 2);
      }
    }
    perspectiveFloor(ctx, W, H, floorY, '#d6dbe3', '#bcc3cf');
  } else if (kind === 'clothes') {
    // boutique: blush wall, rails of clothes, a big mirror
    ctx.fillStyle = '#f3dfe2';
    ctx.fillRect(0, 0, W, floorY);
    ctx.fillStyle = '#d9b9bf';
    ctx.fillRect(0, 0, W, 10);
    const cols = ['#3d7fc4', '#d63c3a', '#f4f6f9', '#2f3442', '#f2c14e', '#e06b98', '#6d8f5b'];
    for (const [x0, x1] of [[6, Math.round(W * 0.4)], [Math.round(W * 0.62), W - 6]]) {
      const ry = Math.round(floorY * 0.3);
      ctx.fillStyle = '#8a929a';
      ctx.fillRect(x0, ry, x1 - x0, 2);
      for (let x = x0 + 3, i = 0; x < x1 - 6; x += 7, i++) {
        ctx.fillStyle = cols[(i * 3 + x0) % cols.length];
        ctx.fillRect(x, ry + 3, 6, Math.round(floorY * 0.38) + (i % 3) * 3);
      }
    }
    const mx = Math.round(W * 0.47);
    ctx.fillStyle = '#c9a36a';
    ctx.fillRect(mx, 14, 22, floorY - 18);
    ctx.fillStyle = '#cfe3ee';
    ctx.fillRect(mx + 2, 16, 18, floorY - 22);
    ctx.fillStyle = '#eef7fb';
    ctx.fillRect(mx + 4, 18, 4, 20);
    perspectiveFloor(ctx, W, H, floorY, '#efe8df', '#dcd2c6');
  } else if (kind === 'bakery') {
    // bakery: cream tiles, bread shelves, the cake display
    ctx.fillStyle = '#fbf1dc';
    ctx.fillRect(0, 0, W, floorY);
    ctx.fillStyle = '#efe1c2';
    for (let y = 0; y < floorY; y += 8) ctx.fillRect(0, y, W, 1);
    ctx.fillStyle = '#e8a0b4';
    ctx.fillRect(0, 0, W, 8);
    ctx.fillStyle = '#fbf5ef';
    for (let x = 0; x < W; x += 12) ctx.fillRect(x, 0, 6, 8);
    for (let y = 18; y < floorY * 0.6; y += 18) {
      ctx.fillStyle = '#a8743f';
      ctx.fillRect(4, y + 10, Math.round(W * 0.34), 3);
      for (let x = 8; x < W * 0.34; x += 12) {
        ctx.fillStyle = '#d99d58';
        ctx.fillRect(x, y + 3, 9, 7);
        ctx.fillStyle = '#e6b46a';
        ctx.fillRect(x + 1, y + 3, 7, 2);
      }
    }
    const cx = Math.round(W * 0.6), cw = Math.round(W * 0.36), cy = Math.round(floorY * 0.5);
    ctx.fillStyle = '#c98a5a';
    ctx.fillRect(cx, cy + 18, cw, floorY - cy - 18);
    ctx.fillStyle = '#dff0f5';
    ctx.fillRect(cx, cy, cw, 18);
    for (let x = cx + 4, i = 0; x < cx + cw - 12; x += 16, i++) {
      ctx.fillStyle = ['#fbf5ef', '#6b4228', '#f6c6d6'][i % 3];
      ctx.fillRect(x, cy + 6, 12, 10);
      ctx.fillStyle = ['#e06b98', '#f2c14e', '#d63c3a'][i % 3];
      ctx.fillRect(x, cy + 6, 12, 2);
    }
    perspectiveFloor(ctx, W, H, floorY, '#f6f1e8', '#d9cbb4');
  } else if (kind === 'taxi') {
    // inside the taxi: the city sliding past the windscreen, the dashboard
    sky(ctx, W, floorY, '#8cc0e0', '#e2eef4');
    const t = performance.now() / 1000;
    for (let i = 0; i < 9; i++) {
      const w = 40 + (i * 13) % 30, h = 30 + (i * 23) % 50;
      const x = ((i * 61 - t * 40) % (W + 80) + W + 80) % (W + 80) - 60;
      ctx.fillStyle = ['#c9bfae', '#b8b1a6', '#d8d1c1', '#a39d93'][i % 4];
      ctx.fillRect(Math.round(x), floorY - h, w, h);
      ctx.fillStyle = '#8cbbd6';
      for (let y = floorY - h + 4; y < floorY - 6; y += 8) ctx.fillRect(Math.round(x) + 4, y, w - 8, 3);
    }
    for (let i = 0; i < 4; i++) {
      const x = ((i * 97 - t * 70) % (W + 40) + W + 40) % (W + 40) - 20;
      ctx.fillStyle = '#3f7a3a';
      ellipse(ctx, Math.round(x), floorY - 30, 12, 10, '#4f8f45');
      ctx.fillRect(Math.round(x) - 1, floorY - 22, 3, 22);
    }
    // windscreen frame and dashboard
    ctx.fillStyle = '#2b2f38';
    ctx.fillRect(0, 0, W, 8);
    ctx.fillRect(0, 0, 10, floorY);
    ctx.fillRect(W - 10, 0, 10, floorY);
    ctx.fillStyle = '#3a3f4a';
    ctx.fillRect(0, floorY - 10, W, H - floorY + 10);
    ctx.fillStyle = '#2b2f38';
    ctx.fillRect(0, floorY - 12, W, 3);
    // the meter (计价器) glowing red
    ctx.fillStyle = '#1c1622';
    ctx.fillRect(Math.round(W * 0.7), floorY - 26, 30, 12);
    ctx.fillStyle = '#ff5a4a';
    ctx.fillRect(Math.round(W * 0.7) + 3, floorY - 23, 22, 5);
    // rear-view mirror with a little charm
    ctx.fillStyle = '#2b2f38';
    ctx.fillRect(Math.round(W * 0.48), 8, 26, 7);
    ctx.fillStyle = '#d63c3a';
    ctx.fillRect(Math.round(W * 0.48) + 12, 15, 3, 10);
  } else if (kind === 'market') {
    // wet market: striped awnings, crates of vegetables, hanging bulbs
    ctx.fillStyle = '#d8d1c1';
    ctx.fillRect(0, 0, W, floorY);
    ctx.fillStyle = '#b8b1a6';
    for (let x = 0; x < W; x += 24) ctx.fillRect(x, 0, 2, floorY);
    const aw = ['#3d7fc4', '#d63c3a', '#3f9a4f'];
    for (let i = 0, x = 0; x < W; i++, x += 64) {
      for (let k = 0; k < 64; k += 8) {
        ctx.fillStyle = k % 16 ? '#fbf5ef' : aw[i % 3];
        ctx.fillRect(x + k, 6, 8, 10);
      }
      ctx.fillStyle = '#ffe6a0';
      ellipse(ctx, x + 32, 24, 3, 3, '#ffe6a0');
      ctx.fillStyle = '#6b4f2a';
      ctx.fillRect(x + 4, floorY - 30, 56, 30);
      ctx.fillStyle = '#8a6a3a';
      ctx.fillRect(x + 4, floorY - 30, 56, 3);
      for (let j = 0; j < 10; j++) {
        const col = [['#d63c3a', '#e8503f'], ['#3f9a4f', '#6dc06b'], ['#fbf1dc', '#f4e3c0'], ['#e8913a', '#f2b15a']][(i + Math.floor(j / 5)) % 4];
        ellipse(ctx, x + 10 + (j % 5) * 10, floorY - 34 - Math.floor(j / 5) * 5, 4, 3, col[j % 2]);
      }
    }
    perspectiveFloor(ctx, W, H, floorY, '#a8a396', '#8f8a7e');
  } else if (kind === 'metro') {
    ctx.fillStyle = '#e9e6df';
    ctx.fillRect(0, 0, W, floorY);
    ctx.fillStyle = '#d8d4cc';
    for (let x = 0; x < W; x += 16) ctx.fillRect(x, 0, 1, floorY);
    for (let y = 12; y < floorY; y += 16) ctx.fillRect(0, y, W, 1);
    ctx.fillStyle = '#5d5a66';
    ctx.fillRect(0, 0, W, 10);
    for (let x = 12; x < W; x += 48) {
      ctx.fillStyle = '#fffbe8';
      ctx.fillRect(x, 3, 26, 3);
    }
    ctx.fillStyle = P.line2;
    ctx.fillRect(0, Math.round(floorY * 0.62), W, 6);
    ctx.fillStyle = P.line2Dk;
    ctx.fillRect(0, Math.round(floorY * 0.62) + 6, W, 1);
    // Line 2 roundel
    const cx = Math.round(W * 0.16), cy = Math.round(floorY * 0.36);
    ellipse(ctx, cx, cy, 11, 11, P.white);
    ellipse(ctx, cx, cy, 9, 9, P.line2);
    ctx.fillStyle = P.white;
    [[-3, -4, 6, 2], [2, -3, 2, 3], [-3, 0, 6, 2], [-3, 1, 2, 3], [-3, 3, 7, 2]].forEach(([x, y, w, h]) => ctx.fillRect(cx + x, cy + y, w, h));
    ctx.fillStyle = '#9ea0a6';
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = '#8f9198';
    for (let i = 1, y = floorY; y < H; i++) {
      y = floorY + Math.round(i * i * 1.6);
      ctx.fillRect(0, y, W, 1);
    }
    ctx.fillStyle = P.tactile;
    ctx.fillRect(0, floorY, W, 3);
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, floorY);
    g.addColorStop(0, '#f3b98a');
    g.addColorStop(1, '#fbe3bd');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, floorY);
    ctx.fillStyle = '#fff3d6';
    ellipse(ctx, Math.round(W * 0.82), Math.round(floorY * 0.3), 9, 9, '#fff3d6');
    // distant skyline with the Pearl Tower
    ctx.fillStyle = '#e2a88c';
    const base = Math.round(floorY * 0.78);
    for (let x = 0, i = 0; x < W; i++) {
      const w = 10 + ((i * 37) % 17), h = 12 + ((i * 53) % 30);
      ctx.fillRect(x, base - h, w, h);
      x += w + 2;
    }
    const px = Math.round(W * 0.35);
    ctx.fillRect(px - 1, base - 58, 2, 58);
    ellipse(ctx, px, base - 22, 5, 5, '#d98a8c');
    ellipse(ctx, px, base - 42, 4, 4, '#d98a8c');
    // rooftops
    ctx.fillStyle = '#5a5667';
    for (let x = -8; x < W; x += 40) {
      ctx.fillRect(x, floorY - 14, 36, 14);
      ctx.fillRect(x + 4, floorY - 18, 28, 4);
    }
    ctx.fillStyle = '#b9b3aa';
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = '#a39d93';
    for (let i = 1, y = floorY; y < H; i++) {
      y = floorY + Math.round(i * i * 1.7);
      ctx.fillRect(0, y, W, 1);
    }
    for (let x = 0; x < W; x += 24) ctx.fillRect(x, floorY, 1, H - floorY);
  }
}
