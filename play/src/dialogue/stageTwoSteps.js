// Stage 2 encounter steps:
//   mappick – follow spoken directions and tap the right building on a
//             little street diagram (往前走 / 往右拐 / 旁边 / 对面 …)
//   menu    – read a Chinese menu and order exact quantities
//   shoot   – basketball timing mini-game (misses are "soft": no patience lost)
// Same contract as steps.js: return { el, hint(), onKey(e), update?(dt) }.

import { renderHanzi } from './hanziText.js';

// ------------------------------------------------------------- mappick ---
// step.grid rows use: '=' / '|' road, '+' junction, 'Y' you, '.' greenery,
// uppercase = landmark (see step.landmarks), lowercase = candidate building.

export function mappickStep(step, ctx) {
  const { game } = ctx;
  const lex = game.lexicon;
  const cols = Math.max(...step.grid.map((r) => r.length));
  const el = document.createElement('div');
  el.className = 'step-mappick';
  const map = document.createElement('div');
  map.className = 'mp-map';
  map.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  const candidates = [];

  step.grid.forEach((row, y) => {
    for (let x = 0; x < cols; ) {
      const ch = row[x] ?? '.';
      let span = 1;
      let cell;
      if (step.landmarks?.[ch]) {
        while (row[x + span] === ch) span++;
        const lm = step.landmarks[ch];
        const w = lex.get(lm.word);
        cell = document.createElement('div');
        cell.className = 'mp-cell mp-landmark';
        cell.dataset.lm = ch;
        cell.innerHTML = `<span class="mp-ic">${lm.icon}</span><span class="mp-hz">${w.hanzi}</span><span class="mp-py py">${w.pinyin}</span>`;
        lex.discover([lm.word]);
      } else if (/[a-z]/.test(ch)) {
        cell = document.createElement('button');
        cell.className = 'mp-cell mp-cand';
        cell.innerHTML = `<kbd>${candidates.length + 1}</kbd><span class="mp-ic">🏠</span><span class="mp-q">?</span>`;
        const idx = candidates.length;
        cell.addEventListener('click', () => pick(idx));
        candidates.push({ id: ch, el: cell });
      } else {
        cell = document.createElement('div');
        const kind = { '=': 'mp-road h', '|': 'mp-road v', '+': 'mp-road x', Y: 'mp-road v mp-you' }[ch] ?? 'mp-green';
        cell.className = `mp-cell ${kind}`;
        if (ch === 'Y') cell.innerHTML = '<span class="mp-me">你</span><span class="mp-arrow">↑</span>';
      }
      cell.style.gridRow = String(y + 1);
      cell.style.gridColumn = `${x + 1} / span ${span}`;
      map.appendChild(cell);
      x += span;
    }
  });
  el.appendChild(map);

  function pick(i) {
    const c = candidates[i];
    if (!c || ctx.locked()) return;
    game.sfx.select(i);
    if (c.id === step.answer) {
      c.el.classList.add('right');
      c.el.querySelector('.mp-q').textContent = '饭馆';
      ctx.answer({ correct: true, playerLine: step.playerLine ?? { zh: '在那儿！', py: 'zài nàr!', en: 'It’s over there!' } });
    } else {
      c.el.classList.add('wrong');
      setTimeout(() => c.el.classList.remove('wrong'), 700);
      ctx.answer({ correct: false, react: step.reacts?.[c.id] ?? step.react });
    }
  }

  return {
    el,
    hint() {
      if (map.classList.contains('show-route')) return false;
      map.classList.add('show-route');
      for (const key of step.hintLandmarks ?? []) map.querySelectorAll(`[data-lm="${key}"]`).forEach((n) => n.classList.add('hinted'));
      map.querySelectorAll('.mp-road.x').forEach((n) => (n.textContent = step.turnArrow ?? '↱'));
      return true;
    },
    onKey(e) {
      const n = Number(e.key);
      if (n >= 1 && n <= candidates.length) {
        pick(n - 1);
        return true;
      }
      return false;
    },
  };
}

// ---------------------------------------------------------------- menu ---

const NUM_PY = ['líng', 'yì', 'liǎng', 'sān', 'sì', 'wǔ', 'liù', 'qī', 'bā', 'jiǔ'];
const NUM_ZH = ['零', '一', '两', '三', '四', '五', '六', '七', '八', '九'];
const MW = { wan: ['碗', 'wǎn'], bei: ['杯', 'bēi'], ge: ['个', 'ge'] };

export function menuStep(step, ctx) {
  const { game } = ctx;
  const lex = game.lexicon;
  const counts = Object.fromEntries(step.items.map((it) => [it.id, 0]));
  const history = [];
  const el = document.createElement('div');
  el.className = 'step-menu';

  if (step.note) {
    const note = document.createElement('div');
    note.className = 'l2-note';
    note.innerHTML = `<span class="l2-from">📱 ${step.note.from ?? ''}</span><span class="l2-msg"></span><span class="l2-py py">${step.note.py}</span>`;
    renderHanzi(note.querySelector('.l2-msg'), step.note.zh, game);
    el.appendChild(note);
  }

  const card = document.createElement('div');
  card.className = 'menu-card';
  const [head, sub] = step.title ?? ['菜单', 'càidān · menu'];
  card.innerHTML = `<div class="menu-head"><span class="zh">${head}</span><small>${sub}</small></div>`;
  const rows = step.items.map((it, i) => {
    const w = lex.get(it.id);
    const row = document.createElement('div');
    row.className = 'menu-row';
    row.innerHTML = `<kbd>${i + 1}</kbd><span class="m-hz">${w.hanzi}</span><span class="m-py py">${w.pinyin}</span><span class="m-price">¥${it.price}${it.per ? `<small>/${it.per}</small>` : ''}</span>
      <span class="m-step"><button data-d="-1" aria-label="less">−</button><b>0</b><button data-d="1" aria-label="more">+</button></span>`;
    row.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => change(it.id, Number(b.dataset.d))));
    card.appendChild(row);
    return row;
  });
  el.appendChild(card);
  const foot = document.createElement('div');
  foot.className = 'menu-foot';
  foot.innerHTML = '<span class="menu-total"></span><button class="btn ghost" data-a="clear">Clear</button><button class="btn primary" data-a="order">点菜 Order <kbd>Enter</kbd></button>';
  el.appendChild(foot);
  foot.querySelector('[data-a="clear"]').addEventListener('click', () => {
    for (const k of Object.keys(counts)) counts[k] = 0;
    history.length = 0;
    render();
  });
  foot.querySelector('[data-a="order"]').addEventListener('click', () => order());

  const total = () => step.items.reduce((s, it) => s + it.price * counts[it.id], 0);

  function render() {
    step.items.forEach((it, i) => {
      rows[i].querySelector('b').textContent = counts[it.id];
      rows[i].classList.toggle('on', counts[it.id] > 0);
    });
    foot.querySelector('.menu-total').innerHTML = `一共 <b>¥${total()}</b>`;
  }

  function change(id, d) {
    if (ctx.locked()) return;
    const next = Math.max(0, Math.min(9, counts[id] + d));
    if (next === counts[id]) return;
    counts[id] = next;
    if (d > 0) {
      history.push(id);
      game.sfx.select(history.length);
      const w = lex.get(id);
      if (game.state.settings.speakTiles) game.speech.speak(w.hanzi, w.pinyin);
      lex.discover([id]);
    } else {
      game.sfx.deselect();
    }
    render();
  }

  function order() {
    if (ctx.locked() || total() === 0) return;
    const ok = step.items.every((it) => counts[it.id] === (step.want[it.id] ?? 0));
    if (!ok) {
      ctx.answer({ correct: false, react: step.react });
      return;
    }
    const parts = step.items.filter((it) => counts[it.id] > 0).map((it) => {
      const n = counts[it.id];
      const [mz, mp] = MW[it.mw ?? 'ge'];
      const w = lex.get(it.id);
      return { zh: `${NUM_ZH[n]}${mz}${w.hanzi}`, py: `${NUM_PY[n]} ${mp} ${w.pinyin}` };
    });
    ctx.answer({
      correct: true,
      playerLine: { zh: `${parts.map((p) => p.zh).join('，')}。`, py: `${parts.map((p) => p.py).join(', ')}.`, en: step.en ?? '' },
    });
  }

  render();

  return {
    el,
    hint() {
      if (el.classList.contains('hinted')) return false;
      el.classList.add('hinted');
      step.items.forEach((it, i) => {
        const want = step.want[it.id] ?? 0;
        if (!want) return;
        rows[i].classList.add('hinted');
        rows[i].insertAdjacentHTML('beforeend', `<em class="m-want">×${want}</em>`);
      });
      return true;
    },
    onKey(e) {
      const n = Number(e.key);
      if (n >= 1 && n <= step.items.length) {
        change(step.items[n - 1].id, 1);
        return true;
      }
      if (e.key === 'Backspace') {
        const id = history.pop();
        if (id) change(id, -1);
        return true;
      }
      if (e.key === 'Enter') {
        order();
        return true;
      }
      return false;
    },
  };
}

// --------------------------------------------------------------- shoot ---

export function shootStep(step, ctx) {
  const { game } = ctx;
  const need = step.need ?? 2;
  const photo = step.mode === 'photo'; // same timing game, framed as taking a photo
  let pos = 0;
  let dir = 1;
  let speed = 0.85;
  let made = 0;
  let cooldown = 0;
  const shots = [];
  let bonus = 0; // wider sweet spot once a hint is used
  const newZone = () => ({ c: 0.18 + Math.random() * 0.64, w: Math.max(0.13, 0.22 - made * 0.03) + bonus });
  let zone = newZone();

  const el = document.createElement('div');
  el.className = `step-shoot${photo ? ' photo' : ''}`;
  el.innerHTML = `
    <div class="shoot-meter"><div class="shoot-zone">${photo ? '<span>🙂🙂</span>' : ''}</div><div class="shoot-cursor">${photo ? '📷' : '🏀'}</div></div>
    <div class="shoot-row">
      <div class="shoot-shots"></div>
      <div class="shoot-msg"></div>
      <button class="btn primary" data-a="shoot">${photo ? '拍照 Take photo!' : '投篮 Shoot!'} <kbd>Space</kbd></button>
    </div>`;
  const $zone = el.querySelector('.shoot-zone');
  const $cursor = el.querySelector('.shoot-cursor');
  const $shots = el.querySelector('.shoot-shots');
  const $msg = el.querySelector('.shoot-msg');
  el.querySelector('[data-a="shoot"]').addEventListener('click', () => shoot());

  function renderZone() {
    $zone.style.left = `${(zone.c - zone.w / 2) * 100}%`;
    $zone.style.width = `${zone.w * 100}%`;
  }
  function renderShots() {
    $shots.innerHTML = `${shots.map((h) => `<span class="${h ? 'made' : 'miss'}">${h ? '●' : '✕'}</span>`).join('')}<small>${made}/${need}</small>`;
  }
  function say(zh) {
    renderHanzi($msg, zh, game);
    $msg.classList.remove('pop');
    void $msg.offsetWidth;
    $msg.classList.add('pop');
  }

  function shoot() {
    if (cooldown > 0 || ctx.locked() || made >= need) return;
    cooldown = 0.7;
    const hit = Math.abs(pos - zone.c) <= zone.w / 2;
    shots.push(hit);
    if (hit) {
      made++;
      if (photo) game.sfx.shutter();
      else game.sfx.swish();
      say(photo ? '拍好了！' : '好球！');
      if (made >= need) {
        game.sfx.cheer();
        ctx.answer({ correct: true, playerLine: photo ? { zh: '一、二、三！', py: 'yī, èr, sān!', en: 'One, two, three!' } : { zh: '好球！', py: 'hǎo qiú!', en: 'Nice shot!' } });
      }
    } else {
      if (photo) game.sfx.shutter();
      else game.sfx.bounce();
      say(photo ? '再来一张！' : '差一点！');
      ctx.answer({ correct: false, soft: true, react: step.missReact });
    }
    zone = newZone();
    speed += 0.1;
    renderZone();
    renderShots();
  }

  renderZone();
  renderShots();

  return {
    el,
    update(dt) {
      cooldown -= dt;
      pos += dir * speed * dt;
      if (pos > 1) { pos = 1; dir = -1; }
      if (pos < 0) { pos = 0; dir = 1; }
      $cursor.style.left = `${pos * 100}%`;
    },
    hint() {
      if (bonus) return false;
      bonus = 0.14;
      zone.w += bonus;
      speed = Math.max(0.6, speed - 0.25);
      renderZone();
      return true;
    },
    onKey(e) {
      if (e.key === ' ' || e.key === 'Enter') {
        shoot();
        return true;
      }
      return false;
    },
  };
}
