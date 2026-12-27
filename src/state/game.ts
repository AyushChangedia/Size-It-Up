import { loadData } from '../data/load';
import { MODES, type ModeId } from '../engine/modes';
import { Game, doneRounds, summarize, type Session } from '../engine/session';
import type { CategoryId, Dataset } from '../engine/types';
import { createValue, useValue } from '../lib/value';
import { go } from '../lib/router';
import { sound } from '../lib/sound';
import { recordResult } from './records';
import { settings } from './settings';

interface State {
  data?: Dataset;
  game?: Game;
  /** the game being played or just finished */
  session?: Session;
  /** a stored game that can be continued */
  saved?: Session;
  /** the personal best, once a game has ended */
  record?: { best: number; improved: boolean };
  /** grows whenever the history of seen comparisons changes */
  seen: { pairs: number; objects: number };
  problem?: string;
}

const state = createValue<State>({ seen: { pairs: 0, objects: 0 } });
export const useGame = (): State => useValue(state);
const change = (part: Partial<State>): void => {
  const next = { ...state.get(), ...part };
  if (next.game) next.seen = { pairs: next.game.history.pairCount, objects: next.game.history.objectCount };
  state.set(next);
};

/** Loads the collection once; screens wait for it. */
export async function prepare(): Promise<Game | undefined> {
  const known = state.get().game;
  if (known) return known;
  try {
    const data = await loadData();
    const again = state.get().game;
    if (again) return again;
    const game = new Game(data);
    change({ data, game, saved: game.resume() ?? undefined, problem: undefined });
    return game;
  } catch {
    change({ problem: 'The collection could not be loaded. Check your connection and try again.' });
    return undefined;
  }
}

export async function startGame(mode: ModeId, categories: CategoryId[] = []): Promise<void> {
  const game = await prepare();
  if (!game) return;
  const length = MODES[mode].rounds === null ? null : settings.get().length;
  change({ session: game.start(mode, { categories, length }), saved: undefined, record: undefined });
  go('play');
}

export function continueGame(): void {
  const { saved } = state.get();
  if (!saved) return;
  change({ session: saved, saved: undefined, record: undefined });
  go('play');
}

export function submitGuess(guess: number): void {
  const { game, session } = state.get();
  if (game && session) change({ session: game.submit(session, guess) });
}
export function answerQuestion(choice: number): void {
  const { game, session } = state.get();
  if (game && session) change({ session: game.answer(session, choice) });
}

export function nextRound(): void {
  const { game, session } = state.get();
  if (!game || !session) return;
  const next = game.deal(session);
  if (next.finished) end(next);
  else change({ session: next });
}

/** Stop here and count what has been played. */
export function endGame(): void {
  const { game, session } = state.get();
  if (!game || !session) return;
  if (doneRounds(session).length) end(game.finish(session));
  else {
    Game.discard();
    change({ session: undefined, saved: undefined });
    go('', true);
  }
}
function end(session: Session): void {
  change({ session, saved: undefined, record: recordResult(session) });
  sound.finish(summarize(session).percent);
  go('results', true);
}

/** Back to the start; the game stays saved. */
export function leaveGame(): void {
  const { session } = state.get();
  if (session && !session.finished) change({ session: undefined, saved: session });
  go('');
}
/** The browser's back button skips the buttons, so the state follows the address. */
export function syncWithRoute(name: string): void {
  const { session, saved } = state.get();
  if (name === 'play') {
    if (session && !session.finished) return;
    if (saved) change({ session: saved, saved: undefined });
    else if (state.get().game) go('', true);
  } else if (name === 'results') {
    if (!session?.finished && state.get().game) go('', true);
  } else if (session && !session.finished) change({ session: undefined, saved: session });
}

/** Forget which comparisons were shown. The next ones may repeat. */
export function resetHistory(): void {
  const { game } = state.get();
  if (!game) return;
  game.history.reset();
  change({});
}
/** After a reset, an exhausted game can go on. */
export function resetAndGoOn(): void {
  const { game, session } = state.get();
  if (!game || !session) return;
  game.history.reset();
  change({ session: game.deal({ ...session, exhausted: undefined }) });
}
