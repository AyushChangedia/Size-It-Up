import type { Tier } from '../engine/scoring';
import { settings } from '../state/settings';

/** Every sound is synthesised on the spot, so there is nothing to download. */
let ctx: AudioContext | undefined;
let out: GainNode | undefined;
let hiss: AudioBuffer | undefined;

function ready(): AudioContext | undefined {
  if (!settings.get().sound) return undefined;
  try {
    if (!ctx) {
      ctx = new AudioContext();
      const soft = ctx.createDynamicsCompressor();
      out = ctx.createGain();
      out.gain.value = 0.5;
      out.connect(soft).connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return undefined; // no audio device
  }
}

interface Tone {
  f: number;
  to?: number;
  at?: number;
  d?: number;
  v?: number;
  type?: OscillatorType;
  attack?: number;
}
function tone({ f, to = f, at = 0, d = 0.12, v = 0.2, type = 'sine', attack = 0.006 }: Tone): void {
  const c = ready();
  if (!c || !out) return;
  const t = c.currentTime + at;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + d + 0.03);
}

function sweep(from: number, to: number, d: number, v: number): void {
  const c = ready();
  if (!c || !out) return;
  if (!hiss) {
    hiss = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const data = hiss.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const t = c.currentTime;
  const s = c.createBufferSource();
  const b = c.createBiquadFilter();
  const g = c.createGain();
  s.buffer = hiss;
  s.loop = true;
  b.type = 'bandpass';
  b.Q.value = 1.4;
  b.frequency.setValueAtTime(from, t);
  b.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + d * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(b).connect(g).connect(out);
  s.start(t);
  s.stop(t + d + 0.05);
}

/** Small things sound high, big things sound low. */
const pitchOf = (meters: number): number => 880 * 2 ** (-Math.log10(meters) / 14);
const SCALE = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];

let lastTick = 0;
export const sound = {
  /** a button or option was chosen */
  select: () => tone({ f: 520, to: 700, d: 0.07, v: 0.12, type: 'triangle' }),
  /** the shape passed another mark on the ruler */
  resize(meters: number) {
    const now = performance.now();
    if (now - lastTick < 38) return;
    lastTick = now;
    tone({ f: pitchOf(meters), d: 0.045, v: 0.07, type: 'triangle', attack: 0.002 });
  },
  submit() {
    tone({ f: 330, d: 0.1, v: 0.18, type: 'triangle' });
    tone({ f: 495, at: 0.07, d: 0.16, v: 0.18, type: 'triangle' });
  },
  /** the shape moves from the guess to the truth */
  reveal(guess: number, actual: number, seconds: number) {
    const d = Math.max(0.35, seconds);
    const wide = Math.min(1, Math.abs(Math.log10(guess / actual)) / 3);
    const [a, b] = guess > actual ? [420, 1900] : [1900, 420];
    sweep(a, b, d, 0.05 + 0.12 * wide);
    tone({ f: pitchOf(guess), to: pitchOf(actual), d, v: 0.09, attack: 0.05 });
  },
  score(tier: Tier) {
    const notes = { bullseye: [0, 2, 4, 5, 7], great: [0, 2, 4, 5], close: [0, 2, 4], rough: [1, 0], off: [0] }[tier];
    if (tier === 'off') tone({ f: 175, to: 130, d: 0.3, v: 0.18, type: 'triangle' });
    else notes.forEach((n, i) => tone({ f: SCALE[n], at: i * 0.075, d: i === notes.length - 1 ? 0.42 : 0.14, v: 0.15, type: 'triangle' }));
  },
  /** end of a game */
  finish(percent: number) {
    const chord = percent >= 50 ? [0, 2, 4, 5] : [0, 1, 4];
    chord.forEach((n, i) => {
      tone({ f: SCALE[n], at: i * 0.11, d: 1.1 - i * 0.11, v: 0.12, type: 'triangle' });
      tone({ f: SCALE[n] / 2, at: i * 0.11, d: 1.2 - i * 0.11, v: 0.07 });
    });
  },
};
