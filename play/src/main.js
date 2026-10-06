// Bootstrap: wires the systems together and runs the game loop.

import { EventBus } from './core/eventBus.js';
import { Input } from './core/input.js';
import { SceneRouter } from './core/sceneRouter.js';
import { SaveManager } from './core/saveManager.js';
import { Renderer } from './core/renderer.js';
import { newGameState, migrateState } from './core/gameState.js';
import { AudioEngine } from './audio/audioEngine.js';
import { Sfx } from './audio/sfx.js';
import { Music } from './audio/music.js';
import { Speech } from './audio/speech.js';
import { Lexicon } from './lexicon/lexicon.js';
import { Transitions } from './world/transitions.js';
import { WorldScene } from './world/worldScene.js';
import { Hud } from './ui/hud.js';
import { TitleScene } from './ui/titleScene.js';
import { TouchControls } from './ui/touchControls.js';
import { WORLD_ZOOMS, DEFAULT_WORLD_ZOOM } from './config.js';
import { applyLook, genderOf } from './story/profile.js';
import { applyUiScale } from './ui/uiScale.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('game');
    this.ui = document.getElementById('ui');
    this.bus = new EventBus();
    this.input = new Input();
    this.renderer = new Renderer(this.canvas);
    this.saves = new SaveManager();
    this.state = newGameState();
    this.audio = new AudioEngine();
    this.sfx = new Sfx(this.audio);
    this.music = new Music(this.audio);
    this.speech = new Speech(this.audio, () => this.state.settings);
    this.lexicon = new Lexicon(this);
    this.transitions = new Transitions();
    this.router = new SceneRouter(this);
    this.hud = new Hud(this, this.ui);
    this.touch = new TouchControls(this, this.ui);
    this.world = null;
    this.saveTimer = 0;

    // Browsers only allow audio after a gesture: unlock on the first one.
    const unlock = () => {
      this.audio.unlock();
      this.applySettings();
      this.music.resumePending();
    };
    // (every kind of tap: iOS only counts some of them as a gesture for audio)
    for (const ev of ['pointerdown', 'touchstart', 'touchend', 'click', 'keydown']) {
      window.addEventListener(ev, unlock, { passive: true });
    }
    // Coming back to the tab/app: wake the audio up again on the next tap.
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.audio.ctx?.state !== 'running') this.audio.ctx?.resume().catch(() => {});
    });
    // Phone rotated / window resized: 'auto' UI size may change.
    window.addEventListener('resize', () => applyUiScale(this.state.settings.uiSize));
    window.addEventListener('beforeunload', () => this.save());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.save();
    });

    this.router.replace(new TitleScene(this));
    this.last = performance.now();
    requestAnimationFrame((t) => this.frame(t));
  }

  frame(ts) {
    const dt = Math.min(0.05, Math.max(0, (ts - this.last) / 1000));
    this.last = ts;
    try {
      this.transitions.update(dt);
      this.touch.update();
      this.router.update(dt);
      this.input.endFrame();
      this.router.render(this.renderer);
      this.transitions.render(this.renderer);
      if (this.world) {
        this.state.stats.playTime += dt;
        this.saveTimer += dt;
        if (this.saveTimer > 15) this.save();
      }
    } catch (err) {
      console.error('[frame]', err);
    }
    requestAnimationFrame((t) => this.frame(t));
  }

  // ---------------------------------------------------------------- flow

  // opts.profile: { name, country, look } from the character screen.
  newGame(opts = {}) {
    this.saves.clear();
    this.startWith(newGameState(opts.profile), opts);
  }

  continueGame(opts) {
    const saved = this.saves.load();
    this.startWith(saved ? migrateState(saved) : newGameState(), opts);
  }

  loadState(data) {
    this.startWith(migrateState(data));
  }

  // Start over with the same character (old saves without a name go back
  // to the title to make one).
  resetProgress() {
    this.saves.clear();
    if (!this.state.profile?.name) {
      this.world = null;
      this.transitions.run('iris', () => this.router.replace(new TitleScene(this)));
      return;
    }
    this.startWith(newGameState({ ...this.state.profile, legacy: undefined }));
  }

  // opts.instant: the caller already covers the screen (the title's
  // entrance), so skip the iris and swap the world in straight away.
  startWith(state, opts = {}) {
    this.state = state;
    this.applySettings();
    // The player's look (sprite, portraits) and name (left out of the
    // recorded voice lines).
    applyLook(state);
    // The player's name isn't in the recordings: play the line around it.
    const name = state.profile?.name ?? '';
    this.speech.skipWords = name ? [name] : [];
    this.speech.playerVoice = genderOf(state) === 'f' ? 'female' : 'male';
    const swap = () => {
      this.world = new WorldScene(this);
      this.router.replace(this.world);
    };
    if (opts.instant) swap();
    else this.transitions.run('iris', swap);
  }

  save() {
    if (!this.world) return;
    this.saveTimer = 0;
    this.world.syncPosition();
    this.saves.save(this.state);
  }

  applySettings() {
    const s = this.state.settings;
    this.audio.setVolumes(s.music, s.sfx);
    document.body.classList.toggle('no-macrons', s.macrons === false);
    this.renderer.setWorldZoom(s.zoom);
    applyUiScale(s.uiSize);
  }

  // − / + : cycle the overworld zoom.
  stepZoom(delta) {
    const s = this.state.settings;
    const i = WORLD_ZOOMS.indexOf(s.zoom);
    const next = WORLD_ZOOMS[Math.max(0, Math.min(WORLD_ZOOMS.length - 1, (i < 0 ? WORLD_ZOOMS.indexOf(DEFAULT_WORLD_ZOOM) : i) + delta))];
    if (next === s.zoom) return;
    s.zoom = next;
    this.applySettings();
    this.sfx.menu();
    this.bus.emit('toast', { icon: '🔍', text: `Zoom ${next}× · ${next < DEFAULT_WORLD_ZOOM ? 'extra small' : next === DEFAULT_WORLD_ZOOM ? 'Pokémon-size (default)' : 'close-up'} (${this.touch.on ? 'pinch' : '− / +'} to change)` });
  }

  // M: show or hide the long-vowel marks (macrons) on all Latin.
  togglePinyin() {
    const s = this.state.settings;
    s.macrons = s.macrons === false;
    this.applySettings();
    this.bus.emit('toast', { icon: 'ā', text: `Macrons ${s.macrons ? 'shown' : 'hidden'} (from the next line)` });
  }
}

window.game = new Game();
