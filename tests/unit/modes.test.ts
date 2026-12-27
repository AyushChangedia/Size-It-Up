import { describe, expect, it } from 'vitest';
import { History } from '../../src/engine/history';
import { findMatch, GAPS, startingGuess } from '../../src/engine/matchmaker';
import { seededRng } from '../../src/engine/rng';
import { Game, roundDone, summarize, totalPoints, type Session } from '../../src/engine/session';
import { data, last, obj, objectsOf, play, setup, size } from './helpers';

setup();

describe('modes', () => {
  it('Extreme Scale always compares at least 100,000-fold differences', () => {
    const history = new History();
    for (let i = 0; i < 40; i++) for (const r of play(new Game(data, history, seededRng(i)), 'extreme').rounds) expect(Math.abs(Math.log10(obj(size(r).reference).meters / obj(size(r).target).meters))).toBeGreaterThanOrEqual(5);
  });

  it('Category stays inside the chosen categories', () => {
    for (let i = 0; i < 30; i++) for (const id of objectsOf(play(new Game(data, new History(), seededRng(i)), 'category', { categories: ['prehistoric', 'vehicles'] }))) expect(['prehistoric', 'vehicles']).toContain(obj(id).category);
  });

  it('Weigh-In only uses things with a published mass', () => {
    for (let i = 0; i < 30; i++) for (const r of play(new Game(data, new History(), seededRng(i)), 'weigh').rounds) {
      expect(r.kind).toBe('mass');
      expect(obj(size(r).target).kg).toBeGreaterThan(0);
    }
  });

  it('Challenge has a trick question and hand-picked or near-equal pairs', () => {
    let picked = 0;
    for (let i = 0; i < 30; i++) {
      const s = play(new Game(data, new History(), seededRng(i)), 'challenge');
      expect(s.rounds.filter((r) => r.kind === 'concept')).toHaveLength(1);
      for (const r of s.rounds) if (r.kind !== 'concept') {
        if (r.why) picked++;
        else expect(Math.abs(Math.log10(obj(r.reference).meters / obj(r.target).meters))).toBeLessThanOrEqual(GAPS.near[1] + 0.5);
      }
    }
    expect(picked).toBeGreaterThan(40);
  });

  it('offers longer games', () => {
    for (const length of [5, 10, 20]) expect(play(new Game(data, new History(), seededRng(length)), 'classic', { length }).rounds).toHaveLength(length);
  });
});

describe('a round', () => {
  it('locks the guess after submitting', () => {
    const game = new Game(data, new History(), seededRng(2));
    const s = game.start('classic');
    const a = game.submit(s, 1);
    const b = game.submit(a, 999);
    expect(b).toBe(a);
    expect(size(last(a)).guess).toBe(1);
    expect(roundDone(last(s))).toBe(false);
    expect(roundDone(last(a))).toBe(true);
  });

  it('starts the shape away from the answer', () => {
    for (let i = 0; i < 500; i++) {
      const rng = seededRng(i);
      const actual = 10 ** (rng() * 40 - 15);
      const reference = 10 ** (rng() * 40 - 15);
      expect(Math.abs(Math.log10(startingGuess(reference, actual, rng) / actual))).toBeGreaterThan(0.16);
    }
  });

  it('adds up points and picks the best round', () => {
    const game = new Game(data, new History(), seededRng(4));
    const perfect = play(game, 'classic');
    expect(totalPoints(perfect)).toBe(5000);
    expect(summarize(perfect)).toMatchObject({ points: 5000, max: 5000, percent: 100, correct: 5, close: 0 });
    const wild = summarize(play(new Game(data, new History(), seededRng(4)), 'classic', {}, Infinity, (x) => x * 1e4));
    expect(wild.points).toBeLessThan(50);
    expect(wild.tiers.off).toBe(5);
    let n = 0;
    const mixed = play(new Game(data, new History(), seededRng(8)), 'classic', {}, Infinity, (x) => (++n === 3 ? x : x * 3));
    expect(summarize(mixed).best?.index).toBe(2);
  });

  it('continues an interrupted game after a reload', () => {
    const s = new Game(data, History.load(), seededRng(6)).start('classic');
    const back = new Game(data, History.load()).resume();
    expect(back).toEqual(s);
    const game = new Game(data, History.load());
    game.finish(game.submit(back as Session, 5));
    expect(game.resume()).toBeNull();
  });

  it('marks trick questions right or wrong', () => {
    const game = new Game(data, new History(), seededRng(11));
    let s = game.start('challenge');
    while (last(s).kind !== 'concept') s = game.deal(game.submit(s, 1));
    const r = last(s) as { concept: string; order: number[] };
    const c = data.concepts.find((x) => x.id === r.concept);
    expect([...r.order].sort()).toEqual([0, 1, 2, 3]);
    const right = game.answer(s, c?.answer as number);
    expect(last(right)).toMatchObject({ points: 1000 });
    expect(last(game.answer(s, ((c?.answer as number) + 1) % 4))).toMatchObject({ points: 0 });
    expect(game.answer(right, 0)).toBe(right);
  });

  it('reports a match request without candidates', () => {
    expect(findMatch({ pool: [obj('the-moon')], used: new Set(), history: new History(), rng: seededRng(1), gap: 'mid' })).toEqual({ ok: false, reason: 'session' });
  });
});
