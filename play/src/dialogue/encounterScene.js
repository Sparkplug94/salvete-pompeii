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
import { rec } from '../core/transcript.js';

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
    rec({ type: 'encounter', phase: 'start', task: this.def.id, npc: this.task.npc, name: this.task.npcName.en });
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
        <div class="enc-narr"></div>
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
    this.$narr = $('.enc-narr');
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
    this.$narr.textContent = node.narrate;
    if (node.narrate) rec({ type: 'say', mode: 'encounter', speaker: null, name: null, text: node.narrate, en: null });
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
    rec({ type: 'say', mode: 'encounter', speaker: this.task.npc, name: this.task.npcName.zh, text: l.zh, en: l.en, react });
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
    rec({ type: 'say', mode: 'encounter', speaker: 'you', text: l.zh, en: l.en ?? null });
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
        setTimeout(() => this.alive && g.speech.speak(r.playerLine.zh, '', { speaker: 'Tū' }), 350);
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
    g.speech.speak(o.zh, '', { speaker: 'Tū' });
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
    rec({ type: 'encounter', phase: 'end', task: this.def.id, npc: this.task.npc, name: this.task.npcName.en, outcome: result.outcome ?? (result.success ? 'success' : result.left ? 'left' : 'fail') });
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
    const kind = ROMAN_PLATFORM[this.task.backdrop] ? this.task.backdrop : 'street';
    drawRomanBackdrop(ctx, W, H, panelTop, kind);

    const k = easeOut(Math.min(1, this.time / 0.7));
    const npcX = Math.round(W * 0.7);
    // Stand the NPC above the player's name plate so it is never covered.
    const plateTop = visualRect(this.root.querySelector('.enc-plate.me')).top * r.cssToWorld;
    const npcBase = Math.round(Math.max(70, Math.min(panelTop * 0.8, plateTop - 6)));
    const meX = Math.round(W * 0.24);
    const nx = Math.round(-60 + (npcX + 60) * k);
    const mx = Math.round(W + 60 + (meX - W - 60) * k);

    ellipse(ctx, nx, npcBase, 46, 9, 'rgba(40,30,50,0.18)');
    const [plDk, plHi] = ROMAN_PLATFORM[kind];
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
