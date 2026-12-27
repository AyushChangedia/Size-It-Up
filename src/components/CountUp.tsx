import { useEffect, useRef } from 'react';
import { calm } from '../state/settings';

interface Props {
  value: number;
  /** where to begin; defaults to the number shown before */
  from?: number;
  seconds?: number;
  prefix?: string;
}

/** A number that runs up to its value. */
export function CountUp({ value, from, seconds = 0.7, prefix = '' }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(from ?? value);
  useEffect(() => {
    const write = (n: number) => {
      shown.current = n;
      if (ref.current) ref.current.textContent = `${prefix}${Math.round(n).toLocaleString('en-US')}`;
    };
    const start = shown.current;
    if (start === value || calm()) return write(value);
    let frame = 0;
    let t0 = 0;
    const run = (now: number) => {
      t0 ||= now;
      const t = Math.min(1, (now - t0) / 1000 / seconds);
      write(start + (value - start) * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(run);
    };
    write(start);
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, [value, seconds, prefix]);
  return <span ref={ref} className="count" />;
}
