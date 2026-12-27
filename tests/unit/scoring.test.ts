import { describe, expect, it } from 'vitest';
import { scoreGuess, tierOf, tolerance } from '../../src/engine/scoring';

describe('scoreGuess', () => {
  it('gives full marks for a hit and for being within three percent', () => {
    expect(scoreGuess(10, 10, 5).points).toBe(1000);
    expect(scoreGuess(10.29, 10, 5).points).toBe(1000);
    expect(scoreGuess(9.72, 10, 5).points).toBe(1000);
    expect(scoreGuess(10.6, 10, 5).points).toBeLessThan(1000);
  });
  it('judges half and double equally', () => {
    expect(scoreGuess(5, 10, 3).points).toBe(scoreGuess(20, 10, 3).points);
  });
  it('never rises when the guess gets worse', () => {
    let last = 1001;
    for (let f = 1; f < 1e9; f *= 1.07) {
      const p = scoreGuess(10 * f, 10, 4).points;
      expect(p).toBeLessThanOrEqual(last);
      last = p;
    }
    expect(last).toBe(0);
  });
  it('is gentler when the two things are worlds apart', () => {
    expect(scoreGuess(2, 1, 1e12).points).toBeGreaterThan(scoreGuess(2, 1, 1).points);
    expect(tolerance(-9)).toBe(tolerance(9));
  });
  it('stays inside 0 to 1000 for absurd input', () => {
    for (const [g, a, r] of [[1e-30, 1e27, 1], [1e27, 1e-30, 1], [1, 1, 1]]) {
      const s = scoreGuess(g, a, r);
      expect(s.points).toBeGreaterThanOrEqual(0);
      expect(s.points).toBeLessThanOrEqual(1000);
      expect(Number.isFinite(s.accuracy)).toBe(true);
    }
  });
  it('names the result', () => {
    expect([100, 95, 85, 60, 40, 5].map(tierOf)).toEqual(['bullseye', 'bullseye', 'great', 'close', 'rough', 'off']);
  });
});
