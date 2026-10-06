// Title screen: the game's own Bund at night — the real map, rendered by the
// world renderer with its lamps, neon and the Pudong skyline across the
// river — drifting slowly along the promenade. Over it, in the landing
// page's design language: a floating bar with the 你好 seal, and a paper
// card with the title, your save, the four stages as a metro line and the
// buttons. Starting plays an entrance: the card slides away, a big seal
// stamps down, red floods the screen, and the game opens out of it.

import { WorldScene } from '../world/worldScene.js';
import { TileMap } from '../world/tilemap.js';
import { Camera } from '../world/camera.js';
import { NPC } from '../world/entities.js';
import { MAPS } from '../world/maps/index.js';
import { newGameState, currentStage, migrateState } from '../core/gameState.js';
import { TILE } from '../config.js';
import { COUNTRIES, LOOKS, lookOf, cleanName } from '../story/profile.js';
import { buildCharacter } from '../assets/spriteGen.js';
import { portrait } from '../assets/portraits.js';

// Strollers on the promenade (no story characters on the title).
const EXTRAS = ['musician', 'stroller', 'couple', 'infoLady'];
const STAGES = [1, 2, 3, 4];
// Where the landing page lives relative to the game (tools/build_dist.py
// rewrites this for the published layout: website at /, game at /play/).
const SITE_URL = '../';
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export class TitleScene {
  constructor(game) {
    this.game = game;
    this.opaque = true;
    this.time = 0;
  }

  enter() {
    const g = this.game;
    const save = readSave(g);
    this.hasSave = Boolean(save);
    const stage = save?.stage ?? 1;
    const el = (this.el = document.createElement('div'));
    el.className = 'title';
    el.innerHTML = `
      <header class="t-bar">
        <span class="t-brand"><span class="t-seal" lang="zh">你好</span><b>Nǐ Hǎo, Shanghai</b></span>
        <a class="t-link hidden" href="${SITE_URL}">About the game <span aria-hidden="true">→</span></a>
      </header>
      <section class="t-card" aria-label="Nǐ Hǎo, Shanghai">
        <span class="t-pill"><i></i>A pixel-art Mandarin adventure · HSK 1–4</span>
        <h1 class="t-zh" lang="zh">你好，上海</h1>
        <p class="t-en">Learn Mandarin by <em>living</em> in Shanghai</p>
        <ol class="t-route" aria-label="Your trip">
          ${STAGES.map((n) => `<li class="${n < stage ? 'done' : n === stage ? 'here' : ''}"><i>${n}</i><small>HSK ${n}</small></li>`).join('')}
        </ol>
        ${save ? `<p class="t-save"><b>Stage ${save.stage}</b><span lang="zh">${save.place}</span><span>${save.words} words</span></p>` : ''}
        <div class="t-actions">
          ${save ? '<button class="t-btn t-red" data-a="continue">Continue <span class="t-arr" aria-hidden="true">→</span><kbd>Enter</kbd></button>' : ''}
          <button class="t-btn ${save ? 't-line' : 't-red'}" data-a="new">${save ? 'New game' : 'Start your trip <span class="t-arr" aria-hidden="true">→</span><kbd>Enter</kbd>'}</button>
        </div>
        <p class="t-tip">🔊 Sound on — every line is voiced</p>
      </section>`;
    g.ui.appendChild(el);
    // The landing page only exists next to the web build (not in the iOS app).
    fetch(SITE_URL, { method: 'HEAD' })
      .then((r) => { if (r.ok) el.querySelector('.t-link').classList.remove('hidden'); })
      .catch(() => {});
    el.addEventListener('click', (e) => {
      if (e.target.closest('.t-link')) return;
      g.audio.unlock();
      g.music.play('title');
      const btn = e.target.closest('[data-a]');
      if (btn) this.choose(btn.dataset.a, btn);
    });
    this.keyOff = g.input.onRawKey((e) => {
      if (this.creator) {
        if (e.key === 'Enter') {
          this.creator.go();
          return true;
        }
        if (e.key === 'Escape') {
          this.creator.back();
          return true;
        }
        return false;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        g.audio.unlock();
        this.choose(this.hasSave ? 'continue' : 'new');
        return true;
      }
      if (!this.started) {
        g.audio.unlock();
        g.music.play('title');
      }
      return false;
    });
    this.view = makeBundView(g);
  }

  choose(action, button) {
    if (this.started) return;
    const g = this.game;
    // Starting over wipes the save: ask once more.
    if (action === 'new' && this.hasSave && !this.confirmNew) {
      this.confirmNew = true;
      g.sfx.menu();
      if (button) {
        button.classList.add('t-warn');
        button.textContent = 'Start over? Click again';
        setTimeout(() => {
          if (this.started) return;
          this.confirmNew = false;
          button.classList.remove('t-warn');
          button.textContent = 'New game';
        }, 3200);
      }
      return;
    }
    // A new trip starts with the character screen.
    if (action === 'new' || !this.hasSave) {
      g.sfx.menu();
      this.openCreator();
      return;
    }
    this.started = true;
    g.sfx.success();
    playEntrance(g, this.el, false, () => g.continueGame({ instant: true }));
  }

  // "Create your character": name, home country and one of six looks.
  openCreator() {
    const g = this.game;
    const card = this.el.querySelector('.t-card:not(.t-create)');
    card.classList.add('hidden');
    this.el.classList.add('t-creating');
    const prev = this.profile ?? { name: '', country: 'deguo', look: 'b1' };
    const box = document.createElement('section');
    box.className = 't-card t-create';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Create your character');
    const lookBtn = (l) => `<button type="button" class="cc-look" data-look="${l.id}" aria-label="${l.name}"><canvas width="16" height="32"></canvas><small>${l.name}</small></button>`;
    box.innerHTML = `
      <header class="cc-head">
        <span class="t-pill"><i></i><span lang="zh">创建角色</span> · Create your character</span>
        <button type="button" class="cc-back" aria-label="Back">✕</button>
      </header>
      <div class="cc-grid">
        <figure class="cc-preview">
          <div class="cc-stage"><canvas class="cc-portrait" width="64" height="64"></canvas><canvas class="cc-walk" width="16" height="32"></canvas></div>
          <figcaption>
            <span class="cc-zh" lang="zh"></span>
            <span class="cc-py"></span>
            <span class="cc-en"></span>
          </figcaption>
        </figure>
        <div class="cc-form">
          <label class="cc-field"><span>Your name <i lang="zh">名字</i></span>
            <input class="cc-name" type="text" maxlength="14" autocomplete="off" spellcheck="false" placeholder="e.g. Anna, Max, 小明" value="${prev.name}"></label>
          <label class="cc-field"><span>Where are you from? <i lang="zh">国家</i></span>
            <select class="cc-country">${COUNTRIES.map((c) => `<option value="${c.id}"${c.id === prev.country ? ' selected' : ''}>${c.flag} ${c.en.replace(/^the /, '')} · ${c.zh}</option>`).join('')}</select></label>
          <div class="cc-field"><span>Pick your look</span>
            <div class="cc-looks">
              <div class="cc-row"><b lang="zh">男</b><span>Boy</span>${LOOKS.filter((l) => l.gender === 'm').map(lookBtn).join('')}</div>
              <div class="cc-row"><b lang="zh">女</b><span>Girl</span>${LOOKS.filter((l) => l.gender === 'f').map(lookBtn).join('')}</div>
            </div>
          </div>
        </div>
      </div>
      <div class="t-actions">
        <button type="button" class="t-btn t-red cc-go">Start your trip <span class="t-arr" aria-hidden="true">→</span><kbd>Enter</kbd></button>
      </div>`;
    this.el.appendChild(box);
    const $ = (sel) => box.querySelector(sel);
    const name = $('.cc-name');
    const country = $('.cc-country');
    let look = prev.look;

    // Sprites: the six looks standing still, the chosen one walking.
    const drawFrame = (cv, spec, idx) => {
      const sp = buildCharacter(spec);
      const f = sp.frame('down', idx);
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(sp.sheet, f.sx, f.sy, sp.w, sp.h, 0, 0, cv.width, cv.height);
    };
    box.querySelectorAll('.cc-look').forEach((b) => drawFrame(b.querySelector('canvas'), lookOf(b.dataset.look).spec, 0));

    const update = () => {
      const l = lookOf(look);
      box.querySelectorAll('.cc-look').forEach((b) => b.classList.toggle('on', b.dataset.look === look));
      const pc = $('.cc-portrait').getContext('2d');
      pc.clearRect(0, 0, 64, 64);
      pc.drawImage(portrait(l.spec, 'happy'), 0, 0);
      const c = COUNTRIES.find((x) => x.id === country.value) ?? COUNTRIES[0];
      const n = cleanName(name.value);
      // A first sentence of Chinese, live: 我叫…，我是…人。
      $('.cc-zh').textContent = `${n ? `我叫${n}，` : ''}我是${c.zh}人。`;
      $('.cc-py').textContent = `${n ? `Wǒ jiào ${n}, w` : 'W'}ǒ shì ${c.py} rén.`;
      $('.cc-en').textContent = `${n ? `My name is ${n}. ` : ''}I’m ${c.adj}.`;
      $('.cc-go').disabled = !n;
    };
    let frame = 0;
    const walk = setInterval(() => {
      frame = (frame + 1) % 4;
      drawFrame($('.cc-walk'), lookOf(look).spec, [0, 1, 0, 2][frame]);
    }, 220);
    drawFrame($('.cc-walk'), lookOf(look).spec, 0);

    box.addEventListener('click', (e) => {
      const b = e.target.closest('.cc-look');
      if (b) {
        look = b.dataset.look;
        g.sfx.menu();
        update();
      }
    });
    name.addEventListener('input', update);
    country.addEventListener('change', () => { g.sfx.menu(); update(); });
    const close = () => {
      clearInterval(walk);
      this.creator = null;
    };
    this.creator = {
      go: () => {
        const n = cleanName(name.value);
        if (!n) {
          name.focus();
          box.classList.remove('cc-shake');
          void box.offsetWidth;
          box.classList.add('cc-shake');
          g.sfx.bump?.();
          return;
        }
        if (this.started) return;
        this.started = true;
        this.profile = { name: n, country: country.value, look };
        close();
        g.sfx.success();
        playEntrance(g, this.el, true, () => g.newGame({ instant: true, profile: this.profile }));
      },
      back: () => {
        this.profile = { name: cleanName(name.value), country: country.value, look };
        close();
        box.remove();
        card.classList.remove('hidden');
        this.el.classList.remove('t-creating');
        g.sfx.menu();
      },
    };
    $('.cc-go').addEventListener('click', () => this.creator?.go());
    $('.cc-back').addEventListener('click', () => this.creator?.back());
    update();
    // Phones: don't pop the keyboard up over the screen straight away.
    if (!matchMedia('(pointer: coarse)').matches) setTimeout(() => name.focus(), 350);
  }

  exit() {
    this.keyOff?.();
    this.creator = null;
    this.el.remove();
  }

  update(dt) {
    this.time += dt;
    const v = this.view;
    v.time = this.time;
    v.dyn.time = this.time;
    for (const n of v.npcs) n.update(dt, v);
    // Drift east and back along the promenade, looking out over the river.
    const k = (1 - Math.cos(this.time * 0.035)) / 2;
    const cx = (24 + k * 26) * TILE;
    const cy = 30.5 * TILE;
    const vw = this.game.renderer.view('world');
    v.camera.follow(cx, cy, v.map, vw.viewW, vw.viewH);
  }

  render(r) {
    WorldScene.prototype.render.call(this.view, r);
  }
}

// What Continue picks up: stage, place and words met so far.
function readSave(game) {
  if (!game.saves.hasSave()) return null;
  const raw = game.saves.load();
  if (!raw) return null;
  try {
    const s = migrateState(raw);
    return {
      stage: currentStage(s),
      place: MAPS[s.mapId]?.name?.zh ?? '上海',
      words: Object.keys(s.lexicon ?? {}).length,
    };
  } catch {
    return { stage: 1, place: '上海', words: 0 };
  }
}

// The entrance: card out → seal stamps down → red floods the screen → the
// game loads underneath → the red pulls back into the seal, uncovering the
// world. All CSS-driven, so it runs smoothly even while the world loads.
function playEntrance(game, titleEl, fresh, start) {
  const quick = reduceMotion();
  const at = (ms, fn) => setTimeout(fn, quick ? Math.min(ms, 200) : ms);
  titleEl.classList.add('t-leaving');
  const ov = document.createElement('div');
  ov.className = 't-enter';
  ov.innerHTML = `
    <div class="t-flood"></div>
    <div class="t-stamp">
      <span class="t-seal-big" lang="zh">你好</span>
      <b lang="zh">${fresh ? '第一天' : '欢迎回来'}</b>
      <small>${fresh ? 'Day one · 浦东国际机场' : 'Welcome back'}</small>
    </div>`;
  game.ui.appendChild(ov);

  at(160, () => ov.classList.add('t-stamped'));
  at(470, () => {
    game.sfx.bump();
    game.sfx.coin();
    titleEl.classList.add('t-shake');
  });
  at(640, () => {
    game.sfx.whoosh();
    ov.classList.add('t-flooded');
  });
  at(1320, () => {
    start();
    const t0 = performance.now();
    // Wait for the world to be on top before uncovering it.
    const poll = setInterval(() => {
      const ready = game.world && game.router.top === game.world && !game.transitions.active;
      if (!ready || performance.now() - t0 < (quick ? 60 : 240)) return;
      clearInterval(poll);
      ov.classList.add('t-opening');
      setTimeout(() => ov.remove(), quick ? 260 : 1000);
    }, 30);
  });
}

// A stand-in "world" with just what WorldScene's renderer reads: the Bund
// map at night, a camera, a few strollers and an invisible player.
function makeBundView(game) {
  const def = MAPS.bund;
  const state = newGameState();
  Object.assign(state.flags, { stage3: true, s3AtYuyuan: true, ateXLB: true });
  const view = Object.create(WorldScene.prototype, { state: { value: state } });
  Object.assign(view, {
    game,
    map: new TileMap(def),
    camera: new Camera(),
    time: 0,
    dyn: { time: 0 },
    mapState: {},
    busy: false,
    critters: [],
    cats: [],
    homeCats: [],
    follower: null,
    player: { x: -9, y: -9, px: -999, py: -999, sortY: -1, occupies: () => false, draw() {} },
  });
  view.npcs = def.npcs.filter((n) => EXTRAS.includes(n.id)).map((n) => new NPC(n));
  return view;
}
