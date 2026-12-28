import { memo, useEffect, useRef } from 'react';
import { hang, type Subject } from '../art/gallery';

/** A thing in its natural colours. It is painted once it comes near the visible part of the page. */
export const Picture = memo(function Picture({ of, className = '', title }: { of: Subject; className?: string; title?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => (ref.current ? hang(ref.current, of) : undefined), [of]);
  return <canvas ref={ref} width={1} height={1} className={`picture ${className}`} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title} />;
});
