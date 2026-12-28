import { useEffect, useRef } from 'react';
import { onPicture } from '../art/gallery';
import type { GameObject } from '../engine/types';
import { formatLength, type System } from '../engine/units';
import { sizeText } from '../stage/board';
import { bodyOf, paint } from '../stage/scene';

/** Two objects side by side at their true relative size. */
export function Comparison({ left, right, system }: { left: GameObject; right: GameObject; system: System }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const draw = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      const ratio = Math.min(3, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      paint(ctx, {
        w: width, h: height, reference: bodyOf(left), refSize: left.meters, target: bodyOf(right), size: right.meters, start: right.meters, fill: 1,
        refLabel: sizeText(left, 'size', system), label: sizeText(right, 'size', system), scaleText: (m) => formatLength(m, system, 1).text,
      });
    };
    const watch = new ResizeObserver(draw);
    watch.observe(canvas);
    void document.fonts?.ready.then(draw);
    const unhook = onPicture(draw);
    return () => { watch.disconnect(); unhook(); };
  }, [left, right, system]);
  return <canvas ref={ref} className="comparison" role="img" aria-label={`${left.name} and ${right.name} at the same scale`} />;
}
