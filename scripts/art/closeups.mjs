// Things that fill the picture on their own and therefore need their own detail: leaves with their veins, a cactus,
// crystals, hail, a mushroom cloud, two proteins, a squirrel and figures that people carved or painted.
import { as, body, box, c, chance, dot, ell, f, F, far, k, l, near, p, pk, R, range, see, tail, tube, vl } from './pen.mjs';
import { transform } from './path.mjs';

const TURN = Math.PI * 2;
const xy = (pts) => pts.map(([a, b, corner]) => `${a.toFixed(2)},${b.toFixed(2)}${corner ? '!' : ''}`).join(' ');
const patch = (tone, ...shapes) => as(tone, ...shapes.flat(3).map((q) => ({ ...q, kind: 'c' })));
/** Painted lines that never leave the drawing. */
const inked = (tone, ...lines) => as(tone, ...lines);
const twins = (...shapes) => { const all = shapes.flat(4); return [...all, ...all.map((q) => ({ ...q, segs: transform(q.segs, [-1, 0, 0, 1, 0, 0]) }))]; };
const overUnder = (...shapes) => { const all = shapes.flat(4); return [...all, ...all.map((q) => ({ ...q, segs: transform(q.segs, [1, 0, 0, -1, 0, 0]) }))]; };
/** A rod with two round ends; points are [x, y, radius]. */
const rod = (pts) => [tube(pts), dot(...pts[0], false), dot(...pts[pts.length - 1], false)];

/** Fluted stem along a path of [x, y, radius]: round at the end, with the grooves between its ribs and pale thorns on them. */
const fluted = (path, n) => {
  const across = path.map((_, i) => { const [a, b] = [path[Math.max(0, i - 1)], path[Math.min(path.length - 1, i + 1)]]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; });
  const beside = (q) => xy(path.map(([x, y, r], j) => [x + across[j][0] * r * q, y + across[j][1] * r * q]));
  const q = (i) => Math.sin(((i + 1) / (n + 1) - 0.5) * Math.PI);
  return [...near(tail(path), 0.7), ...range(n).map((i) => k(beside(q(i)), 0.42)), ...inked('thorn', ...range(n - 1).map((i) => k(beside((q(i) + q(i + 1)) / 2), 0.22)))];
};

/** One coil of a protein: a rod with round ends and the turns of its winding. */
const coil = (pts, w = 1.2, pitch = 3) => {
  const turns = [];
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]); const [u, v] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; const n = Math.max(1, Math.round(d / pitch));
    for (let j = 0; j < n; j++) { const t = (j + 0.5) / n; const [x, y, r] = [0, 1, 2].map((q) => a[q] + (b[q] - a[q]) * t); const lean = r * 0.34; turns.push({ ...k(xy([[x - v * r - u * lean, y + u * r - v * lean], [x, y], [x + v * r + u * lean, y - u * r + v * lean]]), pitch * 0.17), groove: true }); }
  }
  return [...near(rod(pts), w), ...turns];
};

/** Crystal beam of gypsum from its foot to its tip: three long faces, a slanted end and fine growth lines. */
const beam = (x0, y0, x1, y1, w) => {
  const L = Math.hypot(x1 - x0, y1 - y0); const [u, v] = [(x1 - x0) / L, (y1 - y0) / L];
  const face = (...pts) => f(xy(pts.map(([a, b]) => [x0 + u * a - v * b, y0 + v * a + u * b, true])));
  const grain = (b, from, to) => k(xy([[x0 + u * from - v * b, y0 + v * from + u * b, true], [x0 + u * to - v * b, y0 + v * to + u * b, true]]), 0.35);
  return [...near(face([0, -w], [L - w * 2.4, -w], [L - w * 0.9, -w * 0.3], [L, w * 0.12], [L - w * 0.8, w * 0.5], [L - w * 2, w], [0, w]), 1.1), ...as('facet1', face([0, -w], [L - w * 2.4, -w], [L - w * 0.9, -w * 0.3], [0, -w * 0.3])), ...as('facet2', face([0, w * 0.5], [L - w * 0.8, w * 0.5], [L - w * 2, w], [0, w])),
    ...as('facet3', face([L - w * 0.9, -w * 0.3], [L, w * 0.12], [L - w * 0.8, w * 0.5], [L - w * 1.7, w * 0.1])), grain(-w * 0.62, L * 0.12, L * 0.66), grain(w * 0.06, L * 0.05, L * 0.5), grain(w * 0.24, L * 0.36, L * 0.8), grain(w * 0.74, L * 0.2, L * 0.7)];
};

/** Billow of a cloud, set off from the one behind it. */
const puff = (x, y, rx, ry = rx) => near(ell(x, y, rx, Math.min(ry, -y)), 0.9).map((q) => (q.groove ? see(q, 0.3) : q));

/** One of the four leaflets of a clover, pointing outwards at an angle. */
const leaflet = (angle) => {
  const [co, si] = [Math.cos(angle), Math.sin(angle)];
  const at = (pts) => pts.split(' ').map((q) => { const corner = q.endsWith('!'); const [u, v] = q.replace('!', '').split(',').map(Number); return `${(u * co - v * si).toFixed(2)},${(u * si + v * co).toFixed(2)}${corner ? '!' : ''}`; }).join(' ');
  const both = (half) => { const pts = half.split(' '); return [...pts, ...pts.slice(1, -1).reverse().map((q) => { const [u, v] = q.split(','); return `${u},${v.startsWith('-') ? v.slice(1) : `-${v}`}`; })].join(' '); };
  return [...near(f(at(both('1.5,0! 6,-4 15,-12.6 27,-20.6 39,-23.6 49.5,-20.6 55.4,-12 55.2,-4.4 52.4,0!'))), 2), ...patch('chevron', f(at('20,-18.6 30.4,-11.6 37,0! 30.4,11.6 20,18.6 16.4,15 24.4,8.6 29,0! 24.4,-8.6 16.4,-15'))), k(at('4,0! 51,0!'), 1),
    ...inked('rib', ...range(6).flatMap((i) => [-1, 1].map((s) => k(at(`${9 + i * 7},0! ${17 + i * 7},${s * (5.6 + i * 0.6)} ${22.4 + i * 6.6},${s * (12.6 + i * 1.2)}`), 0.45))))];
};

/** Letters of a plain engraved alphabet, one unit high. */
const LETTERS = {
  A: ['M0 1L.3 0L.6 1M.11 .66H.49', 0.6], E: ['M.5 0H0V1H.5M0 .48H.4', 0.5], G: ['M.56 .2C.4 -.08 0 -.04 0 .5C0 1.06 .5 1.1 .58 .82V.54H.34', 0.58], N: ['M0 1V0L.55 1V0', 0.55], O: ['M0 .5C0 .16 .1 0 .31 0C.52 0 .62 .16 .62 .5C.62 .84 .52 1 .31 1C.1 1 0 .84 0 .5z', 0.62],
  P: ['M0 1V0H.3C.58 0 .58 .52 .3 .52H0', 0.5], S: ['M.5 .16C.42 -.04 .02 -.06 .03 .25C.04 .52 .52 .44 .52 .74C.52 1.06 .08 1.06 0 .82', 0.52], T: ['M0 0H.6M.3 0V1', 0.6], Y: ['M0 0L.3 .5L.6 0M.3 .5V1', 0.6], ' ': [null, 0.25],
};
/** A line of such letters around a middle, as cut marks. */
const words = (text, x, y, h, w, gap = 0.26) => {
  const wide = [...text].reduce((t, q) => t + LETTERS[q][1] + gap, -gap);
  let at = x - (wide * h) / 2;
  return [...text].flatMap((q) => { const [d, own] = LETTERS[q]; const from = at; at += (own + gap) * h; return d ? [{ ...pk(d, w), segs: transform(p(d).segs, [h, 0, 0, h, from, y]) }] : []; });
};
/** Strip of cinema or camera film that runs sideways: holes along both edges, `pitch` 4.75 mm apart. */
const filmStrip = (long, wide, edge) => [box(0, 0, long, wide), ...range(Math.floor((long - 1.4) / 4.75)).flatMap((i) => [edge, wide - edge - 2.8].map((y) => ({ ...box(1.4 + i * 4.75, y, 1.98, 2.8, 0.5), kind: 'c' })))];

/** Squirrel on all fours: 21 cm from nose to rump, the bushy tail raised behind. Red squirrels have tufts on their ears. */
const squirrel = (tufts) => ({ at: { hb: ['x', 0, 21] }, shapes: [
  ...far(f('12.6,-4 14.2,-3.8 13.4,-1.6 14.8,-0.6 14.9,0! 12,0! 11.6,-1.4'), f('5.4,-4 7.4,-3 6.6,-1.2 9,-0.55 9.2,0! 4.4,0! 4,-1.6')),
  ...near(f('1.4,-6 -1.4,-4.2 -4.6,-4.3 -7.4,-6.7 -8.8,-10.2 -8.4,-14 -6.1,-17 -3.2,-18.4 -0.5,-17.8 1.1,-15.4 0.2,-14.7! -1.8,-15 -3.3,-13.4 -3.5,-10.8 -2.3,-8.7 0,-7.7 2.6,-7.4'), 0.4),
  f('21,-6.2 20.6,-7 19.7,-7.9 18.4,-8.8 16.9,-9.3 15.4,-8.8 13.6,-8.2 11,-8.6 7.6,-9.2 4,-8.7 1.2,-6.9 0,-4.6 0.8,-2.6 4,-1.9 7.6,-2.4 11,-3 13.8,-3.4 16.2,-4.3 18.6,-5 20.2,-5.2 20.9,-5.6'),
  ...patch('front', f('20.8,-5.6 19.6,-5.9 17.4,-5.6 15.2,-4.9 13,-4.4 10,-3.8 6,-3.2 6,-2 7.6,-2.3 11,-2.9 13.8,-3.3 16.2,-4.1 18.6,-4.8 21,-4.8')),
  ...F('0.7,-6.2 3.6,-7 6.2,-5.6 6.8,-3.2 5.4,-1.5 7.6,-0.75 8.1,-0.2 8,0! 2,0! 1.3,-0.7 2.2,-1.9 0.5,-3.4', 0.4), ...F('13.6,-4.8 15.4,-4.6 15.5,-2.4 15.2,-1.2 16.7,-0.55 16.8,0! 13.9,0! 13.6,-1.4 12.8,-3', 0.4),
  ...near([f('16.2,-8.6 15.7,-10.4 16.3,-11.7 17.3,-10.6 17.8,-9'), ...(tufts ? as('tuft', f('15.8,-11 15.7,-12.8 16.1,-13.8 16.7,-12.6 16.9,-11.2')) : [])], 0.3), ...patch('earIn', f('16.4,-9 16.1,-10.4 16.5,-11 17,-10.2 17.3,-9.2')),
  ...as('eyeRing', ell(18.3, -7.25, 0.62, 0.56)), ...as('eyeball', dot(18.34, -7.25, 0.44, false)), ...as('snout', ell(20.75, -6.3, 0.3, 0.34)), k('20.7,-5.7 20,-5.5 19.3,-5.7', 0.14),
  ...range(4).map((i) => pk(`M${7 + i * 0.28} 0v-0.5M${15.9 + i * 0.25} 0v-0.45`, 0.1)),
] });

/** One of the heads of Mount Rushmore, 18 m from crown to chin, with whatever makes the man recognisable on top. */
const giant = (x, y, hair, ...more) => {
  const face = [...hair, ...near(body('0,0.6 3,1.2 4.7,3.8 5,7.4 4.7,11 3.6,14.6 1.9,17.4 0,18'), 0.5),
    ...as('hollow', ...twins(ell(2.35, 7.3, 1.45, 0.95))), ...twins(...near(tube([[0.9, 6.1, 0.5], [2.5, 5.7, 0.62], [4.2, 6.5, 0.4]]), 0.3), ell(2.35, 7.5, 0.95, 0.5)), ...twins(k('1.3,8.5 2.4,8.8 3.5,8.4', 0.25)),
    ...near([tube([[0, 5.9, 0.62], [0, 8.6, 0.8], [0, 11.2, 1.15]]), ell(0, 11.4, 1.6, 0.86)], 0.4), ...near(body('0,13.4 1.1,13.2 2.2,13.8 1.2,14.6 0,14.9'), 0.3), k('-2.2,13.9 0,14.05 2.2,13.9', 0.28), ...twins(k('1.9,11.2 2.9,12.6 3.1,14', 0.3)), k('-1.1,15.7 0,15.95 1.1,15.7', 0.3), ...more];
  return face.map((q) => ({ ...q, segs: transform(q.segs, [1, 0, 0, 1, x, y]) }));
};

export const closeups = {
  // ───────── leaves and a cactus ─────────
  'maple-leaf': { at: { width: ['x', -58, 58] }, sym: true, shapes: [
    ...as('stem', l('0,90 1.2,104 5,122', 2.6)),
    body('0,0! 2.2,6 5,12 13,18! 9.6,23 8.8,31 10,41 13,49.6 16.6,50.4 20.4,45.6 24.6,37.4 27,27! 31.4,30.6 38.4,29.4 46.6,25.6 55,20! 51.4,28.4 50.6,35.6 58,43! 49.4,45.8 42.2,49.8 36.6,55.6 36,60.6 39.4,62.4 45,61.6 53,60! 48.4,65.6 45.8,71.4 47,78! 38.4,78.8 28,82 17,87.4 8,91 1.4,92! 0,92!'),
    pk('M0 91V7', 1), ...twins(k('0,91.4! 13,74 32,49 51.6,23.4', 0.9), k('0,91.4! 20,79.4 49,62', 0.8)),
    ...inked('rib', pk('M0 91V5', 0.9), ...twins(k('0,91.4! 13,74 32,49 52.6,22', 0.8), k('0,91.4! 20,79.4 50,61.6', 0.7), k('0,40! 5,31 11.6,20', 0.55), k('0,56! 4.6,49 9,38', 0.5), k('0,24! 2.4,18 4.4,12', 0.4), k('25,58.4! 27.4,44 27.2,30', 0.5), k('28.4,54! 42,47 55,43', 0.55), k('38,41! 44,36 50,34', 0.45), k('17,69! 17.6,60 15.4,53', 0.45), k('26,76! 36,75.4 45.4,77', 0.5), k('34,71.4! 37,67 38,63.4', 0.4), k('18,80! 24,81 30,80.8', 0.4)))] },
  // Lies on its side, 50 cm from the lobes to the tip; the stalk comes on top.
  monstera: { at: { length: ['x', 0, 100] }, shapes: [
    ...as('stem', l('11,0 0,1.6 -16,5', 2.6)),
    f(xy((() => { const half = [[9, 0, true], [5, -5], [1.4, -13], [0, -23], [4.6, -33], [14, -41], [26, -45.4], [39, -45.8], [52, -42.4], [65, -36], [78, -26.6], [89, -15.4], [96, -6], [100, 0, true]]; return [...half, ...half.slice(1, -1).reverse().map(([a, b]) => [a, -b])]; })())),
    ...[[22, -15.4, 17, -50], [36, -14.6, 37.4, -50], [50, -13, 58, -47], [63, -10.8, 77, -38], [75, -8, 92, -24], [25, 15, 21, 50], [39, 14.4, 41.6, 50], [53, 12.6, 62, 46], [66, 10.2, 80.6, 36], [78, 7.2, 94, 20]].flatMap(([x0, y0, x1, y1]) => [{ ...tube([[x0, y0, 1.1], [(x0 + x1) / 2 + 0.6, (y0 + y1) / 2, 1.5], [x1, y1, 2.6]]), kind: 'c' }, dot(x0, y0, 1.1)]),
    ...[[28.6, -7.4, -10], [43, -6.8, 6], [56.6, -5.8, 14], [69, -4.7, 20], [31.6, 7, 10], [46, 6.4, -6], [59.6, 5.4, -14], [72, 4.2, -20]].map(([x, y, a]) => { const [co, si] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]; return c(xy([[-3.2, 0], [-1.4, -1.35], [1.6, -1.2], [3.4, 0], [1.6, 1.2], [-1.4, 1.35]].map(([u, v]) => [x + u * co - v * si, y + u * si + v * co]))); }),
    k('10,0! 98,0!', 1.3), ...inked('rib', k('10,0! 99,0!', 1), ...overUnder(k('13,0! 9,-14 9.4,-31', 0.7), k('26,0! 26.6,-20 27.6,-42', 0.75), k('40,0! 44,-20 47.4,-40', 0.7), k('54,0! 60.6,-17 67.6,-31.6', 0.65), k('67,0! 74.6,-10 84,-18', 0.55), k('80,0! 87,-5 92.6,-7.6', 0.45)))] },
  'clover-leaf': { shapes: [...as('stem', l('0,1 -0.6,32 4,60 14,82', 3.4)), ...range(4).flatMap((i) => leaflet(((i * 2 + 1) * Math.PI) / 4))] },
  // Saguaro in tenths of a metre: 12 m high, its trunk 65 cm thick.
  'cactus-saguaro': { at: { height: ['y', -120, 0] }, shapes: [
    ...fluted([[0, -46, 2], [6.4, -47.4, 2.4], [10.8, -51.4, 2.6], [12, -58, 2.7], [12, -76, 2.8], [12, -93, 2.5]], 5), ...fluted([[0, -57, 2], [-7, -58.2, 2.4], [-12, -62.6, 2.6], [-13.2, -70, 2.7], [-13.2, -88, 2.7], [-13.2, -104, 2.3]], 5),
    ...fluted([[0, 0, 3], [0, -28, 3.3], [0, -70, 3.4], [0, -104, 3.1], [0, -117.3, 2.7]], 7), ...fluted([[1.6, -70, 1.6], [5.4, -70.8, 1.9], [7.2, -74, 2], [7.4, -86, 1.9]], 4), ...fluted([[-1.4, -40, 1.6], [-5.2, -40.6, 1.9], [-7.4, -44, 2], [-7.6, -53, 1.8]], 4)] },
  // ───────── ice, crystals and a cloud ─────────
  // A hailstone sawn in half: layers of clear and of milky ice, ending in knobs.
  hailstone: { shapes: (() => {
    const ring = (r, knob, seed, n = 15) => f(xy(range(n).map((i) => { const a = ((i + chance(i + seed) * 0.5) / n) * TURN; const q = r * (1 + knob * (chance(i * 3 + seed) - 0.5)); return [q * Math.cos(a), q * 0.97 * Math.sin(a)]; })));
    const clear = (...rings) => patch('clear', ...rings); const milky = (...rings) => patch('milky', ...rings);
    return [ring(50, 0.13, 3, 21), ...clear(ring(43.6, 0.14, 21)), ...milky(ring(36.6, 0.13, 37)), ...clear(ring(29.6, 0.13, 53)), ...milky(ring(24, 0.13, 71)), ...clear(ring(16, 0.14, 83)), ...milky(ring(8.6, 0.2, 97, 9)), ...patch('milky', ...range(34).map((i) => { const a = i * 2.4; const r = [40.2, 26.8, 12.2][i % 3] + (chance(i) - 0.5) * 3.4; return ell(r * Math.cos(a), r * 0.97 * Math.sin(a), 0.42 + chance(i + 9) * 0.4, 0.42 + chance(i + 9) * 0.4); }))];
  })() },
  // Naica: the largest beam stands 12 m tall between smaller ones.
  'quartz-point': { at: { length: ['y', -120, 0] }, shapes: [
    ...beam(12, 0, -40, -86, 5.6), ...beam(-6, 0, 43, -70, 5), ...beam(-3, 0, 22, -100, 4.2), ...beam(0, 0, 0, -120, 9), ...beam(20, 0, 52, -30, 4), ...beam(-12, 0, -56, -44, 5), ...beam(15, 0, 28, -47, 4.6), ...beam(-20, 0, -27, -34, 3.8), ...beam(34, 0, 46, -15, 2.8), ...beam(-34, 0, -48, -14, 2.8),
    ...as('cavern', ...[-46, -34, -22, -10, 2, 14, 26, 38, 48].flatMap((x, i) => near(ell(x, -2.6 - chance(i) * 1.2, 7.6, 2.6 + chance(i) * 1.2), 0.6)))] },
  // Tsar Bomba in kilometres: 64 high, cap 95 across, foot 40 across.
  'mushroom-cloud': { at: { height: ['y', -64, 0] }, shapes: [
    ...as('dust', tube([[0, -1, 12], [0, -9, 8.6], [0, -22, 7.6], [0, -34, 9], [0, -42, 13]]), ...range(6).flatMap((i) => [-1, 1].flatMap((s) => puff(s * (5.4 + (i % 2) * 1.2 + (i > 4 ? 2 : 0)), -9 - i * 5.4, 3.6 + chance(i + s) * 1.2, 4.2))), ...range(6).flatMap((i) => puff((i % 2 ? 1.8 : -1.6), -8 - i * 5.6, 3.6, 4.4)), ...[-10.6, 10.6, -5.4, 5.4, 0].flatMap((x, i) => puff(x, -33.4 + (i % 2) * 0.6, 4, 2.6))),
    ...as('dust', ...[[-15.4, 4.4], [15.4, 4.4], [-10, 5], [10, 5], [-4, 5.2], [4, 5.2], [0, 4], [-18, 2.6], [18, 2.6], [-7, 3.4], [7, 3.4], [13, 3], [-13, 3]].flatMap(([x, r]) => puff(x, -r, r + 0.4 > 20 - Math.abs(x) ? 20 - Math.abs(x) : r + 0.4, r))),
    ell(0, -49.4, 41, 12), ...as('glow', ...[-30, -19, -8, 4, 15, 27].flatMap((x, i) => puff(x, -40.4 + (i % 2), 5.6, 4))),
    ...[[-15, -56.4, 7.4], [15, -56.6, 7.2], [0, -55.4, 8.6], [-28.6, -54, 7.2], [28.4, -54.2, 7], [-38.6, -50, 6.6], [38.8, -50.2, 6.4], [-8, -51.6, 8], [9.6, -51.8, 7.6], [-22, -50.6, 8], [23.4, -50.4, 7.6], [-33, -47.8, 7], [33.4, -48, 6.6], [-41.2, -46, 6.3, 5.6], [41.4, -46, 6.1, 5.4], [-14.6, -46.6, 7.4], [1, -46.4, 7.8], [16, -46.4, 7.2], [-26.4, -44.6, 6.8, 6], [27, -44.6, 6.6, 6], [-36, -43, 5.6, 4.8], [36.2, -43, 5.6, 4.8], [-7.6, -42, 6.4, 5], [8.4, -42, 6.2, 5], [-18.6, -41.8, 5.8, 4.6], [19.4, -41.8, 5.6, 4.6]].flatMap(([x, y, a, b]) => puff(x, y, a, b))] },
  // ───────── proteins, in nanometres ─────────
  // DNA (two strands that cross eight times) runs round a spool of eight histones: H3, H4, H2B and H2A, each twice.
  'dna-spool': { sym: true, shapes: [
    ...as('gap', dot(0, 0, 4.6, false)), ...as('rung', ...range(80).filter((i) => Math.abs(Math.sin((i / 80) * TURN * 8)) > 0.3).map((i) => { const a = (i / 80) * TURN; const d = Math.sin(a * 8); return l(xy([[(4.25 + d) * Math.cos(a), (4.25 + d) * Math.sin(a), true], [(4.25 - d) * Math.cos(a), (4.25 - d) * Math.sin(a), true]]), 0.16); })),
    ...range(16).flatMap((i) => [-1, 1].flatMap((side) => { const s = i % 2 ? side : -side; const pts = range(7).map((j) => { const a = ((i + j / 6 - 0.5) / 16) * TURN; const r = 4.25 + s * Math.sin(a * 8); return [r * Math.cos(a), r * Math.sin(a)]; }); const strand = as(s > 0 ? 'strand1' : 'strand2', l(xy(pts), 0.5)); return side > 0 ? near(strand, 0.16) : strand; })),
    ...['h3', 'h4', 'h2b', 'h2a', 'h2a', 'h2b', 'h4', 'h3'].flatMap((tone, i) => { const a = ((i + 0.5) / 8 - 0.25) * TURN; const at = (r, q) => [r * Math.cos(a + q), r * Math.sin(a + q)]; return as(tone, ...near(dot(...at(1.55, 0), 1.2, false), 0.14), ...coil([[...at(2.3, -0.3), 0.44], [...at(2.36, 0), 0.46], [...at(2.3, 0.3), 0.44]], 0.12, 0.34), ...coil([[...at(0.75, 0), 0.36], [...at(1.6, 0.12), 0.4]], 0.12, 0.34)); })] },
  // Haemoglobin: two pairs of folded chains, each holding a flat red haem with an iron atom in its middle.
  haemoglobin: { m: ['x', 0, 1], shapes: [[1, 1], [-1, 1], [1, -1], [-1, -1]].flatMap(([a, b]) => {
    const at = (list) => list.map(([x, y, r]) => [50 + a * x, 45 + b * y, r]);
    const chain = [f(xy(at([[3, 7], [9, 2.4], [24, 2], [38, 2.4], [47.6, 10], [49.4, 23], [43, 37], [27, 44.4], [11, 41], [3, 27]]))), ...coil(at([[8, 9, 5], [22, 6.4, 5.4], [37, 7.6, 5.2]])), ...coil(at([[43.6, 13, 5.2], [44.6, 23, 5.4], [40.4, 33.4, 5]])), ...coil(at([[33.6, 38.6, 5], [22, 39.6, 5.4], [11, 35, 5]])), ...coil(at([[7.4, 28, 4.6], [7.6, 21, 4.6], [9, 15, 4.4]])),
      ...coil(at([[17, 15.4, 4.4], [27, 14.4, 4.6], [36, 17, 4.4]])), ...coil(at([[16, 31.4, 4.4], [26, 32.2, 4.6], [35, 29, 4.4]]))];
    return [...(a * b > 0 ? chain : as('beta', ...chain)), ...near([...as('heme', ...range(4).map((i) => { const t = (i / 4 + (a * b > 0 ? 0.06 : 0.17)) * TURN; return ell(50 + a * 27 + 3.5 * Math.cos(t), 45 + b * 23.4 + 2.7 * Math.sin(t), 2.7, 2.2); }), dot(50 + a * 27, 45 + b * 23.4, 2.6, false)), ...as('iron', dot(50 + a * 27, 45 + b * 23.4, 1.35, false))], 0.9)];
  }) },
  // ───────── a squirrel, and figures that people made ─────────
  squirrel: squirrel(true),
  'grey-squirrel': squirrel(false),
  // The Venus of Willendorf in millimetres.
  figurine: { at: { height: ['y', 0, 111] }, sym: true, shapes: [
    ...twins(...near(f('0.8,84 12,80 26,80 28,87 24.6,96 18.6,102.6 16,107 14.6,111! 4.4,111! 3.6,106 2,98'), 1)), body('0,25 9,25.6 17,29 21.6,36 22.4,46 21.6,56 25,65 28.5,74 28.2,83 23,89 14,91.4 6,91 0,92.4'),
    ...near(body('0,49 11,51 18.6,57.6 20.4,66.6 16.4,75.6 8.6,80.6 0,82'), 1.2), k('-1.3,74.6 0,73.6 1.3,74.6 0,76.4 -1.3,75', 0.9), k('-20,79.6 -10,86 0,91.6 10,86 20,79.6', 0.9),
    ...twins(...near(f('1.2,40 6.4,34.6 14,34.4 20,40 21.4,49 17.6,56.4 10.6,59.4 4,56.6 1,50'), 1.1), ...near(l('21.4,34 23.6,42 21.6,47.6 14,46.8 7,43.4', 3.2), 0.7), ...[0, 1, 2].map((i) => k(`${7.6 - i * 0.4},${42.4 + i * 1.1} ${10},${43.8 + i * 1.1}`, 0.4))),
    ...near(ell(0, 14, 13.6, 14), 1.2), ...range(7).map((i) => { const y = 3 + i * 3.5; const w = 13.4 * Math.sqrt(Math.max(0, 1 - ((y - 14) / 14) ** 2)); return k(`${-w},${y - 0.6} ${-w * 0.5},${y + 1.1} 0,${y + 1.7} ${w * 0.5},${y + 1.1} ${w},${y - 0.6}`, 0.8); }),
    pk(range(8).flatMap((i) => { const y = 1.4 + i * 3.5; const w = 12.6 * Math.sqrt(Math.max(0, 1 - ((y - 14) / 14) ** 2)); const n = Math.max(2, Math.round(w / 1.5)); return range(n).map((j) => { const x = -w + ((j + 0.5 + (i % 2) * 0.3) * 2 * w) / n; return `M${x.toFixed(1)} ${(y + 0.7 + 1.4 * (1 - (x / w) ** 2)).toFixed(1)}v1.5`; }); }).join(''), 0.45)] },
  // The Penny Black in millimetres. It was cut from the sheet with scissors: holes along the edge came only in 1854.
  'penny-black': { shapes: [
    box(0, 0, 19, 22), ...patch('print', box(0.6, 0.6, 17.8, 20.8)), ...patch('engraving', box(2.5, 3.3, 14, 15.2)), ...inked('print', ...range(14).map((i) => k(`${2.5 + i},3.3! ${3.2 + i},7 ${2.5 + i},11 ${3.2 + i},15 ${2.5 + i},18.5!`, 0.16))),
    ...patch('portrait', f('6.7,6.1 5.9,7.6 5.75,8.6 5.5,9.2 4.5,10.7! 5.1,11 4.95,11.5 5.25,11.8 5,12.2 5.35,12.7 5.2,13.4 6,14.1 7.6,14.1 8.1,15.4 7.4,17.2! 9.6,18.2 12.8,17.2! 12,15.4 12.1,13.6 12.6,11.9 14.8,11.2 15.4,9.4 14.4,8.1 13.4,6.6 11.2,5 8.6,4.9')),
    ...patch('locks', f('7,5.9 8.8,4.9 11.2,5 13.4,6.6 14.4,8.1 15.4,9.4 14.8,11.2 12.6,11.9 11,11.7 9.6,10.4 9,8.4 7.8,7.2')), ...inked('portrait', k('7.4,5.5 10,6 12.4,7.4 13.6,8.6', 0.42), ...range(6).map((i) => k(`${8 + i * 0.95},${5.4 + i * 0.42} ${8.3 + i * 0.95},${4.6 + i * 0.44}`, 0.3))),
    ...inked('engraving', k('8,7.6 10,8.6 11.4,10.6', 0.16), k('9.2,6.8 11.6,8 13,10.8', 0.16), k('12.6,9 14,9.2 14.4,10.4', 0.16), k('6.1,8.9 6.8,8.7 7.3,9', 0.22), k('6.2,9.5 6.7,9.3 7.1,9.6', 0.3), k('5.3,11.8 6.1,11.8', 0.2), k('9.7,10.9 10.3,11.1 10.1,12 9.6,12.1', 0.2), k('8.3,14.2 9.8,13.2 10.4,12.2', 0.2)),
    ...inked('portrait', ...words('POSTAGE', 9.5, 1.35, 1.2, 0.26), ...words('ONE PENNY', 9.5, 19.25, 1.3, 0.26), ...[1.9, 17.1].flatMap((x) => [pk(`M${x} 1.1V2.9M${x - 0.9} 2H${x + 0.9}M${x - 0.6} 1.4L${x + 0.6} 2.6M${x + 0.6} 1.4L${x - 0.6} 2.6`, 0.2), ...words(x < 9 ? 'T' : 'G', x, 19.3, 1.2, 0.28)]), ...[1.5, 17.5].flatMap((x) => range(12).map((i) => pk(`M${x - 0.5} ${4 + i * 1.22}L${x} ${4.5 + i * 1.22}L${x + 0.5} ${4 + i * 1.22}`, 0.16)))),
  ] },
  // Two frames of a 35 mm colour slide film: 36 × 24 mm each, eight holes to a frame.
  'film-35': { at: { width: ['y', 0, 35] }, shapes: [
    ...filmStrip(77.4, 35, 2), ...[1, 40.4].flatMap((x, i) => [
      ...patch('sky', box(x, 5.5, 36, 24)), ...(i ? [...patch('water', box(x, 20, 36, 9.5)), ...patch('sail', p(`M${x + 17} 8L${x + 17} 20.6L${x + 7.6} 20.6z M${x + 18} 9.6L${x + 25.6} 20.6L${x + 18} 20.6z`)), ...patch('boat', p(`M${x + 6.6} 21.4H${x + 28}L${x + 24.6} 25H${x + 10}z`)), ...inked('sail', k(`${x + 2},26.8 ${x + 6},26.2 ${x + 10},26.8`, 0.3), k(`${x + 24},27.6 ${x + 29},27 ${x + 33},27.6`, 0.3))]
        : [...patch('sun2', dot(x + 27.6, 11, 2.3)), ...patch('peak2', p(`M${x} 23L${x + 7} 13.6L${x + 11} 18L${x + 17.6} 9.6L${x + 26} 20L${x + 29.6} 16.8L${x + 36} 23V29.5H${x}z`)), ...patch('sail', p(`M${x + 17.6} 9.6L${x + 21} 13.8L${x + 18.6} 13.2L${x + 17} 14.6L${x + 14.6} 13.4z`)), ...patch('meadow', p(`M${x} 24.4C${x + 6} 21.8 ${x + 13} 22.6 ${x + 19} 24.6S${x + 30} 25.8 ${x + 36} 23.4V29.5H${x}z`))]),
    ]),
  ] },
  // IMAX film in millimetres: 70 mm wide, it lies on its side, with fifteen holes to every frame of 69.6 × 48.5 mm.
  'film-70': { at: { width: ['y', 0, 70] }, shapes: [
    ...filmStrip(112, 70, 3.4), ...[-50.05, 21.2, 92.45].flatMap((x, i) => { const [a, b] = [Math.max(0, x), Math.min(112, x + 69.6)]; const inside = (d) => (i === 1 ? patch(...d) : []);
      return [...patch('sky', box(a, 10.75, b - a, 48.5)), ...patch('peak2', p(i === 1 ? `M${x} 44L${x + 9} 33L${x + 15} 38L${x + 29} 19L${x + 41} 34L${x + 48} 28L${x + 69.6} 45V59.25H${x}z` : `M${a} ${i ? 44 : 33}L${b} ${i ? 28 : 45}V59.25H${a}z`)), ...inside(['sail', p(`M${x + 29} 19L${x + 35.4} 27L${x + 31} 25.6L${x + 27.6} 28.8L${x + 22.6} 27.6z`)]), ...inside(['sun2', dot(x + 55, 19.4, 4)]), ...patch('water', box(a, 48.4, b - a, 10.85)), ...inside(['meadow', p(`M${x} 46.6C${x + 8} 44 ${x + 18} 44.6 ${x + 27} 48.6C${x + 23} 52.4 ${x + 10} 52.8 ${x} 52.4z`)]), ...(i === 1 ? inked('sail', k(`${x + 34},53 ${x + 42},52.4 ${x + 50},53`, 0.5), k(`${x + 46},56.4 ${x + 55},55.8 ${x + 63},56.4`, 0.5)) : [])]; }),
  ] },
  // The Twin Towers in metres: 63.4 m wide, 417 and 415 m high, with close-set columns and two bands for the lift lobbies.
  'twin-towers': { shapes: [[96, 415, true], [0, 417, false]].flatMap(([x, h, back]) => {
    const all = [R(x, 0, 63.4, h), ...inked('window', ...vl(range(20).map((i) => x + 4.1 + i * 2.9), 26, h - 12, 1.15)), ...inked('lobby', ...[[160, 8], [294, 8], [h - 6, 6]].map(([y, w]) => pk(`M${x} ${-y}H${x + 63.4}`, w))), ...inked('window', ...vl(range(7).map((i) => x + 6.4 + i * 8.4), 0, 20, 4.6))];
    return back ? all : [...near([R(x, 0, 63.4, h)], 3), ...all];
  }) },
  // Leaf of the giant water lily from above: the edge stands up like the rim of a pan, with two small gaps to let rain out.
  'victoria-leaf': { shapes: [
    dot(0, 0, 50, false), ...patch('rim2', p('M-50 0a50 50 0 1 0 100 0a50 50 0 1 0 -100 0zM-45.6 0a45.6 45.6 0 1 1 91.2 0a45.6 45.6 0 1 1 -91.2 0z')), k(xy(range(49).map((i) => [45.6 * Math.cos((i / 48) * TURN), 45.6 * Math.sin((i / 48) * TURN)])), 0.7),
    ...inked('rib', ...range(15).flatMap((i) => { const a = ((i + 0.5) / 15) * TURN + 0.04 * Math.sin(i * 5); const at = (r, t) => `${(r * Math.cos(a + t)).toFixed(2)},${(r * Math.sin(a + t)).toFixed(2)}`; return [k(`0,0! ${at(24, 0)}!`, 0.95), k(`${at(24, 0)}! ${at(35, 0.07)} ${at(45.4, 0.12)}!`, 0.6), k(`${at(24, 0)}! ${at(35, -0.07)} ${at(45.4, -0.12)}!`, 0.6), ...[14, 20, 29, 37].map((r) => k(xy([[(r - 1) * Math.cos(a), (r - 1) * Math.sin(a)], [r * 1.02 * Math.cos(a + 0.209), r * 1.02 * Math.sin(a + 0.209)], [(r - 1) * Math.cos(a + 0.419), (r - 1) * Math.sin(a + 0.419)]]), 0.3))]; })),
    ...[1.2, 1.2 + Math.PI].map((t) => c(xy([[50.6 * Math.cos(t - 0.035), 50.6 * Math.sin(t - 0.035), true], [45.8 * Math.cos(t), 45.8 * Math.sin(t), true], [50.6 * Math.cos(t + 0.035), 50.6 * Math.sin(t + 0.035), true]]))),
  ] },
  // Mount Rushmore in metres: Washington, Jefferson, Theodore Roosevelt and Lincoln; every head measures 18 m.
  'mount-rushmore': { at: { face: ['y', -44, -26] }, shapes: [
    f('-34,0! -33,-12 -31,-26 -28,-38 -22,-45.6 -14,-46.6 -8,-44.4 -1,-45 6,-42 13,-42.6 21,-41 27,-36 31,-24 33,-10 34,0!'),
    ...as('scree', ...range(24).flatMap((i) => { const x = -29.6 + (i % 12) * 5.3 + chance(i) * 1.6; const y = -1.6 - (i < 12 ? 4 : 0) - chance(i + 9) * 2; const r = 2.4 + chance(i + 3) * 1.2; return near(f(xy(range(6).map((j) => { const a = ((j + chance(i * 7 + j) * 0.6) / 6) * TURN; return [x + r * 1.35 * Math.cos(a), Math.min(0, y + r * Math.sin(a)), true]; }))), 0.24); })),
    ...near(f('-30,-13 -27.6,-22 -24,-27.4 -16,-27.4 -12,-22 -9.6,-13'), 0.5), k('-20,-26 -21,-20 -20.4,-13', 0.4), k('-24,-26.4 -23,-19 -25,-13', 0.4), k('-16,-26.4 -17,-19 -15,-13', 0.4),
    ...giant(6, -38.6, near(body('0,-0.8 3.4,-0.4 5.6,2 6.1,6 5.7,9.6 0,10'), 0.5), ...near(f('0,11.9 2,12.2 3.9,14 3.2,15 0,14.2 -3.2,15 -3.9,14 -2,12.2'), 0.4), pk('M-3 14.4L-1.6 12.8M-1.6 14.2L-0.8 12.6M1.6 14.2L0.8 12.6M3 14.4L1.6 12.8', 0.25), ...as('hollow', ...twins(pk('M0.8 7.3A1.6 1.3 0 0 1 4 7.3A1.6 1.3 0 0 1 0.8 7.3', 0.24)))),
    ...giant(-7.4, -42.4, near(body('0,-1 3.6,-0.6 6,1.8 6.8,6 6.6,11 5.4,13.6 0,13'), 0.5), pk('M-4.4 1.6C-2.4 0.2 -0.4 1.2 0 2.6M4.4 1.8C2.6 0.2 0.8 1 0 2.6M5.6 5L5.4 11M-5.6 5L-5.4 11', 0.3)),
    ...giant(19, -37.6, near(body('0,-1 3.6,-0.4 6,2 6.4,6.4 5.8,10 0,10'), 0.5), ...near(f('-5,8.6 -4.6,12.4 -3.4,14.4 -2.3,15 0,15.4 2.3,15 3.4,14.4 4.6,12.4 5,8.6 5.4,12.6 4.6,16.4 2.4,18.6 0,19.2 -2.4,18.6 -4.6,16.4 -5.4,12.6'), 0.4), pk('M-3.8 14.6L-3.4 17M-2 15.6L-1.8 18M0 16V18.6M2 15.6L1.8 18M3.8 14.6L3.4 17M-3.6 0.4L-1.6 2.4M-5 2.2L-3.2 3.4M2.8 0.2L-1 1.8', 0.3)),
    ...giant(-20, -44, near([body('0,-0.6 3.4,-0.2 5.8,2 6.8,6 7.2,11 6,14 0,13'), ...twins(ell(6.2, 9.4, 1.5, 2.4))], 0.5), pk('M-4.2 1.4C-2.6 0.6 2.6 0.6 4.2 1.4M5.4 3L6 6M-5.4 3L-6 6M5.2 8H7.4M5.2 10.4H7.4M-5.2 8H-7.4M-5.2 10.4H-7.4', 0.3))] },
  // The great bull in Lascaux, in centimetres: drawn in black on the pale wall of the cave, the horns turned towards you.
  'cave-bull': { at: { length: ['x', 0, 520] }, shapes: (() => {
    const outline = '2,134 5,118 26,106 56,90 78,72 100,66 132,50 172,33 232,40 300,54 370,57 432,50 478,64 500,92 507,130 500,170 486,200 492,232 500,262! 474,262! 466,232 452,206 428,190 380,192 300,203 232,206 200,204 190,228 192,262! 164,262! 160,228 148,200 126,178 108,162 88,154 58,155 26,152 8,146 2,134';
    const horns = [tube([[72, 82, 7], [62, 62, 7], [40, 48, 6.4], [30, 28, 5], [40, 4, 2], [46, -4, 0.8]]), tube([[92, 74, 7], [88, 52, 7], [68, 36, 6.4], [62, 14, 5], [76, -10, 2], [83, -17, 0.8]])];
    const smear = (...pts) => tube(pts);
    return [f('-46,60 -30,14 6,-26 70,-52 150,-40 240,-30 330,-22 420,-34 510,-16 556,40 566,120 558,210 524,284 430,300 320,284 210,304 110,290 30,240 -24,196 -48,130'), k('-30,200 60,214 150,250', 1.6), k('330,-14 352,8 420,14 470,34', 1.6), k('250,300 262,270 300,250', 1.4),
      ...patch('pale', f(outline)), ...inked('soot', ...horns, smear([500, 92, 5], [514, 116, 5], [516, 152, 4], [511, 184, 6], [508, 206, 8], [506, 226, 2]), l(outline, 7), smear([120, 172, 3], [150, 196, 10], [190, 206, 6]), smear([230, 206, 2], [300, 201, 8], [380, 191, 9], [430, 188, 3]), smear([132, 52, 3], [172, 39, 8], [232, 45, 5], [290, 54, 2]), smear([226, 206, 3], [240, 232, 4], [250, 262, 3]), smear([212, 210, 3], [216, 236, 4], [220, 262, 3]), smear([432, 194, 3], [424, 228, 4], [430, 262, 3]), smear([400, 194, 2], [396, 228, 3], [404, 262, 3]),
        smear([186, 262, 2], [174, 266, 5], [160, 262, 3]), smear([502, 262, 2], [488, 266, 5], [472, 262, 3]), l('150,40 156,90 144,140 150,180', 3), l('70,96 64,104 70,110 82,110 88,103 82,97 70,96', 2.4), ell(76, 103.4, 4, 3), ...[[20, 128], [30, 138], [16, 140], [40, 124], [44, 142], [54, 130], [58, 114], [62, 146], [70, 130], [90, 118], [92, 138], [104, 104], [108, 124], [118, 88], [122, 112], [136, 98], [140, 124]].map(([x, y], i) => ell(x, y, 3.2 + chance(i) * 1.4, 2.8 + chance(i + 5) * 1.2)))];
  })() },
};
