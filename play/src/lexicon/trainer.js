// 练 Trainer — the phone's vocabulary trainer. Spaced-repetition review of
// every word you've discovered, in five modes:
//   flash    flashcards (recall, flip, grade yourself)
//   meaning  汉字 → pick the English meaning
//   reverse  English → pick the 汉字
//   listen   hear it → pick the 汉字 (no pinyin)
//   tones    pick the pinyin with the right tone marks
// Answers move words between Leitner boxes (lexicon.drill); sessions favour
// words that are due and weak. A daily streak rewards coming back.

import { shuffle } from '../core/rng.js';
import { LEVEL_LABEL } from './hskData.js';
import { STATUS_LABEL } from './lexicon.js';
import { pinyinTones } from '../audio/speech.js';

const SESSION = 10;

const MODES = [
  { id: 'flash', icon: '🃏', zh: '闪卡', en: 'Flashcards', desc: 'Recall the meaning, flip, grade yourself' },
  { id: 'meaning', icon: '💡', zh: '意思', en: 'Meaning quiz', desc: '汉字 → pick the English' },
  { id: 'reverse', icon: '🔁', zh: '认字', en: 'Reverse quiz', desc: 'English → pick the 汉字' },
  { id: 'listen', icon: '🔊', zh: '听力', en: 'Listening', desc: 'Hear it → pick the 汉字' },
  { id: 'tones', icon: '🎵', zh: '声调', en: 'Tones', desc: 'Pick the correctly toned pinyin' },
];

const DECKS = [
  { id: 'smart', label: '⭐ Smart mix' },
  { id: 'due', label: '⏰ Due' },
  { id: 'weak', label: '💪 Weak' },
  { id: '1', label: 'HSK 1' },
  { id: '2', label: 'HSK 2' },
  { id: '3', label: 'HSK 3' },
  { id: '4', label: 'HSK 4' },
  { id: '0', label: 'Places' },
];

// ---------------------------------------------------------------- tones ---

const MARKS = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', ü: 'ǖǘǚǜ' };

function markedVowel(ch) {
  for (const [v, marks] of Object.entries(MARKS)) {
    const t = marks.indexOf(ch);
    if (t >= 0) return { v, tone: t + 1 };
  }
  return null;
}

export function stripTones(py) {
  return [...py.normalize('NFC')].map((ch) => markedVowel(ch)?.v ?? ch).join('');
}

// Same pinyin with at least one syllable's tone changed.
function retone(py, rand = Math.random) {
  const chars = [...py.normalize('NFC')];
  const idx = chars.map((c, i) => (markedVowel(c) ? i : -1)).filter((i) => i >= 0);
  if (!idx.length) return null;
  const out = [...chars];
  const force = idx[Math.floor(rand() * idx.length)];
  for (const i of idx) {
    if (i !== force && rand() < 0.5) continue;
    const { v, tone } = markedVowel(chars[i]);
    const choices = [1, 2, 3, 4].filter((t) => t !== tone);
    out[i] = MARKS[v][choices[Math.floor(rand() * choices.length)] - 1];
  }
  return out.join('');
}

function toneVariants(py) {
  const seen = new Set([py]);
  const out = [];
  for (let tries = 0; tries < 40 && out.length < 3; tries++) {
    const v = retone(py);
    if (v && !seen.has(v)) {
      seen.add(v);
      out.push(v);
    }
  }
  return out;
}

const dayKey = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

// -------------------------------------------------------------- trainer ---

export class Trainer {
  constructor(game, body) {
    this.game = game;
    this.body = body;
    this.view = 'home';
    this.deck = 'smart';
    this.session = null;
  }

  get lex() {
    return this.game.lexicon;
  }

  stats() {
    return (this.game.state.stats.trainer ??= { sessions: 0, answered: 0, correct: 0, dayStreak: 0, lastDay: null });
  }

  streak() {
    const st = this.stats();
    const y = new Date();
    y.setDate(y.getDate() - 1);
    return st.lastDay === dayKey(new Date()) || st.lastDay === dayKey(y) ? st.dayStreak : 0;
  }

  pool(mode) {
    let words = this.lex.known();
    if (mode === 'tones') words = words.filter((w) => pinyinTones(w.pinyin).some((t) => t !== 5) && toneVariants(w.pinyin).length >= 3);
    const d = this.deck;
    if (d === 'due') words = words.filter((w) => this.lex.isDue(w.id));
    else if (d === 'weak') words = words.filter((w) => (this.lex.record(w.id)?.box ?? 0) <= 1 && this.lex.status(w.id) !== 'mastered');
    else if (/^\d$/.test(d)) words = words.filter((w) => String(w.level) === d);
    return words;
  }

  available(mode) {
    const n = this.pool(mode).length;
    if (!n) return { ok: false, why: 'No words in this deck yet' };
    if (['meaning', 'reverse', 'listen'].includes(mode) && this.lex.known().length < 4) return { ok: false, why: 'Discover at least 4 words first' };
    return { ok: true, n: Math.min(SESSION, n) };
  }

  // Due words first, then the lowest SRS boxes, lightly shuffled.
  pick(mode) {
    const now = Date.now();
    const score = (w) => {
      const r = this.lex.record(w.id) ?? {};
      return (!r.due || r.due <= now ? 0 : 10) + (r.box ?? 0) + Math.random() * 2;
    };
    return shuffle(this.pool(mode).sort((a, b) => score(a) - score(b)).slice(0, SESSION));
  }

  render() {
    if (this.view === 'q') this.renderQuestion();
    else if (this.view === 'summary') this.renderSummary();
    else this.renderHome();
  }

  // ------------------------------------------------------------- home

  renderHome() {
    const known = this.lex.known();
    const due = this.lex.dueWords().length;
    const st = this.stats();
    const streak = this.streak();
    this.body.innerHTML = `
      <div class="app-head"><h3><span class="zh">练</span> Trainer</h3><span class="tr-streak" title="Days in a row">🔥 ${streak} day${streak === 1 ? '' : 's'}</span></div>
      <div class="lex-sum tr-sum">
        <div><b>${known.length}</b>words known</div>
        <div class="${due ? 'tr-due' : ''}"><b>${due}</b>due now</div>
        <div><b>${st.answered ? Math.round((st.correct / st.answered) * 100) : 0}%</b>accuracy</div>
      </div>
      <div class="chips">${DECKS.map((d) => `<button class="chip ${this.deck === d.id ? 'on' : ''}" data-deck="${d.id}">${d.label}</button>`).join('')}</div>
      <div class="tr-modes">${MODES.map((m, i) => {
        const a = this.available(m.id);
        return `<button class="tr-mode" data-mode="${m.id}" ${a.ok ? '' : 'disabled'}>
          <span class="tr-ic">${m.icon}</span>
          <span class="tr-t"><b><span class="zh">${m.zh}</span> ${m.en}</b><small>${a.ok ? `${m.desc} · ${a.n} words` : a.why}</small></span>
          <kbd>${i + 1}</kbd></button>`;
      }).join('')}</div>
      <p class="tr-note">Reviews space out as you get words right: 1 min → 10 min → 1 day → 3 → 7 → 16 days. Two correct recalls mark a word <b>Practiced</b>; hint-free tasks make it <b>Mastered</b>.</p>`;
    this.body.querySelectorAll('[data-deck]').forEach((b) => b.addEventListener('click', () => {
      this.deck = b.dataset.deck;
      this.game.sfx.menu();
      this.render();
    }));
    this.body.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => this.start(b.dataset.mode)));
  }

  start(mode) {
    if (!this.available(mode).ok) return;
    const words = this.pick(mode);
    this.session = { mode, words, i: 0, correct: 0, missed: [] };
    this.view = 'q';
    this.game.sfx.phoneOpen();
    this.render();
  }

  // --------------------------------------------------------- question

  current() {
    return this.session.words[this.session.i];
  }

  options(w) {
    const mode = this.session.mode;
    if (mode === 'tones') {
      return shuffle([{ text: w.pinyin, correct: true }, ...toneVariants(w.pinyin).map((t) => ({ text: t, correct: false }))]);
    }
    const others = this.lex.known().filter((x) => x.id !== w.id && (mode !== 'meaning' || x.en !== w.en));
    const same = others.filter((x) => x.level === w.level);
    const distract = shuffle(same.length >= 3 ? same : others).slice(0, 3);
    return shuffle([w, ...distract].map((x) => ({ word: x, correct: x.id === w.id })));
  }

  renderQuestion() {
    const s = this.session;
    const w = this.current();
    s.answered = false;
    s.flipped = false;
    const head = `<div class="app-head tr-head"><button class="chip" data-act="quit">‹ Quit</button>
      <span class="tr-progress"><i style="width:${(s.i / s.words.length) * 100}%"></i></span><small>${s.i + 1}/${s.words.length}</small></div>`;
    const say = () => this.game.speech.speak(w.hanzi, w.pinyin);
    let prompt = '';
    if (s.mode === 'flash' || s.mode === 'meaning') prompt = `<div class="tr-hz">${w.hanzi}</div>${s.mode === 'meaning' ? `<div class="tr-py py">${w.pinyin}</div>` : ''}`;
    if (s.mode === 'reverse') prompt = `<div class="tr-en">${w.en}</div><div class="tr-sub">${LEVEL_LABEL[w.level]} · ${w.cat}</div>`;
    if (s.mode === 'listen') prompt = '<button class="tr-listen" data-act="say">🔊</button><div class="tr-sub">Tap to hear it again</div>';
    if (s.mode === 'tones') prompt = `<div class="tr-hz">${w.hanzi}</div><div class="tr-plain">${stripTones(w.pinyin)}</div><div class="tr-sub">${w.en}</div>`;

    let body = '';
    if (s.mode === 'flash') {
      body = `<div class="tr-back hidden"><div class="tr-py">${w.pinyin}</div><div class="tr-en">${w.en}</div>
          ${w.example ? `<div class="tr-ex">${w.example.zh}<small>${w.example.en}</small></div>` : ''}</div>
        <div class="tr-actions">
          <button class="btn primary" data-act="flip">Show answer <kbd>Space</kbd></button>
          <button class="btn ghost hidden" data-grade="0">✗ 再来 Again <kbd>1</kbd></button>
          <button class="btn primary hidden" data-grade="1">✓ 记得 Got it <kbd>2</kbd></button>
        </div>`;
    } else {
      s.opts = this.options(w);
      body = `<div class="tr-opts ${s.mode}">${s.opts.map((o, i) => {
        const inner = s.mode === 'meaning' ? o.word.en
          : s.mode === 'tones' ? o.text
            : `<span class="tr-o-hz">${o.word.hanzi}</span>${s.mode === 'reverse' ? `<span class="py">${o.word.pinyin}</span>` : ''}`;
        return `<button class="tr-opt" data-opt="${i}"><kbd>${i + 1}</kbd>${inner}</button>`;
      }).join('')}</div>
      <div class="tr-feedback"></div>
      <div class="tr-actions"><button class="btn primary hidden" data-act="next">Next ▶ <kbd>Space</kbd></button></div>`;
    }
    this.body.innerHTML = `${head}<div class="tr-card ${s.mode}">${prompt}</div>${body}`;
    this.body.querySelector('[data-act="quit"]').addEventListener('click', () => this.quit());
    this.body.querySelector('[data-act="say"]')?.addEventListener('click', say);
    this.body.querySelector('[data-act="flip"]')?.addEventListener('click', () => this.flip());
    this.body.querySelectorAll('[data-grade]').forEach((b) => b.addEventListener('click', () => this.grade(b.dataset.grade === '1')));
    this.body.querySelectorAll('[data-opt]').forEach((b) => b.addEventListener('click', () => this.choose(Number(b.dataset.opt))));
    this.body.querySelector('[data-act="next"]')?.addEventListener('click', () => this.next());
    if (s.mode === 'listen') setTimeout(say, 250);
  }

  flip() {
    const s = this.session;
    if (s.flipped) return;
    s.flipped = true;
    this.body.querySelector('.tr-back').classList.remove('hidden');
    this.body.querySelector('[data-act="flip"]').classList.add('hidden');
    this.body.querySelectorAll('[data-grade]').forEach((b) => b.classList.remove('hidden'));
    this.game.sfx.menu();
    const w = this.current();
    this.game.speech.speak(w.hanzi, w.pinyin);
  }

  grade(correct) {
    const s = this.session;
    if (!s.flipped || s.answered) return;
    this.record(correct);
    this.next();
  }

  choose(i) {
    const s = this.session;
    if (s.answered || !s.opts?.[i]) return;
    const correct = s.opts[i].correct;
    this.record(correct);
    const btns = this.body.querySelectorAll('.tr-opt');
    btns.forEach((b, j) => {
      b.disabled = true;
      if (s.opts[j].correct) b.classList.add('right');
    });
    if (!correct) btns[i].classList.add('wrong');
    const w = this.current();
    const st = this.lex.status(w.id);
    this.body.querySelector('.tr-feedback').innerHTML = `${correct ? '✓ 对！' : '✗ 不对'} <b class="zh">${w.hanzi}</b> <span class="py">${w.pinyin}</span> — ${w.en} <span class="badge st-${st}">${STATUS_LABEL[st]}</span>`;
    this.body.querySelector('[data-act="next"]').classList.remove('hidden');
    this.game.speech.speak(w.hanzi, w.pinyin);
  }

  record(correct) {
    const s = this.session;
    const w = this.current();
    s.answered = true;
    this.lex.drill(w.id, correct);
    const st = this.stats();
    st.answered++;
    if (correct) {
      st.correct++;
      s.correct++;
      this.game.sfx.select(s.correct);
    } else {
      s.missed.push(w.id);
      this.game.sfx.error();
    }
  }

  next() {
    const s = this.session;
    if (!s.answered) return;
    s.i++;
    if (s.i >= s.words.length) this.finish();
    else this.render();
  }

  finish() {
    const st = this.stats();
    st.sessions++;
    const today = dayKey(new Date());
    const y = new Date();
    y.setDate(y.getDate() - 1);
    if (st.lastDay !== today) {
      st.dayStreak = st.lastDay === dayKey(y) ? st.dayStreak + 1 : 1;
      st.lastDay = today;
    }
    this.view = 'summary';
    const s = this.session;
    if (s.correct === s.words.length) this.game.sfx.fanfare();
    else this.game.sfx.success();
    this.game.save();
    this.render();
  }

  renderSummary() {
    const s = this.session;
    const pct = s.correct / s.words.length;
    const stars = pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : pct >= 0.5 ? 1 : 0;
    const mode = MODES.find((m) => m.id === s.mode);
    const missed = [...new Set(s.missed)].map((id) => this.lex.get(id));
    this.body.innerHTML = `
      <div class="app-head"><h3><span class="zh">练</span> ${mode.en}</h3><span class="tr-streak">🔥 ${this.streak()}</span></div>
      <div class="tr-result">
        <div class="stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'on' : ''}">★</span>`).join('')}</div>
        <div class="tr-score"><b>${s.correct}</b>/${s.words.length}</div>
        <div class="tr-sub">${pct === 1 ? '太棒了！Perfect!' : pct >= 0.7 ? '很好！Great work!' : '加油！Keep going!'}</div>
      </div>
      ${missed.length ? `<div class="tr-missed"><h4>Review these</h4>${missed.map((w) => `<button class="res-chip" data-say="${w.id}"><span class="hz">${w.hanzi}</span><span class="py">${w.pinyin}</span><span class="tr-m-en">${w.en}</span></button>`).join('')}</div>` : ''}
      <div class="tr-actions">
        <button class="btn ghost" data-act="home">‹ Trainer</button>
        <button class="btn primary" data-act="again">↺ Again <kbd>Space</kbd></button>
      </div>`;
    this.body.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', () => {
      const w = this.lex.get(b.dataset.say);
      this.game.speech.speak(w.hanzi, w.pinyin);
    }));
    this.body.querySelector('[data-act="home"]').addEventListener('click', () => this.quit());
    this.body.querySelector('[data-act="again"]').addEventListener('click', () => this.start(s.mode));
  }

  quit() {
    this.view = 'home';
    this.session = null;
    this.game.sfx.menu();
    this.render();
  }

  // Keyboard while the Trainer tab is open. Returns true if handled.
  onKey(e) {
    const k = e.key;
    const n = Number(k);
    if (this.view === 'home') {
      if (n >= 1 && n <= MODES.length) {
        this.start(MODES[n - 1].id);
        return true;
      }
      return false;
    }
    if (this.view === 'summary') {
      if (k === ' ' || k === 'Enter') { this.start(this.session.mode); return true; }
      if (k === 'Escape' || k === 'Backspace') { this.quit(); return true; }
      return false;
    }
    const s = this.session;
    if (k === 'Escape') { this.quit(); return true; }
    if (s.mode === 'flash') {
      if (k === ' ' || k === 'Enter') { if (!s.flipped) this.flip(); else this.grade(true); return true; }
      if (s.flipped && (k === '1' || k === '2')) { this.grade(k === '2'); return true; }
      return true;
    }
    if (!s.answered && n >= 1 && n <= (s.opts?.length ?? 0)) { this.choose(n - 1); return true; }
    if (s.answered && (k === ' ' || k === 'Enter')) { this.next(); return true; }
    return true;
  }
}
