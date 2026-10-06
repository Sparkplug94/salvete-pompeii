// Generative chiptune / lo-fi music. Each "song" is a chord loop plus rules;
// melodies are seeded random walks over a pentatonic scale that repeat every
// 8 bars, so themes feel composed rather than random.

import { midi } from './audioEngine.js';
import { mulberry32 } from '../core/rng.js';

const SONGS = {
  title: {
    bpm: 66, swing: 0.1, seed: 11, crackle: true, drums: null, density: 0.22, lead: 'bell',
    chords: [[57, 60, 64, 67, 71], [53, 57, 60, 64, 67], [48, 52, 55, 59, 62], [55, 59, 62, 64, 69]],
    bass: [45, 41, 48, 43],
    scale: [69, 72, 74, 76, 79, 81, 84, 86],
  },
  street: {
    bpm: 80, swing: 0.16, seed: 3, crackle: true, drums: 'lofi', density: 0.3, lead: 'pluck',
    chords: [[55, 59, 62, 66], [54, 57, 61, 64], [52, 55, 59, 62], [57, 61, 64, 67]],
    bass: [43, 42, 40, 45],
    scale: [66, 69, 71, 74, 76, 78, 81, 83],
  },
  store: {
    bpm: 96, swing: 0.12, seed: 21, crackle: false, drums: 'light', density: 0.34, lead: 'bell',
    chords: [[60, 64, 67, 71], [57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65]],
    bass: [48, 45, 50, 43],
    scale: [72, 74, 76, 79, 81, 84, 86, 88],
  },
  metro: {
    bpm: 92, swing: 0.06, seed: 7, crackle: false, drums: 'lofi', density: 0.2, lead: 'pluck', arp: true,
    chords: [[57, 60, 64, 67, 71], [53, 57, 60, 64], [50, 53, 57, 60, 64], [52, 57, 59, 62]],
    bass: [45, 41, 38, 40],
    scale: [69, 72, 74, 76, 79, 81, 84],
  },
  encounter: {
    bpm: 124, swing: 0, seed: 5, crackle: false, drums: 'chip', density: 0.42, lead: 'square', arp: true, pulseBass: true,
    chords: [[48, 55, 60, 64], [45, 52, 57, 60], [41, 53, 57, 60], [43, 55, 59, 62]],
    bass: [36, 33, 29, 31],
    scale: [72, 74, 76, 79, 81, 84, 86, 88],
  },
  train: {
    bpm: 70, swing: 0.1, seed: 9, crackle: true, drums: null, density: 0.18, lead: 'bell',
    chords: [[48, 52, 55, 59], [45, 48, 52, 55], [50, 53, 57, 60], [43, 48, 50, 55]],
    bass: [36, 45, 38, 43],
    scale: [72, 74, 76, 79, 81, 84],
  },
  // Stage 2: a swingy ii–V–I in F for the leafy French Concession…
  concession: {
    bpm: 88, swing: 0.22, seed: 17, crackle: true, drums: 'light', density: 0.34, lead: 'pluck',
    chords: [[55, 58, 62, 65], [48, 52, 55, 58, 62], [53, 57, 60, 64], [50, 53, 57, 60, 64]],
    bass: [43, 36, 41, 38],
    scale: [65, 67, 69, 72, 74, 77, 79, 81],
  },
  // …and a plucky pentatonic tune for the restaurant.
  restaurant: {
    bpm: 76, swing: 0.08, seed: 23, crackle: false, drums: null, density: 0.42, lead: 'pluck',
    chords: [[57, 60, 64], [55, 59, 62], [53, 57, 60], [52, 55, 59]],
    bass: [45, 43, 41, 40],
    scale: [69, 72, 74, 76, 79, 81, 84, 86],
  },
  // Stage 3: temple bells in Jing'an…
  jingan: {
    bpm: 72, swing: 0.1, seed: 29, crackle: true, drums: 'light', density: 0.26, lead: 'bell',
    chords: [[50, 57, 62, 64], [48, 55, 60, 62], [45, 52, 57, 60], [47, 50, 55, 59]],
    bass: [38, 36, 33, 35],
    scale: [74, 76, 79, 81, 83, 86, 88],
  },
  // …and slow night jazz along the Bund.
  bund: {
    bpm: 68, swing: 0.24, seed: 31, crackle: true, drums: 'light', density: 0.3, lead: 'pluck',
    chords: [[52, 55, 59, 62, 66], [57, 60, 64, 67], [50, 54, 57, 61, 64], [55, 59, 62, 66]],
    bass: [40, 45, 38, 43],
    scale: [71, 74, 76, 78, 81, 83, 86],
  },
  lujiazui: {
    bpm: 74, swing: 0.14, seed: 13, crackle: true, drums: 'light', density: 0.3, lead: 'pluck',
    chords: [[53, 57, 60, 64, 67], [52, 55, 59, 62], [50, 53, 57, 60, 64], [48, 52, 55, 59, 62]],
    bass: [41, 40, 38, 36],
    scale: [72, 74, 76, 79, 81, 84, 86],
  },
  // New stations: a bustling shopping-street groove…
  nanjing: {
    bpm: 104, swing: 0.12, seed: 37, crackle: false, drums: 'lofi', density: 0.36, lead: 'pluck', arp: true,
    chords: [[55, 59, 62, 66], [57, 60, 64, 67], [52, 55, 59, 62], [54, 57, 60, 64]],
    bass: [43, 45, 40, 42],
    scale: [67, 69, 71, 74, 76, 79, 81, 83],
  },
  // …an easy stroll through Zhongshan Park…
  park: {
    bpm: 84, swing: 0.18, seed: 41, crackle: true, drums: 'light', density: 0.32, lead: 'bell',
    chords: [[60, 64, 67, 71], [57, 60, 64, 69], [53, 57, 60, 64], [55, 59, 62, 67]],
    bass: [48, 45, 41, 43],
    scale: [72, 74, 76, 79, 81, 84, 86],
  },
  // …and cathedral bells over the Xujiahui traffic.
  xujiahui: {
    bpm: 78, swing: 0.1, seed: 43, crackle: true, drums: 'light', density: 0.24, lead: 'bell',
    chords: [[50, 57, 62, 65], [48, 55, 60, 64], [46, 53, 58, 62], [45, 52, 57, 61]],
    bass: [38, 36, 34, 33],
    scale: [69, 72, 74, 76, 77, 81, 84],
  },
  // Stage 4: a bright last morning in Pudong…
  pudong: {
    bpm: 92, swing: 0.1, seed: 47, crackle: false, drums: 'lofi', density: 0.32, lead: 'pluck',
    chords: [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]],
    bass: [48, 43, 45, 41],
    scale: [72, 74, 76, 79, 81, 84, 86, 88],
  },
  // …airy pads 546 metres up…
  tower: {
    bpm: 60, swing: 0.05, seed: 53, crackle: false, drums: null, density: 0.18, lead: 'bell',
    chords: [[48, 55, 60, 64, 71], [53, 57, 60, 64, 69], [45, 52, 57, 60, 67], [50, 55, 59, 62, 67]],
    bass: [36, 41, 33, 38],
    scale: [76, 79, 81, 83, 86, 88, 91],
  },
  // …a racing arpeggio for the Maglev…
  maglev: {
    bpm: 132, swing: 0, seed: 59, crackle: false, drums: 'chip', density: 0.3, lead: 'square', arp: true, pulseBass: true,
    chords: [[57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67], [52, 55, 59, 64]],
    bass: [45, 41, 43, 40],
    scale: [69, 72, 74, 76, 79, 81, 84],
  },
  // …the calm hum of the terminal…
  airport: {
    bpm: 70, swing: 0.08, seed: 61, crackle: false, drums: 'light', density: 0.2, lead: 'bell',
    chords: [[53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 64], [50, 53, 57, 62]],
    bass: [41, 43, 40, 38],
    scale: [72, 74, 76, 77, 79, 81, 84],
  },
  // Homes: a warm, slow kitchen-radio loop (小李's flat, 爷爷's house)…
  home: {
    bpm: 68, swing: 0.14, seed: 71, crackle: true, drums: null, density: 0.24, lead: 'bell',
    chords: [[53, 57, 60, 64], [50, 53, 57, 60], [55, 58, 62, 65], [48, 52, 55, 60]],
    bass: [41, 38, 43, 36],
    scale: [65, 67, 69, 72, 74, 77, 79],
  },
  // …an old-Shanghai swing for the 弄堂 lanes…
  lane: {
    bpm: 84, swing: 0.26, seed: 73, crackle: true, drums: 'light', density: 0.32, lead: 'pluck',
    chords: [[50, 53, 57, 60], [55, 59, 62, 65], [48, 52, 55, 59], [57, 61, 64, 67]],
    bass: [38, 43, 36, 45],
    scale: [62, 64, 67, 69, 71, 74, 76, 79],
  },
  // …and a bright one for campuses and the newer neighbourhoods.
  campus: {
    bpm: 102, swing: 0.08, seed: 79, crackle: false, drums: 'light', density: 0.3, lead: 'pluck', arp: true,
    chords: [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67]],
    bass: [48, 45, 41, 43],
    scale: [72, 74, 76, 79, 81, 84, 86],
  },
  // …and a bittersweet goodbye.
  farewell: {
    bpm: 62, swing: 0.12, seed: 67, crackle: true, drums: null, density: 0.26, lead: 'bell',
    chords: [[57, 60, 64, 67], [53, 57, 60, 65], [48, 52, 55, 60], [55, 59, 62, 67]],
    bass: [45, 41, 36, 43],
    scale: [69, 72, 74, 76, 79, 81, 84],
  },
};

export class Music {
  constructor(engine) {
    this.a = engine;
    this.current = null;
    this.timer = null;
    this.pending = null;
  }

  play(name) {
    if (!this.a.ctx) {
      this.pending = name;
      return;
    }
    if (this.current?.name === name) return;
    const song = SONGS[name];
    this.stop(0.9);
    if (!song) return;
    const ctx = this.a.ctx;
    const now = ctx.currentTime;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, now);
    out.gain.linearRampToValueAtTime(1, now + 1.4);
    out.connect(this.a.music);
    this.current = { name, song, out, step: 0, next: now + 0.12, crackle: song.crackle ? this.startCrackle(out) : null };
    if (!this.timer) this.timer = setInterval(() => this.tick(), 25);
  }

  resumePending() {
    if (this.pending) {
      const n = this.pending;
      this.pending = null;
      this.play(n);
    }
  }

  stop(fade = 0.6) {
    const cur = this.current;
    if (!cur) return;
    const now = this.a.now;
    cur.out.gain.cancelScheduledValues(now);
    cur.out.gain.setTargetAtTime(0.0001, now, fade / 3);
    cur.crackle?.stop(now + fade + 0.3);
    setTimeout(() => cur.out.disconnect(), fade * 1000 + 800);
    this.current = null;
  }

  tick() {
    const cur = this.current;
    if (!cur) return;
    const now = this.a.now;
    if (cur.next < now - 0.25) cur.next = now + 0.05; // tab was asleep
    const sixteenth = 60 / cur.song.bpm / 4;
    while (cur.next < now + 0.16) {
      this.scheduleStep(cur, cur.step, cur.next, sixteenth);
      const sw = cur.song.swing;
      cur.next += sixteenth * (cur.step % 2 === 0 ? 1 + sw : 1 - sw);
      cur.step++;
    }
  }

  startCrackle(out) {
    const ctx = this.a.ctx;
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * 0.01 + (Math.random() < 0.0005 ? (Math.random() * 2 - 1) * 0.7 : 0);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 2800;
    f.Q.value = 0.5;
    const g = ctx.createGain();
    g.gain.value = 0.35;
    src.connect(f).connect(g).connect(out);
    src.start();
    return src;
  }

  // Seeded 32-step melody for phrase p (2 bars); repeats every 4 phrases.
  phrase(song, p) {
    const rand = mulberry32(song.seed * 101 + (p % 4) * 17);
    const notes = [];
    let idx = Math.floor(song.scale.length / 2);
    for (let s = 0; s < 32; s++) {
      const beat = s % 4 === 0 ? 1.7 : s % 2 === 0 ? 0.9 : 0.35;
      const tail = s >= 24 ? 0.5 : 1; // breathe at the end of a phrase
      if (rand() < song.density * beat * tail) {
        idx += Math.round((rand() - 0.5) * 4);
        idx = Math.max(0, Math.min(song.scale.length - 1, idx));
        notes.push({ s, n: song.scale[idx], len: 1 + Math.floor(rand() * 3) });
      }
    }
    return notes;
  }

  scheduleStep(cur, step, t, six) {
    const { song, out } = cur;
    const a = this.a;
    const bar = Math.floor(step / 16);
    const s = step % 16;
    const ci = bar % song.chords.length;
    const chord = song.chords[ci];
    const barLen = six * 16;

    // pad
    if (s === 0) {
      for (const n of chord) {
        for (const det of [-7, 7]) {
          a.tone({ freq: midi(n), type: 'triangle', when: t, dur: barLen * 0.92, vol: 0.022, attack: 0.35, release: 0.9, bus: out, detune: det, filter: { freq: 1500 } });
        }
      }
    }

    // bass
    const root = song.bass[ci];
    if (song.pulseBass) {
      if (s % 2 === 0) a.tone({ freq: midi(root + (s % 4 === 2 ? 12 : 0)), type: 'triangle', when: t, dur: six * 0.9, vol: 0.16, bus: out, release: 0.03 });
    } else if (s === 0 || s === 10 || (s === 14 && (bar % 2 === 1))) {
      const n = s === 14 ? root + 7 : root;
      a.tone({ freq: midi(n), type: 'triangle', when: t, dur: six * (s === 0 ? 5 : 2), vol: 0.15, bus: out, release: 0.08, filter: { freq: 700 } });
      a.tone({ freq: midi(n), type: 'sine', when: t, dur: six * (s === 0 ? 5 : 2), vol: 0.1, bus: out, release: 0.08 });
    }

    // arpeggio
    if (song.arp && s % 2 === 0) {
      const n = chord[(s / 2) % chord.length] + 12;
      a.tone({ freq: midi(n), type: 'square', when: t, dur: six * 0.6, vol: 0.022, bus: out, filter: { freq: 2600 }, decay: true });
    }

    // lead
    const phraseIdx = Math.floor(bar / 2);
    if (!cur.cache || cur.cache.p !== phraseIdx) cur.cache = { p: phraseIdx, notes: this.phrase(song, phraseIdx) };
    const local = (bar % 2) * 16 + s;
    for (const note of cur.cache.notes) {
      if (note.s !== local) continue;
      const dur = six * note.len;
      if (song.lead === 'pluck') {
        a.tone({ freq: midi(note.n), type: 'triangle', when: t, dur: dur + 0.25, vol: 0.09, bus: out, decay: true, send: 0.35 });
        a.tone({ freq: midi(note.n), type: 'square', when: t, dur: 0.12, vol: 0.025, bus: out, decay: true, filter: { freq: 3200, to: 600, time: 0.12 } });
      } else if (song.lead === 'bell') {
        a.tone({ freq: midi(note.n), type: 'sine', when: t, dur: dur + 0.5, vol: 0.08, bus: out, decay: true, send: 0.45 });
        a.tone({ freq: midi(note.n + 19), type: 'sine', when: t, dur: 0.2, vol: 0.015, bus: out, decay: true });
      } else {
        a.tone({ freq: midi(note.n), type: 'square', when: t, dur: dur * 0.85, vol: 0.045, bus: out, filter: { freq: 3000 }, release: 0.04, send: 0.2 });
      }
    }

    // drums
    if (song.drums) this.drums(song.drums, s, bar, t, out);
  }

  drums(kind, s, bar, t, out) {
    const a = this.a;
    const kick = () => a.tone({ freq: 120, to: 42, type: 'sine', when: t, dur: 0.2, vol: kind === 'light' ? 0.22 : 0.34, bus: out, decay: true, glide: 0.12 });
    const snare = (v = 1) => {
      a.noise({ when: t, dur: 0.12, vol: 0.1 * v, bus: out, filter: { type: 'bandpass', freq: 1900, q: 0.7 } });
      a.tone({ freq: 190, type: 'triangle', when: t, dur: 0.05, vol: 0.05 * v, bus: out, decay: true });
    };
    const hat = (v = 1) => a.noise({ when: t, dur: 0.022, vol: 0.03 * v, bus: out, filter: { type: 'highpass', freq: 7200, q: 0.5 } });

    if (kind === 'lofi') {
      if (s === 0 || s === 10 || (s === 7 && bar % 2)) kick();
      if (s === 4 || s === 12) snare();
      if (s % 2 === 0) hat(s % 4 === 0 ? 1 : 0.6);
    } else if (kind === 'light') {
      if (s === 0 || s === 9) kick();
      if (s === 12) snare(0.6);
      if (s % 4 === 2) hat(0.8);
    } else if (kind === 'chip') {
      if (s === 0 || s === 6 || s === 8) kick();
      if (s === 4 || s === 12) snare(1.1);
      if (s % 2 === 0) hat(1);
      if (s === 15 && bar % 4 === 3) snare(0.7);
    }
  }
}
