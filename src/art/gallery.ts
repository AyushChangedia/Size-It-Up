/**
 * Pictures of things, painted in the background and kept for a while.
 * Workers do the painting where the browser allows it. Otherwise the page paints by itself, in slices short enough to keep everything moving.
 */
import type { Look } from './look';
import { renderSteps, type Picture } from './render';
import type { Art } from './types';

export type { Picture } from './render';

/** What a picture shows: a drawing and what it is made of. */
export interface Subject {
  art: Art;
  look: Look;
}
interface Order {
  key: string;
  subject: Subject;
  /** pixels along the longer side */
  side: number;
  /** 0 comes first */
  rank: number;
  /** an element waits for this picture; without it the picture is for whoever asks next */
  done?: (p: Picture) => void;
}
interface Kept {
  picture: Picture;
  side: number;
  used: number;
}

/** Pictures come in these sizes and are scaled down to fit. The last ones are for long, thin things. */
const SIDES = [240, 340, 480, 680, 960, 1360, 1920, 2700];
/** The largest picture, and all pictures together, in pixels. Those not seen for longest go first. */
const MOST = 1_400_000;
const BUDGET = 20_000_000;

const names = new WeakMap<object, number>();
let count = 0;
const nameOf = (o: object): number => { let n = names.get(o); if (!n) names.set(o, (n = ++count)); return n; };
const keyOf = ({ art, look }: Subject): string => `${nameOf(art)}/${nameOf(look)}`;

const shelves = new Map<string, Kept[]>();
let stored = 0;
let clock = 0;
let orders: Order[] = [];
/** in work or impossible to paint: not to be ordered again */
const taken = new Set<string>();
const viewers = new Set<() => void>();
const slip = (o: { key: string; side: number }): string => `${o.key}@${o.side}`;

/** The size in which a drawing is sharp at this many pixels. Hair-thin things need a larger one to have any colour at all. */
export function sideFor({ w, h }: Art, size: number): number {
  const [long, short] = [Math.max(w, h), Math.min(w, h)];
  const px = Math.max(size, (5 * long) / short);
  return Math.round(Math.min(SIDES.find((s) => s >= px * 0.92) ?? SIDES[SIDES.length - 1], Math.sqrt((MOST * long) / Math.max(short, long * 0.02))));
}
/** The smallest picture that is large enough, or else the largest. */
const pick = (shelf: Kept[] | undefined, side: number): Kept | undefined => {
  const best = shelf?.find((p) => p.side >= side) ?? shelf?.at(-1);
  if (best) best.used = ++clock;
  return best;
};

/** The best picture at hand for something shown at this many pixels. If it is not sharp enough, a better one is ordered. */
export function picture(subject: Subject, px: number): Picture | undefined {
  const key = keyOf(subject);
  const side = sideFor(subject.art, px);
  const best = pick(shelves.get(key), side);
  // While something changes its size, only the size asked for last matters.
  orders = orders.filter((o) => o.done || o.key !== key || o.side === side || (!best && o.rank === 0));
  if (!best || best.side < side) {
    if (!best && side > SIDES[0]) order({ key, subject, side: SIDES[0], rank: 0 });
    order({ key, subject, side, rank: best ? 1 : 0.5 });
  }
  return best?.picture;
}
/** Calls back whenever a new picture is ready. */
export function onPicture(f: () => void): () => void {
  viewers.add(f);
  return () => void viewers.delete(f);
}

function order(o: Order): void {
  if (!o.done && (taken.has(slip(o)) || orders.some((x) => slip(x) === slip(o) && !x.done))) return;
  orders.push(o);
  work();
}
function keep(key: string, side: number, picture: Picture): void {
  const shelf = shelves.get(key) ?? [];
  shelves.set(key, [...shelf, { picture, side, used: ++clock }].sort((a, b) => a.side - b.side));
  stored += picture.image.width * picture.image.height;
  while (stored > BUDGET) {
    let oldest: [string, Kept] | undefined;
    for (const [k, list] of shelves) for (const p of list) if (!oldest || p.used < oldest[1].used) oldest = [k, p];
    if (!oldest || oldest[1].picture === picture) break;
    const [k, { picture: gone }] = oldest;
    const rest = shelves.get(k)!.filter((p) => p !== oldest![1]);
    if (rest.length) shelves.set(k, rest);
    else shelves.delete(k);
    stored -= gone.image.width * gone.image.height;
    if (gone.image instanceof ImageBitmap) gone.image.close();
  }
}

// ---- who paints ----
type Paint = (o: Order) => Promise<Picture>;
interface Hand { paint: Paint; free: boolean }
const hands: Hand[] = [];
let hiring = false;
/** false: this browser leaves the painting to the page */
let help = typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined';
const CREW = Math.max(1, Math.min(3, (globalThis.navigator?.hardwareConcurrency || 2) - 1));

/** Starts a worker. It answers "ready", or cannot be used. */
const hire = (): Promise<Hand | undefined> => new Promise((resolve) => {
  let worker: Worker;
  const give = (h?: Hand) => { clearTimeout(late); if (!h) worker?.terminate(); resolve(h); };
  const late = setTimeout(give, 6000);
  try {
    worker = new Worker(new URL('./painter.ts', import.meta.url), { type: 'module' });
  } catch { return give(); }
  let answer: ((d: Picture | string) => void) | undefined;
  const paint: Paint = ({ subject, side }) => new Promise((ok, no) => {
    answer = (d) => (typeof d === 'string' ? no(new Error(d)) : ok(d));
    worker.postMessage({ ...subject, side });
  });
  worker.onerror = (e) => { e.preventDefault(); if (answer) answer(e.message || 'The painter has stopped'); else give(); };
  worker.onmessage = ({ data }: MessageEvent<Picture | string>) => (data === 'ready' ? give({ paint, free: true }) : data === 'unable' ? give() : answer?.(data));
});

const pause = () => new Promise((next) => setTimeout(next, 0));
/** Without workers: a few milliseconds at a time. */
const byPage: Paint = async ({ subject: { art, look }, side }) => {
  if (art.s.some((s) => s[0] === 't')) await document.fonts?.ready;
  const steps = renderSteps(art, look, Math.min(side, 1000));
  for (let from = performance.now(); ;) {
    const s = steps.next();
    if (s.done) return s.value;
    if (performance.now() - from > 7) { await pause(); from = performance.now(); }
  }
};

/** Gets the painters ready before the first picture is wanted. */
export function openGallery(): void {
  if (hiring || hands.length >= (help ? CREW : 1)) return;
  if (!help) { hands.push({ paint: byPage, free: true }); return work(); }
  hiring = true;
  void hire().then((h) => {
    hiring = false;
    if (h) hands.push(h);
    else help = hands.length > 0;
    if (!hands.length) openGallery();
    work();
  });
}

function work(): void {
  while (orders.length) {
    const hand = hands.find((h) => h.free);
    if (!hand) return openGallery();
    const next = orders.reduce((a, b) => (b.rank < a.rank ? b : a));
    orders = orders.filter((o) => o !== next);
    const { key, side } = next;
    const same = shelves.get(key)?.find((p) => p.side === side);
    if (same) { next.done?.(same.picture); continue; }
    if (taken.has(slip(next))) continue;
    taken.add(slip(next));
    hand.free = false;
    void hand.paint(next).then((p) => {
      taken.delete(slip(next));
      keep(key, side, p);
      next.done?.(p);
      for (const o of orders.filter((x) => slip(x) === slip(next))) o.done?.(p);
      orders = orders.filter((x) => slip(x) !== slip(next));
      for (const f of viewers) f();
    }, (e: unknown) => console.error(e)).finally(() => { hand.free = true; work(); });
  }
}

// ---- pictures on the page ----
let watch: IntersectionObserver | undefined;
const near = new WeakMap<Element, (visible: boolean) => void>();

/** Shows a picture in a canvas element for as long as the element is near the visible part of the page. */
export function hang(el: HTMLCanvasElement, subject: Subject): () => void {
  const { art } = subject;
  const key = keyOf(subject);
  let mine: Order | undefined;
  const withdraw = () => { if (mine) orders = orders.filter((o) => o !== mine); mine = undefined; };
  const show = ({ image, k, pad }: Picture) => {
    mine = undefined;
    // Shown at the size of the element, at least two pixels thick, so that threads and rivers do not vanish.
    const fit = Math.min(1, density() / k);
    const [w, h] = [art.w * k * fit, art.h * k * fit];
    el.width = Math.max(2, Math.round(w));
    el.height = Math.max(2, Math.round(h));
    const c = el.getContext('2d');
    if (!c) return;
    c.imageSmoothingQuality = 'high';
    const [x, y] = [el.width / (art.w * k), el.height / (art.h * k)];
    c.drawImage(image, -pad * x, -pad * y, image.width * x, image.height * y);
    el.dataset.shown = '';
  };
  /** Pixels per drawing unit that the element has room for. */
  const density = () => Math.min(el.clientWidth / art.w, el.clientHeight / art.h) * Math.min(3, window.devicePixelRatio || 1);
  watch ??= new IntersectionObserver((entries) => entries.forEach((e) => near.get(e.target)?.(e.isIntersecting)), { rootMargin: '500px 0px' });
  near.set(el, (visible) => {
    withdraw();
    if (!visible) { el.width = el.height = 1; delete el.dataset.shown; return; }
    const px = density() * Math.max(art.w, art.h);
    const side = Math.min(sideFor(art, SIDES[2]), Math.max(48, Math.ceil(Math.max(px, (5 * Math.max(art.w, art.h)) / Math.min(art.w, art.h)) / 48) * 48));
    const best = pick(shelves.get(key), side);
    if (best && best.side >= side && best.side < side * 3) return show(best.picture);
    mine = { key, subject, side, rank: 2, done: show };
    order(mine);
  });
  watch.observe(el);
  return () => { withdraw(); watch?.unobserve(el); near.delete(el); };
}
