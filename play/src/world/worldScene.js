// Overworld scene: loads maps, moves the player on the grid, handles warps
// (room transition manager), interactions, async map scripts and renders
// ground → crisp sign labels → y-sorted entities → ambient light.

import { TILE } from '../config.js';
import { TileMap } from './tilemap.js';
import { Camera } from './camera.js';
import { isBlocked } from './collision.js';
import { Player, NPC, Pigeon, DELTA, OPPOSITE } from './entities.js';
import { MAPS, MAP_ALIASES } from './maps/index.js';
import { tileDef } from '../assets/tileArt.js';
import { DialogueBox } from '../dialogue/dialogueBox.js';
import { EncounterScene } from '../dialogue/encounterScene.js';
import { TASKS } from '../dialogue/tasks/index.js';
import { personalize } from '../story/profile.js';
import { PhoneScene } from '../lexicon/phoneUI.js';
import { MetroMapScene } from '../metro/metroMapUI.js';
import { gatesOpen } from '../metro/metroState.js';
import { companionOf, Follower, placeBehind } from './companion.js';
import { CatWalker, CatIdler } from './catWalkers.js';
import { catsWithYou, tickCats, petCat } from '../story/cats.js';
import { bubbleSprite } from '../assets/propArt.js';
import { tileBlocked } from './collision.js';
import { pendingChapter } from '../core/gameState.js';
import { completeChapter } from '../story/chapter.js';

const LABEL_FONT = '"PingFang SC","Hiragino Sans GB","Noto Sans SC","Microsoft YaHei","Heiti SC",sans-serif';

export class WorldScene {
  constructor(game) {
    this.game = game;
    this.opaque = true;
    this.camera = new Camera();
    this.time = 0;
    this.busy = false;
    this.dialog = new DialogueBox(game, game.ui);
    this.dyn = { time: 0 };
    this.queue = [];
    this.cats = [];
    this.homeCats = [];
    this.api = this.makeApi();
  }

  get state() {
    return this.game.state;
  }

  enter() {
    const s = this.state;
    this.loadMap(s.mapId, s.x, s.y, s.dir, { silent: false });
    this.game.hud.setVisible(true);
  }

  resume() {
    this.game.hud.setVisible(true);
    this.game.music.play(this.resolve(this.map.def.music));
  }

  // Map properties may depend on story state: (state) => value.
  resolve(v) {
    return typeof v === 'function' ? v(this.state) : v;
  }

  exit() {
    document.body.classList.remove('cinematic');
    this.dialog.close();
    this.dialog.el.remove();
    this.game.hud.setVisible(false);
    this.game.renderer.setWorldFit(null);
  }

  // ------------------------------------------------------------ shared bikes

  // Bikes are for outdoor maps (not interiors, stations or trains), and not
  // for pedestrian-only areas (def.bikes === false).
  bikeAllowed() {
    return false; // (no bikes in AD 79; Nǐ Hǎo's shared-bike code stays dormant)
  }

  // Hop on a shared bike (scan + unlock) or park it (lock). B, the HUD 🚲
  // button or a bike rack.
  toggleBike() {
    const s = this.state;
    const g = this.game;
    if (this.busy || this.player.moving || !this.bikeAllowed()) return;
    if (s.riding) {
      s.riding = false;
      this.player.riding = false;
      g.sfx.bikeLock();
      g.bus.emit('toast', { icon: '🔒', text: '停车 · 锁车 — bike parked.' });
      g.hud.refresh();
      return;
    }
    if (!s.flags.bikePass) {
      g.sfx.gateDenied();
      g.bus.emit('toast', { icon: '🚲', text: 'You need a 骑行卡 (bike pass) — ask the bike worker by the metro exit at 人民广场.' });
      return;
    }
    if (!this.bikeAllowed()) {
      g.sfx.gateDenied();
      g.bus.emit('toast', { icon: '🚫', text: this.map.edgeMode === 'clamp' ? '这里不能骑车 — no cycling here (pedestrians only).' : 'Bikes stay outside — go out to ride.' });
      return;
    }
    s.riding = true;
    this.player.riding = true;
    g.sfx.bikeBell();
    if (!s.flags.rodeBike) {
      s.flags.rodeBike = true;
      g.bus.emit('toast', { icon: '🚲', text: '扫码开锁 — unlocked! Press B (or 🚲) again to park.' });
    }
    g.hud.refresh();
  }

  // ------------------------------------------------------------ map mgmt

  loadMap(id, x, y, dir) {
    // Old map ids (and unknown ones) fall back to their replacement's spawn.
    if (MAP_ALIASES[id] || !MAPS[id]) {
      id = MAP_ALIASES[id] ?? 'portus';
      x = y = undefined;
    }
    const def = MAPS[id];
    if (this.map && this.map.def !== def) this.map.def.onLeave?.(this, this.api);
    if (this.chase) this.endChase(true);
    this.map = new TileMap(def);
    // Cinematic maps (the Maglev from above): no walking controls on screen.
    document.body.classList.toggle('cinematic', Boolean(def.cinematic));
    // Interiors and the metro float in the dark: zoom in so they fill the
    // screen (def.fit, in tiles, can include a margin of backdrop).
    // Rooms smaller than the screen are zoomed in until they fill it.
    const room = this.map.room;
    this.game.renderer.setWorldFit(room
      ? { w: (def.fit?.w ?? room.w) * TILE, h: (def.fit?.h ?? room.h) * TILE }
      : null);
    const spawn = def.spawn;
    const px = x ?? spawn.x, py = y ?? spawn.y;
    if (!this.player) this.player = new Player({ x: px, y: py, dir: dir ?? spawn.dir });
    else this.player.place(px, py, dir ?? spawn.dir);
    this.npcs = (def.npcs ?? []).filter((n) => !n.when || n.when(this.state)).map((n) => new NPC(n));
    // Shared bikes stay outside: park before going indoors or into a station.
    if (this.state.riding && !this.bikeAllowed()) {
      this.state.riding = false;
      this.game.sfx.bikeLock();
      this.game.bus.emit('toast', { icon: '🔒', text: '停车 — you parked the bike outside.' });
    }
    this.player.riding = Boolean(this.state.riding);
    this.syncFollower(true);
    this.cats = [];
    this.homeCats = [];
    this.syncCats();
    this.critters = (def.pigeons ?? []).map(([cx, cy]) => new Pigeon(cx, cy));
    this.mapState = {};
    this.dyn = { time: this.time };
    const s = this.state;
    s.mapId = def.id;
    s.x = px;
    s.y = py;
    s.dir = this.player.dir;
    this.game.music.play(this.resolve(def.music));
    this.game.hud.banner(def.name);
    this.game.hud.refresh();
    this.camBias = def.cameraBias?.(this) ?? 0;
    def.onEnter?.(this, this.api);
    const v = this.game.renderer.view('world');
    const target = this.map.def.cameraTarget?.(this);
    if (target) this.camera.follow(target.x, target.y, this.map, v.viewW, v.viewH);
    else this.camera.follow(this.player.px + 8, this.player.py + 8 + this.camBias, this.map, v.viewW, v.viewH);
    this.game.save();
  }

  // Room transition. Returns a promise that resolves once the new map is in.
  warp(w) {
    if (this.warping) return Promise.resolve();
    this.warping = true;
    const g = this.game;
    if (w.sfx === 'storeChime') g.sfx.storeChime();
    else if (w.style === 'stairs') g.sfx.stairs();
    else g.sfx.door();
    const { scale } = g.renderer.view('world');
    const cx = (this.player.px + 8 - this.camera.x) * scale;
    const cy = (this.player.py + 4 - this.camera.y) * scale;
    return g.transitions.run(w.style ?? 'fade', () => {
      this.loadMap(w.to, w.tx, w.ty, w.dir);
      if (w.toast) g.bus.emit('toast', w.toast);
    }, { cx, cy }).then(() => {
      this.warping = false;
    });
  }

  // Re-evaluate which NPCs are present after flags change (e.g. 小李 moving
  // on to the next location), keeping the ones that stay in place.
  refreshNpcs() {
    const defs = (this.map.def.npcs ?? []).filter((n) => !n.when || n.when(this.state));
    const keep = this.npcs.filter((n) => defs.includes(n.def) || n.chaser);
    for (const d of defs) if (!keep.some((n) => n.def === d)) keep.push(new NPC(d));
    this.npcs = keep;
    this.syncFollower(false);
    this.syncCats();
  }

  // The friend walking behind you (see companion.js), if any.
  syncFollower(reset) {
    const cid = companionOf(this.state);
    if (!cid) {
      this.follower = null;
      return;
    }
    if (!this.follower || this.follower.cid !== cid) {
      this.follower = new Follower(cid, this.player.x, this.player.y, this.player.dir);
      placeBehind(this, this.follower);
    } else if (reset) {
      placeBehind(this, this.follower);
    }
  }

  // Your kittens trotting behind you, and cats living on this map
  // (def.cats(state) → [{ cat, x, y, radius }]) — see story/cats.js.
  syncCats() {
    const s = this.state;
    const list = catsWithYou(s) && !this.map.def.cinematic ? s.cats.list : [];
    const same = this.cats?.length === list.length && this.cats.every((w, i) => w.cat === list[i]);
    if (!same) {
      this.cats = list.map((cat) => new CatWalker(cat, this.player.x, this.player.y));
      this.placeCats();
    }
    const homes = this.map.def.cats?.(s) ?? [];
    const keep = (this.homeCats ?? []).filter((c) => homes.some((h) => h.cat === c.cat));
    for (const h of homes) if (!keep.some((c) => c.cat === h.cat)) keep.push(new CatIdler(h.cat, h.x, h.y, h.radius ?? 2));
    this.homeCats = keep;
  }

  // Free tiles right behind the player (and friend) for the kittens.
  placeCats() {
    if (!this.cats.length) return;
    const p = this.player;
    const taken = (x, y) => (p.x === x && p.y === y) || this.follower?.occupies(x, y) || this.npcs.some((n) => n.occupies(x, y));
    const seen = new Set([`${p.x},${p.y}`]);
    const queue = [[p.x, p.y]];
    const free = [];
    while (queue.length && free.length < this.cats.length && seen.size < 200) {
      const [x, y] = queue.shift();
      for (const [dx, dy] of Object.values(DELTA)) {
        const nx = x + dx, ny = y + dy;
        if (seen.has(`${nx},${ny}`) || tileBlocked(this, nx, ny)) continue;
        seen.add(`${nx},${ny}`);
        queue.push([nx, ny]);
        if (!taken(nx, ny)) free.push([nx, ny]);
      }
    }
    this.cats.forEach((c, i) => {
      const [x, y] = free[i] ?? [p.x, p.y];
      c.place(x, y);
      c.leadId = null;
    });
  }

  syncPosition() {
    if (!this.player) return;
    const s = this.state;
    s.x = this.player.moving ? this.player.toX : this.player.x;
    s.y = this.player.moving ? this.player.toY : this.player.y;
    s.dir = this.player.dir;
  }

  // Called when the player finishes a step. Returns true if it warped.
  onStep(actor) {
    const ch = this.map.tile(actor.x, actor.y);
    if (!actor.riding) this.game.sfx.step(tileDef(ch).surface);
    if (ch === 'G') this.game.sfx.gate();
    this.syncPosition();
    const w = (this.map.def.warps ?? []).find((wp) => wp.x === actor.x && wp.y === actor.y && (!wp.when || wp.when(this)));
    if (w?.script) {
      this.run((api) => w.script(api, this, w));
      return true;
    }
    if (w) {
      this.warp(w);
      return true;
    }
    this.map.def.onStep?.(this, this.api, actor.x, actor.y);
    return false;
  }

  onBump(x, y) {
    const handled = this.map.def.onBump?.(this, this.api, x, y);
    if (!handled) this.game.sfx.bump();
  }

  // ---------------------------------------------------------- interaction

  npcAt(x, y) {
    return this.npcs.find((n) => n.occupies(x, y)) ?? (this.follower?.occupies(x, y) ? this.follower : null);
  }

  // What would pressing Space interact with right now?
  interactTarget() {
    const p = this.player;
    const [dx, dy] = DELTA[p.dir];
    const tx = p.x + dx, ty = p.y + dy;
    let npc = this.npcAt(tx, ty);
    // (a cat curled up in a basket you can use: the basket wins)
    const cat = !npc && !this.map.propAt.get(`${tx},${ty}`)?.use && [...this.cats, ...this.homeCats].find((c) => c.at(tx, ty));
    if (cat) return { kind: 'cat', cat, label: `Pet ${cat.cat.name}` };
    // Counters (service desks, checkouts, check-in) — talk across them.
    if (!npc && 'CKßκ'.includes(this.map.tile(tx, ty))) npc = this.npcAt(tx + dx, ty + dy);
    if (npc && (npc.def.talk || npc.def.lines)) return { kind: 'npc', npc, label: `Talk to ${npc.def.name ?? '…'}` };
    const prop = this.map.propAt.get(`${tx},${ty}`);
    if (prop?.talkTo) {
      const n = this.npcs.find((m) => m.id === prop.talkTo);
      if (n) return { kind: 'npc', npc: n, label: `Talk to ${n.def.name ?? '…'}` };
    }
    if (prop?.use) return { kind: 'use', fn: prop.use, label: prop.label ?? 'Use' };
    if (prop?.examine) return { kind: 'examine', script: prop.examine, label: prop.label ?? 'Look' };
    const def = this.map.def;
    const ex = def.examine?.[`${tx},${ty}`] ?? def.examineTiles?.[this.map.tile(tx, ty)];
    if (ex) return { kind: 'examine', script: typeof ex === 'object' && ex.lines ? ex.lines : ex, label: ex.label ?? 'Look' };
    return null;
  }

  interact() {
    const t = this.interactTarget();
    if (!t) return;
    if (t.kind === 'use') {
      t.fn(this);
      return;
    }
    if (t.kind === 'cat') {
      this.petCat(t.cat);
      return;
    }
    if (t.kind === 'npc') {
      const npc = t.npc;
      npc.faceToward(this.player);
      npc.brain.go('talking');
      this.run(async (api) => {
        if (typeof npc.def.talk === 'function') await npc.def.talk(api, this, npc);
        else await api.say(npc.def.lines, { speaker: npc.def.name });
      }).then(() => {
        npc.brain.go('idle');
        if (!npc.wander && !npc.def.keepFacing) npc.dir = npc.homeDir;
      });
    } else {
      const s = t.script;
      this.run(async (api) => (typeof s === 'function' ? s(api, this) : api.say(s)));
    }
  }

  // Press A on a cat: it purrs (yours also get happier — once every 20 s).
  petCat(walker) {
    const own = this.state.cats?.list?.includes(walker.cat);
    const happy = !own || petCat(this.state, walker.cat);
    walker.say(happy ? '♥' : '…', this.time);
    walker.left = walker.x > this.player.x ? true : walker.x < this.player.x ? false : walker.left;
    walker.sitting = true;
    if (happy) this.game.sfx.coin?.();
    this.run((api) => api.say([happy
      ? { speaker: walker.cat.name, zh: '喵～', py: 'miāo～', en: '(purrs happily)' }
      : { speaker: walker.cat.name, zh: '喵？', py: 'miāo?', en: '(it would rather have a nap now)' }]));
  }

  // Run an async script with the player frozen. Scripts started while another
  // one runs (e.g. a map's onEnter during a scripted warp) are queued.
  async run(fn) {
    if (this.busy) {
      return new Promise((resolve) => this.queue.push(async (api) => {
        await fn(api);
        resolve();
      }));
    }
    this.busy = true;
    this.game.hud.prompt(null);
    try {
      await fn(this.api);
    } catch (err) {
      console.error('[script]', err);
    } finally {
      this.busy = false;
      this.game.input.consume('confirm');
      this.refreshNpcs();
      this.game.hud.refresh();
      this.game.save();
      const next = this.queue.shift();
      if (next) this.run(next);
      // A chapter may have just been completed — wherever that happened.
      else if (pendingChapter(this.state) && !this.chapterBusy) {
        this.chapterBusy = true;
        this.run((api) => completeChapter(api, this)).then(() => {
          this.chapterBusy = false;
        });
      }
    }
  }

  makeApi() {
    const world = this;
    const g = this.game;
    return {
      say: (lines, defaults) => world.dialog.say(lines, defaults),
      choose: (prompt, options, defaults) => world.dialog.choose(prompt, options, defaults),
      wait: (ms) => new Promise((res) => setTimeout(res, ms)),
      toast: (t) => g.bus.emit('toast', t),
      announce: (l) => g.hud.announce(l),
      flag: (name, value = true) => {
        g.state.flags[name] = value;
        g.hud.refresh();
      },
      has: (name) => Boolean(g.state.flags[name]),
      encounter: (taskId, npc) => world.startEncounter(taskId, npc),
      openPhone: (tab) => world.openPhone(tab),
      stageComplete: (stage = 1) => g.hud.stageComplete(stage),
      // Route planner / network map. Resolves { dest, action } or null.
      metroMap: (opts) => world.openMetroMap(opts),
      warp: (w) => world.warp(w),
      // Full-screen "next day" title card; `mid` runs while the screen is covered.
      card: (opts, mid) => g.hud.card(opts, mid),
      loadMap: (id, x, y, dir) => world.loadMap(id, x, y, dir),
      sfx: (name) => g.sfx[name]?.(),
      player: () => world.player,
    };
  }

  startEncounter(taskId, npc) {
    const g = this.game;
    const def = personalize(TASKS[taskId], this.state);
    return new Promise((resolve) => {
      g.sfx.flash();
      npc?.say('!', this.time, 0.9);
      setTimeout(() => {
        g.sfx.whoosh();
        g.music.stop(0.5);
        const scene = new EncounterScene(g, def, (result) => {
          g.transitions.run('fade', () => {
            g.router.pop();
            if (result.success) this.applyReward(def, result);
            else if (result.outcome) this.applyOutcome(def, result.outcome);
            g.save();
          }).then(() => resolve(result));
        });
        g.transitions.run('battle', () => g.router.push(scene));
      }, 650);
    });
  }

  applyReward(def, result) {
    const g = this.game;
    const r = def.reward;
    if (!r) return;
    const first = !g.state.flags[r.flag];
    g.state.flags[r.flag] = true;
    if (first && r.item) g.state.items[r.item] = (g.state.items[r.item] ?? 0) + 2;
    if (first && r.toast) g.bus.emit('toast', r.toast);
    else if (!first) g.bus.emit('toast', { icon: '🔁', text: `Practice run complete · ${'★'.repeat(result.stars)}` });
    g.hud.refresh();
  }

  // A bad idea said in correct Latin (task.outcomes[name]): flags, items,
  // infamia, a toast, and maybe a chase.
  applyOutcome(def, name) {
    const g = this.game;
    const o = def.outcomes?.[name];
    if (!o) return;
    const s = g.state;
    if (o.flag) s.flags[o.flag] = true;
    if (o.item) s.items[o.item] = (s.items[o.item] ?? 0) + 2;
    if (o.infamia) s.infamia = Math.min(100, (s.infamia ?? 0) + o.infamia);
    if (o.toast) g.bus.emit('toast', o.toast);
    g.hud.refresh();
  }

  // ------------------------------------------------------------- chases
  // A pursuer walks toward you one tile at a time, a little slower than you
  // can run. Leaving the map (any door) loses them; if they reach you, their
  // task starts (def.task, e.g. 'excusatio').

  startChase(def) {
    const npc = new NPC({ ...def, keepFacing: true, lines: [] });
    npc.chaser = true;
    this.npcs.push(npc);
    this.chase = { npc, def, wait: 0.6 };
    npc.say('!', this.time, 1.5);
    this.game.sfx.flash();
  }

  endChase(escaped) {
    const c = this.chase;
    if (!c) return;
    this.chase = null;
    this.npcs = this.npcs.filter((n) => n !== c.npc);
    if (escaped && !this.state.flags.paidForLoaves) {
      this.state.flags.escapedWatch = true;
      this.game.bus.emit('toast', { icon: '💨', text: 'You lost him. Modestus will remember your face, though.' });
    }
  }

  updateChase(dt) {
    const c = this.chase;
    if (!c || this.busy) return;
    const n = c.npc;
    const p = this.player;
    if (Math.abs(n.x - p.x) + Math.abs(n.y - p.y) <= 1 && !n.moving) {
      this.chase = null;
      n.faceToward(p);
      this.run(async (api) => {
        await api.say([{ speaker: c.def.name, zh: 'Cēpī tē!', py: '', en: 'Got you!' }]);
        const r = await api.encounter(c.def.task, n);
        if (!r?.success) {
          // Out of patience (or walked off): a night in the cell by the Forum.
          await api.card({ title: 'Nox in carcere', sub: 'A night in the cell. Cicerō the magpie will hear about this.' });
          this.state.infamia = Math.min(100, (this.state.infamia ?? 0) + 5);
          this.state.flags.nightInCell = true;
        }
      }).then(() => { this.npcs = this.npcs.filter((m) => m !== n); });
      return;
    }
    c.wait -= dt;
    if (n.moving || c.wait > 0) return;
    const dx = Math.sign(p.x - n.x), dy = Math.sign(p.y - n.y);
    const tries = Math.abs(p.x - n.x) >= Math.abs(p.y - n.y)
      ? [[dx, 0], [0, dy || 1], [0, -(dy || 1)]]
      : [[0, dy], [dx || 1, 0], [-(dx || 1), 0]];
    for (const [tx, ty] of tries) {
      if (!tx && !ty) continue;
      const nx = n.x + tx, ny = n.y + ty;
      if (tileBlocked(this, nx, ny) || this.npcs.some((m) => m !== n && m.occupies(nx, ny))) continue;
      n.startMove(tx > 0 ? 'right' : tx < 0 ? 'left' : ty > 0 ? 'down' : 'up', 5.4);
      break;
    }
  }

  openPhone(tab) {
    const g = this.game;
    if (g.router.top !== this) return;
    g.router.push(new PhoneScene(g, tab));
  }

  openMetroMap(opts = {}) {
    const g = this.game;
    return new Promise((resolve) => {
      g.router.push(new MetroMapScene(g, { ...opts, onClose: resolve }));
    });
  }

  // ------------------------------------------------------------- update

  update(dt) {
    const g = this.game;
    const input = g.input;
    this.time += dt;
    this.dyn.time = this.time;
    this.dyn.gatesOpen = (this.map.def.gatesOpen ?? gatesOpen)(this.state);

    // Cinematic maps play by themselves: no walking or talking (the phone still works).
    const cine = Boolean(this.map.def.cinematic);
    const frozen = this.busy || g.transitions.active || this.warping;
    if (this.dialog.active) this.dialog.update(dt, input);

    if (!frozen) {
      if (input.pressed('phone')) {
        this.openPhone();
        return;
      }
      if (input.pressed('pinyin')) g.togglePinyin();
      if (input.pressed('bike') && !this.player.moving && !cine) this.toggleBike();
      if (input.pressed('zoomIn')) g.stepZoom(1);
      if (input.pressed('zoomOut')) g.stepZoom(-1);
      if (input.pressed('confirm') && !this.player.moving && !cine) {
        this.interact();
      }
    }
    const moveId = this.player.moveId;
    if (!frozen && !this.busy && !cine) this.player.update(dt, this, input);
    else if (this.player.moving && this.player.stepMotion(dt)) this.onStep(this.player);
    if (this.follower) this.follower.riding = this.player.riding;
    if (this.follower && this.player.moveId !== moveId) this.follower.follow(this.player.fromX, this.player.fromY, this.player.speed);
    this.follower?.update(dt, this);
    // Kittens: each steps into the tile the one ahead of it just left.
    this.cats.forEach((c, i) => {
      const lead = i ? this.cats[i - 1] : this.follower ?? this.player;
      if (lead.moveId !== c.leadId) {
        if (c.leadId != null && lead.fromX != null) c.follow(lead.fromX, lead.fromY, lead.speed);
        c.leadId = lead.moveId;
      }
      c.update(dt);
    });
    for (const c of this.homeCats) c.update(dt, this);
    tickCats(this, dt);

    for (const n of this.npcs) (n.chaser ? n.stepMotion(dt) : n.update(dt, this));
    this.updateChase(dt);
    for (const c of this.critters) c.update(dt, this);
    this.map.def.update?.(this, this.api, dt);

    const v = g.renderer.view('world');
    // Some maps nudge the camera (e.g. to look out over the river on the Bund).
    const bias = this.map.def.cameraBias?.(this) ?? 0;
    this.camBias += (bias - this.camBias) * Math.min(1, dt * 3);
    const target = this.map.def.cameraTarget?.(this);
    if (target) this.camera.follow(target.x, target.y, this.map, v.viewW, v.viewH);
    else this.camera.follow(this.player.px + 8, this.player.py + 8 + this.camBias, this.map, v.viewW, v.viewH);

    if (!frozen && !this.player.moving) {
      const t = this.interactTarget();
      g.hud.prompt(t ? t.label : null);
    } else if (this.player.moving) {
      g.hud.prompt(null);
    }
  }

  // ------------------------------------------------------------- render

  render(r) {
    r.use('world');
    const cam = this.camera;
    const vw = r.viewW, vh = r.viewH;
    r.clearLayers();
    const lctx = r.lctx;
    lctx.fillStyle = '#17131d';
    lctx.fillRect(0, 0, vw, vh);
    this.map.def.drawBackdrop?.(this, lctx, cam.x, cam.y, vw, vh);
    this.map.drawGround(lctx, cam.x, cam.y, vw, vh, this.time);
    this.map.def.drawUnder?.(this, lctx, cam.x, cam.y);
    this.map.drawDynamic(lctx, cam.x, cam.y, vw, vh, this);

    const tctx = r.tctx;
    const items = [];
    for (const p of this.map.props) {
      const x = p.x * TILE + (p.pd.ox ?? 0) - cam.x;
      const y = (p.y + 1) * TILE - p.pd.h + (p.pd.oy ?? 0) - cam.y;
      if (x > vw || y > vh || x + p.pd.w < 0 || y + p.pd.h < 0) continue;
      items.push({ sortY: (p.y + 1) * TILE + (p.sortBias ?? 0), draw: () => tctx.drawImage(p.sprite, x, y) });
    }
    for (const fx of this.map.def.fx ?? []) {
      // fx.draw(ctx, cam, time, world) for map-specific animated things.
      const sortY = typeof fx.sortY === 'function' ? fx.sortY(this) : fx.sortY ?? fx.y * TILE + 8;
      items.push({ sortY, draw: () => (fx.draw ? fx.draw(tctx, cam, this.time, this) : drawFx(tctx, fx, cam, this.time)) });
    }
    for (const n of this.npcs) items.push({ sortY: n.sortY, draw: () => n.draw(tctx, cam.x, cam.y, this.time) });
    // Cinematic maps (the Maglev seen from above) hide the walkers.
    const hide = this.map.def.cinematic;
    if (this.follower && !hide) items.push({ sortY: this.follower.sortY + 0.25, draw: () => this.follower.draw(tctx, cam.x, cam.y, this.time) });
    for (const c of this.critters) items.push({ sortY: c.sortY, draw: () => c.draw(tctx, cam.x, cam.y, this.time) });
    for (const c of [...(hide ? [] : this.cats), ...this.homeCats]) items.push({ sortY: c.sortY, draw: () => c.draw(tctx, cam.x, cam.y, this.time, bubbleSprite) });
    if (!hide) items.push({ sortY: this.player.sortY + 0.5, draw: () => this.player.draw(tctx, cam.x, cam.y, this.time) });
    items.sort((a, b) => a.sortY - b.sortY);
    for (const it of items) it.draw();
    this.map.def.drawOver?.(this, tctx, cam.x, cam.y);

    r.present(r.low);
    this.drawLabels(r, false);
    r.present(r.top);
    this.drawLabels(r, true);
    this.drawAmbient(r);
  }

  // Wall/ground labels are drawn under the entity layer; labels painted on
  // props are drawn over it (the prop sprite would hide them) unless a
  // character standing in front of the prop covers the label.
  drawLabels(r, propPass) {
    const ctx = r.dctx;
    const s = r.scale;
    const cam = this.camera;
    const d = this.dyn;
    const actors = [this.player, ...this.npcs, ...(this.follower ? [this.follower] : [])];
    for (const l of this.map.labels) {
      if (Boolean(l.onProp) !== propPass) continue;
      if (l.when && !l.when(this)) continue;
      if (propPass && !l.overhead && actors.some((a) => a.sortY > l.sortY && a.px < l.px + l.pw && a.px + 16 > l.px && a.py - 16 < l.py + l.ph && a.py + 16 > l.py)) continue;
      if (l.behindTrain && d.trainW && l.px + l.pw > d.trainX && l.px < d.trainX + d.trainW) continue;
      const x = (l.px - cam.x) * s, y = (l.py - cam.y) * s, w = l.pw * s, h = l.ph * s;
      if (x > r.W || y > r.H || x + w < 0 || y + h < 0) continue;
      ctx.save();
      if (l.bg) {
        ctx.fillStyle = l.bg;
        ctx.fillRect(x, y, w, h);
      }
      // Labels may be live (e.g. arrival boards): text(world) → string.
      const text = typeof l.text === 'function' ? l.text(this) : l.text;
      if (!text) {
        ctx.restore();
        continue;
      }
      if (l.vertical) {
        // Vertical shop signs (neon blades): one character per line.
        const chars = [...text];
        const vs = Math.floor(Math.min(w * 0.82, (h / chars.length) * 0.92));
        ctx.font = `${l.weight ?? 900} ${vs}px ${LABEL_FONT}`;
        ctx.fillStyle = typeof l.color === 'function' ? l.color(this) : l.color ?? '#1c1622';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (l.glow) {
          ctx.shadowColor = l.glow;
          ctx.shadowBlur = vs * 0.5;
        }
        const step = h / chars.length;
        chars.forEach((ch, i) => ctx.fillText(ch, x + w / 2, y + step * (i + 0.5)));
        ctx.restore();
        continue;
      }
      let size = Math.floor(h * (l.fontScale ?? 0.8));
      ctx.font = `${l.weight ?? 700} ${size}px ${LABEL_FONT}`;
      const m = ctx.measureText(text).width;
      if (m > w * 0.94) {
        size = Math.floor((size * w * 0.94) / m);
        ctx.font = `${l.weight ?? 700} ${size}px ${LABEL_FONT}`;
      }
      ctx.fillStyle = typeof l.color === 'function' ? l.color(this) : l.color ?? '#1c1622';
      ctx.textAlign = l.align ?? 'center';
      ctx.textBaseline = 'middle';
      const tx = l.align === 'left' ? x + w * 0.03 : l.align === 'right' ? x + w * 0.97 : x + w / 2;
      ctx.fillText(text, tx, y + h / 2 + size * 0.06);
      ctx.restore();
    }
  }

  drawAmbient(r) {
    const ctx = r.dctx;
    const mode = this.resolve(this.map.def.ambient) ?? 'day';
    const key = `${mode}:${r.W}x${r.H}`;
    if (this.ambientKey !== key) {
      this.ambientKey = key;
      const vg = ctx.createRadialGradient(r.W / 2, r.H / 2, Math.min(r.W, r.H) * 0.35, r.W / 2, r.H / 2, Math.max(r.W, r.H) * 0.75);
      vg.addColorStop(0, 'rgba(20,10,30,0)');
      vg.addColorStop(1, mode === 'indoor' ? 'rgba(20,10,30,0.22)' : 'rgba(30,14,40,0.3)');
      this.vignette = vg;
      if (mode === 'day' || mode === 'dusk') {
        const warm = ctx.createLinearGradient(0, 0, r.W, r.H);
        warm.addColorStop(0, mode === 'dusk' ? 'rgba(255,150,90,0.30)' : 'rgba(255,196,120,0.22)');
        warm.addColorStop(1, mode === 'dusk' ? 'rgba(120,70,160,0.22)' : 'rgba(120,90,170,0.10)');
        this.wash = warm;
      } else if (mode === 'train') {
        this.wash = 'rgba(120,160,220,0.08)';
      } else {
        this.wash = null;
      }
    }
    ctx.save();
    if (this.wash) {
      ctx.globalCompositeOperation = 'soft-light';
      ctx.fillStyle = this.wash;
      ctx.fillRect(0, 0, r.W, r.H);
      ctx.globalCompositeOperation = 'source-over';
    }
    if (mode === 'night') this.drawNight(r);
    ctx.fillStyle = this.vignette;
    ctx.fillRect(0, 0, r.W, r.H);
    ctx.restore();
  }

  // Night: darken everything, then add warm pools of light.
  drawNight(r) {
    const ctx = r.dctx;
    const s = r.scale;
    const cam = this.camera;
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = '#5a64a0';
    ctx.fillRect(0, 0, r.W, r.H);
    ctx.globalCompositeOperation = 'lighter';
    for (const L of this.map.lights) {
      const sx = (L.x - cam.x) * s, sy = (L.y - cam.y) * s;
      const R = L.r * s * (0.96 + 0.04 * Math.sin(this.time * 3 + L.x));
      if (sx + R < 0 || sy + R < 0 || sx - R > r.W || sy - R > r.H) continue;
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, R);
      g.addColorStop(0, L.color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(sx - R, sy - R, R * 2, R * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
}

function drawFx(ctx, fx, cam, time) {
  if (fx.type === 'fountain') {
    const cx = fx.x * TILE + 8 - cam.x, base = fx.y * TILE + 10 - cam.y;
    ctx.fillStyle = 'rgba(210,240,255,0.9)';
    const h = 18 + Math.sin(time * 5) * 2;
    ctx.fillRect(cx - 1, base - h, 2, h);
    for (let i = 0; i < 14; i++) {
      const ph = (time * 0.9 + i / 14) % 1;
      const side = i % 2 ? 1 : -1;
      const x = cx + side * ph * (10 + (i % 3) * 3);
      const y = base - h + (ph * ph * 38) - ph * 8;
      ctx.fillStyle = i % 3 ? 'rgba(170,225,250,0.9)' : 'rgba(255,255,255,0.95)';
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1 + (i % 2));
    }
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillRect(cx - 4, base - 1, 8, 1);
  }
}

export { OPPOSITE };
