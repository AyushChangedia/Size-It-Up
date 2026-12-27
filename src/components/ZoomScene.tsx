import { useEffect, useRef } from 'react';
import { drawArt } from '../art/canvas';
import { extent } from '../engine/camera';
import type { Dataset, GameObject } from '../engine/types';
import { calm, settings } from '../state/settings';
import { sizeText } from '../stage/board';
import { bodyOf, COLOR } from '../stage/scene';

/** Well-known things on the way from an atom to the visible universe. */
const JOURNEY = ['hydrogen-atom', 'width-of-the-dna-double-helix', 'coronavirus-sars-cov-2', 'gut-bacterium-e-coli', 'red-blood-cell', 'human-egg-cell', 'tardigrade', 'black-garden-ant', 'us-penny', 'house-mouse', 'house-cat', 'average-woman', 'giraffe', 'tyrannosaurus-rex', 'blue-whale', 'statue-of-liberty-with-its-pedestal', 'eiffel-tower', 'burj-khalifa', 'mount-everest', 'manhattan', 'sicily', 'italy', 'the-moon', 'earth', 'jupiter', 'the-sun', 'rigel', 'betelgeuse', 'orbit-of-neptune', 'oort-cloud', 'orion-nebula', 'milky-way', 'local-group', 'laniakea', 'observable-universe'];
/** Powers of ten per second. */
const PACE = 0.26;
const FONT = '"Mona Sans Variable", system-ui, sans-serif';

const mixHex = (a: string, b: string, t: number): string => {
  const [x, y] = [a, b].map((c) => Number.parseInt(c.slice(1), 16));
  const at = (s: number) => Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t);
  return `#${((1 << 24) | (at(16) << 16) | (at(8) << 8) | at(0)).toString(16).slice(1)}`;
};

/** An endless zoom through the collection. Everything stands at its true size next to everything else. */
export function ZoomScene({ data }: { data: Dataset }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const stops = JOURNEY.map((id) => data.byId.get(id)).filter((o): o is GameObject => !!o).map((o, i) => {
      const body = bodyOf(o);
      const e = extent(body, o.meters);
      return { o, body, w: e.w, h: e.h, unit: e.perUnit, size: Math.max(e.w, e.h), side: i % 2 ? 1 : -1 };
    });
    let w = 0;
    let h = 0;
    // The view starts where people are and travels outwards first.
    let at = 0.55;
    let dir = 1;
    let last = 0;
    let frame = 0;
    let visible = true;

    const draw = () => {
      const { system } = settings.get();
      const ground = Math.round(h * 0.8);
      const tall = ground * 0.86;
      const scale = tall / 10 ** at;
      const wide = w >= 900;
      const mid = w * (wide ? 0.71 : 0.5);
      ctx.clearRect(0, 0, w, h);
      // grid in real units
      const n0 = Math.ceil(Math.log10(14 / scale));
      for (let n = n0; n < n0 + 3; n++) {
        const step = 10 ** n * scale;
        ctx.strokeStyle = `rgba(214,224,214,${(0.1 * Math.min(1, Math.max(0, (Math.log10(step) - 1.1) / 1.2))).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = mid % step; x < w; x += step) { ctx.moveTo(Math.round(x) + 0.5, 0); ctx.lineTo(Math.round(x) + 0.5, ground); }
        for (let y = ground - step; y > 0; y -= step) { ctx.moveTo(0, Math.round(y) + 0.5); ctx.lineTo(w, Math.round(y) + 0.5); }
        ctx.stroke();
      }
      ctx.fillStyle = COLOR.line;
      ctx.fillRect(0, ground, w, 1.5);

      const reach = Math.min(1, w / tall / 1.5);
      let star = -1;
      let nearest = 9;
      stops.forEach((s, i) => {
        const far = Math.abs(Math.log10((s.size * scale) / (tall * 0.62 * Math.max(0.55, reach))));
        if (far < nearest) { nearest = far; star = i; }
      });
      for (let i = stops.length - 1; i >= 0; i--) {
        const s = stops[i];
        const px = s.size * scale;
        if (px < 2 || px > tall * 5) continue;
        const inner = s.size * 0.09 * scale;
        const x = s.side > 0 ? mid + inner : mid - inner - s.w * scale;
        if (x > w || x + s.w * scale < 0) continue;
        const alpha = Math.min(1, Math.max(0, (5 - px / tall) / 3)) * Math.min(1, (px - 2) / 6);
        const glow = Math.max(0, 1 - Math.abs(Math.log10(px / (tall * 0.62 * Math.max(0.55, reach)))) / 0.42);
        drawArt(ctx, s.body.art, x, ground - s.h * scale, s.unit * scale, { ink: mixHex(COLOR.chalk, COLOR.volt, glow), paper: COLOR.void }, alpha * (0.3 + 0.7 * Math.min(1, glow * 1.6 + (px < tall * 0.5 ? 0.5 : 0))));
      }
      const s = stops[star];
      if (s && nearest < 0.75) {
        const shown = Math.min(1, (0.75 - nearest) / 0.35);
        ctx.globalAlpha = shown;
        ctx.textAlign = 'center';
        ctx.font = `650 16px ${FONT}`;
        const half = Math.max(ctx.measureText(s.o.name).width, 60) / 2 + 14;
        const centre = mid + s.side * (s.size * 0.09 + s.w / 2) * scale;
        const x = Math.min(w - half, Math.max(wide ? w * 0.55 : half, centre));
        ctx.fillStyle = COLOR.volt;
        ctx.fillText(s.o.name, x, ground + 25);
        ctx.font = `450 14px ${FONT}`;
        ctx.fillStyle = COLOR.ash;
        ctx.fillText(sizeText(s.o, 'size', system), x, ground + 45);
        ctx.globalAlpha = 1;
      }
    };
    const run = (now: number) => {
      frame = 0;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
      last = now;
      at += dir * dt * PACE;
      if (at > 27.1) dir = -1;
      if (at < -9.4) dir = 1;
      draw();
      if (visible && !calm()) frame = requestAnimationFrame(run);
    };
    const wake = () => { if (!frame) { last = 0; frame = requestAnimationFrame(run); } };
    const measure = () => {
      const r = canvas.getBoundingClientRect();
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      w = Math.round(r.width);
      h = Math.round(r.height);
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (w && h) draw();
    };
    const size = new ResizeObserver(measure);
    size.observe(canvas);
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); });
    seen.observe(canvas);
    void document.fonts?.ready.then(measure);
    return () => { size.disconnect(); seen.disconnect(); cancelAnimationFrame(frame); };
  }, [data]);
  return <canvas ref={ref} className="zoom-canvas" role="img" aria-label="A slow zoom from atoms to the visible universe, with everything drawn at its true relative size" />;
}
