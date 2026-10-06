// Typed-answer step (advanced mode): the player writes the Latin, and
// lexicon/latinCheck.js checks it by grammar, in any word order, with
// macrons optional. A wrong form gets an explanation; a word the game
// doesn't know is treated as a typo and costs nothing.
//
// step: { type: 'write', accept: [shape, …], model: 'Latin', en: 'English',
//         allow?: [word ids], react?: NPC line for a wrong answer }

import { checkLatin } from '../lexicon/latinCheck.js';
import { showLatin } from './hanziText.js';
import { shuffle } from '../core/rng.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function writeStep(step, ctx) {
  const { game } = ctx;
  const lex = game.lexicon;
  let hints = 0;
  let done = false;

  const el = document.createElement('div');
  el.className = 'step-write';
  el.innerHTML = `
    <form class="write-row" autocomplete="off">
      <input class="write-input" type="text" lang="la" spellcheck="false" autocapitalize="off" autocorrect="off" placeholder="Scrībe Latīnē… (macrons optional)" aria-label="Your answer in Latin">
      <button class="btn primary" type="submit">Check <kbd>Enter</kbd></button>
    </form>
    <div class="write-help" aria-live="polite"></div>`;
  const form = el.querySelector('form');
  const input = el.querySelector('input');
  const help = el.querySelector('.write-help');
  setTimeout(() => input.focus({ preventScroll: true }), 60);

  const say = (html, kind) => {
    help.className = `write-help ${kind}`;
    help.innerHTML = html;
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (done || ctx.locked()) return;
    const text = input.value.trim();
    if (!text) return;
    const r = checkLatin(text, step, { index: lex.index, words: lex.byId });
    const line = { zh: r.restored, py: '', en: '' };
    if (r.ok) {
      done = true;
      input.disabled = true;
      form.querySelector('button').disabled = true;
      lex.discoverText(r.restored);
      const same = r.restored.replace(/[^\p{L}]/gu, '').toLowerCase() === step.model.replace(/[^\p{L}]/gu, '').toLowerCase();
      say(`✓ <b>${esc(showLatin(r.restored, game))}</b>${same ? '' : `<br><small>Also possible: ${esc(showLatin(step.model, game))}</small>`}`, 'ok');
      ctx.answer({ correct: true, playerLine: { ...line, en: step.en ?? '' } });
      return;
    }
    const first = r.issues[0];
    if (first.kind === 'unknown') {
      // probably a typo: say so, but it costs no patience
      game.sfx.gateDenied?.();
      say(esc(first.text), 'typo');
      return;
    }
    say(r.issues.slice(0, 2).map((x) => esc(x.text)).join('<br>'), 'bad');
    ctx.answer({ correct: false, react: step.react, playerLine: line });
  });

  return {
    el,
    // First hint: the words to use (dictionary forms, shuffled).
    // Second: one correct answer.
    hint() {
      if (done) return false;
      if (hints === 0) {
        const ids = [...new Set(step.accept[0].filter((q) => !q.opt).map((q) => [q.w].flat()[0]))];
        const chips = shuffle(ids).map((id) => `<span class="write-chip">${esc(showLatin(lex.get(id)?.lemma ?? id, game))}</span>`).join('');
        say(`Use these words, in the right forms: ${chips}`, 'hint');
      } else if (hints === 1) {
        say(`One way to say it: <b>${esc(showLatin(step.model, game))}</b>`, 'hint');
      } else {
        return false;
      }
      hints++;
      input.focus({ preventScroll: true });
      return true;
    },
    onKey() {
      return false;
    },
  };
}
