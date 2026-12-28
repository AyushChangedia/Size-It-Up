import { describe, expect, it } from 'vitest';
import { History } from '../../src/engine/history';
import { planGaps, rootOf } from '../../src/engine/matchmaker';
import { seededRng } from '../../src/engine/rng';
import { Game } from '../../src/engine/session';
import { data, obj, objectsOf, pairsOf, play, setup, size } from './helpers';

setup();

describe('variety', () => {
  it('mixes categories, sizes and gaps', () => {
    const history = new History();
    const categories = new Map<string, number>();
    const gaps: number[] = [];
    const sizes: number[] = [];
    for (let i = 0; i < 80; i++) for (const r of play(new Game(data, history, seededRng(77 + i)), 'classic').rounds) {
      const [a, b] = [obj(size(r).reference), obj(size(r).target)];
      gaps.push(Math.abs(Math.log10(a.meters / b.meters)));
      for (const o of [a, b]) { sizes.push(Math.log10(o.meters)); categories.set(o.category, (categories.get(o.category) ?? 0) + 1); }
    }
    expect(categories.size).toBe(12);
    for (const [c, n] of categories) { expect(n / 800, c).toBeGreaterThan(0.03); expect(n / 800, c).toBeLessThan(0.2); }
    expect(gaps.filter((g) => g < 0.6).length / 400).toBeGreaterThan(0.25);
    expect(gaps.filter((g) => g > 1.5).length / 400).toBeGreaterThan(0.2);
    expect(Math.min(...sizes)).toBeLessThan(-6);
    expect(Math.max(...sizes)).toBeGreaterThan(9);
  });

  it('gives different games every time', () => {
    const games = new Set<string>();
    for (let i = 0; i < 40; i++) games.add(pairsOf(play(new Game(data, new History()), 'classic')).join());
    expect(games.size).toBe(40);
  });

  it('plans near and far comparisons for every classic game', () => {
    for (let i = 0; i < 60; i++) {
      const plan = planGaps(5, seededRng(i));
      expect(plan).toHaveLength(5);
      expect(plan.filter((g) => g === 'close')).toHaveLength(2);
      expect(plan[0]).not.toBe('vast');
    }
  });

  it('does not bring back the same thing under a second name in one game', () => {
    const history = new History();
    for (let i = 0; i < 150; i++) {
      const roots = objectsOf(play(new Game(data, history, seededRng(900 + i)), 'classic')).map((id) => rootOf(obj(id).name));
      expect(new Set(roots).size, roots.join()).toBe(roots.length);
    }
    const long = objectsOf(play(new Game(data, history, seededRng(5)), 'endless', {}, 60)).map((id) => rootOf(obj(id).name));
    expect(new Set(long).size).toBe(long.length);
  });

  it('keeps look-alikes of one family apart', () => {
    const history = new History();
    for (let i = 0; i < 100; i++) for (const r of play(new Game(data, history, seededRng(i)), 'classic').rounds) expect(obj(size(r).reference).group).not.toBe(obj(size(r).target).group);
  });
});
