// Overworld text box: typewriter lines (Chinese lines are tappable, spoken
// aloud and feed the lexicon), plus simple menus. Promise-based so map
// scripts can `await say(...)` / `await choose(...)`.

import { line as toLine } from './dialogueTree.js';
import { renderHanzi, hideWordPopover } from './hanziText.js';
import { personalize, playerName } from '../story/profile.js';
import { recSay } from '../core/transcript.js';

const HZ_RATE = 45; // Latin letters per second
const EN_RATE = 55; // latin chars per second

export class DialogueBox {
  constructor(game, parent) {
    this.game = game;
    this.el = document.createElement('div');
    this.el.className = 'dialog hidden';
    this.el.innerHTML = `
      <div class="dlg-speaker"></div>
      <div class="dlg-hz"></div>
      <div class="dlg-py py"></div>
      <div class="dlg-en"></div>
      <div class="dlg-text"></div>
      <div class="dlg-choices"></div>
      <div class="dlg-next">▼</div>`;
    parent.appendChild(this.el);
    this.$ = (s) => this.el.querySelector(s);
    this.active = false;
    this.choice = null;
    this.el.addEventListener('click', (e) => {
      if (e.target.closest('.hz-word') || e.target.closest('.dlg-choices')) return;
      if (!this.choice) this.advance();
    });
    game.input.onRawKey((e) => {
      if (!this.active || !this.choice) return false;
      const n = Number(e.key);
      if (n >= 1 && n <= this.choice.options.length) {
        this.pick(n - 1);
        return true;
      }
      return false;
    });
  }

  say(lines, defaults = {}) {
    // {NAME}, {C}, {CITY} … → the player's own name and country.
    lines = personalize(lines, this.game.state);
    const list = (Array.isArray(lines) && !isTuple(lines) ? lines : [lines]).map((l) => ({ ...defaults, ...toLine(l) }));
    return new Promise((resolve) => {
      this.lines = list;
      this.index = 0;
      this.onDone = resolve;
      this.open();
      this.showLine();
    });
  }

  // prompt: a line (or null), options: array of strings → resolves index
  choose(prompt, options, defaults = {}) {
    prompt = personalize(prompt, this.game.state);
    options = personalize(options, this.game.state);
    return new Promise((resolve) => {
      this.lines = prompt ? [{ ...defaults, ...toLine(prompt) }] : [{ text: '' }];
      this.index = 0;
      this.open();
      this.showLine();
      this.finishTyping();
      this.choice = { options, sel: 0, resolve };
      const box = this.$('.dlg-choices');
      box.innerHTML = '';
      options.forEach((opt, i) => {
        const b = document.createElement('button');
        b.className = 'dlg-choice';
        b.innerHTML = `<kbd>${i + 1}</kbd> ${opt}`;
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          this.pick(i);
        });
        box.appendChild(b);
      });
      this.highlightChoice();
    });
  }

  open() {
    this.active = true;
    this.el.classList.remove('hidden');
  }

  close() {
    this.active = false;
    this.choice = null;
    this.el.classList.add('hidden');
    this.$('.dlg-choices').innerHTML = '';
    hideWordPopover();
  }

  showLine() {
    const l = this.lines[this.index];
    const g = this.game;
    recSay(g, l);
    // Your own lines carry your name (the voice stays the 'You' voice).
    this.$('.dlg-speaker').textContent = l.speaker === 'You' ? playerName(this.game.state) : l.speaker ?? '';
    this.$('.dlg-speaker').classList.toggle('hidden', !l.speaker);
    this.el.classList.toggle('is-narration', !l.zh);
    this.$('.dlg-next').classList.remove('show');
    this.$('.dlg-choices').innerHTML = '';
    if (l.zh) {
      this.hz = renderHanzi(this.$('.dlg-hz'), l.zh, g);
      this.total = this.hz.chars.length;
      this.rate = HZ_RATE;
      this.$('.dlg-py').textContent = l.py ?? '';
      this.$('.dlg-en').textContent = l.en ?? '';
      this.$('.dlg-text').textContent = '';
      if (l.speak !== false) g.speech.speak(l.zh, l.py, { speaker: l.speaker });
    } else {
      this.hz = null;
      this.$('.dlg-hz').innerHTML = '';
      this.$('.dlg-py').textContent = '';
      this.$('.dlg-en').textContent = '';
      this.text = l.text ?? '';
      this.total = this.text.length;
      this.rate = EN_RATE;
    }
    this.shown = 0;
    this.typing = true;
    this.renderReveal();
  }

  renderReveal() {
    const n = Math.floor(this.shown);
    if (this.hz) this.hz.reveal(n);
    else this.$('.dlg-text').textContent = this.text.slice(0, n);
  }

  finishTyping() {
    this.shown = this.total;
    this.typing = false;
    this.renderReveal();
    if (!this.choice) this.$('.dlg-next').classList.add('show');
  }

  advance() {
    if (!this.active || this.choice) return;
    if (this.typing) {
      this.finishTyping();
      return;
    }
    this.game.sfx.menu();
    this.index++;
    if (this.index >= this.lines.length) {
      this.close();
      const done = this.onDone;
      this.onDone = null;
      done?.();
    } else {
      this.showLine();
    }
  }

  pick(i) {
    const c = this.choice;
    if (!c) return;
    this.game.sfx.select(i);
    this.close();
    c.resolve(i);
  }

  highlightChoice() {
    const btns = this.el.querySelectorAll('.dlg-choice');
    btns.forEach((b, i) => b.classList.toggle('sel', i === this.choice.sel));
  }

  update(dt, input) {
    if (!this.active) return;
    if (this.typing) {
      const before = Math.floor(this.shown);
      this.shown = Math.min(this.total, this.shown + dt * this.rate);
      const now = Math.floor(this.shown);
      if (now !== before && now % 2 === 0) this.game.sfx.blip(now % 3);
      this.renderReveal();
      if (this.shown >= this.total) this.finishTyping();
    }
    if (this.choice) {
      if (input.pressed('up')) { this.choice.sel = (this.choice.sel + this.choice.options.length - 1) % this.choice.options.length; this.highlightChoice(); this.game.sfx.menu(); }
      if (input.pressed('down')) { this.choice.sel = (this.choice.sel + 1) % this.choice.options.length; this.highlightChoice(); this.game.sfx.menu(); }
      if (input.pressed('confirm')) this.pick(this.choice.sel);
    } else if (input.pressed('confirm')) {
      this.advance();
    }
  }
}

// ['Latīna', 'English'] or Nǐ Hǎo's ['中文', 'pīnyīn', 'English'] – a single line, not a list of lines.
function isTuple(v) {
  return Array.isArray(v) && v.length >= 2 && v.length <= 3 && v.every((x) => typeof x === 'string');
}
