// Renders Chinese text as tappable, lexicon-aware words (with a typewriter
// reveal) and owns the word popover that shows pinyin / meaning / status.

import { visualRect } from '../ui/uiScale.js';
import { LEVEL_LABEL } from '../lexicon/hskData.js';
import { STATUS_LABEL } from '../lexicon/lexicon.js';

let popover = null;
let popoverWord = null;

export function renderHanzi(el, text, game, { discover = true } = {}) {
  const lex = game.lexicon;
  const fresh = new Set(discover ? lex.discoverText(text) : []);
  el.innerHTML = '';
  const chars = [];
  for (const tok of lex.segment(text)) {
    const span = document.createElement('span');
    if (tok.id) {
      span.className = `hz-word st-${lex.status(tok.id)}${fresh.has(tok.id) ? ' is-new' : ''}`;
      span.dataset.word = tok.id;
      span.title = 'Tap for meaning';
      span.addEventListener('click', (e) => {
        e.stopPropagation();
        showWordPopover(game, tok.id, span);
      });
    } else {
      span.className = 'hz-plain';
    }
    for (const ch of tok.text) {
      const c = document.createElement('span');
      c.className = 'hz-ch';
      c.textContent = ch;
      span.appendChild(c);
      chars.push(c);
    }
    el.appendChild(span);
  }
  return {
    chars,
    reveal(n) {
      for (let i = 0; i < chars.length; i++) chars[i].classList.toggle('hz-hidden', i >= n);
    },
  };
}

export function showWordPopover(game, id, anchor) {
  const w = game.lexicon.get(id);
  if (!w) return;
  if (!popover) {
    popover = document.createElement('div');
    popover.className = 'word-pop';
    document.body.appendChild(popover);
    document.addEventListener('pointerdown', (e) => {
      if (popover && !popover.contains(e.target) && !e.target.closest?.('.hz-word')) hideWordPopover();
    });
  }
  if (popoverWord === id && popover.classList.contains('open')) {
    hideWordPopover();
    return;
  }
  popoverWord = id;
  game.lexicon.discover([id]);
  const st = game.lexicon.status(id);
  popover.innerHTML = `
    <div class="wp-top">
      <span class="wp-hz">${w.hanzi}</span>
      <button class="wp-say" aria-label="Play pronunciation">🔊</button>
    </div>
    <div class="wp-py">${w.pinyin}</div>
    <div class="wp-en">${w.en}</div>
    <div class="wp-meta"><span class="badge lvl-${w.level}">${LEVEL_LABEL[w.level]}</span><span class="badge st-${st}">${STATUS_LABEL[st]}</span></div>`;
  popover.querySelector('.wp-say').addEventListener('click', () => game.speech.speak(w.hanzi, w.pinyin));
  popover.classList.add('open');
  const r = visualRect(anchor);
  const pw = 220;
  const left = Math.max(8, Math.min(window.innerWidth - pw - 8, r.left + r.width / 2 - pw / 2));
  popover.style.left = `${left}px`;
  popover.style.width = `${pw}px`;
  const below = r.bottom + 8;
  popover.style.top = '';
  popover.style.bottom = '';
  if (r.top > 200) popover.style.bottom = `${window.innerHeight - r.top + 8}px`;
  else popover.style.top = `${below}px`;
  game.speech.speak(w.hanzi, w.pinyin);
}

export function hideWordPopover() {
  popover?.classList.remove('open');
  popoverWord = null;
}
