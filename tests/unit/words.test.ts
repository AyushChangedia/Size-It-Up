import { describe, expect, it } from 'vitest';
import { comparison, verdict } from '../../src/lib/words';
import { data, obj, setup } from './helpers';

setup();

describe('sentences', () => {
  it('compares two things exactly, the larger one first', () => {
    expect(comparison(obj('giraffe'), obj('city-bus'), 'size')).toBe('City bus is 2.4 times as long as Giraffe is tall.');
    expect(comparison(obj('city-bus'), obj('giraffe'), 'size')).toBe('City bus is 2.4 times as long as Giraffe is tall.');
    expect(comparison(obj('burj-khalifa'), obj('eiffel-tower'), 'size')).toBe('Burj Khalifa is 2.5 times as tall as Eiffel Tower.');
    expect(comparison(obj('concordes-wingspan'), obj('blue-whale'), 'size')).toContain('as wide as Blue whale is long.');
    expect(comparison(obj('thickness-of-a-human-hair'), obj('red-blood-cell'), 'size')).toBe('Thickness of a human hair is 10 times as large as Red blood cell.');
    expect(comparison(obj('saturns-rings'), obj('the-moon'), 'size')).toMatch(/^Saturn's rings are 79 times as wide as the Moon\.$/);
    expect(comparison(obj('blue-whale'), obj('house-mouse'), 'mass')).toMatch(/^Blue whale is [\d.]+ million times as heavy as House mouse\.$/);
  });

  it('has a sound sentence for every object', () => {
    const y = obj('giraffe');
    for (const o of data.objects) if (o !== y) expect(comparison(o, y, 'size'), o.name).toMatch(/^\S.* (is|are) (as|twice as|\d+% \w+ than|[\d.,]+( \w+)? times as) .*\.$/);
  });

  it('says how far off a guess is', () => {
    expect(verdict(1.02, 'height')).toBe('Spot on');
    expect(verdict(1.38, 'length')).toBe('38% too long');
    expect(verdict(0.5, 'height')).toBe('2 times too short');
    expect(verdict(1 / 2.4, 'width')).toBe('2.4 times too narrow');
  });
});
