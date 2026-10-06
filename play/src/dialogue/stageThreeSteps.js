// Stage 3 encounter step:
//   route – a two-line metro diagram; tap the transfer (换乘) station.
// Same contract as steps.js: return { el, hint(), onKey(e) }.

export function routeStep(step, ctx) {
  const { game } = ctx;
  const lex = game.lexicon;
  const [main, branch] = step.lines;
  const crossId = branch.cross;
  const crossIdx = branch.stations.indexOf(crossId);
  const pos = new Map();
  const MAIN_Y = 42;
  main.stations.forEach((id, i) => pos.set(id, { x: 8 + (i * 84) / (main.stations.length - 1), y: MAIN_Y, line: 'main' }));
  const cx = pos.get(crossId).x;
  branch.stations.forEach((id, i) => {
    if (id === crossId) {
      pos.get(id).line = 'cross';
      return;
    }
    pos.set(id, { x: cx, y: MAIN_Y + (i - crossIdx) * 22, line: 'branch' });
  });

  const el = document.createElement('div');
  el.className = 'step-route';
  const map = document.createElement('div');
  map.className = 'rt-map';
  const ys = branch.stations.map((id) => pos.get(id).y);
  map.innerHTML = `
    <div class="rt-line h" style="left:${pos.get(main.stations[0]).x}%;right:${100 - pos.get(main.stations.at(-1)).x}%;top:${MAIN_Y}%;background:${main.color}"></div>
    <div class="rt-line v" style="left:${cx}%;top:${Math.min(...ys)}%;bottom:${100 - Math.max(...ys)}%;background:${branch.color}"></div>
    <span class="rt-badge" style="left:${pos.get(main.stations[0]).x}%;top:${MAIN_Y - 20}%;background:${main.color}">${main.name}</span>
    <span class="rt-badge left" style="left:${cx}%;top:${Math.min(...ys)}%;background:${branch.color}">${branch.name}</span>`;

  const ids = [...pos.keys()];
  const buttons = ids.map((id, i) => {
    const w = lex.get(id);
    const p = pos.get(id);
    const b = document.createElement('button');
    b.className = `rt-stn ${p.line}${id === step.here ? ' here' : ''}${id === step.goal ? ' goal' : ''}`;
    b.style.left = `${p.x}%`;
    b.style.top = `${p.y}%`;
    b.innerHTML = `<span class="rt-dot"></span><span class="rt-label"><kbd>${i + 1}</kbd><span class="rt-hz">${w.hanzi}</span><span class="rt-py py">${w.pinyin}</span>${id === step.here ? '<span class="rt-tag">你在这儿</span>' : ''}${id === step.goal ? '<span class="rt-tag goal">🎯 目的地</span>' : ''}</span>`;
    b.addEventListener('click', () => pick(i));
    map.appendChild(b);
    return b;
  });
  el.appendChild(map);

  function pick(i) {
    if (ctx.locked()) return;
    const id = ids[i];
    game.sfx.select(i);
    lex.discover([id]);
    if (id === step.answer) {
      buttons[i].classList.add('right');
      const w = lex.get(id);
      ctx.answer({ correct: true, playerLine: step.playerLine ?? { zh: `在${w.hanzi}换乘！`, py: `zài ${w.pinyin} huànchéng!`, en: `Transfer at ${w.en}!` } });
    } else {
      buttons[i].classList.add('wrong');
      setTimeout(() => buttons[i].classList.remove('wrong'), 700);
      ctx.answer({ correct: false, react: step.reacts?.[id] ?? step.react });
    }
  }

  return {
    el,
    hint() {
      if (map.classList.contains('hinted')) return false;
      map.classList.add('hinted');
      buttons[ids.indexOf(step.answer)].classList.add('hinted');
      return true;
    },
    onKey(e) {
      const n = Number(e.key);
      if (n >= 1 && n <= buttons.length) {
        pick(n - 1);
        return true;
      }
      return false;
    },
  };
}
