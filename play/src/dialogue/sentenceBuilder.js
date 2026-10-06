// Sentence-builder step: tap word tiles into a sentence.
// Tiles are Latin forms (step.target + step.distractors). Latin word order is
// free, so by default the check is "the right forms, any order"
// (step.order: 'free'); 'fixed' keeps Nǐ Hǎo's exact-order check. The
// distractors are other forms of the same words, which is where case gets
// learned. step.reacts maps a wrong tile to its own joke reaction.
// Hints: first remove a wrong tile from the answer or bank, then pulse a
// tile the sentence still needs.

import { shuffle } from '../core/rng.js';
import { showLatin } from './hanziText.js';

export function buildStep(step, ctx) {
  const { game } = ctx;
  const lex = game.lexicon;
  const free = (step.order ?? 'free') === 'free';
  const tiles = shuffle([...step.target, ...(step.distractors ?? [])]).map((form, i) => ({
    key: i, form, id: lex.parse(form)[0]?.id ?? null, used: false, gone: false,
  }));
  let answer = [];
  let busy = false;

  const el = document.createElement('div');
  el.className = 'step-build';
  el.innerHTML = `
    <div class="build-answer" aria-live="polite"></div>
    <div class="build-bank"></div>
    <div class="build-actions">
      <button class="btn ghost" data-a="undo">⌫ Undo</button>
      <button class="btn ghost" data-a="clear">Clear</button>
      <button class="btn primary" data-a="submit">✓ Dīc · Say it <kbd>Enter</kbd></button>
    </div>`;
  const $answer = el.querySelector('.build-answer');
  const $bank = el.querySelector('.build-bank');

  function tileEl(t, idx, inAnswer) {
    const b = document.createElement('button');
    b.className = `tile${t.used && !inAnswer ? ' ghost' : ''}`;
    b.dataset.key = t.key;
    b.innerHTML = `${inAnswer ? '' : `<kbd>${idx + 1}</kbd>`}<span class="t-hz">${showLatin(t.form, game)}</span>`;
    b.addEventListener('click', () => (inAnswer ? remove(t) : add(t)));
    return b;
  }

  function render() {
    $answer.innerHTML = '';
    if (!answer.length) {
      const ph = document.createElement('span');
      ph.className = 'build-ph';
      ph.textContent = 'Tap words (or press 1–9) to build your sentence';
      $answer.appendChild(ph);
    }
    answer.forEach((t, i) => $answer.appendChild(tileEl(t, i, true)));
    if (answer.length && step.punct) {
      const p = document.createElement('span');
      p.className = 'build-punct';
      p.textContent = step.punct;
      $answer.appendChild(p);
    }
    $bank.innerHTML = '';
    tiles.filter((t) => !t.gone).forEach((t, i) => $bank.appendChild(tileEl(t, i, false)));
  }

  function add(t) {
    if (busy || t.used || t.gone || ctx.locked()) return;
    t.used = true;
    answer.push(t);
    game.sfx.select(answer.length);
    if (game.state.settings.speakTiles) game.speech.speak(t.form);
    if (t.id) lex.discover([t.id]);
    render();
  }

  function remove(t) {
    if (busy || ctx.locked()) return;
    const i = answer.indexOf(t);
    if (i < 0) return;
    answer.splice(i, 1);
    t.used = false;
    game.sfx.deselect();
    render();
  }

  function undo() {
    const t = answer[answer.length - 1];
    if (t) remove(t);
  }

  function clear() {
    if (busy) return;
    answer.forEach((t) => (t.used = false));
    answer = [];
    render();
  }

  // Forms still missing from the answer (multiset difference).
  function missing(forms) {
    const need = [...step.target];
    for (const f of forms) {
      const i = need.indexOf(f);
      if (i >= 0) need.splice(i, 1);
    }
    return need;
  }
  const wrongIn = (forms) => forms.filter((f, i) => (free ? !step.target.includes(f) || forms.slice(0, i).filter((x) => x === f).length >= step.target.filter((x) => x === f).length : f !== step.target[i]));

  function isRight(forms) {
    const exact = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
    if (!free) return exact(forms, step.target) || (step.accept ?? []).some((alt) => exact(forms, alt));
    return forms.length === step.target.length && !missing(forms).length;
  }

  function submit() {
    if (busy || !answer.length || ctx.locked()) return;
    const forms = answer.map((t) => t.form);
    const nodes = [...$answer.querySelectorAll('.tile')];
    if (isRight(forms)) {
      nodes.forEach((n) => n.classList.add('good'));
      busy = true;
      const text = forms.join(' ');
      ctx.answer({
        correct: true,
        playerLine: { zh: text.charAt(0).toUpperCase() + text.slice(1) + (step.punct ?? '.'), py: '', en: step.en ?? '' },
      });
      return;
    }
    // Bounce back the wrong tiles (and any extras); keep the good ones.
    const bad = new Set(wrongIn(forms));
    const firstBad = forms.find((f) => bad.has(f));
    const keep = answer.filter((t) => !bad.has(t.form));
    nodes.forEach((n, i) => n.classList.toggle('bad', bad.has(forms[i]) || !bad.size));
    busy = true;
    ctx.answer({ correct: false, react: (firstBad && step.reacts?.[firstBad]) ?? step.react });
    setTimeout(() => {
      answer.filter((t) => !keep.includes(t)).forEach((t) => (t.used = false));
      answer = bad.size ? keep : [];
      if (!bad.size) tiles.forEach((t) => (t.used = false));
      busy = false;
      render();
    }, 750);
  }

  function hint() {
    if (busy) return false;
    // 1. Take a wrong tile out of play.
    const wrong = tiles.find((t) => !t.gone && !step.target.includes(t.form));
    if (wrong) {
      if (wrong.used) remove(wrong);
      wrong.gone = true;
      render();
      return true;
    }
    // 2. Pulse a tile that is still needed.
    const need = missing(answer.map((t) => t.form));
    if (!need.length) return false;
    const want = free ? need[0] : step.target[answer.length];
    const t = tiles.find((x) => !x.used && !x.gone && x.form === want);
    render();
    $bank.querySelector(`[data-key="${t?.key}"]`)?.classList.add('hinted');
    return Boolean(t);
  }

  el.addEventListener('click', (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'undo') undo();
    if (a === 'clear') clear();
    if (a === 'submit') submit();
  });

  render();

  return {
    el,
    hint,
    onKey(e) {
      const n = Number(e.key);
      const bank = tiles.filter((t) => !t.gone);
      if (n >= 1 && n <= bank.length) {
        add(bank[n - 1]);
        return true;
      }
      if (e.key === 'Backspace') { undo(); return true; }
      if (e.key === 'Enter') { submit(); return true; }
      return false;
    },
  };
}
