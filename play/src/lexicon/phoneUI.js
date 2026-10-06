// The in-game smartphone (Tab / M): 词典 Lexicon, 消息 Messages, 任务 Quests
// and 设置 Settings. A non-opaque scene, so the frozen world stays visible.

import { UI_SIZES } from '../ui/uiScale.js';
import { hasCats, isGrown, coatOf, catPortrait, feedCats, petCat, shopItem, GROW_MINUTES } from '../story/cats.js';
import { LEVEL_LABEL } from './hskData.js';
import { STATUS, STATUS_LABEL } from './lexicon.js';
import { QUESTS, WHO, LEVELS, questOpen, questDone, questActive, currentStage, nextStageReady } from '../core/gameState.js';
import { startNextStage } from '../story/chapter.js';
import { TASK_LABELS } from '../dialogue/tasks/index.js';
import { renderHanzi, hideWordPopover } from '../dialogue/hanziText.js';
import { MASTERY_CLEAN_RUNS, WORLD_ZOOMS, DEFAULT_WORLD_ZOOM } from '../config.js';
import { Trainer } from './trainer.js';
import { networkSvg } from '../metro/metroMapUI.js';
import { tripGuidance } from '../metro/metroState.js';

const TABS = [
  { id: 'lexicon', icon: '词', label: 'Lexicon' },
  { id: 'trainer', icon: '练', label: 'Trainer' },
  { id: 'messages', icon: '信', label: 'Messages' },
  { id: 'quests', icon: '务', label: 'Quests' },
  { id: 'cats', icon: '猫', label: 'Cats' }, // only once you have kittens
  { id: 'metro', icon: '铁', label: 'Metro' },
  { id: 'settings', icon: '设', label: 'Settings' },
];

// Chats with the story's three people. Each entry: [zh, py, en].
function messages(flags) {
  const xiaoli = [
    ['你好！我在陆家嘴。', 'nǐ hǎo! wǒ zài Lùjiāzuǐ.', 'Hi! I’m at Lujiazui.'],
    ['坐地铁二号线！', 'zuò dìtiě èr hào xiàn!', 'Take Metro Line 2!'],
    ['东方明珠见！', 'Dōngfāng Míngzhū jiàn!', 'See you at the Oriental Pearl Tower!'],
  ];
  if (flags.hasTicket) xiaoli.push(['你有票了吗？', 'nǐ yǒu piào le ma?', 'Have you got a ticket?']);
  if (flags.rodeTrain && !flags.metFriend) xiaoli.push(['你到了吗？我在东方明珠！', 'nǐ dào le ma? wǒ zài Dōngfāng Míngzhū!', 'Have you arrived? I’m at the Oriental Pearl!']);
  if (flags.metFriend && !flags.xlHome) xiaoli.push(['我的脚好疼……谢谢你送我回家！', 'wǒ de jiǎo hǎo téng… xièxie nǐ sòng wǒ huí jiā!', 'My foot really hurts… thanks for taking me home!']);
  if (flags.liDinner) xiaoli.push(['我妈妈说你很有礼貌！😄', 'wǒ māma shuō nǐ hěn yǒu lǐmào!', 'My mum says you’re very polite! 😄']);
  if (flags.day2 && !flags.stage2) xiaoli.push(['丽丽十点到浦东机场。你别忘了！', 'Lìli shí diǎn dào Pǔdōng Jīchǎng. nǐ bié wàng le!', 'Lili lands at Pudong at ten. Don’t forget!']);
  if (flags.stage2) xiaoli.push(['我们在新天地站见！', 'wǒmen zài Xīntiāndì zhàn jiàn!', 'Let’s meet at Xintiandi station!']);
  if (flags.stage2 && !flags.kittensOffered) xiaoli.push(['我们家的猫咪咪生了三只小猫！🐱 我妈妈问你要不要来我家看看。', 'wǒmen jiā de māo Mīmi shēng le sān zhī xiǎomāo! wǒ māma wèn nǐ yào bu yào lái wǒ jiā kànkan.', 'Our cat Mimi has had three kittens! 🐱 Mum asks if you’d like to come round and see them.']);
  if (flags.stage2 && !flags.hadLunch) xiaoli.push(['我饿了！我们去吃饭吧。', 'wǒ è le! wǒmen qù chī fàn ba.', 'I’m hungry! Let’s go eat.']);
  if (flags.hadLunch && !flags.playedBall) xiaoli.push(['复兴公园在南边！', 'Fùxīng Gōngyuán zài nánbian!', 'Fuxing Park is to the south!']);
  if (flags.stage2Done) xiaoli.push(['今天很开心！谢谢你！', 'jīntiān hěn kāixīn! xièxie nǐ!', 'Today was so much fun! Thank you!']);
  if (flags.transitCard && !flags.bikePass) xiaoli.push(['对了，骑共享单车比走路快多了！人民广场地铁站旁边有一个单车师傅，你可以问他。', 'duì le, qí gòngxiǎng dānchē bǐ zǒulù kuài duō le! Rénmín Guǎngchǎng dìtiě zhàn pángbiān yǒu yí ge dānchē shīfu, nǐ kěyǐ wèn tā.', 'Oh — shared bikes are way faster than walking! There’s a bike worker by the People’s Square metro station — ask him.']);
  if (flags.xlBirthday) xiaoli.push(['谢谢你们的礼物！我每天都穿！😄', 'xièxie nǐmen de lǐwù! wǒ měitiān dōu chuān!', 'Thanks for the present! I’m wearing it every day! 😄']);
  if (flags.stage3) xiaoli.push(['今天我们去豫园和外滩吧！', 'jīntiān wǒmen qù Yùyuán hé Wàitān ba!', 'Today let’s go to Yu Garden and the Bund!']);
  if (flags.knowsRoute && !flags.s3AtYuyuan) xiaoli.push(['在南京东路换乘十号线！', 'zài Nánjīng Dōng Lù huànchéng shí hào xiàn!', 'Transfer to Line 10 at East Nanjing Road!']);
  if (flags.stage3Done) xiaoli.push(['谢谢你帮我找手机！', 'xièxie nǐ bāng wǒ zhǎo shǒujī!', 'Thanks for helping me find my phone!']);
  if (flags.transitCard && !flags.stage4) xiaoli.push(['有空的时候，坐地铁到处看看吧！每个站都不一样。', 'yǒu kòng de shíhou, zuò dìtiě dàochù kànkan ba! měi ge zhàn dōu bù yíyàng.', 'When you have time, ride the metro and look around! Every station is different.']);
  if (flags.stage4) xiaoli.push(['最后一天！我们在陆家嘴站见。', 'zuìhòu yì tiān! wǒmen zài Lùjiāzuǐ zhàn jiàn.', 'Last day! See you at Lujiazui station.']);
  if (flags.sawView && !flags.atLongyang) xiaoli.push(['坐二号线去龙阳路，往浦东国际机场方向！', 'zuò èr hào xiàn qù Lóngyáng Lù, wǎng Pǔdōng Guójì Jīchǎng fāngxiàng!', 'Take Line 2 to Longyang Road — toward Pudong Airport!']);
  if (flags.stage4Done) xiaoli.push(['你到了吗？我已经开始想你了！😊', 'nǐ dào le ma? wǒ yǐjīng kāishǐ xiǎng nǐ le!', 'Have you landed? I miss you already!']);

  const lili = [];
  if (flags.day2 || flags.metLili) {
    lili.push(['你好！我是丽丽！我今天上午十点到浦东机场，HP 116。', 'nǐ hǎo! wǒ shì Lìli! wǒ jīntiān shàngwǔ shí diǎn dào Pǔdōng Jīchǎng, HP yāo yāo liù.', 'Hi! It’s Lili! I land at Pudong at ten this morning — flight HP 116.']);
    lili.push(['你来接我吗？太好了！我在国际到达等你！', 'nǐ lái jiē wǒ ma? tài hǎo le! wǒ zài guójì dàodá děng nǐ!', 'You’re picking me up? Wonderful! I’ll wait at International Arrivals!']);
  }
  if (flags.liliHotel) lili.push(['谢谢你来接我！上海太漂亮了！', 'xièxie nǐ lái jiē wǒ! Shànghǎi tài piàoliang le!', 'Thanks for picking me up! Shanghai is so beautiful!']);
  if (flags.stage2 && flags.metLili) {
    lili.push(['救命！我迷路了！😭', 'jiùmìng! wǒ mílù le!', 'Help! I’m lost! 😭']);
    lili.push(['你可以给我打电话吗？', 'nǐ kěyǐ gěi wǒ dǎ diànhuà ma?', 'Can you call me?']);
  }
  if (flags.liliCalled && !flags.liliFound) lili.push(['我在上海图书馆前面等你！', 'wǒ zài Shànghǎi Túshūguǎn qiánmiàn děng nǐ!', 'I’m waiting in front of the Shanghai Library!']);
  if (flags.liliFound) lili.push(['谢谢你！下次我不会坐错地铁了！', 'xièxie nǐ! xià cì wǒ bú huì zuò cuò dìtiě le!', 'Thank you! Next time I won’t take the wrong metro!']);
  if (flags.liliFound) lili.push(['对了，明天是小李的生日！我们一起去南京东路给他买礼物吧。我在服装店门口等你！🎁', 'duì le, míngtiān shì Xiǎo Lǐ de shēngrì! wǒmen yìqǐ qù Nánjīng Dōng Lù gěi tā mǎi lǐwù ba. wǒ zài fúzhuāngdiàn ménkǒu děng nǐ!', 'Oh — tomorrow is Xiao Li’s birthday! Let’s go to East Nanjing Road and buy him a present. I’ll wait outside the clothes shop! 🎁']);
  if (flags.kittensAdopted) lili.push(['听说你有小猫了！🐱 我们大学里有一个猫咪快闪店，卖很可爱的猫帽子！', 'tīngshuō nǐ yǒu xiǎomāo le! wǒmen dàxué lǐ yǒu yí ge māomī kuàishǎndiàn, mài hěn kě’ài de māo màozi!', 'I heard you’ve got kittens! 🐱 There’s a cat pop-up store at our university that sells super cute cat hats!']);
  if (flags.kittensAdopted && !flags.catShopFound) lili.push(['我在交通大学上学。坐十号线或者十一号线就到了！', 'wǒ zài Jiāotōng Dàxué shàngxué. zuò shí hào xiàn huòzhě shíyī hào xiàn jiù dào le!', 'I study at Jiaotong University — Line 10 or 11 gets you there!']);
  if (flags.boughtGift && !flags.gotCake) lili.push(['我们还要买蛋糕！陕西南路有一个很好的面包店。', 'wǒmen hái yào mǎi dàngāo! Shǎnxī Nán Lù yǒu yí ge hěn hǎo de miànbāodiàn.', 'We still need a cake! There’s a great bakery on South Shaanxi Road.']);
  if (flags.gotCake && !flags.tookTaxi) lili.push(['蛋糕太大了，坐地铁不方便。我们打车吧！', 'dàngāo tài dà le, zuò dìtiě bù fāngbiàn. wǒmen dǎ chē ba!', 'The cake’s too big for the metro. Let’s take a taxi!']);
  if (flags.xlBirthday) lili.push(['小李很喜欢那件衣服！今天太开心了！🎉', 'Xiǎo Lǐ hěn xǐhuan nà jiàn yīfu! jīntiān tài kāixīn le!', 'Xiao Li loves the hoodie! Today was so much fun! 🎉']);
  if (flags.yeyeWechat) lili.push(['你爷爷给我发聊聊了！太可爱了！', 'nǐ yéye gěi wǒ fā Liáoliao le! tài kě’ài le!', 'Your grandpa sent me a Liaoliao! So cute!']);
  if (flags.stage3 && flags.metLili) lili.push(['酒店太贵了……我想在交通大学附近租房子。你可以帮我吗？我在学校门口等你！', 'jiǔdiàn tài guì le… wǒ xiǎng zài Jiāotōng Dàxué fùjìn zū fángzi. nǐ kěyǐ bāng wǒ ma? wǒ zài xuéxiào ménkǒu děng nǐ!', 'The hotel’s too expensive… I want to rent near Jiaotong University. Can you help? I’ll wait outside the university!']);
  if (flags.liliRoom) lili.push(['我的新房子有厨房！下次来我家吃饭吧！', 'wǒ de xīn fángzi yǒu chúfáng! xià cì lái wǒ jiā chī fàn ba!', 'My new flat has a kitchen! Come for dinner next time!']);
  if (flags.stage4 && flags.metLili) lili.push(['今天我也去机场送你！', 'jīntiān wǒ yě qù jīchǎng sòng nǐ!', 'I’m coming to the airport to see you off too!']);

  const yeye = [];
  if (flags.day2 || flags.metYeye) {
    yeye.push(['孩子，你到上海了吗？爷爷很想你。', 'háizi, nǐ dào Shànghǎi le ma? yéye hěn xiǎng nǐ.', 'Have you arrived in Shanghai, kiddo? Grandpa misses you.']);
    yeye.push(['我住在老西门，108弄5号。坐十号线可以到。', 'wǒ zhù zài Lǎo Xīmén, yāolíngbā nòng wǔ hào. zuò shí hào xiàn kěyǐ dào.', 'I live in Laoximen, Lane 108, No. 5. Line 10 goes there.']);
  }
  if (flags.heardStory) yeye.push(['今天很高兴！常来看爷爷！', 'jīntiān hěn gāoxìng! cháng lái kàn yéye!', 'Today was lovely! Come and see Grandpa often!']);
  if (flags.stage2 && flags.metYeye) yeye.push(['爷爷有点儿不舒服……你有空来看看我吗？', 'yéye yǒudiǎnr bù shūfu… nǐ yǒu kòng lái kànkan wǒ ma?', 'Grandpa isn’t feeling too well… could you drop by?']);
  if (flags.yeyeBetter) yeye.push(['吃了药，好多了。谢谢你！', 'chī le yào, hǎo duō le. xièxie nǐ!', 'I took the medicine — much better. Thank you!']);
  if (flags.yeyeBetter && !flags.yeyeCooked) yeye.push(['我的感冒好了！你来我家，我们一起去菜场买菜，爷爷教你做菜！', 'wǒ de gǎnmào hǎo le! nǐ lái wǒ jiā, wǒmen yìqǐ qù càichǎng mǎi cài, yéye jiāo nǐ zuò cài!', 'My cold is gone! Come over — we’ll go to the market together and Grandpa will teach you to cook!']);
  if (flags.yeyeWechat) yeye.push(['你好！这是爷爷发的聊聊！👍😄', 'nǐ hǎo! zhè shì yéye fā de Liáoliao!', 'Hello! This is a Liaoliao from Grandpa! 👍😄']);
  if (flags.stage3 && flags.metYeye) yeye.push(['我找到一张老照片，你来看看吧！', 'wǒ zhǎo dào yì zhāng lǎo zhàopiàn, nǐ lái kànkan ba!', 'I found an old photo — come and have a look!']);
  if (flags.comparedPhoto) yeye.push(['今天在外滩，爷爷很开心。', 'jīntiān zài Wàitān, yéye hěn kāixīn.', 'Grandpa was very happy on the Bund today.']);
  if (flags.stage4) yeye.push(['早上来吃早饭！爷爷给你买豆浆和油条。', 'zǎoshang lái chī zǎofàn! yéye gěi nǐ mǎi dòujiāng hé yóutiáo.', 'Come for breakfast! Grandpa will get you soy milk and dough sticks.']);
  return { xiaoli, lili, yeye };
}

const CONTACTS = [
  { id: 'xiaoli', zh: '小李', speaker: '小李' },
  { id: 'lili', zh: '丽丽', speaker: '丽丽' },
  { id: 'yeye', zh: '爷爷', speaker: '爷爷' },
];

function memoryNote(rec) {
  if (!rec.drill && !rec.miss) return 'not trained yet — try the 练 Trainer';
  const ms = (rec.due ?? 0) - Date.now();
  if (ms <= 0) return 'due for review now';
  const mins = Math.round(ms / 60e3);
  if (mins < 60) return `next review in ${mins} min`;
  const hours = Math.round(mins / 60);
  return hours < 36 ? `next review in ${hours} h` : `next review in ${Math.round(hours / 24)} days`;
}

export class PhoneScene {
  constructor(game, tab) {
    this.game = game;
    this.opaque = false;
    this.tab = tab ?? (game.state.flags.readMessage ? 'lexicon' : 'messages');
    this.filter = { level: 'all', status: 'all', q: '' };
    this.detail = null;
  }

  enter() {
    const g = this.game;
    g.sfx.phoneOpen();
    g.hud.clearBadge();
    g.hud.prompt(null);
    const wrap = (this.wrap = document.createElement('div'));
    wrap.className = 'phone-wrap';
    wrap.innerHTML = `
      <div class="phone">
        <div class="phone-status"><span class="ph-time"></span><span class="ph-notch"></span><span>5G ▮▮▮ 🔋</span></div>
        <div class="phone-body"></div>
        <nav class="phone-tabs">${TABS.filter((t) => t.id !== 'cats' || hasCats(g.state)).map((t) => `<button data-tab="${t.id}"><span class="zh">${t.icon}</span>${t.label}${t.id === 'trainer' ? '<i class="tab-badge hidden"></i>' : ''}</button>`).join('')}</nav>
        <div class="phone-home" title="Close (Esc / Tab)"></div>
      </div>`;
    g.ui.appendChild(wrap);
    this.body = wrap.querySelector('.phone-body');
    const now = new Date();
    wrap.querySelector('.ph-time').textContent = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap || e.target.classList.contains('phone-home')) this.close();
      const tab = e.target.closest('[data-tab]')?.dataset.tab;
      if (tab) {
        this.tab = tab;
        this.detail = null;
        g.sfx.menu();
        this.show();
      }
    });
    this.trainer = new Trainer(g, this.body);
    this.keyOff = g.input.onRawKey((e) => {
      // An overlay opened from the phone (the metro map) owns the keys.
      if (g.router.top !== this) return false;
      // The trainer handles its own keys (answers, flip, Esc = back to its menu).
      if (this.tab === 'trainer' && e.target.tagName !== 'INPUT' && e.key !== 'Tab' && e.key.toLowerCase() !== 'm') {
        if (e.key === 'Escape' && this.trainer.view === 'home') {
          this.close();
          return true;
        }
        if (this.trainer.onKey(e)) return true;
      }
      if (e.key === 'Escape' || (e.key === 'Tab' && !e.shiftKey) || (e.key.toLowerCase() === 'm' && e.target.tagName !== 'INPUT')) {
        if (this.detail && e.key === 'Escape') {
          this.detail = null;
          this.show();
          return true;
        }
        this.close();
        return true;
      }
      if (e.target.tagName === 'INPUT') return false;
      return true; // phone swallows game keys
    });
    this.show();
  }

  exit() {
    this.keyOff?.();
    this.wrap.remove();
    hideWordPopover();
    this.game.sfx.phoneClose();
    this.game.input.reset();
    this.game.save();
  }

  close() {
    if (this.game.router.top === this) this.game.router.pop();
  }

  update() {}

  // Canvas pass from the scene router: the phone is pure DOM, nothing to draw.
  render() {}

  // Rebuild the DOM for the current tab.
  show() {
    this.wrap.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === this.tab));
    this.body.scrollTop = 0;
    const due = this.game.lexicon.dueWords().length;
    const badge = this.wrap.querySelector('.tab-badge');
    badge.textContent = due > 99 ? '99+' : due;
    badge.classList.toggle('hidden', !due);
    if (this.tab === 'lexicon') this.detail ? this.renderDetail() : this.renderLexicon();
    if (this.tab === 'trainer') this.trainer.render();
    if (this.tab === 'messages') this.renderMessages();
    if (this.tab === 'quests') this.renderQuests();
    if (this.tab === 'cats') this.renderCats();
    if (this.tab === 'metro') this.renderMetro();
    if (this.tab === 'settings') this.renderSettings();
  }

  // ------------------------------------------------------------- lexicon

  renderLexicon() {
    const g = this.game;
    const lex = g.lexicon;
    const c = lex.counts();
    const f = this.filter;
    const levels = [1, 2, 3, 4, 0].map((L) => {
      const lv = c.levels[L] ?? { known: 0, total: 0 };
      return `<div class="lv"><span>${LEVEL_LABEL[L]}</span><div class="lv-bar"><i style="width:${(lv.known / Math.max(1, lv.total)) * 100}%"></i></div><small>${lv.known}/${lv.total}</small></div>`;
    }).join('');
    this.body.innerHTML = `
      <div class="app-head"><h3><span class="zh">词典</span> Lexicon</h3>
        <button class="chip ${g.state.settings.pinyin ? 'on' : ''}" data-act="pinyin" title="Toggle pinyin (P)">拼 Pinyin</button></div>
      <div class="lex-sum">
        <div class="st-discovered"><b>${c.discovered}</b>Discovered</div>
        <div class="st-practiced"><b>${c.practiced}</b>Practiced</div>
        <div class="st-mastered"><b>${c.mastered}</b>Mastered</div>
      </div>
      <div class="lv-list">${levels}</div>
      <input class="lex-search" type="search" placeholder="Search 汉字 / pinyin / English" value="${f.q.replace(/"/g, '&quot;')}">
      <div class="chips">
        ${['all', 1, 2, 3, 4, 0].map((L) => `<button class="chip ${String(f.level) === String(L) ? 'on' : ''}" data-level="${L}">${L === 'all' ? 'All' : LEVEL_LABEL[L]}</button>`).join('')}
      </div>
      <div class="chips">
        ${['all', ...STATUS.slice(1)].map((s) => `<button class="chip st-${s} ${f.status === s ? 'on' : ''}" data-status="${s}">${s === 'all' ? 'Any status' : STATUS_LABEL[s]}</button>`).join('')}
      </div>
      <div class="lex-list"></div>`;
    this.renderList();
    const input = this.body.querySelector('.lex-search');
    input.addEventListener('input', () => {
      f.q = input.value;
      this.renderList();
    });
    this.body.querySelectorAll('[data-level]').forEach((b) => b.addEventListener('click', () => { f.level = b.dataset.level; g.sfx.menu(); this.show(); }));
    this.body.querySelectorAll('[data-status]').forEach((b) => b.addEventListener('click', () => { f.status = b.dataset.status; g.sfx.menu(); this.show(); }));
    this.body.querySelector('[data-act="pinyin"]').addEventListener('click', () => { g.togglePinyin(); this.show(); });
  }

  renderList() {
    const g = this.game;
    const lex = g.lexicon;
    const list = this.body.querySelector('.lex-list');
    const words = lex.search(this.filter.q, this.filter);
    const hidden = lex.words.length - lex.known().length;
    if (!words.length) {
      list.innerHTML = `<div class="empty">${lex.known().length ? 'No words match.' : 'No words yet — read signs and talk to people!'}</div>`;
    } else {
      list.innerHTML = words.map((w) => {
        const st = lex.status(w.id);
        return `<button class="lex-row" data-word="${w.id}">
          <span class="lr-hz">${w.hanzi}</span>
          <span class="lr-mid"><span class="lr-py py">${w.pinyin}</span><span class="lr-en">${w.en}</span></span>
          <span class="lr-side"><span class="badge lvl-${w.level}">${LEVEL_LABEL[w.level]}</span><span class="dot st-${st}" title="${STATUS_LABEL[st]}"></span></span>
          <span class="lr-say" data-say="${w.id}" title="Play">🔊</span>
        </button>`;
      }).join('');
    }
    list.insertAdjacentHTML('beforeend', `<div class="lex-hidden">🔒 ${hidden} more words are waiting somewhere in Shanghai…</div>`);
    list.querySelectorAll('.lex-row').forEach((row) => row.addEventListener('click', (e) => {
      const id = row.dataset.word;
      const w = lex.get(id);
      if (e.target.closest('[data-say]')) {
        g.speech.speak(w.hanzi, w.pinyin);
        return;
      }
      g.sfx.menu();
      this.detail = id;
      this.show();
    }));
  }

  renderDetail() {
    const g = this.game;
    const lex = g.lexicon;
    const w = lex.get(this.detail);
    const st = lex.status(w.id);
    const rec = lex.record(w.id) ?? { seen: 0, used: 0, clean: 0 };
    const stepIdx = STATUS.indexOf(st);
    this.body.innerHTML = `
      <div class="app-head"><button class="chip" data-act="back">‹ Back</button><span class="badge lvl-${w.level}">${LEVEL_LABEL[w.level]}</span></div>
      <div class="wd">
        <div class="wd-hz">${w.hanzi}</div>
        <div class="wd-py">${w.pinyin}</div>
        <div class="wd-en">${w.en}</div>
        <button class="btn primary" data-act="say">🔊 Play</button>
      </div>
      <div class="wd-track">
        ${STATUS.slice(1).map((s, i) => `<div class="wd-step ${stepIdx >= i + 1 ? 'on' : ''} st-${s}"><i></i>${STATUS_LABEL[s]}</div>`).join('')}
      </div>
      <div class="wd-stats">Seen <b>${rec.seen}</b>× · Used in tasks <b>${rec.used}</b>× · Hint-free runs <b>${Math.min(rec.clean, MASTERY_CLEAN_RUNS)}/${MASTERY_CLEAN_RUNS}</b></div>
      <div class="wd-mem">Memory ${[0, 1, 2, 3, 4].map((i) => `<i class="${i < (rec.box ?? 0) ? 'on' : ''}"></i>`).join('')} <small>${memoryNote(rec)}</small></div>
      <p class="wd-how">${st === 'discovered' ? 'Use it correctly in a task to mark it <b>Practiced</b>.' : st === 'practiced' ? `Finish ${MASTERY_CLEAN_RUNS - Math.min(rec.clean, MASTERY_CLEAN_RUNS)} more task(s) using it <b>without hints</b> to master it.` : '已经掌握！ You’ve mastered this word.'}</p>
      ${w.example ? `<div class="wd-ex"><div class="wd-ex-hz"></div><div class="py">${w.example.py}</div><div class="wd-ex-en">${w.example.en}</div><button class="chip" data-act="ex">🔊</button></div>` : ''}`;
    if (w.example) renderHanzi(this.body.querySelector('.wd-ex-hz'), w.example.zh, g);
    this.body.querySelector('[data-act="back"]').addEventListener('click', () => { this.detail = null; this.show(); });
    this.body.querySelector('[data-act="say"]').addEventListener('click', () => g.speech.speak(w.hanzi, w.pinyin));
    this.body.querySelector('[data-act="ex"]')?.addEventListener('click', () => g.speech.speak(w.example.zh, w.example.py));
    g.speech.speak(w.hanzi, w.pinyin);
  }

  // ------------------------------------------------------------ messages

  renderMessages() {
    const g = this.game;
    const st = g.state;
    const all = messages(st.flags);
    const seen = (st.stats.msgSeen ??= {});
    const contacts = CONTACTS.filter((c) => all[c.id].length);
    // Open the chat with something new in it (else the last one viewed).
    const fresh = contacts.find((c) => all[c.id].length > (seen[c.id] ?? 0));
    if (!this.thread || !all[this.thread]?.length) this.thread = fresh?.id ?? 'xiaoli';
    const C = CONTACTS.find((c) => c.id === this.thread);
    const list = all[C.id];
    seen[C.id] = list.length;
    this.body.innerHTML = `
      <div class="app-head"><h3><span class="zh">消息</span> Messages</h3><button class="chip" data-act="en">EN</button></div>
      <div class="chips contacts">${contacts.map((c) => `<button class="chip ${c.id === C.id ? 'on' : ''}" data-thread="${c.id}">${WHO[c.id].icon} ${c.zh}${all[c.id].length > (seen[c.id] ?? 0) ? '<i class="dot"></i>' : ''}</button>`).join('')}</div>
      <div class="chat"></div>
      <div class="chat-actions"></div>`;
    const chat = this.body.querySelector('.chat');
    for (const [zh, py, en] of list) {
      const b = document.createElement('div');
      b.className = 'bubble';
      b.innerHTML = `<div class="b-hz"></div><div class="py">${py}</div><div class="b-en hidden">${en}</div><button class="b-say" title="Play">🔊</button>`;
      renderHanzi(b.querySelector('.b-hz'), zh, g);
      b.querySelector('.b-say').addEventListener('click', () => g.speech.speak(zh, py, { speaker: C.speaker }));
      chat.appendChild(b);
    }
    const actions = this.body.querySelector('.chat-actions');
    const world = g.world;
    const action = (label, fn) => {
      const btn = document.createElement('button');
      btn.className = 'btn primary';
      btn.innerHTML = label;
      btn.addEventListener('click', () => {
        this.close();
        world?.run((api) => fn(api, world));
      });
      actions.appendChild(btn);
    };
    if (C.id === 'lili' && questActive(st, 'h2_lili') && !st.flags.liliCalled) {
      action('📞 给丽丽打电话 · Call 丽丽', (api) => api.encounter('lili_lost'));
    }
    if (C.id === 'xiaoli' && nextStageReady(st)) {
      action(`▶ Start Stage ${nextStageReady(st)}`, (api, w) => startNextStage(api, w));
    }
    this.body.querySelectorAll('[data-thread]').forEach((b) => b.addEventListener('click', () => {
      this.thread = b.dataset.thread;
      g.sfx.menu();
      this.show();
    }));
    this.body.querySelector('[data-act="en"]').addEventListener('click', (e) => {
      e.currentTarget.classList.toggle('on');
      chat.querySelectorAll('.b-en').forEach((x) => x.classList.toggle('hidden'));
    });
    chat.lastElementChild?.scrollIntoView({ block: 'end' });
    if (!st.flags.readMessage) {
      st.flags.readMessage = true;
      g.hud.refresh();
      g.bus.emit('toast', { icon: '🎯', text: 'Objective: find the Metro entrance 人民广场站 (south side of the road, in the park).' });
    }
  }

  // -------------------------------------------------------------- quests

  renderQuests() {
    const s = this.game.state;
    const stage = currentStage(s);
    const levels = LEVELS.map((L) => {
      const qs = QUESTS.filter((q) => q.level === L);
      const done = qs.filter((q) => questDone(s, q)).length;
      if (L > stage) return `<div class="quest-level locked"><h4>HSK ${L} <small>${qs.length} quests · locked</small></h4></div>`;
      const items = qs.map((q) => {
        if (!questOpen(s, q)) return '<div class="quest locked"><h4>🔒 <small>A new quest will appear here…</small></h4></div>';
        const ok = questDone(s, q);
        return `<div class="quest ${ok ? 'done' : ''}">
          <h4>${ok ? '✅' : WHO[q.who].icon} ${q.title}${q.optional ? ' <small>optional</small>' : ''}</h4>
          <ol>${q.steps.map((st) => `<li class="${st.done(s) ? 'ok' : ''}">${st.text}</li>`).join('')}</ol>
        </div>`;
      }).join('');
      return `<div class="quest-level ${L === stage ? 'current' : ''}"><h4>HSK ${L} <small>${done}/${qs.length} quests</small></h4>${items}</div>`;
    }).reverse().join('');
    this.body.innerHTML = `
      <div class="app-head"><h3><span class="zh">任务</span> Quests</h3></div>
      ${levels}
      <div class="quest-stats">${Object.entries(s.stats.tasks).map(([id, t]) => `<div>${TASK_LABELS[id] ?? id} · best ${'★'.repeat(t.best)}${'☆'.repeat(3 - t.best)} · ${t.wins}/${t.runs} cleared</div>`).join('')}</div>`;
  }

  // --------------------------------------------------------------- metro

  renderMetro() {
    const g = this.game;
    const s = g.state;
    const here = g.world?.map?.def.station ?? null;
    const guide = tripGuidance(s, here);
    this.body.innerHTML = `
      <div class="metro-app">
        <div class="app-head"><h3><span class="zh">地铁</span> Metro</h3></div>
        ${s.flags.transitCard && s.card
          ? `<div class="ma-card"><div><small>上海公共交通卡 · Transit card</small><b>¥${s.card.balance}</b></div><span class="ma-chip">💳</span></div>`
          : '<div class="ma-card"><div><small>No transit card yet</small><b>单程票</b></div><span class="ma-chip">🎫</span></div>'}
        ${s.flags.bikePass ? `<div class="ma-card bike"><div><small>骑行卡 · Shared-bike pass</small><b>${s.riding ? '骑行中 · riding' : '随便骑 · unlimited'}</b></div><span class="ma-chip">🚲</span></div>` : ''}
        <div class="ma-map">${networkSvg({ here, trip: s.trip?.dest })}</div>
        <div class="ma-trip">${guide
          ? `🚇 <span class="zh">${guide.zh}</span><br><small>${guide.en}</small>`
          : 'No trip planned. Plan one here, or at any station’s ticket machines.'}</div>
        <div class="ma-actions">
          <button class="btn primary" data-act="plan">🗺️ Plan a trip</button>
          ${s.trip ? '<button class="btn ghost" data-act="clear">Clear trip</button>' : ''}
        </div>
        <p class="ma-tip">Tip: 🚶 walk & ride for the full metro experience — tap in at the gates, follow the coloured floor lines, check the direction (往…方向) and listen for your stop. At any ticket machine you can also take a ⏩ quick trip.</p>
      </div>`;
    this.body.querySelector('[data-act="plan"]').addEventListener('click', () => {
      g.sfx.menu();
      g.world?.openMetroMap({ here, mode: 'phone' }).then(() => {
        if (g.router.top === this) this.show();
      });
    });
    this.body.querySelector('[data-act="clear"]')?.addEventListener('click', () => {
      s.trip = null;
      g.hud.refresh();
      this.show();
    });
  }

  // ------------------------------------------------------------ cats

  renderCats() {
    const g = this.game;
    const C = g.state.cats;
    if (!C) {
      this.tab = 'lexicon';
      return this.show();
    }
    const withYou = C.where === 'you';
    const bar = (label, zh, v, cls) => `<div class="cat-bar ${cls}"><span><b lang="zh">${zh}</b> ${label}</span><i><em style="width:${Math.round(v)}%"></em></i><small>${Math.round(v)}</small></div>`;
    const card = (cat, i) => {
      const grown = isGrown(cat);
      const coat = coatOf(cat);
      const hats = ['', ...C.hats];
      return `
        <div class="cat-card">
          <canvas width="48" height="44" data-portrait="${i}"></canvas>
          <div class="cat-info">
            <div class="cat-name"><b>${cat.name}</b><span lang="zh">${coat.zh}</span> · ${grown ? '大猫 grown-up' : `小猫 kitten · grows up in ${Math.max(1, Math.ceil(GROW_MINUTES - cat.age))} min of play`}</div>
            ${bar('Health', '健康', cat.health, cat.health < 30 ? 'low' : 'ok')}
            ${bar('Happiness', '开心', cat.happy, cat.happy < 30 ? 'low' : 'ok')}
            ${bar('Fullness', '饱', cat.full, cat.full < 25 ? 'low' : 'ok')}
            <div class="cat-row">
              <button class="chip" data-pet="${i}" ${withYou ? '' : 'disabled'}>🤚 摸摸 Pet</button>
              ${C.hats.length ? `<span class="cat-hats">${hats.map((h) => `<button class="chip ${cat.hat === (h || null) ? 'on' : ''}" data-hat="${h}" data-i="${i}">${h ? `${shopItem(h).icon} ${shopItem(h).en}` : 'No hat'}</button>`).join('')}</span>` : ''}
            </div>
          </div>
        </div>`;
    };
    this.body.innerHTML = `
      <div class="app-head"><h3><span class="zh">小猫</span> Your cats</h3><span class="cat-where">${withYou ? '🐾 跟着你 · with you' : '🏠 在爷爷家 · at 爷爷’s'}</span></div>
      <div class="cat-list">${C.list.map(card).join('')}</div>
      <div class="cat-feed">
        <button class="btn primary" data-act="feed" ${withYou ? '' : 'disabled'}>🍚 喂猫粮 Feed them</button>
        <span>猫粮 cat food: <b>${C.food}</b> meal${C.food === 1 ? '' : 's'} left${C.food <= 2 ? ' · more at the cat pop-up store' : ''}</span>
      </div>
      <p class="set-note">${withYou
        ? 'They follow you everywhere. Feed them when they’re hungry and pet them (here, or walk up to them and press A) to keep them happy. Busy day? Leave them in 爷爷’s cat basket (老西门, 108弄 5号).'
        : '爷爷 feeds them while they stay with him — but they miss you. Pick them up at his cat basket (老西门, 108弄 5号).'}</p>`;
    this.body.querySelectorAll('[data-portrait]').forEach((cv) => {
      const cat = C.list[cv.dataset.portrait];
      cv.getContext('2d').drawImage(catPortrait(cat.coat, isGrown(cat), cat.hat), 0, 0);
    });
    const say = (icon, text) => g.bus.emit('toast', { icon, text });
    this.body.querySelector('[data-act="feed"]').addEventListener('click', () => {
      const r = feedCats(g.state);
      if (r === 'nofood') say('🍚', 'No cat food left — buy a bag at the cat pop-up store (交通大学).');
      else if (r === 'ok') {
        g.sfx.coin();
        g.speech.speak('喵～', 'miāo');
        say('🐱', `${C.list.map((c) => c.name).join(' & ')}: 吃饱了！`);
      }
      this.renderCats();
    });
    this.body.querySelectorAll('[data-pet]').forEach((b) => b.addEventListener('click', () => {
      const cat = C.list[b.dataset.pet];
      if (petCat(g.state, cat)) {
        g.sfx.coin();
        g.speech.speak('喵～', 'miāo');
        say('♥', `${cat.name} purrs — 好开心！`);
      } else say('💤', `${cat.name} wants a little nap first.`);
      this.renderCats();
    }));
    this.body.querySelectorAll('[data-hat]').forEach((b) => b.addEventListener('click', () => {
      C.list[b.dataset.i].hat = b.dataset.hat || null;
      g.sfx.menu();
      this.renderCats();
    }));
  }

  // ------------------------------------------------------------ settings

  renderSettings() {
    const g = this.game;
    const s = g.state.settings;
    this.body.innerHTML = `
      <div class="app-head"><h3><span class="zh">设置</span> Settings</h3></div>
      <label class="set-row"><span>Show pinyin</span><input type="checkbox" data-set="pinyin" ${s.pinyin ? 'checked' : ''}></label>
      <label class="set-row"><span>Speak word tiles when tapped</span><input type="checkbox" data-set="speakTiles" ${s.speakTiles ? 'checked' : ''}></label>
      <label class="set-row col"><span>Music <small>${Math.round(s.music * 100)}%</small></span><input type="range" min="0" max="1" step="0.05" data-set="music" value="${s.music}"></label>
      <label class="set-row col"><span>Sound effects <small>${Math.round(s.sfx * 100)}%</small></span><input type="range" min="0" max="1" step="0.05" data-set="sfx" value="${s.sfx}"></label>
      <label class="set-row col"><span>Voice speed <small>${s.voiceRate.toFixed(2)}×</small></span><input type="range" min="0.5" max="1.2" step="0.05" data-set="voiceRate" value="${s.voiceRate}"></label>
      <div class="set-row col"><span>World zoom <small>tile size on screen · − / + keys or pinch</small></span>
        <div class="chips">${WORLD_ZOOMS.map((z) => `<button class="chip ${s.zoom === z ? 'on' : ''}" data-zoom="${z}">${z === DEFAULT_WORLD_ZOOM ? `${z}× Pokémon` : `${z}×`}</button>`).join('')}</div></div>
      <div class="set-row col"><span>On-screen controls <small>joystick + A/B buttons</small></span>
        <div class="chips">${[['auto', 'Auto'], ['on', 'On'], ['off', 'Off']].map(([v, l]) => `<button class="chip ${(s.touch ?? 'auto') === v ? 'on' : ''}" data-touch="${v}">${l}</button>`).join('')}</div></div>
      <div class="set-row col"><span>Menu & text size <small>conversations, tablet, dialogue · Auto = small on phones</small></span>
        <div class="chips">${UI_SIZES.map(([v, l]) => `<button class="chip ${(s.uiSize ?? 'auto') === v ? 'on' : ''}" data-uisize="${v}">${l}</button>`).join('')}</div></div>
      <div class="set-voice">🗣️ Voice: ${g.speech.voiceName}<button class="chip" data-act="test">Test 你好</button></div>
      ${g.speech.hasVoice ? '' : '<p class="set-note">No Mandarin (zh-CN) voice found, so you’ll hear a tone-melody synth instead. Install a Chinese voice in your OS speech settings for real pronunciation.</p>'}
      <div class="set-actions">
        <button class="btn ghost" data-act="export">⬇ Export save</button>
        <label class="btn ghost">⬆ Import save<input type="file" accept="application/json" hidden data-act="import"></label>
        <button class="btn danger" data-act="reset">Reset progress</button>
      </div>`;
    this.body.querySelectorAll('[data-set]').forEach((el) => {
      el.addEventListener(el.type === 'range' ? 'input' : 'change', () => {
        const key = el.dataset.set;
        s[key] = el.type === 'checkbox' ? el.checked : Number(el.value);
        g.applySettings();
        const small = el.closest('.set-row')?.querySelector('small');
        if (small) small.textContent = key === 'voiceRate' ? `${s[key].toFixed(2)}×` : `${Math.round(s[key] * 100)}%`;
        if (el.type === 'range' && key === 'sfx') g.sfx.menu();
      });
    });
    this.body.querySelector('[data-act="test"]').addEventListener('click', () => g.speech.speak('你好！', 'nǐ hǎo!'));
    this.body.querySelectorAll('[data-zoom]').forEach((b) => b.addEventListener('click', () => {
      s.zoom = Number(b.dataset.zoom);
      g.applySettings();
      g.sfx.menu();
      this.show();
    }));
    this.body.querySelectorAll('[data-uisize]').forEach((b) => b.addEventListener('click', () => {
      s.uiSize = b.dataset.uisize;
      g.applySettings();
      g.sfx.menu();
      this.show();
    }));
    this.body.querySelectorAll('[data-touch]').forEach((b) => b.addEventListener('click', () => {
      s.touch = b.dataset.touch;
      g.sfx.menu();
      this.show();
    }));
    this.body.querySelector('[data-act="export"]').addEventListener('click', () => { g.save(); g.saves.exportFile(g.state); });
    this.body.querySelector('[data-act="import"]').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const data = await g.saves.importFile(file);
        this.close();
        g.loadState(data);
      } catch (err) {
        g.bus.emit('toast', { icon: '⚠️', text: err.message });
      }
    });
    this.body.querySelector('[data-act="reset"]').addEventListener('click', (e) => {
      const b = e.currentTarget;
      if (!b.dataset.armed) {
        b.dataset.armed = '1';
        b.textContent = 'Click again to erase everything';
        return;
      }
      this.close();
      g.resetProgress();
    });
  }
}
