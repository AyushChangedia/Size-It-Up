import { beforeAll, beforeEach } from 'vitest';
import { loadData } from '../../src/data/load';
import { History, pairKey } from '../../src/engine/history';
import type { ModeId } from '../../src/engine/modes';
import { Game, stageSize, type Session, type SizeRound } from '../../src/engine/session';
import type { Dataset, GameObject } from '../../src/engine/types';

export let data: Dataset;
/** What the browser would keep in localStorage. */
export const store = new Map<string, string>();

export function setup(): void {
  beforeAll(async () => {
    data = await loadData();
  });
  beforeEach(() => {
    store.clear();
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) } });
    Game.discard();
    new History().reset();
  });
}

export const obj = (id: string): GameObject => data.byId.get(id) as GameObject;
export const last = (s: Session) => s.rounds[s.rounds.length - 1];
export const size = (r: unknown): SizeRound => {
  const x = r as SizeRound;
  if (!x || !('target' in x)) throw new Error('not a size round');
  return x;
};
/** Plays a whole game; `guess` turns the true size into the player's answer. */
export const play = (game: Game, mode: ModeId, opts: Parameters<Game['start']>[1] = {}, stopAt = Infinity, guess = (actual: number) => actual): Session => {
  let s = game.start(mode, opts);
  while (!s.finished && !s.exhausted) {
    const r = last(s);
    if (r.kind === 'concept') s = game.answer(s, data.concepts.find((c) => c.id === r.concept)?.answer ?? 0);
    else s = game.submit(s, guess(stageSize(obj(r.target), r.kind)));
    if (s.rounds.length >= stopAt) return game.finish(s);
    s = game.deal(s);
  }
  return s;
};
export const pairsOf = (s: Session) => s.rounds.flatMap((r) => (r.kind === 'concept' ? [] : [pairKey(r.reference, r.target)]));
export const objectsOf = (s: Session) => s.rounds.flatMap((r) => (r.kind === 'concept' ? [] : [r.reference, r.target]));

