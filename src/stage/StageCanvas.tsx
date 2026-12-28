import { useEffect, useRef } from 'react';
import { onPicture } from '../art/gallery';
import { useValue } from '../lib/value';
import type { Board } from './board';
import { paint, place, type Placed } from './scene';

interface Props {
  board: Board;
  label: string;
  /** spoken value for screen readers */
  valueText: string;
}

/** The playing field: draws the round and turns drags, pinches and scrolling into a new size. */
export function StageCanvas({ board, label, valueText }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const phase = useValue(board.phase);
  const goal = useValue(board.goal);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let w = 0;
    let h = 0;
    let placed: Placed | undefined;

    const draw = () => {
      if (!w || !h) return;
      const scene = board.scene(w, h);
      placed = place(scene);
      board.saturated = placed.view.saturated;
      const waiting = paint(ctx, scene, placed);
      // For tests: where everything is.
      const { reference, target, grip, view, lens } = placed;
      Object.assign(canvas.dataset, { waiting, grip: `${Math.round(grip.x)},${Math.round(grip.y)}`, ground: Math.round(view.ground), lens: Math.round(lens), boxes: JSON.stringify([reference, target].map((b) => [b.x, b.y, b.w, b.h].map((v) => Math.round(v * 10) / 10))) });
    };
    const measure = () => {
      const r = canvas.getBoundingClientRect();
      const ratio = Math.min(3, window.devicePixelRatio || 1);
      w = Math.round(r.width);
      h = Math.round(r.height);
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    };
    const watch = new ResizeObserver(measure);
    watch.observe(canvas);
    const leave = board.loop.add(draw);
    // Labels are drawn on the canvas, so draw again once the typeface has arrived.
    void document.fonts?.ready.then(() => board.loop.wake());
    const unhook = onPicture(() => board.loop.wake());

    // ---- gestures ----
    const fingers = new Map<number, { x: number; y: number }>();
    let travel = { x: 0, y: 0 };
    let pinch = 0;
    let edge: ReturnType<typeof setInterval> | undefined;
    const spread = () => {
      const [a, b] = [...fingers.values()];
      return a && b ? Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)) : 0;
    };
    const release = () => {
      clearInterval(edge);
      edge = undefined;
      board.stop();
    };

    /** Pixels of drag into a change of size. */
    const resize = (dx: number, dy: number, dt: number) => {
      if (!placed) return;
      const upright = placed.target.h > placed.target.w;
      const d = upright ? -dy + dx * 0.4 : dx - dy * 0.4;
      if (!d) return;
      const box = upright ? placed.target.h : placed.target.w;
      if (board.saturated && d > 0) {
        // The shape already fills the board: the view zooms out, faster for quick strokes.
        const quick = Math.min(1, Math.abs(d) / Math.max(1, dt) / 1.6);
        board.nudge(d / (130 - 85 * quick));
      } else {
        const span = Math.max(64, box);
        const quick = box < 26 ? 1 + Math.min(1.6, Math.abs(d) / Math.max(1, dt)) : 1;
        board.nudge(Math.log10(Math.max(0.25, 1 + (d / span) * quick)));
      }
    };

    /** Holding the shape against the edge of the board keeps it growing or shrinking. */
    const holdAtEdge = (x: number, y: number) => {
      const upright = placed ? placed.target.h > placed.target.w : false;
      const along = upright ? -travel.y : travel.x;
      const grow = along > 40 && (upright ? y < 26 : x > w - 26);
      const shrink = along < -40 && (upright ? y > h - 20 : x < 26);
      if (!grow && !shrink) return release();
      edge ??= setInterval(() => board.run(grow ? 0.9 : -0.9), 60);
    };

    let at = 0;
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      board.skip();
      if (board.phase.get() !== 'guess') return;
      canvas.setPointerCapture(e.pointerId);
      board.stop();
      fingers.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
      travel = { x: 0, y: 0 };
      pinch = spread();
      at = e.timeStamp;
      canvas.focus({ preventScroll: true });
    };
    const move = (e: PointerEvent) => {
      const last = fingers.get(e.pointerId);
      if (!last) return;
      const dx = e.offsetX - last.x;
      const dy = e.offsetY - last.y;
      fingers.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
      if (fingers.size > 1) {
        release();
        const now = spread();
        if (pinch) board.nudge(Math.log10(now / pinch) * (board.saturated ? 3 : 1));
        pinch = now;
        return;
      }
      travel = { x: travel.x + dx, y: travel.y + dy };
      resize(dx, dy, e.timeStamp - at);
      at = e.timeStamp;
      holdAtEdge(e.offsetX, e.offsetY);
    };
    const up = (e: PointerEvent) => {
      fingers.delete(e.pointerId);
      pinch = spread();
      if (!fingers.size) release();
    };
    const wheel = (e: WheelEvent) => {
      if (board.phase.get() !== 'guess') return;
      e.preventDefault();
      const lines = e.deltaMode === 1 ? 24 : 1;
      board.stop();
      board.nudge(-(e.deltaY || e.deltaX) * lines * (e.ctrlKey ? 0.006 : 0.0011) * (board.saturated || (placed && placed.target.w < 26) ? 2.4 : 1));
    };

    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', wheel, { passive: false });
    return () => {
      release();
      watch.disconnect();
      unhook();
      leave();
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('wheel', wheel);
    };
  }, [board]);

  return (
    <canvas
      ref={ref}
      className="stage-canvas"
      data-phase={phase}
      tabIndex={phase === 'guess' ? 0 : -1}
      role="slider"
      aria-label={label}
      aria-valuemin={-16}
      aria-valuemax={28}
      aria-valuenow={Math.round(goal * 1000) / 1000}
      aria-valuetext={valueText}
      aria-disabled={phase !== 'guess'}
    />
  );
}
