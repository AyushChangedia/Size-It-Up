import { memo } from 'react';
import type { Art } from './types';

interface Props {
  art: Art;
  /** any CSS colour; defaults to the text colour */
  ink?: string;
  /** colour seen through cut-outs */
  paper?: string;
  className?: string;
  title?: string;
}

/** The same drawing as SVG, for the library, results and buttons. */
export const ArtSvg = memo(function ArtSvg({ art, ink = 'currentColor', paper = 'var(--paper, #141618)', className, title }: Props) {
  return (
    <svg className={className} viewBox={`0 0 ${art.w} ${art.h}`} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title} preserveAspectRatio="xMidYMid meet" overflow="visible">
      {art.s.map((s, i) => {
        switch (s[0]) {
          case 'p':
            return <path key={i} d={s[1]} fill={ink} fillRule={s[2] === 'e' ? 'evenodd' : undefined} opacity={s[3]} />;
          case 'c':
            return <path key={i} d={s[1]} fill={paper} opacity={s[2]} />;
          case 'k':
            return <path key={i} d={s[1]} fill="none" stroke={paper} strokeWidth={s[2]} strokeLinecap="round" strokeLinejoin="round" />;
          case 's':
            return <path key={i} d={s[1]} fill="none" stroke={ink} strokeWidth={s[2]} opacity={s[3]} strokeLinecap="round" strokeLinejoin="round" />;
          case 'g': {
            const [, cx, cy, r, stops] = s;
            const id = `glow-${Math.round(cx)}-${Math.round(r)}-${stops.length}`;
            return (
              <g key={i}>
                <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={r}>
                  {stops.map(([at, a]) => <stop key={at} offset={at} stopColor={ink} stopOpacity={a} />)}
                </radialGradient>
                <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
              </g>
            );
          }
          case 't':
            return <text key={i} x={s[2]} y={s[3]} fontSize={s[4]} fontWeight={700} textAnchor="middle" fill={s[5] === 'ink' ? ink : paper}>{s[1]}</text>;
        }
      })}
    </svg>
  );
});
