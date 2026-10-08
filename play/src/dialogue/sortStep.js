// The `sort` step (design doc §VI): put each item from a mixed heap into its
// named group. Psyche's grain heap uses it (tasks/psycheGrana.js); so can the
// market. Same contract as steps.js: returns { el, hint(), onKey(e), update(dt) }.
//
// step: {
//   type: 'sort',
//   groups: [{ id, word, label?, art? }]     // the sacks: a lexicon word each;
//                                            // the label is tappable for help
//   items:  [{ id, group, art, count?, label?, react? }]
//                                            // the heap; `count` copies of each.
//                                            // react: the line when it goes in
//                                            // the wrong group (else reacts[id],
//                                            // else step.react)
//   groupArt: 'learn' | 'always' | 'never'   // show the item's picture on its
//                                            // sack after the first right drop
//                                            // ('learn', the default), always, or never
//   itemLabels: false,                       // true: write each item's word on it
//   helpers: { n, icon, label }              // n items already sorted at the start
//                                            // (the ants)
//   timer: { seconds, cost, refill, react, label: [start, end] }
//                                            // daylight: runs down; a wrong drop
//                                            // costs `cost` seconds; at zero it is a
//                                            // real mistake (react) and refills
//   react, reacts, playerLine, words
// }
//
// Wrong drops are "soft" (a reaction, no patience lost): the time is the
// pressure. Controls: drag an item onto a sack, or tap an item then a sack;
// keyboard ← → (or Tab) picks an item, 1–9 drops it on that sack, Enter/Space
// on a focused sack drops it there. Hint: places one item.

import { shuffle, mulberry32, hashString } from '../core/rng.js';
import { renderHanzi, showLatin, showWordPopover } from './hanziText.js';

const CSS = `
.step-sort { display: grid; gap: 6px; }
.sort-sun { display: flex; align-items: center; gap: 8px; font-weight: 800; font-size: 12px; color: var(--ink-soft); }
.sort-sun .bar { flex: 1; height: 10px; border: 2px solid var(--ink); border-radius: 999px; overflow: hidden; background: #2b2a45; }
.sort-sun .bar i { display: block; height: 100%; background: linear-gradient(90deg, #f08a3e, #f2c14e); transition: width 0.25s linear; }
.sort-sun.low .bar i { background: linear-gradient(90deg, #7a3d6e, #d06a3a); }
.sort-sun.flash { animation: shake 0.4s; }
.sort-groups { display: grid; grid-template-columns: repeat(auto-fit, minmax(92px, 1fr)); gap: 6px; }
.sort-group { position: relative; display: grid; justify-items: center; gap: 1px; min-height: 64px; padding: 14px 4px 4px;
  background: #f1dfb6; border: 2.5px solid var(--ink); border-radius: 12px 12px 18px 18px; box-shadow: 0 3px 0 var(--ink); cursor: pointer; font: inherit; color: inherit; }
.sort-group::before { content: ''; position: absolute; top: 4px; left: 30%; right: 30%; height: 4px; border-radius: 3px; background: #a0784a; }
.sort-group kbd { position: absolute; top: 4px; left: 5px; margin: 0; }
.sort-group .sg-name { font: 700 19px/1.1 var(--hz); pointer-events: none; }
.sort-group .sg-help { position: absolute; top: 2px; right: 3px; width: 20px; height: 20px; padding: 0; border: 1.5px solid var(--ink-soft); border-radius: 50%;
  background: #fffaf0; font: 800 12px/1 var(--ui); color: var(--ink-soft); cursor: help; }
.sort-group .sg-help:hover { background: #fff3c9; color: var(--ink); }
.sort-group .sg-art { height: 24px; display: flex; align-items: center; }
.sort-group .sg-art svg { width: 24px; height: 24px; }
.sort-group .sg-count { font-size: 11px; font-weight: 800; color: var(--ink-soft); }
.sort-group.drop, .sort-group:hover { background: #fff3c9; }
.sort-group.right { animation: pulse 0.45s; background: #d7f0da; }
.sort-group.wrong { animation: shake 0.4s; background: #ffe0dc; }
.sort-heap { display: flex; flex-wrap: wrap; gap: 5px; justify-content: center; min-height: 46px; padding: 6px; border-radius: 14px;
  background: radial-gradient(ellipse at 50% 70%, #c9a46a, #a97f48); border: 2px dashed rgba(43, 29, 42, 0.45); }
.sort-heap.empty { opacity: 0.4; }
.sort-item { width: 44px; height: 44px; padding: 0; display: grid; place-items: center; border: 2px solid rgba(43, 29, 42, 0.55); border-radius: 50%;
  background: #e8cf9c; cursor: grab; touch-action: none; position: relative; font: inherit; }
.sort-item svg { width: 36px; height: 36px; pointer-events: none; }
.sort-item .si-label { position: absolute; bottom: -4px; font: 700 10px var(--hz); background: #fff; border-radius: 4px; padding: 0 2px; pointer-events: none; }
.sort-item.sel { border-color: var(--ink); box-shadow: 0 0 0 3px var(--gold); transform: translateY(-2px); }
.sort-item.lift { opacity: 0.35; }
.sort-ghost { position: fixed; z-index: 90; width: 44px; height: 44px; pointer-events: none; border-radius: 50%; background: #e8cf9c;
  border: 2px solid var(--ink); display: grid; place-items: center; transform: translate(-50%, -50%) scale(1.15); box-shadow: 0 6px 10px rgba(0, 0, 0, 0.3); }
.sort-ghost svg { width: 36px; height: 36px; }
.sort-foot { display: flex; justify-content: space-between; font-size: 12px; font-weight: 800; color: var(--ink-soft); }
.sort-help { color: var(--green); }
@media (max-width: 720px) {
  .sort-groups { grid-template-columns: repeat(4, 1fr); gap: 4px; }
  .sort-group { min-height: 54px; padding-top: 12px; }
  .sort-group .sg-name { font-size: 15px; }
  .sort-item { width: 38px; height: 38px; }
  .sort-item svg { width: 30px; height: 30px; }
}
@media (hover: none) { .sort-group kbd { display: none; } }
`;

function ensureStyles() {
  if (document.getElementById('sort-step-css')) return;
  const s = document.createElement('style');
  s.id = 'sort-step-css';
  s.textContent = CSS;
  document.head.appendChild(s);
}

// ------------------------------------------------------------- the art
// An item's picture: an emoji/text string, or { seeds: {...} } drawn as SVG.
//   seeds: { shape: 'ear'|'round'|'dot'|'disc'|'bean'|'oval', color, dark?, n?, size?, awns? }
export function artHtml(art, seed = 'x') {
  if (!art) return '';
  if (typeof art === 'string') return `<span class="si-emoji">${art}</span>`;
  const s = art.seeds;
  if (!s) return '';
  const rand = mulberry32(hashString(seed));
  const dark = s.dark ?? 'rgba(43,29,42,0.55)';
  const parts = [];
  if (s.shape === 'ear') {
    // an ear of grain: a stalk and two rows of kernels (barley gets long awns)
    parts.push(`<path d="M20 38 L20 8" stroke="#8a6a2a" stroke-width="1.6"/>`);
    for (let k = 0; k < 6; k++) {
      const y = 10 + k * 4.2;
      for (const side of [-1, 1]) {
        const x = 20 + side * 3.2;
        parts.push(`<ellipse cx="${x}" cy="${y}" rx="2.6" ry="3.6" transform="rotate(${side * 25} ${x} ${y})" fill="${s.color}" stroke="${dark}" stroke-width="0.7"/>`);
        if (s.awns) parts.push(`<path d="M${x + side * 1.5} ${y - 2} L${x + side * 9} ${y - 12}" stroke="${s.color}" stroke-width="0.8"/>`);
      }
    }
    parts.push(`<ellipse cx="20" cy="6.5" rx="2.2" ry="3.2" fill="${s.color}" stroke="${dark}" stroke-width="0.7"/>`);
    if (s.awns) parts.push(`<path d="M20 4 L20 -6" stroke="${s.color}" stroke-width="0.8"/>`);
  } else {
    const n = s.n ?? 10;
    const r = s.size ?? 3;
    for (let k = 0; k < n; k++) {
      const a = rand() * Math.PI * 2;
      const d = Math.sqrt(rand()) * (15 - r);
      const x = (20 + Math.cos(a) * d).toFixed(1);
      const y = (21 + Math.sin(a) * d * 0.8).toFixed(1);
      const rot = Math.round(rand() * 180);
      if (s.shape === 'dot') parts.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${s.color}"/>`);
      else if (s.shape === 'round') parts.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${s.color}" stroke="${dark}" stroke-width="0.7"/><circle cx="${(x - r / 3).toFixed(1)}" cy="${(y - r / 3).toFixed(1)}" r="${(r / 3).toFixed(1)}" fill="rgba(255,255,255,0.45)"/>`);
      else if (s.shape === 'disc') parts.push(`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${(r * 0.62).toFixed(1)}" transform="rotate(${rot} ${x} ${y})" fill="${s.color}" stroke="${dark}" stroke-width="0.7"/>`);
      else if (s.shape === 'bean') parts.push(`<path d="M${x - r} ${y} q${r * 0.2} ${-r * 1.2} ${r} ${-r * 0.7} q${r * 0.8} ${-r * 0.5} ${r} ${r * 0.7} q${-r * 0.2} ${r * 1.1} ${-r} ${r * 0.6} q${-r * 0.8} ${r * 0.4} ${-r} ${-r * 0.6}z" transform="rotate(${rot} ${x} ${y})" fill="${s.color}" stroke="${dark}" stroke-width="0.8"/>`);
      else parts.push(`<ellipse cx="${x}" cy="${y}" rx="${(r * 0.6).toFixed(1)}" ry="${r}" transform="rotate(${rot} ${x} ${y})" fill="${s.color}" stroke="${dark}" stroke-width="0.6"/>`);
    }
  }
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${parts.join('')}</svg>`;
}

// ------------------------------------------------------------- the step

export function sortStep(step, ctx) {
  const { game } = ctx;
  const lex = game.lexicon;
  ensureStyles();
  const groups = step.groups;
  const groupArt = step.groupArt ?? 'learn';
  const reactFor = (it) => it.react ?? step.reacts?.[it.id] ?? step.react;

  let pile = shuffle(step.items.flatMap((it) => Array.from({ length: it.count ?? 1 }, (_, k) => ({ ...it, key: `${it.id}#${k}` }))));
  const total = pile.length;
  const inGroup = Object.fromEntries(groups.map((g) => [g.id, []]));
  const learned = new Set();
  let sel = 0;
  let done = false;
  const timer = step.timer ? { ...step.timer, left: step.timer.seconds } : null;

  const el = document.createElement('div');
  el.className = 'step-sort';
  el.innerHTML = `
    ${timer ? `<div class="sort-sun"><span>${timer.label?.[0] ?? '☀️'}</span><div class="bar"><i></i></div><span>${timer.label?.[1] ?? '🌙'}</span></div>` : ''}
    <div class="sort-groups"></div>
    <div class="sort-heap"></div>
    <div class="sort-foot"><span class="sort-left"></span><span class="sort-help"></span></div>`;
  const $groups = el.querySelector('.sort-groups');
  const $heap = el.querySelector('.sort-heap');
  const $left = el.querySelector('.sort-left');
  const $help = el.querySelector('.sort-help');
  const $sun = el.querySelector('.sort-sun');

  const sacks = groups.map((g, i) => {
    const w = lex.get(g.word);
    const b = document.createElement('div');
    b.className = 'sort-group';
    b.tabIndex = 0;
    b.setAttribute('role', 'button');
    b.dataset.group = g.id;
    b.innerHTML = `<kbd>${i + 1}</kbd><button class="sg-help" type="button" tabindex="-1" title="What is this word?" aria-label="Help with this word">?</button><span class="sg-art"></span><span class="sg-name"></span><span class="sg-count"></span>`;
    renderHanzi(b.querySelector('.sg-name'), g.label ?? w?.hanzi ?? g.id, game);
    b.setAttribute('aria-label', `Sack ${i + 1}: ${showLatin(g.label ?? w?.hanzi ?? g.id, game)}`);
    // The whole sack is a drop target; its little ? button opens the word's help.
    b.querySelector('.sg-help').addEventListener('click', (e) => {
      e.stopPropagation();
      showWordPopover(game, g.word, b.querySelector('.sg-name'));
    });
    b.addEventListener('click', () => dropOn(g.id));
    b.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); dropOn(g.id); }
    });
    $groups.appendChild(b);
    return b;
  });
  const sackOf = (gid) => sacks[groups.findIndex((g) => g.id === gid)];

  function showArt(gid) {
    const it = step.items.find((x) => x.group === gid);
    if (!it) return;
    sackOf(gid).querySelector('.sg-art').innerHTML = artHtml(it.art, `${it.id}-sack`);
  }
  if (groupArt === 'always') groups.forEach((g) => showArt(g.id));

  function renderSacks() {
    groups.forEach((g, i) => {
      const n = inGroup[g.id].length;
      sacks[i].querySelector('.sg-count').textContent = n ? `${n}` : '';
    });
    $left.textContent = `${total - pile.length} / ${total}`;
  }

  function renderHeap() {
    $heap.innerHTML = '';
    $heap.classList.toggle('empty', !pile.length);
    if (sel >= pile.length) sel = Math.max(0, pile.length - 1);
    pile.forEach((it, i) => {
      const b = document.createElement('button');
      b.className = `sort-item${i === sel ? ' sel' : ''}`;
      b.dataset.item = it.id;
      b.innerHTML = `${artHtml(it.art, it.key)}${step.itemLabels ? `<span class="si-label">${showLatin(it.label ?? lex.get(it.word ?? it.group)?.hanzi ?? '', game)}</span>` : ''}`;
      b.setAttribute('aria-label', `Handful ${i + 1} of ${pile.length}`);
      b.addEventListener('pointerdown', (e) => startDrag(e, i, b));
      b.addEventListener('focus', () => select(i, false));
      $heap.appendChild(b);
    });
  }

  function select(i, focus = true) {
    if (!pile.length) return;
    sel = (i + pile.length) % pile.length;
    $heap.querySelectorAll('.sort-item').forEach((b, k) => b.classList.toggle('sel', k === sel));
    if (focus) $heap.children[sel]?.focus({ preventScroll: true });
  }

  // Place pile[i] in group gid. Returns true if it was right.
  function place(i, gid, { quiet = false } = {}) {
    const it = pile[i];
    if (!it || done) return false;
    const sack = sackOf(gid);
    if (it.group !== gid) {
      game.sfx.error();
      sack.classList.remove('wrong');
      void sack.offsetWidth;
      sack.classList.add('wrong');
      if (timer) {
        timer.left = Math.max(0.5, timer.left - (timer.cost ?? 0));
        $sun?.classList.remove('flash');
        void $sun?.offsetWidth;
        $sun?.classList.add('flash');
      }
      ctx.answer({ correct: false, soft: true, react: reactFor(it) });
      return false;
    }
    pile.splice(i, 1);
    inGroup[gid].push(it);
    const g = groups.find((x) => x.id === gid);
    lex.discover([g.word]);
    if (!quiet) {
      game.sfx.select(inGroup[gid].length);
      if (game.state.settings.speakTiles && !learned.has(gid)) game.speech.speak(lex.get(g.word)?.hanzi ?? '', '');
    }
    learned.add(gid);
    if (groupArt === 'learn') showArt(gid);
    sack.classList.remove('right');
    void sack.offsetWidth;
    sack.classList.add('right');
    renderHeap();
    renderSacks();
    if (!pile.length) {
      done = true;
      game.sfx.cheer?.();
      ctx.answer({ correct: true, playerLine: step.playerLine ?? { zh: 'Omnia sēparāta sunt!', py: '', en: 'Everything is sorted!' } });
    }
    return true;
  }

  function dropOn(gid) {
    if (ctx.locked() || done || !pile.length) return;
    place(sel, gid);
  }

  // ---------------------------------------------------------- dragging
  let drag = null;
  function startDrag(e, i, b) {
    if (ctx.locked() || done) return;
    select(i, false);
    drag = { i, b, x0: e.clientX, y0: e.clientY, ghost: null, over: null, id: e.pointerId };
    b.setPointerCapture?.(e.pointerId);
    b.addEventListener('pointermove', moveDrag);
    b.addEventListener('pointerup', endDrag);
    b.addEventListener('pointercancel', cancelDrag);
  }
  function sackAt(x, y) {
    return document.elementFromPoint(x, y)?.closest?.('.sort-group') ?? null;
  }
  function moveDrag(e) {
    if (!drag) return;
    if (!drag.ghost && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 6) {
      drag.ghost = document.createElement('div');
      drag.ghost.className = 'sort-ghost';
      drag.ghost.innerHTML = drag.b.innerHTML;
      document.body.appendChild(drag.ghost);
      drag.b.classList.add('lift');
    }
    if (!drag.ghost) return;
    drag.ghost.style.left = `${e.clientX}px`;
    drag.ghost.style.top = `${e.clientY}px`;
    const over = sackAt(e.clientX, e.clientY);
    if (over !== drag.over) {
      drag.over?.classList.remove('drop');
      over?.classList.add('drop');
      drag.over = over;
    }
  }
  function endDrag(e) {
    if (!drag) return;
    const d = drag;
    cleanupDrag();
    if (!d.ghost) return; // a tap: the item is selected; tap a sack next
    const over = sackAt(e.clientX, e.clientY);
    if (over && !ctx.locked()) place(d.i, over.dataset.group);
  }
  function cancelDrag() {
    cleanupDrag();
  }
  function cleanupDrag() {
    if (!drag) return;
    drag.b.removeEventListener('pointermove', moveDrag);
    drag.b.removeEventListener('pointerup', endDrag);
    drag.b.removeEventListener('pointercancel', cancelDrag);
    drag.b.classList.remove('lift');
    drag.over?.classList.remove('drop');
    drag.ghost?.remove();
    drag = null;
  }

  // ------------------------------------------------- helpers (the ants)
  if (step.helpers?.n) {
    // one of each kind first, so the helpers' work shows on several sacks
    const kinds = [...new Set(pile.map((it) => it.group))];
    let n = Math.min(step.helpers.n, pile.length - 1);
    for (let round = 0; n > 0 && round < total; round++) {
      for (const k of kinds) {
        if (n <= 0) break;
        const i = pile.findIndex((it) => it.group === k);
        if (i < 0) continue;
        const it = pile.splice(i, 1)[0];
        inGroup[k].push(it);
        learned.add(k);
        if (groupArt === 'learn') showArt(k);
        n--;
      }
    }
    $help.textContent = `${step.helpers.icon ?? ''} ${total - pile.length} ${step.helpers.label ?? 'done for you'}`.trim();
  }

  renderHeap();
  renderSacks();

  function renderSun() {
    if (!timer || !$sun) return;
    const f = Math.max(0, timer.left / timer.seconds);
    $sun.querySelector('.bar i').style.width = `${f * 100}%`;
    $sun.classList.toggle('low', f < 0.25);
  }
  renderSun();

  return {
    el,
    update(dt) {
      if (!timer || done || ctx.locked()) return;
      timer.left -= dt;
      if (timer.left <= 0) {
        // Night falls: a real mistake, and then a little more light
        timer.left = timer.seconds * (timer.refill ?? 0.4);
        ctx.answer({ correct: false, react: timer.react });
      }
      renderSun();
    },
    hint() {
      if (done || !pile.length || ctx.locked()) return false;
      const it = pile[sel] ?? pile[0];
      place(pile.indexOf(it), it.group);
      return true;
    },
    onKey(e) {
      if (done) return false;
      const k = e.key;
      if (k === 'ArrowRight' || k === 'ArrowDown' || (k === 'Tab' && !e.shiftKey)) { select(sel + 1); return true; }
      if (k === 'ArrowLeft' || k === 'ArrowUp' || (k === 'Tab' && e.shiftKey)) { select(sel - 1); return true; }
      const n = Number(k);
      if (n >= 1 && n <= groups.length) { dropOn(groups[n - 1].id); return true; }
      return false;
    },
  };
}
