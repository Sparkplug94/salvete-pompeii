// Sentence-builder step: tap word tiles (Hanzi + pinyin) into order.
// Wrong answers bounce back from the first incorrect tile; the hint trims
// wrong tiles and pulses the next correct one.

import { shuffle } from '../core/rng.js';

export function buildStep(step, ctx) {
  const { game } = ctx;
  const lex = game.lexicon;
  const tiles = shuffle([...step.target, ...(step.distractors ?? [])]).map((id, i) => ({ key: i, w: lex.get(id), used: false }));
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
      <button class="btn primary" data-a="submit">✓ Say it <kbd>Enter</kbd></button>
    </div>`;
  const $answer = el.querySelector('.build-answer');
  const $bank = el.querySelector('.build-bank');

  function tileEl(t, idx, inAnswer) {
    const b = document.createElement('button');
    b.className = `tile${t.used && !inAnswer ? ' ghost' : ''}`;
    b.dataset.key = t.key;
    b.innerHTML = `${inAnswer ? '' : `<kbd>${idx + 1}</kbd>`}<span class="t-hz">${t.w.hanzi}</span><span class="t-py py">${t.w.pinyin}</span>`;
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
    tiles.forEach((t, i) => $bank.appendChild(tileEl(t, i, false)));
  }

  function add(t) {
    if (busy || t.used || ctx.locked()) return;
    t.used = true;
    answer.push(t);
    game.sfx.select(answer.length);
    if (game.state.settings.speakTiles) game.speech.speak(t.w.hanzi, t.w.pinyin);
    lex.discover([t.w.id]);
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

  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

  function submit() {
    if (busy || !answer.length || ctx.locked()) return;
    const ids = answer.map((t) => t.w.id);
    const ok = same(ids, step.target) || (step.accept ?? []).some((alt) => same(ids, alt));
    const nodes = [...$answer.querySelectorAll('.tile')];
    if (ok) {
      nodes.forEach((n) => n.classList.add('good'));
      busy = true;
      ctx.answer({
        correct: true,
        playerLine: {
          // step.commaBefore: word ids that start a new clause (e.g. 但是)
          zh: answer.map((t, i) => (i && step.commaBefore?.includes(t.w.id) ? '，' : '') + t.w.hanzi).join('') + (step.punct ?? ''),
          py: answer.map((t, i) => (i && step.commaBefore?.includes(t.w.id) ? ', ' : ' ') + t.w.pinyin).join('').trim() + (step.punct === '？' ? '?' : '.'),
          en: step.en ?? '',
        },
      });
      return;
    }
    let k = 0;
    while (k < answer.length && answer[k].w.id === step.target[k]) k++;
    nodes.forEach((n, i) => n.classList.toggle('bad', i >= k));
    busy = true;
    ctx.answer({ correct: false, react: step.react });
    setTimeout(() => {
      answer.slice(k).forEach((t) => (t.used = false));
      answer = answer.slice(0, k);
      busy = false;
      render();
    }, 750);
  }

  function hint() {
    if (busy) return false;
    let k = 0;
    while (k < answer.length && answer[k].w.id === step.target[k]) k++;
    if (k >= step.target.length) return false;
    answer.slice(k).forEach((t) => (t.used = false));
    answer = answer.slice(0, k);
    render();
    const want = step.target[k];
    const t = tiles.find((x) => !x.used && x.w.id === want);
    const node = t && $bank.querySelector(`[data-key="${t.key}"]`);
    node?.classList.add('hinted');
    return true;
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
      if (n >= 1 && n <= tiles.length) {
        add(tiles[n - 1]);
        return true;
      }
      if (e.key === 'Backspace') { undo(); return true; }
      if (e.key === 'Enter') { submit(); return true; }
      return false;
    },
  };
}
