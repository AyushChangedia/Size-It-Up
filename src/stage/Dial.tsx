import { useEffect, useRef } from 'react';
import type { System } from '../engine/units';
import type { Board } from './board';
import { COLOR } from './scene';
import { ticks } from './ticks';

interface Props {
  board: Board;
  system: System;
  /** marks without numbers, for games that hide the reading */
  blind: boolean;
}

const LABEL = '520 12px "Mona Sans Variable", system-ui, sans-serif';

/** A ruler that slides under a fixed pointer. Every full mark is ten times the one before. */
export function Dial({ board, system, blind }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const marks = ticks(system, board.kind);
    /** marks with a number, and half the width of that number */
    const labels = new Map<number, number>();
    let w = 0;
    let h = 0;
    /** pixels per power of ten */
    let decade = 132;

    const pin = (x: number, color: string, filled: boolean) => {
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, h - 13);
      ctx.lineTo(x - 5.5, h - 4);
      ctx.lineTo(x + 5.5, h - 4);
      ctx.closePath();
      if (filled) ctx.fill();
      else ctx.stroke();
    };

    const draw = () => {
      if (!w) return;
      const g = board.shown.get();
      const phase = board.phase.get();
      const mid = w / 2;
      const X = (at: number) => mid + (at - g) * decade;
      ctx.clearRect(0, 0, w, h);
      const [from, to] = [g - (mid + 60) / decade, g + (mid + 60) / decade];
      ctx.textAlign = 'center';
      for (const [i, t] of marks.entries()) {
        if (t.at < from) continue;
        if (t.at > to) break;
        const x = X(t.at);
        const fade = Math.max(0, 1 - Math.abs(x - mid) / (mid * 1.04)) ** 0.55;
        const tall = [0, 7, 11, 17][t.weight];
        ctx.fillStyle = t.weight === 3 ? COLOR.chalk : COLOR.ash;
        ctx.globalAlpha = fade * (t.weight === 3 ? 0.95 : 0.5);
        ctx.fillRect(x - 0.6, 0, 1.2, tall);
        const half = labels.get(i);
        if (half !== undefined) {
          // A number leaves as a whole: "10 in" must never read "0 in" at the edge.
          ctx.globalAlpha = fade * 0.9 * Math.max(0, Math.min(1, (Math.min(x, w - x) - half) / 10));
          ctx.font = LABEL;
          ctx.fillText(t.label, x, 34);
        }
      }
      ctx.globalAlpha = 1;

      const actual = X(Math.log10(board.actual));
      const guessed = X(Math.log10(board.guess || 1));
      if (phase !== 'guess') {
        const [a, b] = [Math.min(actual, guessed), Math.max(actual, guessed)];
        ctx.fillStyle = COLOR.guess;
        ctx.globalAlpha = 0.28;
        ctx.fillRect(a, 0, Math.max(1, b - a), 5);
        ctx.globalAlpha = 1;
        pin(guessed, COLOR.guess, false);
      }
      const known = X(Math.log10(board.refSize));
      if (known > -8 && known < w + 8) pin(known, COLOR.chalk, true);
      else {
        // The yardstick is off the ruler: point to it.
        const right = known > mid;
        const x = right ? w - 9 : 9;
        ctx.fillStyle = COLOR.chalk;
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.moveTo(x + (right ? 5 : -5), h - 8.5);
        ctx.lineTo(x - (right ? 3 : -3), h - 13);
        ctx.lineTo(x - (right ? 3 : -3), h - 4);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = COLOR.volt;
      ctx.fillRect(mid - 1.25, 0, 2.5, 21);
      ctx.beginPath();
      ctx.moveTo(mid - 6, 0);
      ctx.lineTo(mid + 6, 0);
      ctx.lineTo(mid, 7);
      ctx.fill();
    };
    const measure = () => {
      const r = canvas.getBoundingClientRect();
      const ratio = Math.min(3, window.devicePixelRatio || 1);
      w = Math.round(r.width);
      h = Math.round(r.height);
      decade = w < 260 ? 84 : w < 320 ? 96 : 132;
      // The same marks keep their numbers wherever the ruler stands.
      labels.clear();
      ctx.font = LABEL;
      let end = -Infinity;
      if (!blind) marks.forEach((t, i) => {
        const half = ctx.measureText(t.label).width / 2;
        if (t.weight !== 3 || t.at * decade - half < end + 16) return;
        labels.set(i, half);
        end = t.at * decade + half;
      });
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    };
    const watch = new ResizeObserver(measure);
    watch.observe(canvas);
    const leave = board.loop.add(draw);
    void document.fonts?.ready.then(measure);

    let finger: { id: number; x: number; t: number; v: number } | undefined;
    const down = (e: PointerEvent) => {
      if (board.phase.get() !== 'guess') return;
      canvas.setPointerCapture(e.pointerId);
      board.stop();
      finger = { id: e.pointerId, x: e.clientX, t: e.timeStamp, v: 0 };
    };
    const move = (e: PointerEvent) => {
      if (finger?.id !== e.pointerId) return;
      const d = (finger.x - e.clientX) / decade;
      const dt = Math.max(1, e.timeStamp - finger.t) / 1000;
      board.nudge(d);
      finger = { id: finger.id, x: e.clientX, t: e.timeStamp, v: finger.v * 0.55 + (d / dt) * 0.45 };
    };
    const up = (e: PointerEvent) => {
      if (finger?.id !== e.pointerId) return;
      const still = e.timeStamp - finger.t > 70;
      if (!still && Math.abs(finger.v) > 0.5) board.run(Math.max(-26, Math.min(26, finger.v * 1.25)), true);
      finger = undefined;
    };
    const wheel = (e: WheelEvent) => {
      if (board.phase.get() !== 'guess') return;
      e.preventDefault();
      board.stop();
      board.nudge(-(e.deltaY || e.deltaX) * (e.deltaMode === 1 ? 24 : 1) * 0.0022);
    };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', wheel, { passive: false });
    return () => {
      watch.disconnect();
      leave();
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('wheel', wheel);
    };
  }, [board, system, blind]);

  return <canvas ref={ref} className="dial-canvas" aria-hidden="true" />;
}
