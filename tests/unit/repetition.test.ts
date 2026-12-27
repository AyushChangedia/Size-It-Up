import { describe, expect, it } from 'vitest';
import { History } from '../../src/engine/history';
import { MODE_LIST } from '../../src/engine/modes';
import { seededRng } from '../../src/engine/rng';
import { Game } from '../../src/engine/session';
import { data, obj, objectsOf, pairsOf, play, setup, size, store } from './helpers';

setup();

describe('no repetition', () => {
  it('never shows an object twice in one game, in any mode', () => {
    for (const { id } of MODE_LIST) for (let seed = 1; seed <= 6; seed++) {
      const s = play(new Game(data, new History(), seededRng(seed)), id, { length: 20, categories: id === 'category' ? ['animals', 'space'] : [] });
      const shown = objectsOf(s);
      expect(s.finished, id).toBe(true);
      expect(s.rounds.length, id).toBe(20);
      expect(new Set(shown).size, id).toBe(shown.length);
    }
  });

  it('never shows the same comparison again in later games', () => {
    const history = new History();
    const seen = new Set<string>();
    for (let i = 0; i < 120; i++) {
      const s = play(new Game(data, history, seededRng(i)), i % 3 ? 'classic' : 'challenge');
      for (const key of pairsOf(s)) {
        expect(seen.has(key)).toBe(false);
        seen.add(key);
      }
    }
    expect(history.pairCount).toBe(seen.size);
  });

  it('prefers things that were never seen, so a tour of the collection rarely meets old friends', () => {
    const history = new History();
    const shown: string[] = [];
    for (let i = 0; i < 100; i++) shown.push(...objectsOf(play(new Game(data, history, seededRng(1000 + i)), 'classic')));
    expect(shown.length).toBe(1000);
    expect(new Set(shown).size).toBeGreaterThan(930);
  });

  it('runs an endless game for 300 rounds without a repeat, trick questions included', () => {
    const s = play(new Game(data, new History(), seededRng(5)), 'endless', {}, 300);
    const shown = objectsOf(s);
    const tricks = s.rounds.flatMap((r) => (r.kind === 'concept' ? [r.concept] : []));
    expect(s.rounds.length).toBe(300);
    expect(new Set(shown).size).toBe(shown.length);
    expect(tricks.length).toBeGreaterThan(15);
    expect(new Set(tricks).size).toBe(tricks.length);
  });

  it('remembers across page loads and forgets only on request', () => {
    const s = play(new Game(data, History.load(), seededRng(3)), 'classic');
    const r = size(s.rounds[0]);
    const again = History.load();
    expect(again.hasPair(r.reference, r.target)).toBe(true);
    expect(again.hasPair(r.target, r.reference)).toBe(true);
    expect(again.pairCount).toBe(5);
    expect(again.objectCount).toBe(10);
    again.reset();
    expect(History.load().pairCount).toBe(0);
  });

  it('survives damaged storage', () => {
    store.set('vastly:history:v1', '{broken');
    expect(History.load().pairCount).toBe(0);
    store.set('vastly:history:v1', '{"pairs":7}');
    expect(History.load().pairCount).toBe(0);
    store.set('vastly:session:v1', '{"mode":"nonsense","rounds":[{}]}');
    expect(new Game(data).resume()).toBeNull();
  });

  it('says so when every object of a small collection was used in this game', () => {
    const few = { ...data, objects: data.objects.filter((o) => o.category === 'human').slice(0, 9) };
    const s = play(new Game(few, new History(), seededRng(1)), 'category', { categories: ['human'], length: 20 });
    expect(s.exhausted).toBe('session');
    expect(s.rounds.length).toBe(4);
  });

  it('says so when every comparison of a small collection was seen, and works again after a reset', () => {
    const few = { ...data, objects: ['blue-whale', 'house-mouse', 'eiffel-tower', 'the-moon'].map(obj) };
    const history = new History();
    let rounds = 0;
    for (let i = 0; i < 12; i++) {
      const s = play(new Game(few, history, seededRng(i)), 'classic');
      rounds += s.rounds.length;
      if (s.exhausted === 'history') break;
    }
    expect(rounds).toBe(6);
    expect(new Game(few, history, seededRng(9)).start('classic').exhausted).toBe('history');
    history.reset();
    expect(new Game(few, history, seededRng(9)).start('classic').exhausted).toBeUndefined();
  });
});
