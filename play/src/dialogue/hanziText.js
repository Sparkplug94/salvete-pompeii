// Renders Latin text as tappable, lexicon-aware words (with a typewriter
// reveal) and owns the word popover. (The file keeps its Nǐ Hǎo name.)
//
// The popover is Latin first, like the margins of Familia Romana: a tap shows
// the form's parse and a Latin explanation, which costs nothing. A second tap
// ("English") shows the meaning and emits 'lexicon:lookup', so the encounter
// can withhold that word's clean credit for the rest of the task.

import { visualRect } from '../ui/uiScale.js';
import { LEVEL_LABEL } from '../lexicon/latinData.js';
import { STATUS_LABEL } from '../lexicon/lexicon.js';
import { describeCell, stripMacrons } from '../lexicon/latin.js';

let popover = null;
let popoverWord = null;

// Latin as the player has chosen to see it (macrons on or off).
export function showLatin(text, game) {
  return game.state.settings.macrons === false ? stripMacrons(text) : text;
}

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
      span.title = 'Tap for help';
      span.addEventListener('click', (e) => {
        e.stopPropagation();
        showWordPopover(game, tok.id, span, tok.text, tok.hits);
      });
    } else {
      span.className = 'hz-plain';
    }
    for (const ch of showLatin(tok.text, game)) {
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

export function showWordPopover(game, id, anchor, form = null, hits = null) {
  const lex = game.lexicon;
  const w = lex.get(id);
  if (!w) return;
  if (!popover) {
    popover = document.createElement('div');
    popover.className = 'word-pop';
    document.body.appendChild(popover);
    document.addEventListener('pointerdown', (e) => {
      if (popover && !popover.contains(e.target) && !e.target.closest?.('.hz-word')) hideWordPopover();
    });
  }
  const key = `${id}:${form ?? ''}`;
  if (popoverWord === key && popover.classList.contains('open')) {
    hideWordPopover();
    return;
  }
  popoverWord = key;
  lex.discover([id]);
  const st = lex.status(id);
  const cells = (hits ?? lex.parse(form ?? w.lemma)).filter((h) => h.id === id).map((h) => describeCell(h.cell)).filter(Boolean);
  const parse = form && form !== w.lemma && cells.length ? `<div class="wp-parse">${showLatin(form, game)} = ${[...new Set(cells)].join(' / ')}</div>` : '';
  popover.innerHTML = `
    <div class="wp-top">
      <span class="wp-hz">${showLatin(w.lemma, game)}</span>
      <button class="wp-say" aria-label="Play pronunciation">🔊</button>
    </div>
    <div class="wp-py">${showLatin(w.dict, game)}</div>
    ${parse}
    ${w.gl ? `<div class="wp-gl">${showLatin(w.gl, game)}</div>` : ''}
    <button class="wp-en-btn">English <small>(the word won’t count as hint-free)</small></button>
    <div class="wp-en hidden">${w.en}</div>
    <div class="wp-meta"><span class="badge lvl-${w.level}">${LEVEL_LABEL[w.level]}</span><span class="badge st-${st}">${STATUS_LABEL[st]}</span></div>`;
  popover.querySelector('.wp-say').addEventListener('click', () => game.speech.speak(w.lemma));
  popover.querySelector('.wp-en-btn').addEventListener('click', (e) => {
    e.currentTarget.remove();
    popover.querySelector('.wp-en').classList.remove('hidden');
    game.bus.emit('lexicon:lookup', { id });
  });
  popover.classList.add('open');
  const r = visualRect(anchor);
  const pw = 240;
  const left = Math.max(8, Math.min(window.innerWidth - pw - 8, r.left + r.width / 2 - pw / 2));
  popover.style.left = `${left}px`;
  popover.style.width = `${pw}px`;
  popover.style.top = '';
  popover.style.bottom = '';
  if (r.top > 220) popover.style.bottom = `${window.innerHeight - r.top + 8}px`;
  else popover.style.top = `${r.bottom + 8}px`;
  game.speech.speak(form ?? w.lemma);
}

export function hideWordPopover() {
  popover?.classList.remove('open');
  popoverWord = null;
}
