import { extent } from '../engine/camera';
import type { SizeRound } from '../engine/session';
import { stageSize } from '../engine/session';
import type { GameObject } from '../engine/types';
import { formatBeside, formatLength, formatMass, formatPublished, waterCubeMass, type System } from '../engine/units';
import { Loop } from '../lib/loop';
import { sound } from '../lib/sound';
import { createValue } from '../lib/value';
import type { Quantity } from '../lib/words';
import { calm } from '../state/settings';
import { bodyOf, type Scene } from './scene';

/** The ruler ends here: far below a proton, far beyond the visible universe (powers of ten, metres). */
const FLOOR = -16;
const CEILING = 28.2;
/** Size steps that make a click while resizing, in powers of ten. */
const NOTCH = 0.05;

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export type Phase = 'guess' | 'reveal' | 'done';

/** Size as shown to players: published figures keep their own unit and precision. */
export function sizeText(o: GameObject, kind: Quantity, system: System): string {
  if (kind === 'mass') return `${o.mass?.approx ? 'about ' : ''}${formatMass(o.kg ?? 0, system).text}`;
  return `${o.approx ? 'about ' : ''}${formatPublished(o.value, o.unit, o.meters, system, o.approx).text}`;
}
/** A guess, written in the unit of the real figure when it stands beside one. */
export function guessText(size: number, kind: Quantity, system: System, beside?: GameObject): string {
  if (kind === 'mass') return formatMass(waterCubeMass(size), system).text;
  if (!beside) return formatLength(size, system).text;
  return formatBeside(size, formatPublished(beside.value, beside.unit, beside.meters, system, beside.approx).unit, system).text;
}

/** Everything that moves during one round: the guess, its animation and the reveal. */
export class Board {
  readonly loop = new Loop();
  readonly kind: Quantity;
  readonly refSize: number;
  readonly actual: number;
  readonly start: number;
  /** log10 of the size the player has set */
  readonly goal;
  /** log10 of the size on screen, which follows the goal */
  readonly shown;
  readonly phase = createValue<Phase>('guess');
  /** the player has changed the size at least once */
  readonly touched = createValue(false);
  guess = 0;
  /** true while the picture has to zoom out for the shape to grow */
  saturated = false;
  onDone?: () => void;
  /** height of the question above the board, in pixels */
  head = 0;

  private speed = 0;
  private coasting = false;
  private held = 0;
  private clock = 0;
  private entered = calm() ? 1 : 0;
  private wait = 0;
  private notch: number;
  private pulse = 0;

  constructor(readonly reference: GameObject, readonly target: GameObject, readonly round: SizeRound, private live: boolean, private system: System) {
    this.kind = round.kind;
    this.refSize = stageSize(reference, round.kind);
    this.actual = stageSize(target, round.kind);
    this.start = round.start;
    const g = Math.log10(round.guess ?? round.start);
    this.goal = createValue(g);
    this.shown = createValue(g);
    this.notch = Math.round(g / NOTCH);
    if (round.guess !== undefined) {
      this.guess = round.guess;
      this.shown.set(Math.log10(this.actual));
      this.entered = 1;
      this.clock = 1;
      this.phase.set('done');
    }
    this.loop.add((dt) => this.step(dt));
  }

  useSystem(system: System): void {
    this.system = system;
    this.loop.wake();
  }

  /** Change the size by a factor given in powers of ten. */
  nudge(d: number): void {
    if (this.phase.get() !== 'guess' || !d || !Number.isFinite(d)) return;
    this.set(this.goal.get() + d);
  }
  set(log: number): void {
    if (this.phase.get() !== 'guess' || !Number.isFinite(log)) return;
    const g = clamp(log, FLOOR, CEILING);
    this.goal.set(g);
    this.touched.set(true);
    const n = Math.round(g / NOTCH);
    if (n !== this.notch) sound.resize(10 ** g);
    this.notch = n;
    this.loop.wake();
  }

  /** Keep changing by `perSecond` powers of ten; coasting slows down by itself. */
  run(perSecond: number, coasting = false): void {
    if (!this.speed && perSecond) this.held = 0;
    this.speed = perSecond;
    this.coasting = coasting;
    this.loop.wake();
  }
  stop(): void {
    this.speed = 0;
  }

  reveal(guess: number): void {
    this.stop();
    this.guess = guess;
    this.goal.set(Math.log10(guess));
    this.clock = 0;
    this.wait = calm() ? 0 : 0.28;
    this.phase.set('reveal');
    this.loop.wake();
  }
  /** Jumps to the end of the reveal, for players who do not want to watch it. */
  skip(): void {
    if (this.phase.get() !== 'reveal') return;
    this.wait = 0;
    this.finish();
    this.loop.wake();
  }
  private finish(): void {
    this.clock = 1;
    this.shown.set(Math.log10(this.actual));
    this.phase.set('done');
    this.onDone?.();
  }
  get revealSeconds(): number {
    return calm() ? 0 : clamp(0.9 + 0.13 * Math.abs(Math.log10(this.guess / this.actual)), 0.9, 1.9);
  }

  private step(dt: number): boolean {
    let more = false;
    if (this.entered < 1) {
      this.entered = Math.min(1, this.entered + dt / 0.4);
      more = true;
    }
    const phase = this.phase.get();
    if (phase === 'guess') {
      if (this.speed) {
        this.held += dt;
        // Holding a button or the edge speeds up, so distant sizes are not far away.
        const boost = this.coasting ? 1 : 1 + Math.min(14, this.held ** 2 * 2.4);
        this.nudge(this.speed * boost * dt);
        if (this.coasting) this.speed *= Math.exp(-dt * 3);
        if (this.coasting && Math.abs(this.speed) < 0.03) this.speed = 0;
        more = true;
      }
      const d = this.goal.get() - this.shown.get();
      if (Math.abs(d) > 2e-4) {
        this.shown.set(this.shown.get() + d * (calm() ? 1 : 1 - Math.exp(-dt * 24)));
        more = true;
      } else this.shown.set(this.goal.get());
      if (!this.touched.get() && !calm()) {
        this.pulse = (this.pulse + dt / 1.7) % 1;
        more = true;
      }
    } else if (phase === 'reveal') {
      more = true;
      if (this.wait > 0) {
        this.wait -= dt;
        if (this.wait <= 0) sound.reveal(this.guess, this.actual, this.revealSeconds);
      } else {
        const d = this.revealSeconds;
        this.clock = d ? Math.min(1, this.clock + dt / d) : 1;
        this.shown.set(mix(Math.log10(this.guess), Math.log10(this.actual), ease(this.clock)));
        if (this.clock >= 1) this.finish();
      }
    }
    return more;
  }

  scene(w: number, h: number): Scene {
    const phase = this.phase.get();
    const size = 10 ** this.shown.get();
    const scene: Scene = {
      w, h, size,
      reference: bodyOf(this.reference, this.kind),
      refSize: this.refSize,
      target: bodyOf(this.target, this.kind),
      start: this.start,
      refLabel: sizeText(this.reference, this.kind, this.system),
      label: this.live ? guessText(10 ** this.goal.get(), this.kind, this.system) : '?',
      scaleText: this.kind === 'size' && (this.live || phase !== 'guess') ? (m) => formatLength(m, this.system, 1).text : undefined,
      grip: phase === 'guess' ? 1 : 0,
      pulse: phase === 'guess' && !this.touched.get() ? this.pulse : 0,
      entered: ease(this.entered),
      head: this.head,
    };
    if (phase === 'guess') return scene;
    const t = ease(this.clock);
    scene.guess = this.guess;
    scene.moving = phase === 'reveal';
    scene.fill = t;
    scene.head = this.head * (1 - t);
    // A guess that is far too big slides off the board, so that the true pair stays large.
    const [r, a] = [extent(scene.reference, this.refSize), extent(scene.target, this.actual)];
    const keep = Math.min(this.guess, this.actual * Math.max(3.2, (0.8 * Math.max(r.w, r.h)) / Math.max(a.w, a.h)));
    scene.also = this.guess > this.actual ? 10 ** mix(Math.log10(this.guess), Math.log10(keep), t) : undefined;
    scene.label = phase === 'done' ? sizeText(this.target, this.kind, this.system) : guessText(size, this.kind, this.system, this.target);
    return scene;
  }
}
