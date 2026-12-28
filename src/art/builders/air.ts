/** Aircraft from above, nose to the right, in metres: each with its own wing, engines and tail. */
import { circle, ellipse, poly, through, type Pt } from '../path';
import { measured, type Pen } from '../pen';
import type { Art, Shape } from '../types';

type P = Record<string, any>;
const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);

/** Distance from the centre line, distance of the front edge behind the nose, depth of the wing there. */
type Station = [y: number, front: number, chord: number];
/** Distance from the centre line, front end behind the nose, length and width, diameter of the propeller. */
type Engine = [y: number, front: number, length: number, width: number, prop?: number];

/** The measuring pen, but with distances behind the nose and beside the centre line. */
const above = (l: number, span: number) => {
  const pen = measured(l, span);
  const { u } = pen;
  const at = (d: number, y: number): Pt => pen.at(l - d, span / 2 - y);
  /** Text of the right half "d,y d,y!" … mirrored to a whole outline */
  const M = (text: string) => {
    const words = text.trim().split(/\s+/);
    const other = words.filter((w) => !/,0!?$/.test(w)).reverse().map((w) => w.replace(',', ',-'));
    return through([...words, ...other].join(' '), at);
  };
  const O = (text: string) => through(text, at);
  const N = (text: string) => through(text, at, false);
  const C = (d: number, y: number, r: number) => circle(...at(d, y), r * u);
  const E = (d: number, y: number, a: number, b: number) => ellipse(...at(d, y), a * u, b * u);
  const B = (d: number, y: number, a: number, b: number, r = 0) => pen.B(l - d - a, span / 2 - y - b / 2, a, b, r);
  /** Both halves of a wing in one piece */
  const wing = (st: Station[]) => {
    const edge = (side: number, back: number) => st.map(([y, f, c]): Pt => at(f + back * c, side * y));
    return poly([...edge(1, 0), ...edge(1, 1).reverse(), ...edge(-1, 1), ...edge(-1, 0).reverse()]);
  };
  /** A line along the wing at a share of its depth, from one distance to another */
  const along = (st: Station[], q: number, y0: number, y1: number) => {
    const mid = (y: number): Pt => {
      const i = Math.max(1, st.findIndex((s) => s[0] >= y));
      const [a, b] = [st[i - 1], st[i]];
      const t = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0] || 1)));
      const [f, c] = [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      return at(f + q * c, y);
    };
    const inner = st.filter((s) => s[0] > y0 && s[0] < y1).map((s) => s[0]);
    const pts = [y0, ...inner, y1].map(mid);
    const c = pen.at(0, span / 2)[1];
    return poly(pts, false) + poly(pts.map(([x, y]): Pt => [x, 2 * c - y]), false);
  };
  return { ...pen, l, at, M, O, N, C, E, B, wing, along };
};
type Sky = Omit<Pen, 'at' | 'O' | 'N' | 'C' | 'E' | 'B'> & ReturnType<typeof above>;

interface Craft {
  /** Length and wingspan */
  size: [number, number];
  /** Right half of the body, from the nose to the tail */
  hull: string;
  wing: Station[];
  tail?: Station[];
  jets?: Engine[];
  props?: Engine[];
  /** Fin: from, length, width; `twin` puts one on each end of the tailplane */
  fin?: [number, number, number];
  twin?: boolean;
  /** Colours of wings, tail and engines; 'hull' for the same surface as the body */
  wings?: string;
  tails?: string;
  pods?: string;
  /** Tailplane on top of the fin */
  high?: boolean;
  /** Wing over the body */
  over?: boolean;
  /** Cockpit: airliner windows at this distance behind the nose and half as wide */
  deck?: [number, number];
  under?: (r: Sky) => Shape[];
  more?: (r: Sky) => Shape[];
}

const GREY = 'paint #bfc6cb';
const PALE = 'paint #d3d8db';
const BARE = 'metal #b9bec3';
const GLASS = 'glass #56697a';
/** A clear canopy with its frames */
const canopy = ({ E, N, on, cut }: Sky, d: number, a: number, b: number, frames: number[] = []): Shape[] => [on(E(d, 0, a, b), GLASS), ...frames.map((q) => { const h = b * Math.sqrt(1 - q * q) * 0.96; return cut(N(`${d + q * a},${-h} ${d + q * a},${h}`), b * 0.16, 'dark'); })];
const both = <T,>(f: (side: 1 | -1) => T[]): T[] => [...f(1), ...f(-1)];

const SKY: Record<string, Craft> = {
  a380: {
    size: [72.7, 79.8], hull: '0,0 .7,1.3 2.6,2.5 6,3.35 11,3.57 48,3.57 57,2.7 65,1.4 72.7,.3!', fin: [55.5, 15.5, 1], deck: [2.1, 1.7],
    wing: [[0, 20.4, 18.6], [3.5, 20.8, 18], [8, 24.1, 15.2], [14.8, 29, 11.6], [28, 38.6, 7.2], [38.4, 46.2, 4.4], [39.9, 48.3, 2.6]], tail: [[0, 56.2, 12.4], [2, 57.4, 11.4], [15.2, 67.4, 4.1]],
    jets: [[14.9, 24.2, 7.6, 3.9], [25.7, 32.2, 7.6, 3.9]],
  },
  b747: {
    size: [70.7, 64.4], hull: '0,0 .7,1.2 2.6,2.3 6,3 10,3.25 48,3.25 56,2.5 63,1.4 70.7,.3!', fin: [54.5, 14, .9], deck: [4.4, 1.35], tails: 'paint #2f5fa6',
    wing: [[0, 18.6, 17.4], [3.2, 19.4, 16.4], [12.5, 27.6, 10], [21, 35, 7.4], [30.6, 43.4, 4.2], [32.2, 45.6, 2.8]], tail: [[0, 55.8, 10.4], [1.5, 57.2, 9.2], [11.1, 65.8, 2.9]],
    jets: [[11.7, 22.4, 5.8, 2.7], [21.2, 30.4, 5.8, 2.7]],
    more: ({ M, cut }) => [cut(M('3.4,0 4,1.1 6,1.75 12,1.95 20,1.8 24.5,0'), 0.16)],
  },
  b777: {
    size: [73.9, 64.8], hull: '0,0 .7,1.2 2.6,2.3 6,2.95 10,3.1 53,3.1 60,2.4 67,1.2 73.9,.25!', fin: [57.6, 13, .9], deck: [2, 1.5], tails: 'paint #7a1f3a',
    wing: [[0, 24.4, 16], [3.1, 26, 14.2], [10.4, 31.2, 8.4], [20, 37.8, 5.6], [29.4, 44.4, 2.9], [32.4, 48.6, .6]], tail: [[0, 59.2, 9.4], [1.6, 60.4, 8.2], [10.7, 67.4, 2.8]], jets: [[9.6, 25.6, 7.4, 3.95]],
  },
  b777x: {
    size: [76.7, 71.8], hull: '0,0 .7,1.2 2.6,2.3 6,2.95 10,3.1 56,3.1 63,2.4 70,1.2 76.7,.25!', fin: [60, 13.4, .9], deck: [2, 1.5], tails: 'paint #1f4f9a',
    wing: [[0, 26, 16.6], [3.1, 27.6, 14.8], [10.8, 33, 8.8], [21, 40, 5.8], [32.4, 48, 3], [35.9, 53, .5]], tail: [[0, 61.6, 9.6], [1.6, 62.8, 8.4], [11.7, 70.4, 2.8]], jets: [[10.4, 27, 8, 4.5]],
    more: ({ B, cut }) => both((s) => [cut(B(48, s * 32.3, 3.2, 0.02), 0.22, 'dark')]),
  },
  b787: {
    size: [62.8, 60.1], hull: '0,0 .9,1.3 3,2.3 6.5,2.8 10,2.89 45,2.89 52,2.2 58,1.1 62.8,.25!', fin: [49.6, 11, .8], deck: [2, 1.5], tails: 'paint #1f6f9a',
    wing: [[0, 19.6, 14.2], [2.9, 21, 12.6], [9.7, 25.9, 7.5], [18, 31.8, 5], [26.4, 37.9, 2.7], [28.8, 40.8, 1.5], [30.05, 43.4, .4]], tail: [[0, 50.6, 8], [1.4, 51.7, 7], [9.9, 58.4, 2.4]], jets: [[9.8, 20.9, 6.4, 3.5]],
  },
  b737: {
    size: [39.5, 35.8], hull: '0,0 .5,.8 1.8,1.45 4,1.8 6,1.88 27.5,1.88 32,1.4 36,.75 39.5,.2!', fin: [30.4, 7.6, .55], deck: [1.5, 1], tails: 'paint #d8602f',
    wing: [[0, 12.4, 9.4], [1.9, 14, 7.6], [5.8, 16.4, 4.5], [11, 19.1, 3], [16.9, 22.2, 1.6], [17.9, 23.4, .9]], tail: [[0, 32.2, 4.8], [.9, 32.9, 4.2], [7.2, 36.8, 1.4]], jets: [[4.85, 12.4, 4.4, 2.1]],
  },
  a320: {
    size: [37.6, 35.8], hull: '0,0 .6,.95 2,1.6 4,1.9 6,1.98 25.5,1.98 30,1.5 34,.8 37.6,.2!', fin: [28.8, 7.2, .55], deck: [1.5, 1.05], tails: 'paint #c8323a',
    wing: [[0, 11.4, 8], [2, 12.5, 6.7], [6.4, 14.9, 4], [12, 17.8, 2.7], [17, 20.4, 1.6], [17.9, 21.4, .9]], tail: [[0, 30.2, 4.6], [.9, 30.8, 4], [6.2, 34.2, 1.4]], jets: [[5.75, 10.9, 4.7, 2.2]],
  },
  a350: {
    size: [66.8, 64.8], hull: '0,0 .9,1.35 3,2.4 6.5,2.9 10,2.98 48,2.98 55,2.3 61.5,1.1 66.8,.25!', fin: [52.6, 11.8, .85], deck: [2, 1.55], tails: 'paint #2a4fa0',
    wing: [[0, 20.6, 15], [3, 22, 13.2], [10.4, 27.2, 8], [20, 34, 5.2], [28.6, 40, 3], [31, 42.8, 1.8], [32.4, 45.8, .4]], tail: [[0, 54.6, 8.6], [1.5, 55.8, 7.5], [9.4, 62.2, 2.6]], jets: [[10.5, 22.2, 7, 3.9]],
  },
  b707: {
    size: [46.6, 44.4], hull: '0,0 .5,.8 1.8,1.45 4,1.8 6,1.88 34,1.88 39,1.35 43,.7 46.6,.2!', fin: [37, 8.2, .55], deck: [1.5, 1], tails: 'paint #c9a02f', wings: BARE,
    wing: [[0, 12.4, 11.6], [1.9, 14, 9.6], [7.5, 18.2, 5.8], [14, 23.2, 4], [22.2, 29.5, 2.4]], tail: [[0, 37.4, 5.4], [.8, 38, 4.8], [7, 42.8, 2]], jets: [[8.3, 15.2, 4.6, 1.5], [14.3, 20, 4.6, 1.5]],
  },
  e190: {
    size: [36.2, 28.7], hull: '0,0 .5,.7 1.8,1.2 4,1.45 6,1.5 25,1.5 30,1.1 33.4,.55 36.2,.15!', fin: [27.6, 7, .45], deck: [1.4, .8], tails: 'paint #2f7fc0',
    wing: [[0, 11.8, 7], [1.5, 13, 5.7], [5.2, 15.1, 3.4], [9, 17.1, 2.4], [13.6, 19.6, 1.3], [14.35, 20.4, .8]], tail: [[0, 30, 3.9], [.7, 30.4, 3.5], [6, 33.6, 1.5]], jets: [[4.7, 11.6, 3.8, 1.8]],
  },
  beluga: {
    size: [63.1, 60.3], hull: '0,0 .8,1.1 2.6,2 4.6,2.5 7,3.6 11,4.4 36,4.4 46,3.5 55,1.7 63.1,.3!', fin: [47.6, 12.4, .8], deck: [1.9, 1.35], tails: 'paint #2f7fc0', wings: PALE,
    wing: [[0, 20.4, 13], [2.8, 22, 11], [9.6, 26.3, 7.2], [18, 31.6, 5], [28.8, 38.6, 2.8], [30.15, 40.2, 1.8]], tail: [[0, 50, 8], [1.4, 51, 7], [9.7, 57.4, 2.6]], twin: true, jets: [[9.4, 20.6, 5.8, 3.1]],
    more: ({ M, cut }) => [cut(M('4.6,0 5.4,1.9 9,3.6 15,4.1 34,4 45,2.9 52,0'), 0.18), cut(M('3.6,0 3.6,1.6'), 0.02)],
  },
  an225: {
    size: [84, 88.4], hull: '0,0 .8,1.3 3,2.6 7,3.45 11,3.65 60,3.65 68,3 76,1.8 84,.5!', deck: [2.6, 1.8], twin: true, tails: 'paint #2f5fa6', fin: [68, 12.6, 1.1],
    wing: [[0, 21.6, 18], [3.6, 23.6, 15.6], [14, 31, 11.4], [28, 40.4, 7.8], [42, 50, 4.4], [44.2, 52, 3]], tail: [[0, 68, 10.6], [3, 69.4, 9.6], [16, 76.4, 5.8]], jets: [[10.6, 23, 6.6, 2.7], [18.4, 28.4, 6.6, 2.7], [26.4, 33.8, 6.6, 2.7]],
    more: ({ B, on }) => both((s) => [on(B(12, s * 3.2, 56, 0.34), 'paint #2f5fa6')]),
  },
  an124: {
    size: [69.1, 73.3], hull: '0,0 .8,1.3 3,2.6 7,3.45 11,3.65 46,3.65 54,2.9 62,1.5 69.1,.35!', deck: [2.6, 1.8], fin: [54, 12.6, .95], tails: 'paint #2f5fa6',
    wing: [[0, 18.4, 17.4], [3.6, 20.2, 15.2], [13, 26.4, 10.6], [24, 33.6, 7.4], [34.6, 40.6, 4], [36.6, 42.4, 2.8]], tail: [[0, 54.6, 9.8], [1.8, 55.6, 8.8], [12.6, 63.6, 3.4]], jets: [[11.4, 20, 6.4, 2.7], [20, 25.6, 6.4, 2.7]],
  },
  sprucegoose: {
    size: [66.7, 97.8], hull: '0,0 .8,1.2 3,2.4 8,3.4 14,3.8 34,3.6 46,2.6 58,1.3 66.7,.3!', deck: [8.4, 1.7], fin: [48, 17.4, .9],
    wing: [[0, 17.6, 16.4], [4, 18, 15.8], [16, 18.8, 13.6], [30, 19.9, 10.8], [42, 21, 8], [46.6, 21.9, 5.8], [48.4, 23.2, 3.4], [48.9, 24.6, 1]], tail: [[0, 51.6, 11.4], [2, 52, 10.8], [10, 53.6, 8.2], [15.6, 55, 5.4], [17.1, 56.6, 2.4]],
    props: [[8, 13.4, 8.5, 2.5, 5.2], [14.6, 13.8, 8.5, 2.5, 5.2], [21.2, 14.3, 8.5, 2.5, 5.2], [27.8, 14.8, 8.5, 2.5, 5.2]],
    more: ({ B, body }) => both((s) => [body(B(21.4, s * 40, 8, 1.7, 0.8), PALE)]),
  },
  c5: {
    size: [75.3, 67.9], hull: '0,0 .8,1.4 3,2.6 7,3.4 11,3.6 50,3.6 60,2.6 68,1.3 75.3,.3!', deck: [3.4, 1.7], high: true, over: true, fin: [58.6, 13.4, 1], wings: 'paint #858d93', tails: 'paint #858d93',
    wing: [[0, 21.6, 15.6], [3.6, 23, 14], [13, 28, 10], [24, 33.8, 7.2], [32.6, 38.4, 5], [33.95, 39.8, 3.4]], tail: [[0, 65.4, 7.8], [1, 65.8, 7.4], [10.5, 71, 3.2]], jets: [[12.1, 21.6, 7, 2.7], [18.9, 25.2, 7, 2.7]],
  },
  c17: {
    size: [53, 51.8], hull: '0,0 .8,1.5 3,2.7 6,3.3 9,3.43 34,3.43 42,2.4 48,1.2 53,.3!', deck: [3, 1.7], high: true, over: true, fin: [41, 9.6, .9], wings: 'paint #7f878d', tails: 'paint #7f878d',
    wing: [[0, 14.8, 13.4], [3.4, 16, 12], [12, 20.6, 7.8], [24.8, 27.4, 3], [25.9, 28.4, 2]], tail: [[0, 45.4, 6.2], [1, 45.8, 5.9], [9.9, 50.2, 2.6]], jets: [[8.5, 13.2, 6, 2.4], [14.5, 16.4, 6, 2.4]],
    more: ({ B, on }) => both((s) => [on(B(16, s * 3.3, 14, 0.5), 'shade')]),
  },
  c130: {
    size: [29.8, 40.4], hull: '0,0 .4,.75 1.5,1.5 3.2,2.05 5,2.16 17.6,2.16 22,1.6 26,.85 29.8,.2!', deck: [2.6, 1.45], over: true, fin: [19.8, 8, .5], wings: 'paint #6d7563', tails: 'paint #6d7563',
    wing: [[0, 9.8, 5.2], [2.2, 9.9, 5], [10.2, 10.2, 3.9], [19.4, 10.7, 2.7], [20.2, 11.2, 1.7]], tail: [[0, 23.2, 4.9], [1, 23.4, 4.6], [7.4, 24.6, 2.4], [8, 25.2, 1.4]], props: [[4.93, 7.2, 6.6, 1.3, 4.1], [10.16, 7.3, 6.6, 1.3, 4.1]],
  },
  b52: {
    size: [48.5, 56.4], hull: '0,0 .5,.65 2,1.2 5,1.5 34,1.5 41,1.1 46,.7 48.5,.35!', deck: [2.4, 1], fin: [38.4, 8.6, .5], wings: 'paint #5b6267', tails: 'paint #5b6267', pods: 'paint #4a5055',
    wing: [[0, 10.6, 12], [1.5, 11.6, 10.6], [12, 20, 7], [27.4, 32, 3.6], [28.2, 33, 2.4]], tail: [[0, 39.6, 6.4], [.8, 40.2, 5.8], [7.95, 45.8, 2.3]], jets: [[9.2, 13.4, 4.6, 1.35], [10.7, 14.4, 4.6, 1.35], [17.5, 19.8, 4.6, 1.35], [19, 20.9, 4.6, 1.35]],
    more: ({ B, body }) => both((s) => [body(B(26.8, s * 24.4, 7.4, 1, 0.5), 'paint #4a5055')]),
  },
  g650: {
    size: [30.4, 30.4], hull: '0,0 .5,.5 1.8,1 4,1.3 6,1.37 20,1.37 25,.95 28,.5 30.4,.15!', deck: [1.8, .8], high: true, fin: [22.6, 6.4, .5], tails: 'paint #e8eaea', wings: 'paint #dfe3e5',
    wing: [[0, 10.2, 8.8], [1.4, 11.4, 7.4], [5.2, 14.4, 4.3], [14, 21.2, 1.6], [15.2, 22.6, .9]], tail: [[0, 25.6, 3.4], [.4, 25.8, 3.3], [5.3, 29, 1.3]],
    under: ({ B, body }) => both((s) => [body(B(20, s * 2.35, 5.4, 1.75, 0.8), 'paint #d3d8db'), body(B(20, s * 2.35, 0.5, 1.75, 0.2), 'metal'), body(B(21.6, s * 1.4, 2.6, 1), 'paint #d3d8db')]),
    more: ({ B, on, M, cut }) => [on(B(5, 0, 14, 0.02), 'shade'), cut(M('5.4,1.3 20,1.3'), 0.12, 'paint #274a7a')],
  },
  atr72: {
    size: [27.2, 27], hull: '0,0 .5,.7 1.8,1.2 3.6,1.4 5,1.43 18,1.43 22,1 25,.5 27.2,.12!', deck: [1.5, .85], high: true, over: true, fin: [20.6, 5.6, .4], tails: 'paint #2f8a5a',
    wing: [[0, 11.5, 2.6], [4.9, 11.5, 2.6], [12.6, 12, 1.65], [13.5, 12.4, 1]], tail: [[0, 23.8, 2.3], [.4, 23.9, 2.25], [3.65, 24.8, 1.3]], props: [[4.05, 9, 6.4, 1, 3.9]],
  },
  dc3: {
    size: [19.7, 29], hull: '0,0 .3,.55 1.2,1 2.6,1.22 4.5,1.25 11,1.2 15,.75 18,.35 19.7,.1!', deck: [1.8, .85], fin: [15.4, 3.9, .24], wings: BARE, tails: BARE,
    wing: [[0, 4.6, 4.4], [4.3, 4.6, 4.4], [9, 5.9, 3], [13, 7, 1.9], [14.1, 7.5, 1.2], [14.5, 8.1, .4]], tail: [[0, 15, 3.4], [.5, 15.1, 3.3], [3.2, 16.1, 2.1], [3.9, 16.7, 1.2], [4.06, 17.2, .4]], props: [[2.82, 2.7, 4.2, 1.45, 3.5]],
  },
  spirit: {
    size: [8.4, 14], hull: '0,0 .06,.2 .3,.32 .7,.44 1.5,.5 4,.46 6.5,.22 8.4,.04!', over: true, fin: [6.8, 1.5, .08], wings: 'cloth #c3c6c6', tails: 'cloth #c3c6c6',
    wing: [[0, 1.75, 2.13], [6.3, 1.75, 2.13], [6.8, 1.95, 1.7], [7, 2.4, .8]], tail: [[0, 6.6, 1.2], [1.2, 6.65, 1.15], [1.55, 6.9, .7], [1.62, 7.2, .2]],
    under: ({ B, body, bar, N }) => [...range(5).map((i) => body(B(0.34, (i - 2) * 0.24, 0.42, 0.13, 0.04), 'metal #6d7277')), bar(N('.16,-1.3 .16,1.3'), 0.1, 'metal #c9ced2')],
    more: ({ B, M, on, cut }) => [on(B(0, 0, 1.7, 1.1), 'metal #cdd1d4'), cut(M('1.7,0 1.7,.5'), 0.02), ...range(11).map((i) => both((s) => [cut(B(1.8, s * (0.6 + i * 0.58), 2, 0.001), 0.025)])).flat()],
  },
  solar: {
    size: [22.4, 71.9], hull: '1.4,0 1.6,.4 2.6,.75 4.4,.8 6.4,.55 8,.25 14,.16 20,.12 22.4,.06!', over: true, high: true, fin: [18, 4.2, .2], wings: 'screen #1f2f52', tails: 'screen #1f2f52',
    wing: [[0, 3.9, 4.6], [10, 4, 4.4], [24, 4.4, 3.6], [34.4, 4.9, 2.6], [35.95, 5.4, 1.7]], tail: [[0, 18.9, 2.8], [5.4, 19.2, 2.3], [5.9, 19.5, 1.8]], props: [[6.4, 1.8, 4.4, .8, 4], [19.2, 2, 4.2, .8, 4]],
    more: ({ B, N, cut, on, wing }) => [on(wing([[0, 3.9, .7], [10, 4, .7], [24, 4.4, .6], [34.4, 4.9, .5], [35.95, 5.4, .4]]), 'white'), ...range(23).flatMap((i) => both((s) => [cut(B(3.8, s * (1.5 + i * 1.5), 5, 0.001), 0.09, '#0d1526')])), cut(N('6.6,-34 6.2,-18 6.1,0 6.2,18 6.6,34'), 0.08, '#0d1526')],
  },
  cricri: {
    size: [3.9, 4.9], hull: '.5,0 .52,.12 .8,.24 1.3,.33 2,.33 2.7,.2 3.3,.08 3.9,.03!', over: false, high: true, fin: [2.9, .92, .05], tails: 'paint #f0c33a',
    wing: [[0, 1.5, .5], [2.4, 1.5, .48], [2.45, 1.52, .44]], tail: [[0, 3.42, .42], [.74, 3.42, .4], [.77, 3.45, .34]],
    under: ({ B, bar, body, N }) => both((s) => [bar(N(`.9,${s * 0.15} .42,${s * 0.45}`), 0.05, 'metal'), body(B(0.1, s * 0.46, 0.42, 0.17, 0.05), 'metal #3a3e44'), bar(N(`.03,${s * 0.46 - 0.34} .03,${s * 0.46 + 0.34}`), 0.045, 'wood #c79a5a')]),
    more: (r) => [...canopy(r, 1.5, 0.5, 0.25), r.cut(r.N('2.1,0 3.4,0'), 0.05, 'paint #f0c33a')],
  },
  cessna: {
    size: [8.3, 11], hull: '.12,0 .14,.3 .4,.45 1.2,.52 2.2,.56 3.4,.52 5,.32 6.8,.16 8.3,.05!', over: true, fin: [6.2, 2, .1], tails: 'paint #eceeee', wings: 'paint #eceeee',
    wing: [[0, 1.95, 1.63], [2.6, 1.95, 1.63], [5.2, 2.2, 1.15], [5.5, 2.3, .95]], tail: [[0, 6.6, 1.3], [1.6, 6.85, .85], [1.73, 6.95, .65]],
    under: ({ bar, N }) => both((s) => [bar(N(`2.4,${s * 0.4} 2.6,${s * 2.5}`), 0.12, 'metal')]),
    more: ({ B, M, N, on, cut, bar }) => [bar(N('.05,-.95 .05,.95'), 0.1, 'dark'), on(M('1.42,0 1.46,.42! 1.95,.52! 1.95,0'), GLASS), on(M('3.58,0 3.58,.46! 4.2,.4! 4.1,0'), GLASS), cut(M('.5,.38 1.4,.44'), 0.09, 'paint #c8323a'), cut(M('4.4,.38 7.4,.1'), 0.09, 'paint #c8323a'), ...both((s) => [on(B(1.9, s * 5.35, 1.6, 0.34), 'paint #c8323a'), cut(B(3.2, s * 3.9, 0.02, 2.2), 0.03)])],
  },
  cub: {
    size: [6.8, 10.7], hull: '.1,0 .12,.2 .35,.32 1.2,.38 2.6,.4 4,.32 5.6,.14 6.8,.03!', over: true, fin: [5.5, 1.3, .08], wings: 'cloth #e8b51f', tails: 'cloth #e8b51f',
    wing: [[0, 1.45, 1.6], [4.5, 1.45, 1.6], [5, 1.62, 1.28], [5.3, 1.95, .7], [5.36, 2.2, .25]], tail: [[0, 5.6, 1.1], [1, 5.66, 1], [1.35, 5.85, .66], [1.45, 6.1, .24]],
    under: ({ B, body, bar, N }) => [...both((s) => [body(B(0.42, s * 0.42, 0.5, 0.3, 0.06), 'metal #5b6066'), bar(N(`1.8,${s * 0.3} 2,${s * 2.4}`), 0.09, 'cloth #e8b51f')])],
    more: ({ M, N, on, cut, bar }) => [bar(N('.05,-.92 .05,.92'), 0.09, 'wood #a9743f'), on(M('1.02,0 1.06,.32! 1.46,.4! 1.46,0'), GLASS), cut(M('3.1,.34 5.4,.12'), 0.07, '#16171a')],
  },
  ask21: {
    size: [8.35, 17], hull: '0,0 .15,.16 .7,.3 1.6,.36 2.8,.35 3.8,.22 5,.12 7.4,.07 8.35,.03!', high: true, fin: [7, 1.2, .08], wings: 'paint #f0f2f2', tails: 'paint #f0f2f2',
    wing: [[0, 2.8, 1.52], [.35, 2.85, 1.5], [5, 2.94, 1.02], [8.1, 3.1, .6], [8.5, 3.3, .36]], tail: [[0, 7.42, .72], [1.45, 7.56, .46], [1.55, 7.62, .34]],
    more: (r) => [...canopy(r, 1.75, 1.1, 0.27, [-0.1, 0.12]), ...both((s) => [r.on(r.B(2.6, s * 8.2, 1.4, 0.7), 'paint #d8302a')]), r.on(r.B(0, 0, 0.3, 0.6), 'paint #d8302a')],
  },
  u2: {
    size: [19.2, 31.4], hull: '0,0 .5,.18 2,.42 4,.62 4.6,.98! 6,1.05 9,.98 13,.72 17,.5 19.2,.34!', fin: [14.2, 4.6, .22], wings: 'paint #24272c', tails: 'paint #24272c',
    wing: [[0, 6.6, 5], [1, 6.7, 4.7], [8, 7.4, 2.9], [14.8, 8.2, 1.3], [15.7, 8.5, .8]], tail: [[0, 15.8, 2.7], [.6, 15.9, 2.5], [5.3, 17, 1]],
    more: (r) => [...canopy(r, 3.3, 1.1, 0.34, [0]), ...both((s) => [r.body(r.B(5.2, s * 5.6, 7.6, 0.9, 0.42), 'paint #2b2f35')])],
  },
  reaper: {
    size: [11, 20], hull: '0,0 .12,.3 .6,.52 1.6,.58 2.8,.5 5,.46 8,.46 10,.36 10.6,.2!', wings: 'paint #a3aab0', tails: 'paint #a3aab0',
    wing: [[0, 4.35, 1.7], [.5, 4.4, 1.62], [9.6, 4.85, .7], [10, 4.95, .5]], tail: [[0, 8.5, 1.5], [.4, 8.6, 1.4], [2.3, 9.3, .85]],
    under: ({ bar, N }) => [bar(N('10.85,-1.4 10.85,1.4'), 0.13, 'dark'), bar(N('10.4,0 11,0'), 0.2, 'metal')],
    more: ({ B, C, body, on }) => [on(C(1, 0, 0.16), 'dark'), on(B(8.4, 0, 0.9, 0.36, 0.16), 'dark'), ...both((s) => [body(B(4.4, s * 2.2, 1.7, 0.2, 0.08), 'paint #5f666c'), body(B(4.6, s * 3.6, 1.7, 0.2, 0.08), 'paint #5f666c')])],
  },
  globalhawk: {
    size: [14.5, 39.9], hull: '0,0 .15,.36 .8,.68 2,.75 4,.7 7,.7 10,.72 13,.55 14.5,.3!', wings: 'paint #cfd5d8', tails: 'paint #cfd5d8',
    wing: [[0, 5.9, 1.9], [.7, 6, 1.8], [10, 6.8, 1.3], [19.2, 7.6, .8], [19.95, 7.8, .5]], tail: [[0, 11.6, 1.8], [.5, 11.8, 1.7], [3.6, 13.3, .95]],
    more: ({ B, body, on, cut, M }) => [body(B(8.6, 0, 5.2, 1.3, 0.6), 'paint #b3babf'), on(B(8.6, 0, 0.36, 1.1, 0.2), 'dark'), cut(M('.6,0 .9,.5 2.2,.56 3.6,0'), 0.06)],
  },
  bf109: {
    size: [8.95, 9.9], hull: '0,0 .1,.14 .6,.3 .62,.42! 1.4,.48 3,.47 5,.36 7,.2 8.95,.05!', fin: [7.1, 1.7, .08], wings: 'hull', tails: 'paint #6b7565',
    wing: [[0, 2, 2.2], [.5, 2.05, 2.1], [4.2, 2.36, 1.2], [4.7, 2.5, .9], [4.95, 2.8, .4]], tail: [[0, 7.1, 1.1], [1.25, 7.25, .75], [1.5, 7.45, .4]],
    under: ({ bar, N }) => [bar(N('.36,-1.5 .36,1.5'), 0.14, 'dark')],
    more: (r) => [r.on(r.B(0, 0, 0.6, 1), 'paint #26282b'), r.on(r.B(0.62, 0, 0.7, 1.2), 'paint #e0b42a'), ...canopy(r, 4.1, 0.6, 0.25, [-0.35, 0.3])],
  },
  mustang: {
    size: [9.8, 11.3], hull: '0,0 .1,.14 .55,.3 .58,.4! 1.4,.46 3.6,.48 5.6,.44 7.6,.26 9.8,.06!', fin: [7.9, 1.8, .09], wings: BARE, tails: BARE,
    wing: [[0, 2.3, 3.2], [.5, 2.5, 2.9], [1.2, 2.76, 2.5], [5.4, 3.1, 1.32], [5.65, 3.15, 1.24]], tail: [[0, 7.8, 1.3], [1.8, 8.05, .8], [2, 8.15, .62]],
    under: ({ bar, N }) => [bar(N('.34,-1.7 .34,1.7'), 0.16, 'dark')],
    more: (r) => [r.on(r.B(0, 0, 0.56, 1), 'paint #c8323a'), r.on(r.M('.6,0 .6,.3! 3.9,.26! 3.9,0'), 'paint #4a5238'), ...canopy(r, 4.7, 0.85, 0.3, [-0.45]), ...both((s) => [r.cut(r.B(5.3, s * 3.6, 0.02, 2.4), 0.03), r.on(r.B(2.4, s * 2.6, 0.5, 0.1), 'dark')])],
  },
  zero: {
    size: [9.1, 12], hull: '.05,0 .1,.12 .4,.2 .42,.5! .8,.58 1.6,.58 3,.55 5,.42 7,.2 9.1,.03!', fin: [7.1, 1.9, .08], wings: 'paint #a4a98f', tails: 'paint #a4a98f',
    wing: [[0, 2.1, 2.6], [.6, 2.15, 2.5], [4.8, 2.5, 1.5], [5.6, 2.75, 1.05], [5.95, 3.1, .5], [6, 3.3, .15]], tail: [[0, 7.3, 1.2], [1.9, 7.5, .8], [2.2, 7.75, .4]],
    under: ({ bar, N }) => [bar(N('.26,-1.45 .26,1.45'), 0.14, 'metal')],
    more: (r) => [r.on(r.B(0.4, 0, 1.15, 1.3), 'paint #1f2226'), ...canopy(r, 4, 1.05, 0.3, [-0.6, -0.2, 0.2, 0.6]), ...both((s) => [r.on(r.C(3.25, s * 4.1, 0.56), 'paint #c2272d')])],
  },
  b17: {
    size: [22.7, 31.6], hull: '0,0 .25,.45 1.2,.85 3,1.08 5,1.15 12,1.12 16,.8 20,.42 22.7,.18!', fin: [14.6, 7.2, .3], wings: 'paint #5f6243', tails: 'paint #5f6243',
    wing: [[0, 6, 5.9], [1.1, 6.1, 5.7], [8, 7.2, 4.1], [14, 8.2, 2.8], [15.3, 8.7, 2], [15.8, 9.5, .8]], tail: [[0, 17, 3.8], [.6, 17.1, 3.7], [5.2, 18.1, 2.3], [6.3, 18.7, 1.3], [6.55, 19.3, .5]], props: [[3.3, 4.2, 4.4, 1.4, 3.5], [6.6, 4.8, 4.2, 1.4, 3.5]],
    more: (r) => [r.on(r.M('0,0 .25,.45 1.1,.8! 1.1,0'), GLASS), ...canopy(r, 3.9, 0.75, 0.55, [-0.2, 0.3]), r.on(r.C(5.6, 0, 0.48), GLASS), r.cut(r.C(5.6, 0, 0.48), 0.1, 'dark'), r.on(r.B(13, 0, 1.2, 0.7, 0.3), GLASS)],
  },
  b29: {
    size: [30.2, 43.1], hull: '0,0 .25,.6 1,1.1 2.4,1.42 4,1.45 17,1.45 23,1.05 28,.5 30.2,.3!', fin: [21.4, 7.4, .32], wings: BARE, tails: BARE,
    wing: [[0, 9.2, 5.5], [1.4, 9.3, 5.3], [10, 10.2, 3.9], [20, 11.3, 2.5], [21.2, 11.7, 1.7], [21.55, 12.2, .7]], tail: [[0, 24.6, 3.9], [.7, 24.7, 3.8], [5.6, 25.8, 2.2], [6.5, 26.3, 1.2]], props: [[4.6, 5.9, 6.4, 1.7, 5.05], [9.2, 6.4, 6.2, 1.7, 5.05]],
    more: (r) => [r.on(r.M('0,0 .25,.6 1,1.1 2.2,1.36! 2.2,0'), GLASS), ...[-0.72, -0.36, 0, 0.36, 0.72].map((q) => r.cut(r.N(`0,${q * 0.4} 1,${q * 1.1} 2.2,${q * 1.36}`), 0.1, 'metal')), r.cut(r.M('1,0 1,1.06!'), 0.1, 'metal'), r.on(r.C(6.4, 0, 0.55), 'paint #5a6066'), r.on(r.C(17.6, 0, 0.5), 'paint #5a6066'), ...both((s) => [r.cut(r.B(12, s * 14, 0.02, 9), 0.06)])],
  },
  lancaster: {
    size: [21.1, 31.1], hull: '0,0 .3,.5 1.4,.82 3,1 5,1.05 13,.98 17,.65 21.1,.35!', twin: true, fin: [16.9, 3.7, .3], wings: 'hull', tails: 'paint #3f4a34',
    wing: [[0, 5.6, 5.1], [1, 5.6, 5.1], [3.8, 5.6, 5], [14, 6.8, 2.9], [15.1, 7.2, 2.1], [15.55, 7.9, 1]], tail: [[0, 17.4, 2.8], [5, 17.4, 2.6], [5.1, 17.5, 2.4]], props: [[3.75, 2.9, 5.4, 1.15, 3.95], [7.4, 3.2, 5.2, 1.15, 3.95]],
    more: (r) => [r.on(r.M('0,0 .3,.5 1.2,.76! 1.2,0'), GLASS), r.cut(r.M('.6,0 .6,.6!'), 0.08, 'dark'), ...canopy(r, 4.6, 1.2, 0.5, [-0.5, 0, 0.5]), r.on(r.C(12.2, 0, 0.44), GLASS), r.cut(r.C(12.2, 0, 0.44), 0.09, 'dark'), r.on(r.B(20.4, 0, 0.6, 0.6, 0.2), GLASS)],
  },
};

export const aircraft = ({ model = 'b747' }: P): Art => {
  const c = SKY[model];
  const [l, span] = c.size;
  const r = above(l, span) as unknown as Sky;
  const { M, O, N, B, on, cut, body, bar, wing, along } = r;
  const wings = c.wings === 'hull' ? undefined : c.wings ?? GREY;
  const small = c.tails ?? GREY;
  const half = span / 2;
  const flying: Shape[] = [body(wing(c.wing), wings), cut(along(c.wing, 0.74, half * 0.12, half * 0.93), span * 0.0016), cut(along(c.wing, 0.13, half * 0.14, half * 0.96), span * 0.0014), ...[0.36, 0.66].flatMap((q) => both((s) => { const at = c.wing.findIndex((w) => w[0] >= half * q); const [a, b] = [c.wing[at - 1], c.wing[at]]; const t = (half * q - a[0]) / (b[0] - a[0]); const [f, d] = [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; return [cut(N(`${f + d * 0.74},${s * half * q} ${f + d},${s * half * q}`), span * 0.0016)]; }))];
  const tail: Shape[] = c.tail ? [body(wing(c.tail), wings), cut(along(c.tail, 0.68, c.tail[c.tail.length - 1][0] * 0.1, c.tail[c.tail.length - 1][0] * 0.94), span * 0.0014)] : [];
  const [f0, fl, fw] = c.fin ?? [0, 0, 0];
  const blade = (y: number) => O(`${f0},${y}! ${f0 + fl * 0.3},${y + fw * 0.42} ${f0 + fl * 0.6},${y + fw / 2} ${f0 + fl},${y}! ${f0 + fl * 0.6},${y - fw / 2} ${f0 + fl * 0.3},${y - fw * 0.42}`);
  const end = c.tail ? c.tail[c.tail.length - 1][0] - fw * 0.5 : 0;
  const fin: Shape[] = c.fin ? (c.twin && model !== 'beluga' ? both((s) => [body(blade(s * end), small)]) : [body(blade(0), small), ...(c.twin ? both((s) => [body(O(`${f0 + 6},${s * end}! ${f0 + 9},${s * end + 0.3} ${f0 + 13},${s * end}! ${f0 + 9},${s * end - 0.3}`), small)]) : [])]) : [];
  const jets = (c.jets ?? []).flatMap(([y, f, n, w]) => both((s) => [body(B(f, s * y, n, w, w * 0.36), c.pods ?? PALE), on(B(f, s * y, n * 0.09, w), 'metal #e3e7ea'), cut(B(f + n * 0.42, s * y, 0.02, w), span * 0.0014)]));
  const props = (c.props ?? []).flatMap(([y, f, n, w, p]) => both((s) => [bar(N(`${f + 0.02 * n},${s * y - p! / 2} ${f + 0.02 * n},${s * y + p! / 2}`), Math.max(0.05 * p!, span * 0.0032), 'dark'), body(O(`${f - 0.05 * n},${s * y} ${f + 0.05 * n},${s * y + w * 0.32} ${f + 0.12 * n},${s * y + w / 2} ${f + n * 0.5},${s * y + w / 2} ${f + n},${s * y}! ${f + n * 0.5},${s * y - w / 2} ${f + 0.12 * n},${s * y - w / 2} ${f + 0.05 * n},${s * y - w * 0.32}`), model === 'solar' ? 'paint #e8eaea' : wings)]));
  const cockpit: Shape[] = c.deck ? (() => { const [d, w] = c.deck!; const q = w * 0.62; return [on(O(`${d},${-w * 0.5}! ${d - q * 0.28},0! ${d},${w * 0.5}! ${d + q},${w}! ${d + q * 1.5},${w * 0.92}! ${d + q * 0.72},${w * 0.42}! ${d + q * 0.5},0! ${d + q * 0.72},${-w * 0.42}! ${d + q * 1.5},${-w * 0.92}! ${d + q},${-w}!`), 'dark'), cut(N(`${d - q * 0.3},0 ${d + q * 0.52},0`), w * 0.07, 'white')]; })() : [];
  const hull = [body(M(c.hull))];
  const s = [...jets, ...(c.under?.(r) ?? []), ...(c.high ? [] : tail), ...(c.over ? [...props.filter((_, i) => i % 2 === 0), ...hull, ...flying, ...props.filter((_, i) => i % 2 === 1)] : [...flying, ...props, ...hull]), ...cockpit, ...fin, ...(c.high ? tail : []), ...(c.more?.(r) ?? [])];
  return { w: r.W, h: r.H, s, ms: { length: ['x', 0, 1], wingspan: ['y', 0, 1] } };
};

/** A hot-air balloon from the side: coloured gores, skirt, burner and basket. */
export const balloon = (): Art => {
  const [w, h] = [17, 22];
  const { u, at, N, B, G, on, cut, bar, body } = measured(w, h);
  // Half width of the envelope, from its mouth at 4.4 m up to the crown
  const half = (y: number) => { const t = (y - 4.4) / 17.6; return t < 0.02 ? 1.7 : Math.min(8.5, 8.5 * Math.sqrt(Math.max(0, 1 - ((t - 0.6) / (t > 0.6 ? 0.4 : 0.66)) ** 2)) * (t < 0.6 ? 0.94 + 0.1 * t : 1)); };
  const rows = [...range(24).map((i) => 4.4 + (i / 24) * 17.6), 21.6, 21.85, 22];
  const side = (q: number): Pt[] => rows.map((y) => at(8.5 + q * half(y), y));
  const edge = (q: number) => side(q);
  const gores = ['#d8362f', '#f0b429', '#2f7fc0', '#f2efe6', '#2f9a5a', '#e8732c'];
  const cuts = range(9).map((i) => Math.sin(((i / 8) - 0.5) * Math.PI));
  return {
    w: w * u, h: h * u, s: [
      ...[-1.5, -0.5, 0.5, 1.5].map((x) => bar(N(`${8.5 + x},4.5 ${8.5 + x * 0.45},1.3`), 0.06, 'cord')),
      body(poly([...edge(-1), ...edge(1).reverse()])),
      ...range(8).map((i) => on(poly([...edge(cuts[i]), ...edge(cuts[i + 1]).reverse()]), `cloth ${gores[i % 6]}`)),
      ...cuts.slice(1, 8).map((q) => cut(poly(side(q), false), 0.05)),
      body(G([6.9, 4.45], [10.1, 4.45], [9.7, 3.7], [7.3, 3.7]), 'cloth #a52a25'), body(B(8.1, 2.15, 0.8, 0.3, 0.05), 'metal'), bar(N('7.85,1.2 7.85,2.2'), 0.07, 'metal'), bar(N('9.15,1.2 9.15,2.2'), 0.07, 'metal'),
      body(B(7.7, 0, 1.6, 1.25, 0.12), 'thatch #a8783f'), cut(N('7.7,1.12 9.3,1.12'), 0.14, 'leather #5a3a22'), cut(N('7.7,.1 9.3,.1'), 0.14, 'leather #5a3a22'),
    ], ms: { height: ['y', 0, 1] },
  };
};
