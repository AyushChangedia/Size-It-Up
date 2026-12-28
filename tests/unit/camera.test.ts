import { describe, expect, it } from 'vitest';
import { measuredSpan, reach, resolveArt } from '../../src/art';
import { extent, frame, gridSteps, scaleBar, type Body, type Stage } from '../../src/engine/camera';
import { startingGuess } from '../../src/engine/matchmaker';
import { seededRng } from '../../src/engine/rng';
import type { GameObject } from '../../src/engine/types';
import { data, obj, setup } from './helpers';

setup();

describe('the camera', () => {
  const body = (o: GameObject): Body => { const art = resolveArt(o.art, o.id); return { art, span: measuredSpan(art, o.art, o.dimension) }; };
  const stages: Stage[] = [{ w: 390, h: 420, top: 40, bottom: 56, side: 16 }, { w: 1280, h: 560, top: 48, bottom: 64, side: 40 }, { w: 720, h: 260, top: 20, bottom: 44, side: 20 }];

  it('keeps both objects on the board at every size, in every pairing', () => {
    const rng = seededRng(99);
    for (let i = 0; i < 1500; i++) {
      const [a, b] = [data.objects[Math.floor(rng() * data.objects.length)], data.objects[Math.floor(rng() * data.objects.length)]];
      const [ref, target] = [body(a), body(b)];
      const start = startingGuess(a.meters, b.meters, rng, reach(b.art, b.id, b.dimension) / reach(a.art, a.id, a.dimension));
      for (const st of stages) for (const g of [start, b.meters, a.meters * 1e-9, a.meters * 1e9]) {
        const v = frame(st, ref, a.meters, target, g, start);
        const r = extent(ref, a.meters);
        const t = extent(target, g);
        const where = `${a.id} / ${b.id} at ${g}`;
        expect(v.refX, where).toBeGreaterThanOrEqual(st.side - 1);
        expect(v.targetX + t.w * v.scale, where).toBeLessThanOrEqual(st.w - st.side + 1);
        expect(v.refX + r.w * v.scale, where).toBeLessThan(v.targetX + 1);
        expect(Math.max(r.h, t.h) * v.scale, where).toBeLessThanOrEqual(st.h - st.top - st.bottom + 1);
        expect(Math.max(r.w, r.h, t.w, t.h) * v.scale, where).toBeGreaterThan(40);
        // However odd the pair, a round starts with two shapes that are easy to see.
        if (g === start) expect(Math.min(Math.max(r.w, r.h), Math.max(t.w, t.h)) * v.scale, where).toBeGreaterThan(24);
      }
    }
  });

  it('draws both objects at one common scale', () => {
    for (const [x, y] of [['blue-whale', 'riding-horse'], ['eiffel-tower', 'burj-khalifa'], ['earth', 'the-sun'], ['house-mouse', 'teaspoon']]) {
      const [a, b] = [obj(x), obj(y)];
      const v = frame(stages[1], body(a), a.meters, body(b), b.meters, a.meters);
      const px = (o: GameObject) => { const c = body(o); const e = extent(c, o.meters); const along = c.span[0] === 'x' ? e.w : e.h; return along * Math.abs(c.span[2] - c.span[1]) * v.scale; };
      expect(px(a) / px(b)).toBeCloseTo(a.meters / b.meters, 6);
    }
  });

  it('offers grid lines and a scale bar at any zoom', () => {
    for (let n = -30; n < 20; n++) {
      const scale = 3.7 * 10 ** n;
      expect(gridSteps(scale).every((g) => g.step >= 8.9 && g.alpha >= 0 && g.alpha <= 1)).toBe(true);
      const bar = scaleBar(scale);
      expect(bar.px).toBeGreaterThan(40);
      expect(bar.px).toBeLessThanOrEqual(110.001);
    }
  });
});
