// Thin Web Audio layer: buses, envelopes and noise, shared by SFX, music and
// the tone-synth voice fallback. Nothing here plays sample files.

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.musicLevel = 0.5;
    this.sfxLevel = 0.8;
    this.ducked = false;
  }

  get ready() {
    return Boolean(this.ctx) && this.ctx.state === 'running';
  }

  get now() {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  // Must be called from a user gesture (browsers block autoplay). Safe to
  // call on every tap: it also wakes the context after iOS interruptions.
  unlock() {
    if (!this.ctx) this.create();
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    if (this.primed) return;
    this.primed = true;
    // iOS: play one silent sample inside the gesture so the context really
    // starts, and keep a silent looping <audio> element going so the audio
    // session counts as "playback" — otherwise the ring/silent switch mutes
    // all Web Audio.
    try {
      const b = this.ctx.createBuffer(1, 1, 22050);
      const src = this.ctx.createBufferSource();
      src.buffer = b;
      src.connect(this.ctx.destination);
      src.start(0);
    } catch { /* ignore */ }
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch { /* ignore */ }
    try {
      const el = (this.keepAlive = new Audio(silentWavUrl()));
      el.loop = true;
      el.setAttribute('playsinline', '');
      el.volume = 0.01;
      el.play().catch(() => { this.primed = false; });
    } catch { /* ignore */ }
  }

  create() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = (this.ctx = new Ctx());

    this.master = ctx.createGain();
    this.master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    this.master.connect(comp).connect(ctx.destination);

    this.music = ctx.createGain();
    this.music.gain.value = this.musicLevel;
    this.lofi = ctx.createBiquadFilter();
    this.lofi.type = 'lowpass';
    this.lofi.frequency.value = 5200;
    this.music.connect(this.lofi).connect(this.master);

    this.sfx = ctx.createGain();
    this.sfx.gain.value = this.sfxLevel;
    this.sfx.connect(this.master);

    this.voice = ctx.createGain();
    this.voice.gain.value = 0.9;
    this.voice.connect(this.master);

    // echo send for music leads
    this.echo = ctx.createGain();
    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.32;
    const fb = ctx.createGain();
    fb.gain.value = 0.3;
    const damp = ctx.createBiquadFilter();
    damp.type = 'lowpass';
    damp.frequency.value = 2400;
    this.echo.connect(delay);
    delay.connect(damp).connect(fb).connect(delay);
    damp.connect(this.music);

    const len = ctx.sampleRate * 2;
    this.noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  }

  setVolumes(music, sfx) {
    this.musicLevel = music;
    this.sfxLevel = sfx;
    if (!this.ctx) return;
    this.music.gain.setTargetAtTime(this.ducked ? music * 0.35 : music, this.now, 0.05);
    this.sfx.gain.setTargetAtTime(sfx, this.now, 0.05);
  }

  duck(on) {
    this.ducked = on;
    if (!this.ctx) return;
    this.music.gain.setTargetAtTime(on ? this.musicLevel * 0.35 : this.musicLevel, this.now, 0.12);
  }

  bus(name) {
    if (name && typeof name === 'object') return name; // a raw AudioNode
    return name === 'music' ? this.music : name === 'voice' ? this.voice : name === 'echo' ? this.echo : this.sfx;
  }

  // One oscillator voice with an ADSR-ish envelope and optional filter sweep.
  tone({
    freq = 440, to = null, type = 'square', when = 0, dur = 0.1, vol = 0.2,
    attack = 0.004, release = 0.06, decay = false, bus = 'sfx', filter = null,
    detune = 0, send = 0, glide = null,
  } = {}) {
    if (!this.ctx) return null;
    const ctx = this.ctx;
    const t = Math.max(ctx.currentTime, when || ctx.currentTime);
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + (glide ?? dur));
    osc.detune.value = detune;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    if (decay) {
      g.gain.exponentialRampToValueAtTime(0.0008, t + attack + dur);
    } else {
      g.gain.setValueAtTime(vol, t + Math.max(attack, dur));
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur + release);
    }

    let node = osc;
    if (filter) {
      const f = ctx.createBiquadFilter();
      f.type = filter.type ?? 'lowpass';
      f.frequency.setValueAtTime(filter.freq ?? 2000, t);
      if (filter.to) f.frequency.exponentialRampToValueAtTime(filter.to, t + (filter.time ?? dur));
      f.Q.value = filter.q ?? 0.8;
      node.connect(f);
      node = f;
    }
    node.connect(g);
    g.connect(this.bus(bus));
    if (send) {
      const s = ctx.createGain();
      s.gain.value = send;
      g.connect(s).connect(this.echo);
    }
    osc.start(t);
    osc.stop(t + dur + release + 0.05);
    return osc;
  }

  noise({
    when = 0, dur = 0.1, vol = 0.2, attack = 0.002, release = 0.04, decay = true,
    bus = 'sfx', filter = { type: 'bandpass', freq: 1500, q: 1 }, loop = false,
  } = {}) {
    if (!this.ctx) return null;
    const ctx = this.ctx;
    const t = Math.max(ctx.currentTime, when || ctx.currentTime);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = loop;
    const offset = Math.random() * 1.5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    if (!loop) {
      if (decay) g.gain.exponentialRampToValueAtTime(0.0008, t + attack + dur);
      else {
        g.gain.setValueAtTime(vol, t + dur);
        g.gain.exponentialRampToValueAtTime(0.0008, t + dur + release);
      }
    }
    let node = src;
    if (filter) {
      const f = ctx.createBiquadFilter();
      f.type = filter.type ?? 'bandpass';
      f.frequency.setValueAtTime(filter.freq ?? 1500, t);
      if (filter.to) f.frequency.exponentialRampToValueAtTime(filter.to, t + (filter.time ?? dur));
      f.Q.value = filter.q ?? 1;
      node.connect(f);
      node = f;
    }
    node.connect(g).connect(this.bus(bus));
    src.start(t, offset);
    if (!loop) src.stop(t + dur + release + 0.05);
    return { src, gain: g };
  }
}

export const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

// Half a second of 8-bit silence as a WAV blob URL (for the iOS keep-alive).
let silentUrl = null;
function silentWavUrl() {
  if (silentUrl) return silentUrl;
  const n = 4000;
  const buf = new ArrayBuffer(44 + n);
  const v = new DataView(buf);
  const str = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + n, true); str(8, 'WAVEfmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
  str(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  silentUrl = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  return silentUrl;
}
