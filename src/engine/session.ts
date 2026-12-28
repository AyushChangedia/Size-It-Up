import { reach } from '../art';
import { History } from './history';
import { findMatch, nextGap, planGaps, startingGuess, type Gap } from './matchmaker';
import { MODES, type ModeId } from './modes';
import { cryptoRng, pick, shuffle, type Rng } from './rng';
import { conceptPoints, MAX_POINTS, scoreGuess, tierOf, type Score, type Tier } from './scoring';
import { forget, load, save } from './store';
import type { CategoryId, Dataset, GameObject } from './types';
import { waterCubeEdge } from './units';

export interface SizeRound {
  kind: 'size' | 'mass';
  reference: string;
  target: string;
  /** starting guess in metres (for mass: edge of the water cube) */
  start: number;
  why?: string;
  /** locked-in guess in metres (or cube edge) */
  guess?: number;
  score?: Score;
}
export interface ConceptRound {
  kind: 'concept';
  concept: string;
  /** the order in which the answers are shown */
  order: number[];
  choice?: number;
  points?: number;
}
export type Round = SizeRound | ConceptRound;

export interface Session {
  mode: ModeId;
  categories: CategoryId[];
  /** rounds in this game, null = endless */
  length: number | null;
  rounds: Round[];
  gaps: Gap[];
  /** set when no unseen comparison is left */
  exhausted?: 'session' | 'history';
  finished: boolean;
}

const KEY = 'session:v1';
export const roundDone = (r: Round | undefined): boolean => !!r && (r.kind === 'concept' ? r.choice !== undefined : r.guess !== undefined);
export const roundPoints = (r: Round): number => (r.kind === 'concept' ? (r.points ?? 0) : (r.score?.points ?? 0));
export const totalPoints = (s: Session): number => s.rounds.reduce((n, r) => n + roundPoints(r), 0);
export const doneRounds = (s: Session): Round[] => s.rounds.filter(roundDone);

/** Size used on the stage: metres, or the edge of an equally heavy cube of water. */
export const stageSize = (o: GameObject, kind: 'size' | 'mass'): number => (kind === 'mass' ? waterCubeEdge(o.kg ?? 1) : o.meters);

export class Game {
  constructor(
    readonly data: Dataset,
    readonly history: History = History.load(),
    readonly rng: Rng = cryptoRng,
  ) {}

  /** Every object this mode may use. */
  pool(mode: ModeId, categories: readonly CategoryId[]): GameObject[] {
    const m = MODES[mode];
    return this.data.objects.filter((o) => (m.quantity !== 'mass' || o.kg !== undefined) && (!categories.length || categories.includes(o.category)));
  }

  start(mode: ModeId, opts: { categories?: CategoryId[]; length?: number | null } = {}): Session {
    const m = MODES[mode];
    const length = opts.length === undefined ? m.rounds : opts.length;
    const s: Session = { mode, categories: opts.categories ?? [], length, rounds: [], gaps: m.gap ? [] : planGaps(length ?? 8, this.rng), finished: false };
    return this.deal(s);
  }

  /** Adds the next round, or marks the session as exhausted. */
  deal(prev: Session): Session {
    const s: Session = { ...prev, rounds: [...prev.rounds], gaps: [...prev.gaps] };
    const n = s.rounds.length;
    const m = MODES[s.mode];
    if (s.length !== null && n >= s.length) return this.finish(s);

    const concept = this.conceptFor(s, n);
    if (concept) {
      s.rounds.push({ kind: 'concept', concept, order: shuffle(this.rng, [0, 1, 2, 3]) });
      this.history.addConcept(concept);
      this.persist(s);
      return s;
    }

    const used = new Set<string>();
    const recent: string[] = [];
    for (const r of s.rounds) if (r.kind !== 'concept') for (const id of [r.reference, r.target]) { used.add(id); const o = this.data.byId.get(id); if (o) recent.push(o.category); }
    while (!m.gap && s.gaps.length <= n) s.gaps.push(nextGap(s.gaps, this.rng));
    const kind = m.quantity;
    const curated = s.mode === 'challenge' && this.rng() < 0.7 ? this.data.surprises : undefined;
    const match = findMatch({ pool: this.pool(s.mode, s.categories), used, history: this.history, rng: this.rng, gap: m.gap ?? s.gaps[n], bounds: m.bounds, recent: recent.slice(-4), sizeOf: (o) => stageSize(o, kind), curated, known: n === 0 ? 6 : 4 });
    if (!match.ok) {
      s.exhausted = match.reason;
      this.persist(s);
      return s;
    }
    const { reference, target, why } = match.pair;
    this.history.addPair(reference.id, target.id);
    const spread = kind === 'mass' ? 1 : reach(target.art, target.id, target.dimension) / reach(reference.art, reference.id, reference.dimension);
    s.rounds.push({ kind, reference: reference.id, target: target.id, why, start: startingGuess(stageSize(reference, kind), stageSize(target, kind), this.rng, spread) });
    this.persist(s);
    return s;
  }

  private conceptFor(s: Session, n: number): string | undefined {
    if (s.categories.length || !this.data.concepts.length) return undefined;
    const used = new Set(s.rounds.flatMap((r) => (r.kind === 'concept' ? [r.concept] : [])));
    const every = s.mode === 'challenge' ? 5 : s.mode === 'endless' ? 12 : 0;
    if (!every || n % every !== (every === 5 ? 2 : 7)) return undefined;
    const free = this.data.concepts.filter((c) => !used.has(c.id));
    const fresh = free.filter((c) => !this.history.hasConcept(c.id));
    // Trick questions stop once all were seen: they must not repeat either.
    return fresh.length ? pick(this.rng, fresh).id : undefined;
  }

  submit(prev: Session, guess: number): Session {
    const i = prev.rounds.length - 1;
    const r = prev.rounds[i];
    if (!r || r.kind === 'concept' || r.guess !== undefined) return prev;
    const ref = this.data.byId.get(r.reference);
    const target = this.data.byId.get(r.target);
    if (!ref || !target) return prev;
    const score = scoreGuess(guess, stageSize(target, r.kind), stageSize(ref, r.kind));
    const s = { ...prev, rounds: prev.rounds.with(i, { ...r, guess, score }) };
    this.persist(s);
    return s;
  }

  answer(prev: Session, choice: number): Session {
    const i = prev.rounds.length - 1;
    const r = prev.rounds[i];
    if (!r || r.kind !== 'concept' || r.choice !== undefined) return prev;
    const c = this.data.concepts.find((x) => x.id === r.concept);
    const s = { ...prev, rounds: prev.rounds.with(i, { ...r, choice, points: conceptPoints(c?.answer === choice) }) };
    this.persist(s);
    return s;
  }

  finish(prev: Session): Session {
    const s = { ...prev, rounds: prev.rounds.filter(roundDone), finished: true };
    forget(KEY);
    return s;
  }

  persist(s: Session): void {
    save(KEY, s);
  }
  static discard(): void {
    forget(KEY);
  }

  /** A game that was interrupted by closing or reloading the page. */
  resume(): Session | null {
    const s = load<Session | null>(KEY, null);
    if (!s || s.finished || !Array.isArray(s.rounds) || !s.rounds.length || !(s.mode in MODES)) return null;
    const known = s.rounds.every((r) => (r.kind === 'concept' ? this.data.concepts.some((c) => c.id === r.concept) : this.data.byId.has(r.reference) && this.data.byId.has(r.target)));
    return known ? s : null;
  }
}

export interface Summary {
  points: number;
  max: number;
  /** share of the possible points, 0–100 */
  percent: number;
  correct: number;
  close: number;
  best?: { round: Round; index: number };
  tiers: Record<Tier, number>;
}

export function summarize(s: Session): Summary {
  const done = doneRounds(s);
  const tiers: Record<Tier, number> = { bullseye: 0, great: 0, close: 0, rough: 0, off: 0 };
  let best: Summary['best'];
  done.forEach((round, index) => {
    const p = roundPoints(round);
    tiers[round.kind === 'concept' ? (p ? 'bullseye' : 'off') : (round.score?.tier ?? tierOf(0))]++;
    if (!best || p > roundPoints(best.round)) best = { round, index };
  });
  const points = totalPoints(s);
  const max = done.length * MAX_POINTS;
  return { points, max, percent: max ? Math.round((points / max) * 100) : 0, correct: tiers.bullseye + tiers.great, close: tiers.close, best, tiers };
}
