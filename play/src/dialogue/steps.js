// Interaction step widgets for the encounter screen: multiple-choice
// replies, the Line 2 destination map, and paying with coins.
// Every widget returns { el, hint(), onKey(e) } and reports via ctx.answer().

import { shuffle } from '../core/rng.js';
import { buildStep } from './sentenceBuilder.js';
import { renderHanzi } from './hanziText.js';
import { toChineseNumber } from './dialogueTree.js';
import { mappickStep, menuStep, shootStep } from './stageTwoSteps.js';
import { routeStep } from './stageThreeSteps.js';

export function createStep(step, ctx) {
  switch (step.type) {
    case 'choice': return choiceStep(step, ctx);
    case 'build': return buildStep(step, ctx);
    case 'select': return selectStep(step, ctx);
    case 'pay': return payStep(step, ctx);
    case 'mappick': return mappickStep(step, ctx);
    case 'menu': return menuStep(step, ctx);
    case 'shoot': return shootStep(step, ctx);
    case 'route': return routeStep(step, ctx);
    default: return noneStep(step, ctx);
  }
}

// ----------------------------------------------------------------- none ---

function noneStep(step, ctx) {
  const el = document.createElement('div');
  el.className = 'step-none';
  el.innerHTML = '<button class="btn primary">Continue ▶ <kbd>Space</kbd></button>';
  const go = () => ctx.advance();
  el.querySelector('button').addEventListener('click', go);
  return {
    el,
    hint: () => false,
    onKey(e) {
      if (e.key === ' ' || e.key === 'Enter') { go(); return true; }
      return false;
    },
  };
}

// --------------------------------------------------------------- choice ---

function choiceStep(step, ctx) {
  const { game } = ctx;
  const opts = step.shuffle === false ? step.options : shuffle(step.options);
  const el = document.createElement('div');
  el.className = 'step-choice';
  if (step.note) el.appendChild(noteEl(step.note, game));
  const buttons = opts.map((o, i) => {
    const b = document.createElement('button');
    b.className = 'opt';
    b.innerHTML = `<kbd>${i + 1}</kbd><span class="o-hz">${o.zh}</span><span class="o-py py">${o.py}</span><span class="o-say" title="Hear it">🔊</span>`;
    b.querySelector('.o-say').addEventListener('click', (e) => {
      e.stopPropagation();
      game.speech.speak(o.zh, o.py);
    });
    b.addEventListener('click', () => pick(i));
    el.appendChild(b);
    return b;
  });

  function pick(i) {
    const b = buttons[i];
    if (!b || b.disabled || ctx.locked()) return;
    const o = opts[i];
    game.sfx.select(i);
    game.lexicon.discoverText(o.zh);
    if (o.correct) {
      b.classList.add('right');
      buttons.forEach((x) => (x.disabled = true));
      ctx.answer({ correct: true, playerLine: { zh: o.zh, py: o.py, en: o.en } });
    } else {
      b.classList.add('wrong');
      b.disabled = true;
      ctx.answer({ correct: false, react: o.react, playerLine: { zh: o.zh, py: o.py, en: o.en } });
    }
  }

  return {
    el,
    hint() {
      const wrong = buttons.filter((b, i) => !b.disabled && !opts[i].correct);
      if (!wrong.length) return false;
      const b = wrong[Math.floor(Math.random() * wrong.length)];
      b.disabled = true;
      b.classList.add('eliminated');
      return true;
    },
    onKey(e) {
      const n = Number(e.key);
      if (n >= 1 && n <= buttons.length) { pick(n - 1); return true; }
      return false;
    },
  };
}

// ------------------------------------------------------- Line 2 map pick ---

function selectStep(step, ctx) {
  const { game } = ctx;
  const lex = game.lexicon;
  const el = document.createElement('div');
  el.className = 'step-select';
  if (step.note) {
    const note = document.createElement('div');
    note.className = 'l2-note';
    note.innerHTML = `<span class="l2-from">📱 ${step.note.from ?? ''}</span><span class="l2-msg"></span><span class="l2-py py">${step.note.py}</span>`;
    renderHanzi(note.querySelector('.l2-msg'), step.note.zh, game);
    el.appendChild(note);
  }
  const scroller = document.createElement('div');
  scroller.className = 'l2-track';
  const track = document.createElement('div');
  track.className = 'l2-inner';
  track.innerHTML = '<div class="l2-line"><span>2</span></div>';
  scroller.appendChild(track);
  const stations = step.stations.map((id, i) => {
    const w = lex.get(id);
    const b = document.createElement('button');
    b.className = `l2-stn${id === step.here ? ' here' : ''}`;
    b.innerHTML = `<kbd>${i + 1}</kbd><span class="l2-dot"></span><span class="l2-hz">${w.hanzi}</span><span class="l2-py py">${w.pinyin}</span>${id === step.here ? '<span class="l2-here">你在这儿</span>' : ''}`;
    b.addEventListener('click', () => pick(i));
    track.appendChild(b);
    return b;
  });
  el.appendChild(scroller);

  function pick(i) {
    if (ctx.locked()) return;
    const id = step.stations[i];
    const w = lex.get(id);
    game.sfx.select(i);
    lex.discover([id]);
    if (id === step.answer) {
      stations[i].classList.add('right');
      ctx.answer({ correct: true, playerLine: { zh: `${w.hanzi}！`, py: `${w.pinyin}!`, en: w.en } });
    } else {
      stations[i].classList.add('wrong');
      setTimeout(() => stations[i].classList.remove('wrong'), 700);
      ctx.answer({ correct: false, react: step.reacts?.[id] ?? step.react });
    }
  }

  return {
    el,
    hint() {
      el.querySelector('.l2-note')?.classList.add('hinted');
      const i = step.stations.indexOf(step.answer);
      stations[i]?.classList.add('hinted');
      return true;
    },
    onKey(e) {
      const n = Number(e.key);
      if (n >= 1 && n <= stations.length) { pick(n - 1); return true; }
      return false;
    },
  };
}

// A text message shown above a step (e.g. what 小李 wants).
export function noteEl(note, game) {
  const n = document.createElement('div');
  n.className = 'l2-note';
  n.innerHTML = `<span class="l2-from">📱 ${note.from ?? ''}</span><span class="l2-msg"></span><span class="l2-py py">${note.py}</span>`;
  renderHanzi(n.querySelector('.l2-msg'), note.zh, game);
  return n;
}

// ------------------------------------------------------------------ pay ---

const COINS = [
  { v: 1, label: '¥1', zh: '一块', cls: 'coin' },
  { v: 5, label: '¥5', zh: '五块', cls: 'note five' },
  { v: 10, label: '¥10', zh: '十块', cls: 'note ten' },
  { v: 20, label: '¥20', zh: '二十块', cls: 'note twenty' },
  { v: 50, label: '¥50', zh: '五十块', cls: 'note fifty' },
  { v: 100, label: '¥100', zh: '一百块', cls: 'note hundred' },
];

function payStep(step, ctx) {
  const { game } = ctx;
  const state = game.state;
  if (state.money < step.price) {
    let gift = 0;
    while (state.money + gift < step.price) gift += 50;
    state.money += gift;
    game.bus.emit('toast', { icon: '🧧', text: `小李 sent you a 红包 (hóngbāo): +¥${gift}` });
  }
  let tray = [];
  const el = document.createElement('div');
  el.className = 'step-pay';
  el.innerHTML = `
    <div class="pay-row">
      <div class="pay-wallet">钱包 <b></b></div>
      <div class="pay-coins"></div>
    </div>
    <div class="pay-row">
      <div class="pay-tray"></div>
      <div class="pay-total"></div>
    </div>
    <div class="build-actions">
      <button class="btn ghost" data-a="clear">Clear</button>
      <button class="btn primary" data-a="pay">付钱 Pay <kbd>Enter</kbd></button>
    </div>`;
  const $coins = el.querySelector('.pay-coins');
  const $tray = el.querySelector('.pay-tray');
  COINS.forEach((c, i) => {
    const b = document.createElement('button');
    b.className = `money ${c.cls}`;
    b.innerHTML = `<kbd>${i + 1}</kbd><b>${c.label}</b><small>${c.zh}</small>`;
    b.addEventListener('click', () => add(c));
    $coins.appendChild(b);
  });

  const sum = () => tray.reduce((s, c) => s + c.v, 0);

  function render() {
    el.querySelector('.pay-wallet b').textContent = `¥${state.money - sum()}`;
    $tray.innerHTML = tray.length ? '' : '<span class="build-ph">Tap money to put it on the counter</span>';
    tray.forEach((c, i) => {
      const b = document.createElement('button');
      b.className = `money small ${c.cls}`;
      b.innerHTML = `<b>${c.label}</b>`;
      b.addEventListener('click', () => {
        tray.splice(i, 1);
        game.sfx.deselect();
        render();
      });
      $tray.appendChild(b);
    });
    const s = sum();
    el.querySelector('.pay-total').innerHTML = s ? `¥${s} · <span class="zh">${toChineseNumber(s, { money: true })}块</span>` : '¥0';
  }

  function add(c) {
    if (ctx.locked()) return;
    if (sum() + c.v > state.money) {
      game.sfx.gateDenied();
      return;
    }
    tray.push(c);
    game.sfx.coin();
    render();
  }

  function pay() {
    if (ctx.locked() || !tray.length) return;
    const s = sum();
    if (s === step.price) {
      state.money -= s;
      game.bus.emit('money:changed', { money: state.money });
      game.sfx.coin();
      ctx.answer({ correct: true, playerLine: { zh: '给你。', py: 'gěi nǐ.', en: 'Here you go.' } });
    } else {
      tray = [];
      render();
      ctx.answer({ correct: false, react: s > step.price ? step.tooMuch : step.tooLittle });
    }
  }

  el.addEventListener('click', (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'clear') { tray = []; render(); }
    if (a === 'pay') pay();
  });
  render();

  return {
    el,
    hint() {
      if (el.querySelector('.pay-hint')) return false;
      const h = document.createElement('div');
      h.className = 'pay-hint';
      h.textContent = `💡 The price is ¥${step.price} (${toChineseNumber(step.price, { money: true })}块 = ${step.price} yuan).`;
      el.prepend(h);
      return true;
    },
    onKey(e) {
      const n = Number(e.key);
      if (n >= 1 && n <= COINS.length) { add(COINS[n - 1]); return true; }
      if (e.key === 'Backspace') { tray.pop(); render(); return true; }
      if (e.key === 'Enter') { pay(); return true; }
      return false;
    },
  };
}
