// Mandarin pronunciation, best source first:
//   1. pre-recorded clips (audio/voices/, made by tools/build_voices.py with
//      macOS's Mandarin voices) — every scripted line and lexicon word, with a
//      voice per speaker; dynamic lines are stitched from sentence clips
//   2. the browser's zh-CN speechSynthesis voice, if one is installed
//   3. an offline procedural "tone contour" synth driven by the pinyin tones

const PREFERRED = /Tingting|Ting-Ting|Xiaoxiao|Yunxi|Yunyang|Google 普通话|Huihui|Yaoyao|Kangkang|Lili|Xiaoyi|Yu-shu/i;

const TONE_MARKS = {
  1: 'āēīōūǖĀĒĪŌŪǕ',
  2: 'áéíóúǘÁÉÍÓÚǗ',
  3: 'ǎěǐǒǔǚǍĚǏǑǓǙ',
  4: 'àèìòùǜÀÈÌÒÙǛ',
};
const VOWELS = /[aeiouüvāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+/gi;
const PUNCT = '\\s。！？!?，,.、…—～~：:；;“”"\'（）()';
const STRIP = new RegExp(`^[${PUNCT}]+|[${PUNCT}]+$`, 'g');
const SENTENCES = /[。！？!?；]/;
const CLIP_DIR = 'audio/voices/';

const norm = (t) => String(t).replace(STRIP, '');

export function pinyinTones(pinyin) {
  const tones = [];
  const clusters = pinyin.normalize('NFC').match(VOWELS) ?? [];
  for (const cl of clusters) {
    let tone = 5;
    for (const ch of cl) {
      for (const [t, marks] of Object.entries(TONE_MARKS)) if (marks.includes(ch)) tone = Number(t);
    }
    tones.push(tone);
  }
  return tones;
}

export class Speech {
  constructor(engine, getSettings) {
    this.a = engine;
    this.getSettings = getSettings;
    this.voice = null;
    this.supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
    this.onVoiceChange = null;
    this.clips = null;
    this.playing = null;
    fetch(`${CLIP_DIR}manifest.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((m) => {
        this.clips = m;
        this.onVoiceChange?.(this.voice);
      })
      .catch(() => {});
    if (this.supported) {
      this.pickVoice();
      window.speechSynthesis.addEventListener?.('voiceschanged', () => this.pickVoice());
    }
  }

  pickVoice() {
    const voices = window.speechSynthesis.getVoices();
    const zhCN = voices.filter((v) => /^(zh[-_]CN|cmn)/i.test(v.lang));
    const zhAny = voices.filter((v) => /^zh/i.test(v.lang));
    const pool = zhCN.length ? zhCN : zhAny;
    const prev = this.voice;
    this.voice = pool.find((v) => PREFERRED.test(v.name)) ?? pool[0] ?? null;
    if (prev !== this.voice) this.onVoiceChange?.(this.voice);
  }

  get hasVoice() {
    return Boolean(this.clips || this.voice);
  }

  get voiceName() {
    if (this.clips) return `Recorded Mandarin voices (${Object.keys(this.clips.files).length} lines)`;
    return this.voice ? `${this.voice.name} (${this.voice.lang})` : 'Tone synth (no zh-CN voice installed)';
  }

  // Which recorded voice a speaker uses (mirrors tools/build_voices.py).
  castVoice(speaker) {
    const cast = this.clips.cast;
    if (!speaker) return cast.default;
    for (const [pattern, voice] of cast.rules) if (new RegExp(pattern).test(speaker)) return voice;
    let sum = 0;
    for (const ch of speaker) sum += ch.codePointAt(0);
    return cast.pool[sum % cast.pool.length];
  }

  clip(text, voice) {
    const per = this.clips.files[norm(text)];
    if (!per) return null;
    return per[voice] ?? per[this.clips.cast.default] ?? Object.values(per)[0];
  }

  // Recorded clips for a line: the whole line, else its sentences.
  clipsFor(text, speaker) {
    if (!this.clips || !text) return null;
    // The player's own name isn't recorded: play the line around it.
    for (const w of this.skipWords ?? []) if (w) text = String(text).split(w).join('');
    const voice = this.castVoice(speaker);
    const whole = this.clip(text, voice);
    if (whole) return [whole];
    const parts = String(text).split(SENTENCES).map(norm).filter(Boolean);
    if (parts.length < 2) return null;
    const list = parts.map((p) => this.clip(p, voice));
    return list.every(Boolean) ? list : null;
  }

  cancel() {
    if (this.supported) window.speechSynthesis.cancel();
    if (this.playing) {
      this.playing.cancelled = true;
      try { this.playing.source?.stop(); } catch { /* already stopped */ }
      this.playing = null;
    }
    this.a.duck(false);
  }

  // Decoded clips, cached (fetched once, played as Web Audio buffers — on
  // phones this works without a fresh tap for every line).
  buffer(file) {
    this.buffers ??= new Map();
    if (!this.buffers.has(file)) {
      const p = fetch(CLIP_DIR + file)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status))))
        .then((data) => new Promise((res, rej) => this.a.ctx.decodeAudioData(data, res, rej)))
        .catch(() => { this.buffers.delete(file); return null; });
      this.buffers.set(file, p);
    }
    return this.buffers.get(file);
  }

  playClips(files, rate) {
    const job = { cancelled: false, source: null };
    this.playing = job;
    this.a.duck(true);
    const playOne = async (file) => {
      if (!this.a.ctx) return;
      const buf = await this.buffer(file);
      if (!buf || job.cancelled) return;
      await new Promise((resolve) => {
        const src = this.a.ctx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = Math.max(0.75, Math.min(1.25, rate / 0.8));
        src.connect(this.a.voice);
        src.onended = resolve;
        job.source = src;
        src.start();
        setTimeout(resolve, (buf.duration / src.playbackRate.value) * 1000 + 400);
      });
    };
    return (async () => {
      for (const f of files) {
        if (job.cancelled) break;
        await playOne(f);
      }
      if (this.playing === job) {
        this.playing = null;
        this.a.duck(false);
      }
    })();
  }

  // Resolves when playback ends (or immediately-ish on failure).
  // opts.speaker picks the recorded voice (小李, 王阿姨, 广播 …).
  speak(text, pinyin = '', { rate, speaker } = {}) {
    const r = rate ?? this.getSettings().voiceRate ?? 0.8;
    this.cancel();
    const files = this.clipsFor(text, speaker);
    if (files) return this.playClips(files, r);
    if (this.voice && this.supported) {
      return new Promise((resolve) => {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = this.voice.lang || 'zh-CN';
        u.voice = this.voice;
        u.rate = r;
        u.pitch = 1;
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          this.a.duck(false);
          resolve();
        };
        u.onstart = () => this.a.duck(true);
        u.onend = finish;
        u.onerror = finish;
        setTimeout(finish, 1500 + text.length * 600);
        window.speechSynthesis.speak(u);
      });
    }
    return this.toneSynth(pinyin, r);
  }

  toneSynth(pinyin, rate = 0.8) {
    const a = this.a;
    const tones = pinyinTones(pinyin);
    if (!a.ctx || !tones.length) return Promise.resolve();
    const ctx = a.ctx;
    const base = 205;
    const contours = { 1: [1.32, 1.32], 2: [1.0, 1.38], 3: [0.95, 0.78, 1.08], 4: [1.42, 0.82], 5: [1.02, 0.96] };
    let t = ctx.currentTime + 0.03;
    a.duck(true);
    for (const tone of tones) {
      const dur = (tone === 5 ? 0.14 : 0.27) / Math.max(0.5, rate);
      const pts = contours[tone];
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      pts.forEach((k, i) => {
        const at = t + (dur * i) / (pts.length - 1);
        if (i === 0) osc.frequency.setValueAtTime(base * k, at);
        else osc.frequency.linearRampToValueAtTime(base * k, at);
      });
      const f1 = ctx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.frequency.value = 750;
      f1.Q.value = 4;
      const f2 = ctx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.frequency.value = 1250;
      f2.Q.value = 5;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.5, t + 0.025);
      g.gain.setValueAtTime(0.5, t + dur - 0.04);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      osc.connect(f1).connect(g);
      osc.connect(f2).connect(g);
      g.connect(a.voice);
      osc.start(t);
      osc.stop(t + dur + 0.05);
      t += dur + 0.05;
    }
    const total = (t - ctx.currentTime) * 1000;
    return new Promise((resolve) => setTimeout(() => {
      a.duck(false);
      resolve();
    }, total));
  }
}
