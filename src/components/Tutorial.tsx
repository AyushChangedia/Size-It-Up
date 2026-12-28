import { useEffect, useRef } from 'react';
import { onPicture } from '../art/gallery';
import type { Dataset } from '../engine/types';
import { formatLength } from '../engine/units';
import { bodyOf, paint, place, COLOR } from '../stage/scene';
import { calm, useSettings } from '../state/settings';
import { sizeText } from '../stage/board';
import { Dialog } from './Dialog';

/** A round played by itself: a giraffe is pulled to its true height next to a person. */
function Demo({ data }: { data: Dataset }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { system } = useSettings();
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    const known = data.byId.get('average-woman');
    const yours = data.byId.get('giraffe');
    if (!canvas || !ctx || !known || !yours) return;
    let w = 0;
    let h = 0;
    let t = 0;
    let last = 0;
    let frame = 0;
    const smooth = (x: number) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };
    const [a, b] = [Math.log10(2.1), Math.log10(yours.meters)];
    const draw = () => {
      if (!w) return;
      const c = calm() ? 3 : t % 5.4;
      const over = a + (b - a) * 1.13;
      const log = c < 2 ? a + (over - a) * smooth((c - 0.6) / 1.4) : over + (b - over) * smooth((c - 2) / 0.8);
      const scene = {
        w, h, reference: bodyOf(known), refSize: known.meters, target: bodyOf(yours), size: 10 ** log, start: yours.meters * 0.9, fill: 1, also: yours.meters * 1.14,
        refLabel: sizeText(known, 'size', system), label: formatLength(10 ** log, system, 2).text, grip: 1,
      };
      const p = place(scene);
      paint(ctx, scene, p);
      // the pointer that drags the corner
      const [x, y] = [p.grip.x + 5, p.grip.y + 4];
      ctx.fillStyle = COLOR.chalk;
      ctx.strokeStyle = COLOR.void;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (const [i, [px, py]] of [[0, 0], [0, 21], [5.4, 16.4], [9.2, 24.6], [13.2, 22.8], [9.6, 14.8], [16.4, 14.4]].entries()) ctx[i ? 'lineTo' : 'moveTo'](x + px, y + py);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };
    const run = (now: number) => {
      t += last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      draw();
      if (!calm()) frame = requestAnimationFrame(run);
    };
    const watch = new ResizeObserver(() => {
      const r = canvas.getBoundingClientRect();
      const ratio = Math.min(3, window.devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    });
    watch.observe(canvas);
    frame = requestAnimationFrame(run);
    const unhook = onPicture(draw);
    return () => { watch.disconnect(); unhook(); cancelAnimationFrame(frame); };
  }, [data, system]);
  return <canvas ref={ref} className="demo" role="img" aria-label="A giraffe is dragged by its corner until its height fits the person next to it" />;
}

export function Tutorial({ data, starting, onClose }: { data?: Dataset; starting: boolean; onClose: (play: boolean) => void }) {
  const { system } = useSettings();
  return (
    <Dialog title="How to play" onClose={() => onClose(false)} className="tutorial">
      {data ? <Demo data={data} /> : <div className="demo" />}
      <ol className="steps">
        <li><strong>One thing has its true size.</strong> Its size is written above it in white. Use it as your yardstick.</li>
        <li><strong>Drag the one in the yellow frame bigger or smaller.</strong> <span className="with-touch">Pinching and the ruler work too.</span><span className="with-mouse">The mouse wheel, the ruler and the arrow keys work too.</span></li>
        <li><strong>Submit your guess.</strong> The closer you are, the more points you get, up to 1,000 a round.</li>
      </ol>
      <p className="note">Things too small to see get a magnifier. On the ruler, each long mark is {system === 'imperial' ? 'about ' : ''}ten times the one before.</p>
      <div className="tutorial-foot"><button type="button" className="main-button" onClick={() => onClose(true)}>{starting ? 'Start playing' : 'Play Classic'}</button></div>
    </Dialog>
  );
}
