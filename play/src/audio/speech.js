// Latin pronunciation, best source first:
//   1. recorded clips (audio/voices/, imported from the voice studio) — a
//      manifest maps each line's text to its clip, per speaker voice
//   2. the browser's Italian voice reading a respelling of restored
//      classical pronunciation (c = k, ae = ai, v = w-ish)
//   3. silence: listen-only steps then show their text (encounterScene)

import { stripMacrons } from '../lexicon/latin.js';

const PREFERRED = /Alice|Federica|Luca|Paola|Google italiano|Elsa|Cosimo|Isabella/i;
const PUNCT = '\\s.!?,;:…—“”"\'()«»';
const STRIP = new RegExp(`^[${PUNCT}]+|[${PUNCT}]+$`, 'g');
const SENTENCES = /[.!?;]/;
const CLIP_DIR = 'audio/voices/';

// The key a recorded clip is filed under (tools/import-voices.mjs uses it too).
export const clipKey = (t) => stripMacrons(String(t)).replace(/\s+/g, ' ').replace(STRIP, '');
const norm = clipKey;

// Italian spelling that a TTS voice reads close to classical Latin.
export function classicalRespell(text) {
  return stripMacrons(text)
    .replace(/ae/gi, 'ai').replace(/oe/gi, 'oi')
    .replace(/c(?=[eiy])/gi, 'k').replace(/g(?=[eiy])/gi, 'gh')
    .replace(/v/g, 'u').replace(/V/g, 'U')
    .replace(/ph/gi, 'f').replace(/th/gi, 't').replace(/y/gi, 'i');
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
    const pool = voices.filter((v) => /^it/i.test(v.lang));
    const prev = this.voice;
    this.voice = pool.find((v) => PREFERRED.test(v.name)) ?? pool[0] ?? null;
    if (prev !== this.voice) this.onVoiceChange?.(this.voice);
  }

  get hasVoice() {
    return Boolean(this.clips || this.voice);
  }

  get voiceName() {
    if (this.clips) return `Recorded voices (${Object.keys(this.clips.files).length} lines)`;
    return this.voice ? `${this.voice.name} (${this.voice.lang}), reading Latin` : 'No voice: install an Italian system voice, or record lines in the studio';
  }

  // Which recorded voice a speaker uses (cast rules come from tools/import-voices.mjs).
  castVoice(speaker) {
    const cast = this.clips.cast;
    // The player's own lines use the voice that matches their character.
    if (speaker === 'Tū') return this.playerVoice ?? cast.default;
    if (!speaker) return cast.default;
    for (const [pattern, voice] of cast.rules) if (new RegExp(pattern).test(speaker)) return voice;
    return cast.default;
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
  // opts.speaker picks the recorded voice. (The second argument is unused;
  // Nǐ Hǎo passed pinyin there.)
  speak(text, _unused = '', { rate, speaker } = {}) {
    const r = rate ?? this.getSettings().voiceRate ?? 0.8;
    this.cancel();
    const files = this.clipsFor(text, speaker);
    if (files) return this.playClips(files, r);
    if (!this.voice || !this.supported) return Promise.resolve();
    return new Promise((resolve) => {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(classicalRespell(text));
      u.lang = this.voice.lang || 'it-IT';
      u.voice = this.voice;
      u.rate = r;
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
      setTimeout(finish, 1500 + text.length * 120);
      window.speechSynthesis.speak(u);
    });
  }
}
