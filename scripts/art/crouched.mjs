// Mice, rabbits, beavers, hedgehogs and other animals that sit low, from the side, facing right, in percent of head and body:
// rump at x = 0, tip of the nose at x = 100, ground at y = 0. Haunch and shoulder are modelled with soft shade, not with lines.
import { as, brush, chance, dot, ell, f, far, k, l, near, patch, range, see, soft, tail, tube } from './pen.mjs';
import { shade } from './upright.mjs';
import { transform } from './path.mjs';
import { along, moved, num, place } from './saurians.mjs';
import { coat, leaf } from './hoofed.mjs';
import { marks, pts, shingles, tufts } from './pawed.mjs';

const here = (u, v) => [u, v];
/** Points written "x,y x,y!" as a list. */
const list = (text) => text.trim().split(/\s+/).map((one) => { const [x, y] = one.replace('!', '').split(',').map(Number); return [x, y, one.endsWith('!')]; });

/** A round ear: foot at x, y, its height, half its width, direction (-90: upright). The hollow opens to the front. */
const cup = ([x, y, h, w, a]) => {
  const z = place(x, y, h, a); const b = w / h; const draw = (rows) => f(moved(z, rows.map(([u, v]) => `${num(u)},${num(v * b)}`).join(' ')));
  return { whole: draw([[-0.1, -0.5], [0.14, -0.9], [0.48, -1.06], [0.82, -0.76], [1, 0], [0.86, 0.72], [0.52, 1.02], [0.18, 0.84], [-0.1, 0.46]]), hollow: draw([[0.06, -0.24], [0.34, -0.7], [0.66, -0.62], [0.88, 0.04], [0.76, 0.6], [0.48, 0.84], [0.2, 0.66], [0.04, 0.24]]), z, b };
};
export const roundEar = (ear, tone = 'ear') => { const { whole, hollow, z, b } = cup(ear); const [, , h, w] = ear; return [as(tone, ...near(whole, 0.35)), patch('earskin', hollow), soft('shade', ...z(0.2, 0.1 * b), h * 0.26, w * 0.5, 0.42), soft('gleam', ...z(0.72, -0.3 * b), h * 0.16, w * 0.3, 0.16), tufts('hairlight', range(7).map((i) => z(0.1 + 0.07 * i, b * (-0.5 - 0.05 * (i % 3)))), w * 0.5, -h * 0.05, 0.16, 0.5)]; };
const longEar = (ear, tone = 'ear') => leaf(here, 1, ear, tone);

/** A foot flat on the ground from heel to toe, h high, with toes and small claws. */
const sole = (x0, x1, h, tone = 'paw', claw = 0.9) => {
  const at = (u, v) => [x0 + u * (x1 - x0), -h * v]; const toe = [0.93, 0.98, 1];
  return [as(tone, f(moved(at, '-0.02,0.3 0.02,0.74 0.18,1 0.44,0.96 0.68,0.74 0.88,0.62 0.985,0.4 1,0.16 0.97,0! 0.03,0!'))), claw ? as('claw', ...toe.map((u, i) => tube([[...at(u - 0.03, 0.34 - i * 0.05), h * 0.12], [...at(u, 0.3 - i * 0.05), h * 0.1], [...at(u, 0.1 - i * 0.03), h * 0.03]].map(([x, y, r], j) => [x + j * claw * 0.6, y, r])))) : [], shade(...[0.7, 0.8, 0.9].map((u) => k(moved(at, `${u - 0.1},0.62 ${u - 0.02},0.44 ${u + 0.03},0.06`), h * 0.07)))];
};
/** Whiskers spread from the upper lip, `len` long, at the angles given (0: forwards, 90: down). */
const feelers = ([x, y], len, angles, w = 0.16) => as('whisker', ...angles.map((a, i) => { const z = place(x - 1.2 * (i % 3), y + 0.5 * ((i * 2) % 3), len * (0.8 + 0.4 * chance(i + len)), a); return see(l(moved(z, `0,0 0.5,${num(-0.05)} 1,${num(0.04)}`), w), 0.75); }));
export const FEELERS = [-24, -10, 4, 18, 32, 158, 172, 186];

/**
 * top: from the rump over back and forehead to the nose; low: from there under chin and belly back to the rump; arc: front edge of the
 * thigh from the loin to the knee; hind: [heel, toe, height] of its foot; arm: tube from the shoulder to the wrist; hand: like hind;
 * step: how far the far feet stand off; ears: [near, far] as [x, y, length, half width, direction]; eye: [x, y, radius].
 */
export const crouch = ({ top, low, arc, hind, arm, hand, step = [7, 7], ears, ear = roundEar, eye: [ex, ey, er], ring, iris, nose, mouth, belly = 0.7, coatline = 3.3, pale = [], tailed = () => [], over = () => [], front = () => [], onto = () => [], hairs = 120, lay = [-3.6, 1.5], feel = [], at = { hb: ['x', 0, 100] }, tone = 'paw' }) => {
  const E = { top: list(top), under: list(low) }; const xy = coat(E); const edge = list(arc); const [sx, sy, sr] = arm[0];
  const strokes = (one, seed) => tufts(one, range(hairs).map((i) => xy(8 + 82 * chance(i + seed), 0.06 + 0.8 * chance(i + seed + 300))), ...lay, 0.15, 0.5);
  return { at, shapes: [
    tailed(E), far(...ears.slice(1).map((one) => (ear === roundEar ? cup(one).whole : longEar(one, 'far')[0])).flat(2).filter((one) => !one.groove && one.kind !== 'k')),
    sole(hind[0] + step[0], hind[1] + step[0], hind[2] * 0.9, 'paw2', 0), sole(hand[0] + step[1], hand[1] + step[1], hand[2] * 0.9, 'paw2', 0), far(tail(arm.map(([x, y, r]) => [x + step[1], y, r * 0.9]))), sole(...hind, tone),
    f(`${top} ${low}`), belly ? brush('fair', E.under.slice(2).map(([x, y]) => [x, y - 1, 8.4]), belly) : [], ...pale.map(([x, y, rx, ry, a = 0.8]) => soft('fair', x, y, rx, ry, a)),
    over(E, xy), ...[['paw2', hind[1] + step[0] + 2], [tone, hind[1] + 0.4]].map(([one, x]) => patch(one, f(`${hind[0] - 3},${-coatline}! ${x},${-coatline}! ${x},1! ${hind[0] - 3},1!`))),
    brush('shade', [[hind[0] + 1, -coatline, 1.3], [hind[1] + step[0] - 2, -coatline, 1.3]], 0.45), shade(...[0.72, 0.83, 0.93].flatMap((u) => [0, step[0]].map((d) => { const x = hind[0] + u * (hind[1] - hind[0]) + d; return k(`${num(x - 1.4)},${num(-coatline * 0.8)} ${num(x - 0.2)},${num(-coatline * 0.5)} ${num(x)},-0.1`, 0.22); }))),
    brush('shade', edge.map(([x, y], i) => [x + 1.6, y, 2.6 + 1.2 * Math.sin((Math.PI * i) / (edge.length - 1))]), 0.24), brush('tint', edge.map(([x, y]) => [x - 7.5, y - 1.6, 6]), 0.2), shade(see(k(pts(edge.slice(1)), 0.28), 0.7)),
    strokes('hairlight', 0), strokes('hairline3', 900),
    front(E, xy), sole(...hand, tone), near(tail(arm), 0.3), ell(sx, sy, sr * 1.24, sr * 1.3), brush('shade', arm.map(([x, y, r]) => [x - r * 0.9, y, r * 0.8]), 0.22), tufts('hairlight', range(8).map((i) => [sx + 5 * (chance(i) - 0.5), sy + 7 * (chance(i + 40) - 0.4)]), -1.6, 3, 0.15, 0.5),
    brush('shade', [[ex - 13, ey + 13, 5], [ex - 8, ey + 16, 5], [ex - 1, ey + 14, 4]], 0.16), ring ? [soft('fair', ex, ey, er * 2.3, er * 2.1, ring), soft('fair', ex, ey, er * 1.9, er * 1.7, ring)] : soft('shade', ex, ey, er * 2.2, er * 2, 0.4),
    as('dark', dot(ex, ey, er, false)), iris ? [patch('hazel', dot(ex, ey, er * 0.86, false)), as('dark', dot(ex + er * 0.06, ey, er * iris, false))] : soft('hazel', ex + er * 0.2, ey + er * 0.4, er * 0.7, er * 0.5, 0.5), as('gleam', dot(ex - er * 0.28, ey - er * 0.36, er * 0.25, false)), shade(see(k(moved(place(ex, ey, er, 0), '-1.5,-0.2 -0.8,-1.15 0.3,-1.3 1.35,-0.5'), er * 0.22), 0.8)),
    patch('nose', f(nose)), shade(k(mouth, 0.34)), ears.length ? ear(ears[0]) : [], onto(E, xy), feel.length ? feelers(...feel) : [],
  ] };
};

/** A thin tail with rings of scales. */
const scaly = (P, n) => [as('paw', ...tail(P)), marks('scaly', (() => { const Q = along(P.map(([x, y]) => [x, y]), 1); return range(n).map((i) => { const j = Math.min(Q.length - 2, Math.round(((i + 0.5) / n) * (Q.length - 1))); const [[x, y], [u, v]] = [Q[j], Q[j + 1]]; const d = Math.hypot(u - x, v - y) || 1; const [a, b] = [(-(v - y) / d) * 2.6, ((u - x) / d) * 2.6]; return tube([[x - a, y - b, 0.16], [x, y, 0.2], [x + a, y + b, 0.16]]); }); })())];
/** A bushy tail along [x, y, r]: long hair standing off to both sides of the bone. */
const bushy = (P, n, out, tone = 'brush') => {
  const line = along(P.map(([x, y]) => [x, y]), 1); const m = line.length - 1; const rAt = (t) => { const i = Math.min(P.length - 2, Math.floor(t * (P.length - 1))); const q = t * (P.length - 1) - i; return P[i][2] + (P[i + 1][2] - P[i][2]) * q; };
  const side = (s) => line.map(([x, y], i) => { const [[a, b], [c, d]] = [line[Math.max(0, i - 1)], line[Math.min(m, i + 1)]]; const z = Math.hypot(c - a, d - b) || 1; const r = rAt(i / m) * 0.9; return [x + s * ((d - b) / z) * r, y - s * ((c - a) / z) * r]; });
  const hair = (i, k0) => { const t = 0.03 + 0.9 * chance(i + k0); const j = Math.round(t * m); const [x, y] = line[j]; const [u, v] = line[Math.min(m, j + 2)]; const d = Math.hypot(u - x, v - y) || 1; const [a, b] = [(u - x) / d, (v - y) / d]; const s = chance(i + k0 + 60) * 2 - 1; const r = rAt(t); const h = 0.75 + 0.5 * chance(i + k0 + 120); return l(`${num(x - b * s * r * 0.4)},${num(y + a * s * r * 0.4)} ${num(x - b * s * r * 0.86 + a * r * 0.5 * h)},${num(y + a * s * r * 0.86 + b * r * 0.5 * h)} ${num(x - b * s * r * 1.04 + a * r * 1.2 * h)},${num(y + a * s * r * 1.04 + b * r * 1.2 * h)}`, 0.34); };
  const below = shingles(side(-1).map(([x, y]) => [x, -y]), out, 4); // mirrored, so that its hair points the same way
  return [as(tone, ...tail(P), shingles(side(1), out, 4), { ...below, segs: transform(below.segs, [1, 0, 0, -1, 0, 0]) }), as('hairlight', ...range(n).map((i) => see(hair(i, 0), 0.5))), as('hairline3', ...range(n).map((i) => see(hair(i, 400), 0.5)))];
};

/** The flat tail of a beaver, seen a little from above, with rows of scales. */
const paddle = (long, wide = 1) => {
  const at = (u, v) => [6 - u * 42 * long, -8 - v * 7.4 * wide + u * 1.4]; const inside = (u) => Math.min(1, 0.52 + u * 1.1) * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.62) / 0.38) ** 2));
  return [as('paddle', f(moved(at, `0,${num(inside(0))} 0.2,${num(inside(0.2))} 0.4,${num(inside(0.4))} 0.62,1 0.82,${num(inside(0.82))} 0.96,${num(inside(0.96))} 1,0 0.96,${num(-inside(0.96))} 0.82,${num(-inside(0.82))} 0.62,-1 0.4,${num(-inside(0.4))} 0.2,${num(-inside(0.2))} 0,${num(-inside(0))}`))),
    marks('scaly', range(17).flatMap((i) => { const u = 0.1 + i * 0.054; const n = 6; return range(n).map((j) => { const v = ((j + 0.5 + (i % 2) / 2) / n) * 2 - 1.08; if (Math.abs(v) > inside(u) * 0.94) return []; const [x, y] = at(u, v); return tube([[x + 0.9, y - 0.95 * wide, 0.1], [x - 0.5, y, 0.17], [x + 0.9, y + 0.95 * wide, 0.1]]); }); })), soft('shade', ...at(0.5, -0.9), 22 * long, 3.4, 0.5)];
};
/** Squirrels: a slender body on long thighs, and a tail of long hair carried in a bow behind. */
const squirrel = (tufted) => crouch({
  top: '0.8,-20 2,-28 7,-36.4 15,-42.6 26,-45.8 38,-45 49,-41.6 58,-39 66,-40 73,-43.4 79.6,-44.6 86,-41.6 92,-36.4 97,-31.4 100,-28', low: '99.8,-26.2 98,-24.6! 93.6,-22.8 88,-21.4 82,-19.6 76,-17 70,-14.4 60,-12.8 50,-12.2 43,-10.8 38,-6.8 31,-4 20,-3.6 10,-5.6 3.4,-12',
  arc: '22,-39 33,-33 39,-23.6 39.4,-14 33,-7', hind: [16, 39, 6.0], arm: [[68, -25, 6.2], [70, -15.6, 4.2], [71.4, -8, 2.7], [72.6, -2.3, 2]], hand: [70.6, 80.6, 2.9], step: [8, 7], ears: tufted ? [[77, -42, 12, 4, -104], [81, -42.6, 11.4, 3.6, -84]] : [[77, -42, 9.6, 4, -108], [81, -42.6, 9, 3.6, -86]], ear: longEar, coatline: 3.7, eye: [87.4, -34, 2.4], ring: 0.95,
  nose: '97.4,-30.6 99.6,-29.2 100.4,-27.6 99.4,-26 97.8,-27', mouth: '98,-24.8 95.4,-24.4 92.6,-25.6', belly: 1, pale: [[92, -23.6, 7, 2.8, 1], [74, -21, 6, 6, 0.8]], hairs: 200, feel: [[96, -26.4], 15, FEELERS],
  tailed: () => bushy([[8, -24, 4.4], [-2, -21, 6], [-12, -22, 8.6], [-21, -30, 10.6], [-25, -43, 11.4], [-24, -57, 11.6], [-17, -70, 11], [-6, -78, 8.6], [4, -80, 4]], 150, 4), onto: () => (tufted ? [[74.1, -53.4], [82.2, -53.6]].map(([x, y], m) => as(m ? 'far' : 'tuft', ...range(13).map((i) => { const a = (i / 12 - 0.5) * 1.5; return l(`${num(x + a * 0.9)},${num(y + 1.6)} ${num(x + a * 1.5 - 0.5)},${num(y - 3.4)} ${num(x + a * 2.6 - 1.4)},${num(y - 7 - 2 * chance(i + m * 20))}`, 0.42); }))) : []),
});

/**
 * An animal with spines: n of them, len long and w thick, in five layers from the ridge of the back to the flank that faces the viewer, each
 * pointing away from `mid` and backwards; edge: x of the last spine in front at height y; bands: from where to where they are dark.
 */
const spiny = ({ spines: { n, len, w, edge, deep, mid, bands }, claws = 1.6, ears, over = () => [], ...rest }) => {
  const E = { top: list(rest.top), under: list(rest.low) }; const xy = coat(E); const m = Math.round(n / 5);
  const layer = (q) => { const all = range(m).map((i) => { const c = i + q * 211; const [x, y] = xy(2 + 69 * ((i + chance(c)) / m), (deep * (q + chance(c + 900))) / 5); const out = Math.atan2(y - mid[1], x - mid[0]); const a = out - (0.24 + 0.5 * (q / 5)) + 0.5 * (chance(c + 300) - 0.5); const r = len * (0.8 + 0.36 * chance(c + 600)) * (1 - 0.07 * q); return { x, y, a, r }; }).filter((o) => o.x < edge(o.y));
    const part = (tone, t0, t1, width, dx = 0) => as(tone, ...all.map(({ x, y, a, r }) => { const p = (t) => `${num(x + dx + Math.cos(a) * r * t)},${num(y + Math.sin(a) * r * t + 0.05 * r * t * t)}!`; return l(`${p(t0)} ${p(t1)}`, width); }));
    return [part('quill2', -0.1, 0.92, w * 1.3, w * 0.9), part('quill', 0, 1, w), part('band', ...bands, w)]; };
  const beast = crouch({ arc: '20,-20 28,-17 32,-12 33,-8 31,-5', ears, step: [9, 8], over, onto: () => range(5).map(layer), ...rest });
  return claws > 2 ? { ...beast, shapes: [...beast.shapes, as('claw', ...[0, 1, 2, 3].map((i) => tube([[rest.hand[1] - 3 + i * 1.1, -2.4 + i * 0.3, 0.75], [rest.hand[1] + claws * 0.6 + i, -1.6 + i * 0.2, 0.6], [rest.hand[1] + claws * 1.3 + i, -0.3, 0.15]])), ...[0, 1, 2].map((i) => tube([[rest.hind[1] + 2 - i, -2.2 + i * 0.3, 0.6], [rest.hind[1] - claws * 0.5 - i, -1.5 + i * 0.2, 0.45], [rest.hind[1] - claws * 1.1 - i, -0.3, 0.12]])))] } : beast;
};

/** One layer of a porcupine's quills, banded black and white, from the rump forward to the middle of the back. */
const quills = (xy, q, long) => {
  const all = range(30).map((i) => { const c = i + q * 97; const t = (i + chance(c)) / 30; const [x, y] = xy(4 + 50 * t, 0.04 + 0.13 * q + 0.1 * chance(c + 400)); const a = -Math.PI + 0.1 + 0.95 * t ** 0.9 - 0.07 * q + 0.26 * (chance(c + 200) - 0.5); return { x, y, a, r: long * (34 + 10 * Math.sin(Math.PI * Math.min(1, 0.25 + t))) * (0.78 + 0.36 * chance(c + 600)) * (1 - 0.08 * q) }; });
  const part = (tone, t0, t1, w) => as(tone, ...all.map(({ x, y, a, r }) => { const p = (t) => `${num(x + Math.cos(a) * r * t)},${num(y + Math.sin(a) * r * t)}!`; return l(`${p(t0)} ${p(t1)}`, w); }));
  return [part('quill2', -0.02, 0.96, 1.5), part('quill', 0, 1, 0.95), part('band', 0.12, 0.3, 0.98), part('band', 0.44, 0.62, 0.98), part('band', 0.76, 0.9, 0.98)];
};

export const crouchedOnes = {
  // ───────── rats and mice ─────────
  // Brown rat: tail a little shorter than the body, small ears, blunt snout.
  rat: crouch({
    top: '0.8,-9 1.6,-16 5,-23.5 11,-30 20,-35 31,-37 43,-36.2 54,-33 63,-30 70,-28.6 76,-28.4 82,-26.6 88,-23 93.6,-18.8 98,-15.6 100,-13.6', low: '99.8,-11.8 98,-10.4! 94,-8.9 89,-7.6 83,-7 77,-7.2 71,-6 62,-4 50,-3.4 36,-3.4 20,-3.2 8,-3.8 2,-6',
    arc: '19,-31 28,-27 34.5,-20 36.5,-12 33,-5.5', hind: [19, 38, 5.1], arm: [[69, -15, 5.4], [71.5, -8.5, 3.4], [73.4, -2.4, 2.1]], hand: [71.4, 79.4, 2.6], ears: [[76.4, -26.6, 9.6, 4.4, -108], [80, -27, 8.6, 3.6, -84]], eye: [87, -20.8, 1.5],
    nose: '97.4,-16 99.4,-14.8 100.4,-13.2 99.4,-11.8 97.8,-12.8', mouth: '98,-10.6 95.4,-10.4 92.6,-11.4', belly: 0.55, hairs: 170, feel: [[96, -13], 17, FEELERS], tailed: () => scaly([[4, -8, 3], [-4, -4.6, 2.5], [-16, -2.4, 2.1], [-32, -2.2, 1.8], [-50, -4.2, 1.4], [-66, -3.2, 1.05], [-80, -1, 0.5]], 46),
  }),
  // House mouse: large thin ears, tail as long as the body.
  mouse: crouch({
    top: '0.8,-10 1.8,-18 6,-27 13,-34.4 23,-39 34,-40 45,-37.6 54,-33.6 62,-30.8 69,-31 75,-31.6 81,-30 87,-26 92.6,-21 97.6,-16.6 100,-14.2', low: '99.8,-12.4 98,-11! 93.6,-9.4 88,-8.2 82,-7.8 76,-7.4 70,-6 61,-4.2 48,-3.4 34,-3.2 18,-3 8,-3.8 2,-6.4',
    arc: '19,-33 28,-28 34,-20.6 35.6,-12 32,-5.4', hind: [18, 38, 4.8], arm: [[69, -15, 5], [71.5, -8.5, 3], [73.4, -2.1, 1.8]], hand: [71.4, 79, 2.3], ears: [[73, -28.6, 15.6, 7.2, -110], [77, -29.6, 14.4, 5.8, -84]], eye: [87.4, -21.8, 2],
    nose: '97.6,-17 99.4,-15.6 100.4,-13.8 99.4,-12.4 98,-13.4', mouth: '98,-11.2 95.4,-11 92.8,-12', belly: 0.5, hairs: 170, feel: [[96, -13.6], 18, FEELERS], tailed: () => scaly([[4, -9, 2.5], [-4, -5.4, 2.1], [-16, -2.4, 1.8], [-34, -2, 1.5], [-54, -4.6, 1.2], [-74, -3.6, 0.9], [-92, -1, 0.4]], 60),
  }),
  // Harvest mouse: blunt nose, small furry ears, tail that grips.
  'harvest-mouse': crouch({
    top: '0.8,-11 1.8,-20 6,-29 13,-36 23,-40 34,-41 45,-39 54,-35.6 62,-33.6 69,-35 76,-36.4 83,-34.6 89,-30 94.4,-24.2 98.6,-19.2 100,-16.6', low: '99.8,-14.4 97.8,-12.8! 93.4,-10.8 88,-9 82,-8 75,-7.2 68,-5.6 58,-4 46,-3.4 32,-3.2 18,-3 8,-4 2,-6.8',
    arc: '19,-34 28,-29 34,-21 35.6,-12.4 32,-5.4', hind: [18, 38, 4.8], arm: [[68, -15, 5], [71, -8.5, 3], [73.0, -2.1, 1.8]], hand: [71, 78.6, 2.3], ears: [[75, -34, 9.8, 5.6, -112], [79, -34.6, 9, 4.6, -88]], eye: [88, -25, 2.5],
    nose: '97.6,-19 99.6,-17.6 100.4,-16 99.4,-14.4 97.8,-15.4', mouth: '97.8,-13 95,-12.8 92,-14', belly: 0.95, hairs: 170, feel: [[96, -16], 17, FEELERS], tailed: () => scaly([[4, -9, 2.2], [-6, -5, 1.8], [-22, -3, 1.6], [-40, -6, 1.4], [-58, -13, 1.2], [-70, -24, 1], [-70, -36, 0.8], [-61, -41, 0.6], [-56, -35, 0.4]], 60),
  }),
  // ───────── chinchilla, hamster, guinea pig ─────────
  // Chinchilla: hunched, in the densest fur of all land animals, with large ears and a brush of a tail.
  chinchilla: crouch({
    top: '1.6,-13 1.4,-24 3.6,-36.6 9,-48 19,-56 31,-59.6 43,-58.6 54,-55 62,-53.4 69,-54.6 76,-53.6 83,-49 89.6,-42 95.4,-34.6 99.4,-28.4 100,-25.6', low: '99.4,-23 97,-21! 92,-19 87,-17.6 81,-15 75,-10 68,-6 58,-3.8 44,-3.6 28,-3.6 14,-3.6 5,-6',
    arc: '24,-46 34,-39 40,-28 41,-16 36,-6', hind: [20, 42, 5.7], arm: [[72, -20, 6.6], [76, -11, 4.2], [78.0, -2.7, 2.4]], hand: [76, 84, 2.6], ears: [[67, -50.6, 23, 9.6, -112], [74, -52, 21.6, 8, -88]], eye: [85, -38, 3.1],
    nose: '97,-29 99.4,-27.4 100.4,-25.4 99.2,-23.6 97.4,-24.8', mouth: '97.4,-21.2 94,-21 91,-22.4', belly: 0.9, hairs: 260, lay: [-5.4, 2.4], feel: [[95, -24], 30, [-30, -16, -2, 12, 26, 40, 150, 164, 178, 192], 0.18],
    tailed: () => bushy([[6, -11, 5], [-4, -10.4, 6], [-14, -14, 7.2], [-22, -23, 8], [-25, -36, 7.8], [-22, -48, 6.4], [-16, -56, 3.4]], 120, 2.4),
  }),
  // Pygmy jerboa: a ball of fur on two very long hind feet, tiny arms and a tail almost twice as long as itself.
  jerboa: (() => {
    const leg = (d, tone) => { const all = (list) => list.map(([x, y, r]) => [x + d, y, r]); return [as(tone, ...near([tube(all([[44, -37, 6.8], [31, -27, 3.8], [18.6, -17, 2.4]]))], 0.7)), as(tone === 'far' ? 'far' : 'paw', ...near([tube(all([[19.6, -18.6, 2.3], [32, -9.4, 1.9], [46, -3.6, 2]])), dot(18.8 + d, -17.2, 2.7, false)], 0.6), ...[[2.6, 0], [0.8, 1], [-1.2, 0.6]].map(([u, v]) => near(tube(all([[45, -3.8, 1.5], [52 + u, -2.4 + v * 0.3, 1.1], [57.6 + u, -1.1, 0.7]])), 0.4))), as('claw', ...[2.6, 0.8, -1.2].map((u) => tube(all([[57 + u, -1.4, 0.5], [59.6 + u, -1, 0.34], [61 + u, -0.2, 0.1]])))), as('hairlight', ...range(9).map((i) => l(`${num(46 + d + i * 1.5)},-2 ${num(45 + d + i * 1.5)},-0.2`, 0.24)))]; };
    const shape = '0,-50 2,-62 10,-76 24,-87 40,-92 54,-90 66,-92 78,-90.6 88,-83 95,-73 100,-64.6 99.6,-61.4 96,-57.4! 88,-53.6 80,-50.6 76,-45 68,-38 54,-33 38,-31 20,-33.6 8,-40';
    const strokes = (tone, n, [x, y, rx, ry], seed, w = 0.26) => tufts(tone, range(n).map((i) => { const t = chance(i + seed) * 6.283; const r = Math.sqrt(chance(i + seed + 200)); return [x + Math.cos(t) * rx * r, y + Math.sin(t) * ry * r]; }), -4.4, 1.8, w, 0.5);
    return { at: { hb: ['x', 0, 100] }, shapes: [
      ...leg(8, 'far'), as('paw', ...near(tube([[5, -44, 2.6], [-14, -31, 2], [-46, -14, 1.7], [-84, -8, 1.5], [-124, -14, 1.3], [-158, -32, 1], [-176, -46, 0.5]]), 0.4)), ...range(30).map((i) => { const t = i / 29; return as(t > 0.5 ? 'coal' : 'hairlight', l(`${num(-150 - t * 25)},${num(-27.4 - t * 18)} ${num(-154 - t * 25)},${num(-32 - t * 19 + (i % 2) * 8)} ${num(-160 - t * 25)},${num(-34 - t * 20 + (i % 2) * 9)}`, 0.4)); }),
      ...roundEar([71, -89, 11, 5, -78], 'fur'), f(shape), strokes('hairlight', 170, [46, -66, 40, 21], 1), brush('fair', [[92, -57, 4], [78, -52, 7], [62, -40, 7], [34, -36, 6]], 0.8), brush('saddle', [[10, -70, 7], [36, -88, 7], [66, -89, 5]], 0.4), brush('shade', [[6, -44, 5], [60, -35, 4]], 0.24),
      ...roundEar([62, -87.6, 13.6, 6.4, -108], 'fur'), soft('fair', 92, -65, 6, 5, 0.7), soft('coal', 85, -74.6, 8, 8, 0.4), as('dark', near(dot(85, -74.4, 5.2, false), 0.5)), soft('gleam', 85, -72, 3.4, 2, 0.3), as('white', dot(86.6, -76.6, 1.2, false)), as('rose', near(f('97.6,-67.6 100,-66.6 100.8,-64.4 99.4,-62.6 97.6,-63.4'), 0.3)), shade(k('98.8,-61.4 95,-60 91,-61', 0.5)),
      as('paw', ...near(tube([[74, -47, 3.8], [78.6, -39.6, 2.2], [84.6, -37.4, 1.5]]), 0.5), ...range(4).map((i) => tube([[84, -37.6, 0.8], [87.4, -38.6 + i * 1.3, 0.6], [89.4, -37 + i * 1.5, 0.3]]))), f('10,-58 20,-66 34,-65 45,-56 50,-43 45,-33 34,-28 22,-32 12,-42'), brush('shade', [[36, -67, 2], [47, -56, 2.4], [51, -44, 2.4], [47, -33, 2]], 0.24), strokes('hairlight', 80, [30, -48, 16, 15], 700), brush('shade', [[24, -31, 4], [44, -34, 4]], 0.3), ...leg(0, undefined), feelers([95, -63], 62, [-34, -20, -6, 8, 24, 40, 150, 168], 0.22),
    ].flat(Infinity) };
  })(),
  // Golden hamster: cheek pouches, a dark stripe behind the cheek, a tail one hardly sees.
  hamster: crouch({
    at: { length: ['x', 0, 100] }, top: '0.6,-14 1.6,-25 6,-34.6 14,-42 26,-46.4 40,-47 53,-45 64,-42.6 72,-42.4 79,-41.8 86,-38.6 92,-33 96.8,-26.8 99.6,-21.8 100,-19.2', low: '99.6,-16.2 97.4,-13.6! 93,-10.2 87.6,-7.4 81.6,-5.6 74,-4.6 64,-3.8 50,-3.2 34,-3.2 18,-3.2 8,-4.4 2,-7.8',
    arc: '22,-33 31,-28 36,-20 36.6,-11.6 32,-5', hind: [25, 41, 4.8], arm: [[69, -15, 5.6], [72.6, -8.6, 3.6], [75.0, -2.4, 2.1]], hand: [73, 81.4, 2.6], ears: [[72, -39.6, 13.4, 6.8, -114], [78, -39.4, 12.4, 5.6, -92]], eye: [88.4, -28, 2.7],
    nose: '96.8,-21.4 99.2,-20.4 100.4,-18.6 99.2,-17 97.2,-18', mouth: '98.8,-15.6 96.4,-14.2 93.6,-13.8 90.8,-15', belly: 1, pale: [[91, -14, 9, 7, 1], [83, -12, 9, 7, 1], [84, -12, 7, 6, 1]], hairs: 200, feel: [[95, -17.4], 14, FEELERS],
    over: () => [brush('saddle', [[10, -42, 5], [34, -48, 5], [60, -44, 4]], 0.35), brush('coal', [[80, -26, 2], [77, -20, 2.6], [75, -13, 2.2]], 0.65)],
  }),
  // Guinea pig: a long loaf without a tail, ears like petals.
  'guinea-pig': crouch({
    at: { length: ['x', 0, 100] }, top: '0.4,-13 1,-22 5,-31 13,-38 25,-42 40,-43.4 54,-43 66,-42 76,-41 83,-38.4 89.4,-33.6 95,-27.4 99,-21.6 100,-18.8', low: '99.4,-15.8 97,-13.6! 92,-11.4 86,-8.8 78,-5.8 66,-3.8 50,-3 32,-3 16,-3 6,-4.6 1.4,-8.2',
    arc: '20,-29 29,-25 33.6,-17.6 34,-10 30,-4.6', hind: [24, 38, 4.2], arm: [[68, -13, 5.4], [70.6, -7.4, 3.6], [72.4, -2.5, 2.2]], hand: [70.4, 79, 2.6], ears: [[78.6, -38, 13, 5.8, 128]], eye: [88.6, -27.6, 2.2],
    nose: '96.8,-22 99.2,-20.6 100.4,-18.4 99.2,-16.6 97.2,-17.8', mouth: '97.2,-13.8 94.4,-13.4 91.6,-14.6', belly: 0, hairs: 220, feel: [[95, -17], 14, FEELERS],
    over: () => { const torn = (x, seed, s) => range(12).map((i) => [x + s * (4 * chance(i + seed) - 2) + 4 * Math.sin(i / 2.2 + seed), -50 + i * 4.6]); return [patch('fair', f(pts([...torn(21, 3, 1), ...torn(57, 20, 1).reverse()]))), patch('coal', f(pts([[-3, -50], ...torn(24, 3, 1), [-3, 2]]))), patch('fair', f(pts([[102, -34], [96, -30], [91, -33], [86, -42], [84, -40], [88, -31], [89.6, -24], [87, -17], [90, -9], [102, -8]])))]; },
  }),
  // ───────── squirrels ─────────
  // Red squirrel on all fours: tufts on the ears, tail nearly as long as the body.
  squirrel: squirrel(true),
  'grey-squirrel': squirrel(false),
  // ───────── rabbit and hare ─────────
  // European rabbit: ears a little shorter than the head, white underside of the tail.
  rabbit: crouch({
    top: '0.8,-14 1.4,-25 6,-37 14,-46 25,-51 37,-51.6 48,-48.6 57,-45 64,-44.6 70,-48 76,-51.6 82.4,-51 88.6,-47 94,-41.4 98.4,-35.4 100,-31', low: '100,-27.6 98.4,-24! 94,-20.6 88,-18.6 82,-17.4 77,-14.6 71,-9 64,-5.4 52,-4.4 38,-4.2 22,-4 10,-4.4 2.6,-7.4',
    arc: '25,-41 35,-34 40.6,-24 41.6,-14 37,-6.4', hind: [16, 40, 6.9], arm: [[69, -20, 6.6], [73, -11, 4.6], [75.4, -3.3, 3]], hand: [73, 83.4, 3.4], ears: [[73.4, -48, 21, 4.4, -112], [78, -49.6, 20.4, 4, -94]], ear: longEar, coatline: 4.2, eye: [85.6, -39.6, 2.5], ring: 0.6,
    nose: '97.4,-33.6 99.6,-32 100.4,-30 99.4,-28.4 97.8,-29.6', mouth: '99.4,-26.8 97,-25 94.4,-24.2 91.6,-25.2', belly: 0.8, pale: [[90, -22, 8, 4, 0.7]], hairs: 220, feel: [[95, -27], 17, FEELERS],
    tailed: () => as('fair', ...near([dot(1, -17, 5, false), shingles(along([[4, -10], [-2, -11], [-4.6, -16], [-3, -21.6], [3, -23]], 1), 2, 4)], 0.3)), over: () => [soft('sorrel', 63, -42, 9, 7, 0.5)],
  }),
  // Brown hare: long legs, black tips on ears as long as the head, amber eyes.
  hare: crouch({
    top: '1,-20 1,-32 5,-44 13,-53 24,-57.6 36,-57 47,-53.4 56,-50.6 63,-51.6 69,-55.6 75,-59.2 81.4,-59 87.6,-55.4 93.4,-49.6 98.4,-43.2 100,-38.6', low: '100,-35 98.4,-31.6! 94,-28.4 88,-26.4 82,-24.6 77.6,-20.6 73.4,-17 66,-15 56,-14.4 49,-13 43.6,-8.4 37,-4.6 24,-4 12,-4.6 4,-10',
    arc: '26,-46 36,-39 42,-28 42.4,-17 37,-8', hind: [16, 43, 6.6], arm: [[68, -31, 7], [71, -21, 4.4], [72.6, -11, 3], [74.0, -2.8, 2.5]], hand: [72, 82, 3], step: [8, 6], ears: [[72.4, -55.6, 20, 3.7, -118], [77.6, -58, 19.4, 3.5, -98]], ear: longEar, coatline: 4, eye: [85.6, -47.4, 2.4], ring: 0.4, iris: 0.62,
    nose: '97.4,-41.2 99.6,-39.6 100.4,-37.6 99.4,-35.8 97.8,-37', mouth: '99.4,-34.2 97,-32.4 94.4,-31.8 91.6,-32.8', belly: 0.95, pale: [[90, -30, 8, 4, 0.6]], hairs: 240, feel: [[95, -34.6], 16, FEELERS],
    tailed: () => [as('coal', tail([[5, -25, 3.6], [-1, -27, 4], [-5, -24, 3], [-7, -20, 1.6]])), as('fair', tail([[5, -21, 3.6], [-1, -22.6, 3.6], [-4.4, -20, 2.4]]))], over: () => [brush('saddle', [[10, -50, 7], [30, -55, 8], [52, -50, 7]], 0.35), brush('sorrel', [[60, -44, 7], [70, -36, 8], [66, -26, 6]], 0.4)],
    onto: () => { const tip = (x, y, len, a) => { const z = place(x, y, len, a); return patch('coal', f(moved(z, '0.8,-0.3 1.1,-0.3 1.1,0.3 0.78,0.3 0.72,0'))); }; return [tip(72.4, -55.6, 20, -118), tip(77.6, -58, 19.4, -98)]; },
  }),
  // ───────── beavers ─────────
  beaver: crouch({
    at: { hb: ['x', 0, 100] }, top: '1,-13 3,-22 9,-31 18,-38.4 30,-43 43,-43.6 55,-40.6 65,-36.4 73,-34.6 80,-34 87,-31.6 93,-27 97.8,-21.4 100,-17.4', low: '99.8,-14.4 97.6,-11.8! 92.6,-9.6 86,-8.4 79,-8 71,-6.4 60,-4.4 46,-3.4 30,-3.4 16,-3.6 6,-6',
    arc: '20,-34 30,-29 36,-21 36.6,-12 32,-5', hind: [19, 41, 5.4], arm: [[70, -16, 5.6], [73.4, -9, 4], [75.8, -2.9, 2.6]], hand: [74, 84, 3], ears: [[78, -32.6, 5.2, 3, -114], [81, -32.6, 4.6, 2.4, -90]], eye: [89, -24.6, 1.15],
    nose: '96.6,-22.4 99.4,-20 100.6,-17 99.4,-14.6 97,-16.4', mouth: '97.6,-12 94,-11.6 90.6,-13', belly: 0.3, hairs: 220, lay: [-5, 2.2], feel: [[95.6, -15.6], 9, FEELERS, 0.2], tailed: () => paddle(1), onto: () => as('ivory', f('96.4,-12.6! 98.8,-13.2! 98.6,-8.6! 96.8,-8.2!')),
  }),
  // Castoroides of the Ice Age, as big as a black bear: the tail longer and narrower, the front teeth 15 cm long.
  'giant-beaver': crouch({
    at: { total: ['x', -42, 100] }, top: '1,-15 3,-25 9,-35 18,-42.6 30,-47 43,-47.4 55,-44.6 65,-41 73,-39.4 80,-38.4 87,-35.4 93,-30.4 97.8,-24.6 100,-20.4', low: '99.8,-17 97.6,-14.4! 92.6,-12 86,-10.4 79,-9.6 71,-7.4 60,-5 46,-3.8 30,-3.8 16,-4 6,-6.6',
    arc: '20,-38 31,-32 37,-23 37.4,-13 32,-5', hind: [17, 42, 6.0], arm: [[69, -18, 7], [73, -10, 5], [75.8, -3.5, 3.2]], hand: [73.6, 85, 3.6], ears: [[77, -37, 5, 3, -114], [80, -37, 4.4, 2.4, -90]], eye: [88, -28.4, 1.05],
    nose: '96.6,-25.4 99.4,-23 100.6,-20 99.4,-17.4 97,-19.4', mouth: '97.6,-14.6 94,-14 90.6,-15.4', belly: 0.2, hairs: 240, lay: [-5, 2.2], feel: [[95.6, -18.4], 9, FEELERS, 0.2], tailed: () => paddle(1.16, 0.72), onto: () => as('ivory', f('95.4,-14.6! 98.8,-15.6! 99,-11 97.8,-7.4! 96,-8 95.4,-11')),
  }),
  // ───────── spines ─────────
  // European hedgehog: some six thousand spines, dark in the middle, over a body like a bun; only face and legs have fur.
  hedgehog: spiny({
    at: { body: ['x', 0, 100] }, top: '1.6,-9 1.4,-22 6,-36 14,-45 26,-50.4 39,-51 51,-48 61,-43.4 68,-39 74,-35.4 80,-30.6 86.6,-25.4 93,-21.4 98.6,-19 100,-16.6', low: '99.6,-14.4 97,-12.6! 91,-10.8 84,-8.6 76,-6.4 64,-5 48,-4.4 30,-4.4 14,-5 4,-7',
    hind: [18, 33, 4.6], arm: [[64, -13, 5.4], [66.4, -7, 3.8], [67.6, -3, 2.7]], hand: [65.6, 77, 3.4], ears: [[73, -28, 6.4, 4, -118]], eye: [84.6, -22.6, 1.9], nose: '95.8,-20.6 98.6,-20 100.4,-17.4 99.4,-14.6 96.8,-14.8 95.4,-17.4', mouth: '97.4,-12.8 93,-12.4 88,-14.4', feel: [[93, -16], 9, FEELERS, 0.16], hairs: 90, lay: [-3, 2.2], belly: 0.5,
    spines: { n: 620, len: 10.5, w: 0.62, edge: (y) => 70 - Math.max(0, (y + 24) * 0.55), deep: 0.86, mid: [36, -4], bands: [0.42, 0.78] },
  }),
  // Short-beaked echidna: a tube for a snout, strong claws, those of the hind feet turned back.
  echidna: spiny({
    at: { body: ['x', 0, 100] }, top: '1.6,-9 1.6,-19 6,-29 15,-36 27,-39.6 39,-39.4 51,-36 61,-30.4 68,-25 74,-20.6 80,-16.6 86,-13.8 92,-12.6 97.4,-12.2 100,-11', low: '100,-9 97,-8.4 91,-8.4 85,-8.2 78,-7 70,-5.8 58,-5 44,-4.4 28,-4.4 14,-5 4,-7',
    hind: [30, 12, 4.4], arm: [[60, -11, 5.8], [62.6, -6, 4.4], [64, -3.4, 3.2]], hand: [61.6, 74, 3.8], claws: 3.4, ears: [], eye: [79.4, -13.4, 0.95], nose: '97.6,-12 99.8,-11.6 100.2,-10.4 99.4,-9.4 97.6,-10', mouth: '99.4,-9.2 95,-9.2 91,-9.6', hairs: 260, lay: [-4.4, 2.6], belly: 0,
    over: () => soft('muzzle', 92, -10.6, 12, 5, 0.9), spines: { n: 560, len: 14, w: 0.8, edge: (y) => 66 - Math.max(0, (y + 20) * 0.7), deep: 0.84, mid: [36, -2], bands: [0.7, 1] },
  }),
  // Crested porcupine: quills of up to 40 cm, banded black and white, and a crest of bristles from the nape to the shoulders.
  porcupine: crouch({
    top: '1,-16 2,-26 8,-34 18,-39.6 31,-42 45,-41.6 58,-38.6 69,-36 77,-35.4 84,-33.6 91,-29.4 97,-24 100,-19.6', low: '100,-15.6 98,-12.6! 92,-11 85,-10.8 78,-10.8 69,-9.8 58,-8.6 44,-7.6 32,-5 20,-4.6 10,-8 4,-12',
    arc: '20,-32 29,-28 35,-21 36,-13 32,-6', hind: [18, 38, 6], arm: [[70, -18, 6.6], [72.6, -10, 4.8], [74.4, -3.6, 3.3]], hand: [72.4, 85, 4], step: [9, 8], ears: [[77.4, -29, 7, 4.2, -112]], eye: [87, -25.4, 1.2], nose: '97.4,-22.6 99.6,-20.6 100.4,-18.4 99.4,-16.4 97.6,-17.6', mouth: '99,-14.4 96,-13.2 92,-13.6', belly: 0, hairs: 300, lay: [-5.4, 2], feel: [[95.6, -17], 13, FEELERS, 0.24],
    tailed: (E) => quills(coat(E), 0, 1), onto: (E, xy) => [[1, 2, 3].map((q) => quills(xy, q, 1)), quills(xy, 4, 0.45), ['quill2', 'crest'].map((one, m) => as(one, ...range(84).map((i) => { const t = i / 83; const [x, y] = xy(87 - t * 32, 0.02 + 0.12 * chance(i + m * 90)); const r = (12 + 21 * Math.sin(Math.PI * Math.min(0.8, 0.1 + t * 0.9))) * (0.78 + 0.32 * chance(i + 8 + m * 90)); const a = -2 - t * 0.42 + (chance(i + 30 + m * 90) - 0.5) * 0.2; return l(`${num(x)},${num(y)} ${num(x + Math.cos(a) * r * 0.46)},${num(y + Math.sin(a) * r * 0.62)} ${num(x + Math.cos(a - 0.52) * r)},${num(y + Math.sin(a - 0.52) * r)}`, m ? 0.36 : 0.5); })))],
  }),
  // ───────── two oddities ─────────
  // Naked mole-rat: wrinkled skin with single hairs, eyes like pinheads, front teeth outside the closed lips.
  'naked-mole-rat': crouch({
    top: '1,-10 2,-18 7,-25 16,-29.4 29,-31 44,-30.6 58,-28.6 68,-27 76,-27.8 84,-27 91,-23.4 96.6,-18.4 99.6,-14.4 100,-12', low: '99,-9.4 95.6,-8! 90,-7.6 83,-7.6 75,-6.6 66,-5 52,-4 36,-3.6 20,-3.6 8,-5 2.4,-7',
    arc: '20,-24 28,-21 33,-15.6 33.6,-10 30,-5', hind: [20, 37, 4.6], arm: [[69, -13, 4.8], [72, -7.4, 3.2], [73.8, -2.6, 2.1]], hand: [72, 81, 2.7], ears: [], eye: [86.4, -20.4, 0.6], nose: '97.6,-16.6 99.6,-15 100.2,-12.8 99,-11.4 97.4,-12.8', mouth: '98.6,-9.8 94.6,-9.6 91,-11', belly: 0.25, hairs: 0, feel: [[94, -13], 13, FEELERS, 0.12],
    tailed: () => as('paw', tail([[5, -9, 3.6], [-6, -6.4, 2.9], [-18, -3.6, 2.2], [-30, -2, 1.5], [-39, -1.6, 0.8]])),
    over: (E, xy) => [brush('blush', [[84, -16, 7], [94, -13, 6]], 0.35), ...range(30).flatMap((i) => { const x = 7 + i * 2.75 + 1.1 * (chance(i) - 0.5); const [a, b] = [0.02 + 0.1 * chance(i + 40), 0.62 + 0.36 * chance(i + 80)]; const P = [0, 0.33, 0.66, 1].map((t, j) => { const [u, v] = xy(x - 2.2 * t + 1.6 * Math.sin(Math.PI * t) + 0.8 * (chance(i * 5 + j) - 0.5), a + (b - a) * t); return [u, v]; }); return [as('fold', see(k(pts(P), 0.3), 0.55)), as('tint', see(k(pts(P.map(([u, v]) => [u + 0.55, v])), 0.3), 0.5))]; })],
    onto: (E, xy) => [as('ivory', ...near([tube([[97, -12.4, 1.1], [99.8, -10.6, 1], [101.6, -7.2, 0.7], [102, -4.8, 0.25]]), tube([[95.4, -8.6, 1], [98.6, -6.8, 0.9], [101.2, -6.6, 0.4]])], 0.24)), as('hairlight', ...range(24).map((i) => { const [x, y] = xy(8 + 78 * chance(i), 0.7 * chance(i + 60)); const a = -1.6 - 0.6 * chance(i + 90); return see(l(`${num(x)},${num(y)} ${num(x + Math.cos(a) * 3)},${num(y + Math.sin(a) * 2.6)} ${num(x + Math.cos(a - 0.5) * 6)},${num(y + Math.sin(a - 0.5) * 5)}`, 0.1), 0.6); }))],
  }),
  // Platypus: flat bill, webbed feet and a broad tail full of fat, 50 cm from end to end.
  platypus: crouch({
    at: { length: ['x', 0, 100] }, top: '0.2,-5.6 1.4,-9 6,-11.4 14,-12 22,-12.2 29,-14.4 38,-18.2 49,-20.4 60,-20 70,-17.6 78,-14.8 84,-12.8 88,-10.8 89,-8.6', low: '88,-5.6 84,-4.4 78,-3.8 68,-3 56,-2.6 44,-2.6 34,-2.8 27,-3.2 20,-3.4 11,-3 4,-2.6 0.8,-3.6',
    arc: '34,-14.6 40,-13 44,-9.8 44,-6.6 41,-4', hind: [31, 45, 3.4], arm: [[70, -8.6, 4.2], [73, -5.2, 3], [75, -2.4, 1.9]], hand: [73, 87, 2.4], step: [4, 4], coatline: 2.7, ears: [], eye: [83.4, -10.2, 0.75], nose: '88,-8 88.4,-7.6 88.4,-7 88,-6.8', mouth: '87.4,-5.6 86.8,-5.4 86,-5.4', belly: 0.9, hairs: 200, lay: [-3.4, 1],
    over: () => [soft('shade', 27, -9, 4, 7, 0.5), brush('saddle', [[3, -9, 3], [14, -10.6, 4], [24, -10.6, 4]], 0.4)],
    onto: () => [brush('fair', [[62, -4, 4], [68, -6, 4.4], [72, -4.4, 3.4]], 0.6), as('bill', f('84.6,-12.8 87.4,-13.8 89.6,-11.8 92.6,-9.4 96.4,-7.2 99.4,-5.4 100,-3.9 98.6,-2.9 94,-2.8 89.6,-3.4 86,-4.6 84.4,-7.4 83.8,-10')), as('bill', ...near(f('84.8,-12.6 87.6,-13.6 88.8,-11 88,-7.6 86.6,-5.2 84.8,-7.2 84,-10'), 0.3)), shade(k('99.4,-4.2 95,-4.6 90,-5.2 87.6,-6', 0.26)), as('dark', ell(95.6, -6.9, 0.7, 0.3)), soft('gleam', 92, -8.2, 5, 1, 0.25), soft('fair', 83.6, -8.6, 1.5, 0.9, 0.9), shade(k('80.6,-10.4 79.6,-9.4 79.8,-8.2', 0.3)),
      patch('web', f('78,-2.4! 83,-2.5 88.6,-1.4 89,-0.2! 78,-0.1!')), as('claw', ...[80.6, 83, 85.4, 87.6].map((x, i) => tube([[x, -1.7 + i * 0.1, 0.32], [x + 1.6, -1.1, 0.24], [x + 2.8, -0.2, 0.08]])), ...[42, 43.6, 45].map((x) => tube([[x, -1.6, 0.32], [x + 1.4, -1, 0.24], [x + 2.4, -0.2, 0.08]])))],
  }),
  // Meerkat on guard, 30 cm from the soles to the crown, propped on its tail. In percent of that height.
  meerkat: { at: { height: ['y', -100, 0] }, shapes: (() => {
    const back = list('-7.6,-90 -7,-81 -7.2,-73 -8.8,-62 -10.4,-50 -12.8,-38 -13.8,-27 -11.6,-17'); const front = list('4,-80 4.6,-75 6.4,-67 7.6,-57 10,-46 12,-36 10.6,-26 4,-17');
    const E = { top: back, under: front }; const at = (t, v) => { const i = Math.min(6, Math.floor(t * 7)); const q = t * 7 - i; const on = (P) => [P[i][0] + (P[i + 1][0] - P[i][0]) * q, P[i][1] + (P[i + 1][1] - P[i][1]) * q]; const [a, b] = [on(E.top), on(E.under)]; return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]; };
    const arm = (dx, dy) => [[0.4, -70 + dy, 4], [1 + dx * 0.4, -62 + dy, 3.5], [4 + dx, -54.6 + dy, 2.9], [10 + dx, -51 + dy, 2.3], [14.4 + dx, -49 + dy, 1.9]]; const paw = (dx, dy) => [f(`${13.4 + dx},${-51 + dy} ${17 + dx},${-50.4 + dy} ${19 + dx},${-47 + dy} ${18.6 + dx},${-43.4 + dy} ${16.4 + dx},${-43 + dy} ${14.8 + dx},${-46.4 + dy}`)]; const nails = (dx, dy) => as('claw', ...[0, 1, 2].map((i) => tube([[18.4 - i * 1.1 + dx, -44.6 + dy, 0.5], [19 - i * 1.1 + dx, -42 + dy, 0.4], [18.2 - i * 1.1 + dx, -39.4 + dy, 0.12]])));
    const leg = (dx) => [f(`${-8 + dx},-24 ${2 + dx},-27 ${9 + dx},-22 ${10.4 + dx},-15 ${6 + dx},-9.4 ${3 + dx},-6 ${-6 + dx},-4.6 ${-9 + dx},-7 ${-10.4 + dx},-15`), f(`${-7.6 + dx},-6.6 ${0 + dx},-6.8 ${7 + dx},-4.6 ${13 + dx},-3.2 ${15 + dx},-1.4 ${14.4 + dx},0! ${-7 + dx},0! ${-9 + dx},-3`)];
    const toes = (dx) => as('claw', ...[0, 1, 2].map((i) => tube([[12.6 - i * 1.4 + dx, -1.9, 0.5], [15.4 - i * 1.4 + dx, -1.3, 0.4], [17 - i * 1.4 + dx, -0.2, 0.12]])));
    return [tail([[-8, -17, 4], [-16, -10.4, 3.2], [-28, -4.8, 2.6], [-42, -2.4, 2.1], [-56, -1.7, 1.6], [-64, -1.5, 1.2]]), patch('coal', tube([[-54, -1.7, 3], [-66, -1.5, 3]])), soft('coal', -53, -1.8, 4, 3, 0.9),
      far(leg(5)), toes(5), far(tail(arm(3.4, -1)), paw(3.4, -1)), nails(3.4, -1), f(pts([...back, ...front.slice().reverse()])), brush('fair', front.map(([x, y]) => [x - 1, y, 4.4]), 0.75),
      ...range(9).map((i) => { const [a, b] = [at(0.36 + i * 0.066, -0.1), at(0.4 + i * 0.066, 0.52)]; return brush('saddle', [[...a, 1.5], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.3, 1.3], [...b, 0.7]], 0.45); }),
      ['hairlight', 'hairline3'].map((one, j) => tufts(one, range(170).map((i) => at(0.97 * chance(i + j * 900), 0.05 + 0.9 * chance(i + 300 + j * 900))), -0.7, 3, 0.16, 0.55)),
      near(leg(0), 0.3), ell(-3, -24, 8.6, 6.4), brush('shade', [[10, -26, 2.6], [11.4, -19, 2.6]], 0.3), toes(0), shade(...[6.4, 9, 11.4].map((x) => k(`${x - 1.6},-3 ${x + 0.4},-1.9 ${x + 1},-0.3`, 0.26))), tufts('hairlight', range(26).map((i) => [-9 + 17 * chance(i), -25 + 16 * chance(i + 50)]), -0.4, 2.8, 0.16, 0.5),
      near([tail(arm(0, 0)), paw(0, 0)].flat(2), 0.3), ell(0.2, -71, 5, 4.8), nails(0, 0), tufts('hairlight', range(16).map((i) => [-1 + 4 * chance(i), -72 + 16 * chance(i + 50)]), 0.4, 2.6, 0.16, 0.5),
      f('-9,-84 -10,-90 -8,-95.6 -3,-99.4 2.4,-100 8,-98 13,-94 18,-91 22.6,-89.6 24.6,-88 24.6,-85.6 22.4,-83.8! 18,-82.8 13,-81 8.6,-78.6 4.8,-76 -1,-75 -6.4,-77'), brush('fair', [[21, -85, 2.4], [15, -83, 3], [8, -80, 3.6], [4, -76, 3.6]], 0.85), soft('fair', 7, -97, 6, 3.4, 0.6), soft('shade', -3, -80, 6, 5, 0.25),
      patch('coal', f('8.4,-93.8 11,-94.6 14,-92.4 15.2,-90 13,-88.4 9.8,-88.6 7.4,-90.6')), as('dark', dot(11.4, -91.3, 1.55, false)), patch('hazel', dot(11.4, -91.3, 1.3, false)), as('dark', ell(11.6, -91.3, 0.95, 0.62)), as('gleam', dot(11, -91.9, 0.32, false)), patch('coal', f('-3.4,-92.4 -0.4,-93.4 1.2,-91 0.6,-87.8 -1.8,-86.4 -3,-88.4 -2,-90.4')), soft('shade', -1.4, -90, 3.4, 4, 0.3),
      patch('nose', f('22.4,-89.8 24.6,-88.8 25.2,-87 24.4,-85.6 22.8,-86.2 22,-88')), shade(k('23.4,-84.6 20.4,-84.2 16.4,-84.9', 0.3)), feelers([21, -85.6], 8, FEELERS, 0.14), tufts('hairlight', range(22).map((i) => [-6 + 14 * chance(i), -98 + 14 * chance(i + 50)]), -2.4, 0.9, 0.15, 0.45)];
  })() },
};
