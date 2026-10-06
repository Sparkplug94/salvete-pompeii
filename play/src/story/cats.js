// Raising kittens (optional HSK 2 quest "h2_kittens"): 李妈妈's cat 咪咪 had
// three kittens and you can take two home. state.cats:
//   { where: 'you' | 'yeye', food, hats: [owned hat ids],
//     list: [{ id, coat, name, hat, full, happy, health, age, petAt }] }
// full / happy / health are 0–100 and change with play time (tickCats):
// following you they get hungry but love the company; at 爷爷's (108弄 5号,
// the cat basket) he feeds them, but they miss you a little. Hungry for too
// long → health drops; very low health → 爷爷 takes them in to nurse them.
// Kittens grow up after GROW_MINUTES of healthy play time.

import { cleanName } from './profile.js';
import { catPortrait, COATS } from '../assets/catArt.js';

const L = (speaker, zh, py, en) => ({ speaker, zh, py, en });

export const GROW_MINUTES = 90;
export const FOOD_PER_BAG = 10;
export const KITTENS = [
  { id: 'k1', coat: 'orange' },
  { id: 'k2', coat: 'tux' },
];
export const NAME_IDEAS = [
  ['球球', 'Qiúqiu', 'Ball'], ['豆豆', 'Dòudou', 'Bean'], ['花花', 'Huāhua', 'Flower'], ['汤圆', 'Tāngyuán', 'Rice ball'],
  ['年糕', 'Niángāo', 'Rice cake'], ['包子', 'Bāozi', 'Bun'], ['小白', 'Xiǎo Bái', 'Whitey'], ['橘子', 'Júzi', 'Orange'],
];

// The pop-up store's stock lives with its shop task (dialogue/tasks/catShop.js).
export { SHOP } from '../dialogue/tasks/catShop.js';
import { SHOP } from '../dialogue/tasks/catShop.js';
export const HAT_IDS = SHOP.filter((i) => i.id !== 'food').map((i) => i.id);
export const shopItem = (id) => SHOP.find((i) => i.id === id);

export const hasCats = (state) => Boolean(state.cats?.list?.length);
export const catsWithYou = (state) => hasCats(state) && state.cats.where === 'you';
export const isGrown = (cat) => cat.age >= GROW_MINUTES;
export const coatOf = (cat) => COATS[cat.coat] ?? COATS.orange;
export { catPortrait };

const clamp = (v) => Math.max(0, Math.min(100, v));

export function adoptKittens(state, names) {
  state.cats = {
    where: 'you',
    food: FOOD_PER_BAG,
    hats: [],
    list: KITTENS.map((k, i) => ({ ...k, name: names[i], hat: null, full: 80, happy: 75, health: 90, age: 0, petAt: -99 })),
  };
}

// Called every frame from the world scene (play time only).
export function tickCats(world, dt) {
  const s = world.state;
  if (!hasCats(s)) return;
  const C = s.cats;
  const m = dt / 60; // minutes
  const withYou = C.where === 'you';
  for (const cat of C.list) {
    if (withYou) {
      cat.full = clamp(cat.full - 1.6 * m);
      cat.happy = clamp(cat.happy + (cat.full < 30 ? -1.5 : 0.4) * m);
    } else {
      // 爷爷 feeds them; they miss you a bit.
      cat.full = clamp(cat.full + (cat.full < 85 ? 3 : 0) * m);
      cat.happy = clamp(cat.happy + (cat.happy > 60 ? -0.6 : 0.4) * m);
    }
    // (at 爷爷's they're nursed back to health whatever happened before)
    const ok = !withYou || (cat.full > 35 && cat.happy > 30);
    cat.health = clamp(cat.health + (ok ? (withYou ? 1 : 1.5) : cat.full < 15 ? -3 : -1) * m);
    const wasKitten = !isGrown(cat);
    if (cat.health > 50) cat.age += m;
    if (wasKitten && isGrown(cat)) world.game.bus.emit('toast', { icon: '🐈', text: `${cat.name} is all grown up — 长大了！` });
  }
  // Gentle reminders (at most every 3 minutes of play).
  C.warnT = (C.warnT ?? 0) - dt;
  if (withYou && C.warnT <= 0) {
    const hungry = C.list.find((c) => c.full < 20);
    if (hungry) {
      C.warnT = 180;
      world.game.bus.emit('toast', { icon: '🐱', text: `${hungry.name} is hungry — 饿了！Feed them in the tablet’s 猫 tab.` });
    }
  }
  // Very poorly: 爷爷 takes them in (they can't come to harm).
  if (withYou && C.list.some((c) => c.health < 15) && !world.busy) {
    C.where = 'yeye';
    world.syncCats?.();
    world.game.bus.emit('toast', { icon: '👴', text: '爷爷 heard the kittens weren’t well and took them home to nurse them. Visit him at 108弄 5号.' });
  }
}

export function feedCats(state) {
  const C = state.cats;
  if (!C || C.where !== 'you') return 'away';
  if (C.food <= 0) return 'nofood';
  C.food -= 1;
  for (const cat of C.list) {
    cat.full = clamp(cat.full + 45);
    cat.happy = clamp(cat.happy + 5);
  }
  return 'ok';
}

// Pet one cat: happier, but only once every 20 s of play.
export function petCat(state, cat) {
  const now = state.stats.playTime;
  if (now - (cat.petAt ?? -99) < 20) return false;
  cat.petAt = now;
  cat.happy = clamp(cat.happy + 15);
  return true;
}

export function buyItem(state, id) {
  const C = state.cats;
  if (!C) return;
  if (id === 'food') C.food += FOOD_PER_BAG;
  else if (!C.hats.includes(id)) C.hats.push(id);
}

// 爷爷's cat basket (grandpaHome.js): drop the kittens off or pick them up.
export async function catBasket(api, world) {
  const s = world.state;
  if (!hasCats(s)) {
    return api.say([L('爷爷', '这个猫窝是给邻居的猫准备的。你也想养猫吗？', 'zhège māowō shì gěi línjū de māo zhǔnbèi de. nǐ yě xiǎng yǎng māo ma?', 'This cat basket is for the neighbours’ cat. Would you like a cat too?')]);
  }
  const C = s.cats;
  const names = C.list.map((c) => c.name).join(' & ');
  if (C.where === 'you') {
    const i = await api.choose(
      L('爷爷', '你要出去玩吗？小猫可以住在爷爷家。', 'nǐ yào chūqu wán ma? xiǎomāo kěyǐ zhù zài yéye jiā.', 'Going out? The kittens can stay at Grandpa’s.'),
      [`爷爷，请你照顾它们。 · Please look after them (${names})`, '不用，它们跟我走。 · No, they’ll come with me'],
    );
    if (i !== 0) return;
    C.where = 'yeye';
    world.syncCats();
    return api.say([L('爷爷', '放心吧！爷爷每天喂它们。', 'fàngxīn ba! yéye měitiān wèi tāmen.', 'Don’t worry! Grandpa will feed them every day.')]);
  }
  const i = await api.choose(
    L('爷爷', '小猫很想你！你要带它们走吗？', 'xiǎomāo hěn xiǎng nǐ! nǐ yào dài tāmen zǒu ma?', 'The kittens missed you! Taking them with you?'),
    [`好，我带它们走！ · Yes, come on ${names}!`, '让它们再睡一会儿吧。 · Let them sleep a bit longer'],
  );
  if (i !== 0) return;
  C.where = 'you';
  world.syncCats();
  for (const c of C.list) c.happy = clamp(c.happy + 20);
  return api.say([L('爷爷', '路上小心！别忘了喂它们。', 'lùshang xiǎoxīn! bié wàng le wèi tāmen.', 'Take care! Don’t forget to feed them.')]);
}

// The cat pop-up store on the 交通大学 campus (storyStreets.js).
export async function catPopup(api, world, npc) {
  const s = world.state;
  if (!hasCats(s)) {
    return api.say([L('猫店老板', '欢迎光临猫咪快闪店！你有猫吗？我们卖猫帽子和猫粮。', 'huānyíng guānglín māomī kuàishǎndiàn! nǐ yǒu māo ma? wǒmen mài māo màozi hé māoliáng.', 'Welcome to the cat pop-up store! Do you have a cat? We sell cat hats and cat food.')]);
  }
  if (!s.flags.catShopFound) {
    api.flag('catShopFound');
    await api.say([L('猫店老板', '哇，你的小猫好可爱！它们需要一顶帽子！', 'wā, nǐ de xiǎomāo hǎo kě’ài! tāmen xūyào yì dǐng màozi!', 'Wow, your kittens are adorable! They need a hat!')]);
  }
  const C = s.cats;
  const items = SHOP.filter((it) => it.id === 'food' || !C.hats.includes(it.id));
  const i = await api.choose(
    L('猫店老板', '你想看看什么？', 'nǐ xiǎng kànkan shénme?', 'What would you like to look at?'),
    [...items.map((it) => `${it.icon} ${it.zh} · ${it.en} · ¥${it.price}`), '只是看看 · Just looking'],
  );
  const item = items[i];
  if (!item) return api.say([L('猫店老板', '没关系，慢慢看！', 'méi guānxi, mànmàn kàn!', 'No problem, take your time!')]);
  if (s.money < item.price) {
    return api.say([{ text: `You only have ¥${s.money} — the ${item.en} costs ¥${item.price}. (Top up your wallet by finishing tasks.)` }]);
  }
  const r = await api.encounter(`cat_shop_${item.id}`, npc);
  if (!r?.success) return;
  buyItem(s, item.id);
  if (item.id === 'food') {
    return api.say([{ text: `+${FOOD_PER_BAG} meals of cat food (${C.food} now). Feed your kittens in the tablet’s 猫 tab.` }]);
  }
  const who = await api.choose({ text: `Who gets the ${item.en}?` }, [...C.list.map((c) => c.name), 'Keep it for later (tablet → 猫)']);
  const cat = C.list[who];
  if (cat) {
    cat.hat = item.id;
    cat.happy = Math.min(100, cat.happy + 10);
    await api.say([{ text: `${cat.name} looks very proud in the ${item.en}! 戴上帽子真可爱！` }]);
  }
}

// Naming the kittens: a small paper card over the game with a text field
// and Chinese name ideas. Resolves with the two names.
export function nameKittens(game) {
  return new Promise((resolve) => {
    const wrap = document.createElement('div');
    wrap.className = 'modal-wrap cat-naming';
    const card = (k, i) => `
      <div class="cn-cat">
        <canvas width="48" height="44" data-i="${i}"></canvas>
        <div class="cn-field">
          <span class="cn-coat"><b lang="zh">${COATS[k.coat].zh}</b> · ${COATS[k.coat].en}</span>
          <input type="text" maxlength="10" autocomplete="off" spellcheck="false" placeholder="Name · 名字" data-i="${i}">
        </div>
      </div>`;
    wrap.innerHTML = `
      <div class="modal">
        <h2>给小猫起名字<small>Name your kittens</small></h2>
        <div class="modal-body">
          ${KITTENS.map(card).join('')}
          <p class="cn-tip">Ideas — tap one:</p>
          <div class="chips cn-ideas">${NAME_IDEAS.map(([zh, py, en]) => `<button class="chip" data-name="${zh}" title="${py} · ${en}"><b lang="zh">${zh}</b> ${py}</button>`).join('')}</div>
        </div>
        <div class="modal-actions"><button class="btn primary cn-ok">OK · 好了</button></div>
      </div>`;
    game.ui.appendChild(wrap);
    wrap.querySelectorAll('canvas').forEach((cv) => {
      const ctx = cv.getContext('2d');
      ctx.drawImage(catPortrait(KITTENS[cv.dataset.i].coat, false, null), 0, 0);
    });
    const inputs = [...wrap.querySelectorAll('input')];
    let focus = 0;
    inputs.forEach((inp, i) => inp.addEventListener('focus', () => { focus = i; }));
    wrap.querySelectorAll('[data-name]').forEach((b) => b.addEventListener('click', () => {
      const target = inputs.find((inp) => !inp.value.trim()) ?? inputs[focus];
      target.value = b.dataset.name;
      game.sfx.menu();
    }));
    const done = () => {
      const names = inputs.map((inp, i) => cleanName(inp.value).slice(0, 10) || NAME_IDEAS[i][0]);
      if (names[0] === names[1]) names[1] += ' 2';
      offKey();
      wrap.remove();
      game.sfx.success();
      resolve(names);
    };
    wrap.querySelector('.cn-ok').addEventListener('click', done);
    inputs.forEach((inp) => inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') done(); }));
    // The game ignores keys typed into inputs; swallow the rest while open.
    const offKey = game.input.onRawKey(() => true);
    if (!matchMedia('(pointer: coarse)').matches) setTimeout(() => inputs[0].focus(), 200);
  });
}
