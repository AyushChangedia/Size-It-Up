// Flying reptiles seen from above with wings spread, the head turned aside, in percent of the wingspan: x from -50 to 50, the
// middle of the body at 0, 0 and the head up. Lengths of arm, wing finger, neck, skull, legs and tail are the measured shares.
import { as, chance, dot, f, k, near, patch, range, tail, tube } from './pen.mjs';
import { shade } from './upright.mjs';
import { along, moved, num, place } from './saurians.mjs';

/** Heads in profile, beak to the right: outline above and below the gape, eye, opening in front of it, teeth, what grows on top. */
const HEADS = {
  azhdarchid: { top: '0,-0.05 0.03,-0.12 0.09,-0.155 0.17,-0.16 0.25,-0.185 0.33,-0.22 0.41,-0.19 0.5,-0.135 0.66,-0.09 0.84,-0.045 1,0.004!', low: '0.84,0.012 0.6,0.014 0.4,0.018 0.22,0.03 0.1,0.05 0.02,0.04', jaw: '0.06,0.035 0.22,0.036 0.42,0.026 0.7,0.02 0.985,0.008! 0.8,0.042 0.56,0.058 0.36,0.075 0.18,0.09 0.06,0.08', eye: [0.14, -0.085, 0.02], open: '0.24,-0.075 0.32,-0.135 0.44,-0.1 0.56,-0.05 0.4,-0.03', beak: '0.46,-0.16 0.66,-0.09 0.84,-0.045 1,0.004! 0.84,0.012 0.6,0.014 0.44,0.016', crest: '0.17,-0.15 0.24,-0.2 0.33,-0.235 0.43,-0.19 0.52,-0.125 0.38,-0.15' },
  hatzeg: { top: '0,-0.08 0.02,-0.19 0.08,-0.25 0.17,-0.255 0.26,-0.26 0.36,-0.275 0.46,-0.245 0.58,-0.18 0.74,-0.12 0.9,-0.05 1,0.012!', low: '0.84,0.02 0.6,0.022 0.4,0.03 0.22,0.045 0.1,0.07 0.02,0.06', jaw: '0.06,0.055 0.22,0.055 0.42,0.04 0.7,0.03 0.985,0.018! 0.82,0.075 0.6,0.105 0.38,0.13 0.18,0.15 0.05,0.13', eye: [0.15, -0.135, 0.021], open: '0.25,-0.1 0.33,-0.19 0.48,-0.16 0.62,-0.08 0.44,-0.04', beak: '0.52,-0.215 0.74,-0.12 0.9,-0.05 1,0.012! 0.84,0.02 0.6,0.022 0.5,0.026', crest: '0.19,-0.245 0.28,-0.265 0.38,-0.285 0.5,-0.24 0.6,-0.17 0.42,-0.22' },
  pteranodon: { top: '0.02,-0.05 0.03,-0.13 0.1,-0.165 0.2,-0.15 0.34,-0.12 0.52,-0.095 0.72,-0.085 0.88,-0.09 1,-0.11!', low: '0.86,-0.04 0.68,-0.005 0.48,0.015 0.3,0.03 0.14,0.05 0.03,0.04', jaw: '0.06,0.045 0.24,0.036 0.46,0.024 0.68,0.004 0.93,-0.045! 0.8,0.03 0.6,0.07 0.4,0.09 0.2,0.095 0.06,0.09', eye: [0.13, -0.085, 0.024], open: '0.22,-0.05 0.28,-0.105 0.42,-0.075 0.54,-0.04 0.38,-0.02', beak: '0.4,-0.112 0.52,-0.095 0.72,-0.085 0.88,-0.09 1,-0.11! 0.86,-0.04 0.68,-0.005 0.48,0.015 0.38,0.02', crest: '0.3,-0.12 0.18,-0.2 0.02,-0.31 -0.2,-0.43 -0.46,-0.52 -0.68,-0.55! -0.6,-0.45 -0.4,-0.33 -0.18,-0.2 -0.02,-0.1 0.12,-0.13' },
  rhamph: { top: '0,-0.07 0.03,-0.17 0.12,-0.225 0.24,-0.22 0.4,-0.16 0.6,-0.105 0.82,-0.055 0.95,-0.01 1,0.045!', low: '0.88,0.02 0.7,0.015 0.5,0.02 0.3,0.035 0.14,0.06 0.02,0.06', jaw: '0.06,0.055 0.24,0.05 0.46,0.035 0.7,0.032 0.9,0.03 1.0,-0.03! 0.94,0.075 0.76,0.1 0.54,0.11 0.32,0.13 0.16,0.145 0.05,0.12', eye: [0.21, -0.125, 0.052], open: '0.33,-0.07 0.4,-0.12 0.5,-0.09 0.58,-0.05 0.46,-0.035', beak: '0.88,-0.036 0.95,-0.01 1,0.045! 0.88,0.02', teeth: [8, 0.36, 0.9, 0.085, 0.05] },
  dactyl: { top: '0,-0.06 0.02,-0.14 0.08,-0.185 0.18,-0.185 0.3,-0.175 0.44,-0.165 0.56,-0.13 0.7,-0.085 0.86,-0.045 1,0.002!', low: '0.84,0.012 0.6,0.014 0.4,0.02 0.22,0.035 0.1,0.055 0.02,0.045', jaw: '0.06,0.04 0.22,0.04 0.42,0.03 0.7,0.022 0.985,0.008! 0.8,0.044 0.56,0.062 0.36,0.082 0.18,0.1 0.06,0.09', eye: [0.17, -0.11, 0.036], open: '0.27,-0.06 0.34,-0.115 0.46,-0.085 0.57,-0.045 0.42,-0.025', beak: '0.86,-0.045 1,0.002! 0.86,0.012', crest: '0.3,-0.165 0.38,-0.235 0.48,-0.255 0.57,-0.2 0.64,-0.11 0.48,-0.15', teeth: [16, 0.5, 0.97, 0.022, 0.008] },
  dimorph: { top: '0,-0.1 0.02,-0.26 0.09,-0.38 0.2,-0.42 0.34,-0.44 0.5,-0.44 0.66,-0.39 0.82,-0.28 0.94,-0.13 1,0.04!', low: '0.88,0.02 0.7,0.02 0.5,0.025 0.3,0.04 0.14,0.07 0.02,0.07', jaw: '0.06,0.06 0.24,0.055 0.46,0.04 0.7,0.035 0.93,0.03! 0.88,0.09 0.7,0.125 0.5,0.14 0.3,0.16 0.14,0.175 0.04,0.14', eye: [0.21, -0.27, 0.045], open: '0.34,-0.1 0.4,-0.26 0.52,-0.34 0.62,-0.26 0.62,-0.12 0.5,-0.06', beak: '0.72,-0.36 0.82,-0.28 0.94,-0.13 1,0.04! 0.88,0.02 0.7,0.02 0.66,-0.14', teeth: [11, 0.4, 0.94, 0.05, 0.012] },
  nemi: { top: '0,-0.08 0.03,-0.19 0.12,-0.255 0.24,-0.245 0.38,-0.175 0.56,-0.12 0.78,-0.065 1,0.006!', low: '0.84,0.016 0.6,0.018 0.4,0.024 0.22,0.04 0.1,0.065 0.02,0.055', jaw: '0.06,0.05 0.24,0.044 0.46,0.032 0.7,0.026 0.985,0.012! 0.8,0.05 0.56,0.072 0.36,0.095 0.18,0.115 0.05,0.1', eye: [0.2, -0.13, 0.055], open: '0.33,-0.06 0.4,-0.115 0.5,-0.08 0.58,-0.045 0.46,-0.03', beak: '0.6,-0.112 0.78,-0.065 1,0.006! 0.84,0.016 0.6,0.018' },
};
/** The head: joint with the neck at x, y, `s` long, turned by a degrees (0: beak level to the right, negative: up). */
const head = (kind, x, y, s, a) => {
  const h = HEADS[kind]; const q = place(x, y, s, a); const [u, v, r] = h.eye; const beakJaw = moved(q, h.jaw.split(' ').slice(3, 8).join(' '));
  return [f(moved(q, h.jaw)), as('beak3', f(beakJaw)), h.crest && kind === 'pteranodon' ? as('crest4', ...near(f(moved(q, h.crest)), 0.16)) : [], f(moved(q, `${h.top} ${h.low}`)), as('beak3', f(moved(q, h.beak))),
    h.crest && kind !== 'pteranodon' ? as('crest4', ...near(f(moved(q, h.crest)), 0.12)) : [], patch('hollow', f(moved(q, h.open))),
    h.teeth ? as('tooth', ...range(h.teeth[0]).flatMap((i) => { const [n, a0, b0, len, lean] = h.teeth; const t = a0 + ((b0 - a0) * i) / (n - 1); const w = ((b0 - a0) / n) * 0.34; const g = len * (0.7 + 0.4 * Math.sin(1 + (2 * i) / n)); return [f(moved(q, `${t - w},0.012! ${t + w},0.012! ${t + lean},${0.012 + g}!`)), f(moved(q, `${t - w + 0.03},0.036! ${t + w + 0.03},0.036! ${t + lean + 0.03},${0.036 - g * 0.9}!`))]; })) : [],
    as('dark', dot(...q(u, v), s * r * 1.35, false)), as('eye', dot(...q(u, v), s * r, false)), as('dark', dot(...q(u, v), s * r * 0.5, false)), as('gleam', dot(...q(u - r * 0.3, v - r * 0.35), s * r * 0.24, false)), as('dark', k(moved(q, `${h.teeth ? 0.95 : 0.97},0.01 0.6,0.022 0.34,0.034 0.12,0.055`), s * 0.007))];
};

/**
 * arm: [humerus, forearm, hand]; tip: how far the wing tips lie behind the shoulders; chord: depth of the wing; trunk: [length, width];
 * neck: [length, half its thickness]; skull: [kind, length, angle]; legs: [thigh, shin, foot]; tail: [length, size of the vane]
 */
const pterosaur = ({ arm: [ha, fa, mc], tip = 7, chord = 17, trunk: [tl, tw], neck: [nl, nr], skull: [kind, s, a = -24], legs: [th, sh, ft], tail: [tn, vane = 0], claw = 1 }) => {
  const sy = -tl * 0.34; const base = [tw * 0.42, sy];
  const E = [base[0] + ha * 0.86, sy + ha * 0.42]; const W = [E[0] + fa * 0.86, E[1] - fa * 0.5]; const K = [W[0] + mc * 0.93, W[1] - mc * 0.34]; const T = [50, sy + tip];
  const F = range(5).map((i) => { const t = i / 4; const u = 1 - t; const c = [K[0] + (T[0] - K[0]) * 0.52, K[1] - 1.6]; return [u * u * K[0] + 2 * u * t * c[0] + t * t * T[0], u * u * K[1] + 2 * u * t * c[1] + t * t * T[1]]; });
  const lead = along([base, [W[0] * 0.5, sy - ha * 0.12], W, K, ...F.slice(1)], 1); const edge = (x) => { const i = Math.max(1, lead.findIndex((q) => q[0] >= x)); return lead[i][1]; };
  const hip = [tw * 0.3, tl * 0.36]; const knee = [hip[0] + th * 0.8, hip[1] + th * 0.62]; const ankle = [knee[0] + sh * 0.2, knee[1] + sh * 0.96];
  const depth = (x) => chord * (1 - ((x - 2) / 48) ** 2.4) ** 0.8; const X = [46.5, 41, 34, 26, 18, 11].filter((x) => x > ankle[0] + 3); const rear = X.map((x) => [x, edge(x) + depth(x)]);
  const shape = (g, list) => list.map(([x, y], i) => `${num(g * x)},${num(y)}${i === 0 || (list.corner ?? []).includes(i) ? '!' : ''}`).join(' ');
  const wing = [[0, sy - 1], ...lead.filter((_, i) => i % 4 === 0), T, ...rear, [ankle[0] + 0.4, ankle[1] - 0.4], [knee[0], knee[1] - 0.2], [0, hip[1]]]; const tipAt = wing.indexOf(T); wing.corner = [tipAt, wing.length - 3];
  const two = (draw) => [-1, 1].flatMap((g) => draw(g)); const m = (g, pts) => pts.map(([x, y, r]) => [g * x, y, r]); const bone = (g, p0, p1, r0, r1) => near([tube(m(g, [[...p0, r0], [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (r0 + r1) * 0.42], [...p1, r1]])), dot(g * p0[0], p0[1], r0, false), dot(g * p1[0], p1[1], r1, false)], 0.14);
  const top = sy - tl * 0.16; const J = [nl * 0.2, top - nl * 0.96]; const NK = [[0, sy + 1, tw * 0.36], [0, top, Math.max(nr * 1.25, tw * 0.24)], [nl * 0.02, top - nl * 0.36, nr], [nl * 0.08, top - nl * 0.72, nr], [...J, nr * 0.95]];
  return { at: { wingspan: ['x', -50, 50] }, shapes: [
    tn ? as('tail2', ...tail([[0, tl * 0.4, tw * 0.16], [0, tl * 0.5 + tn * 0.5, tw * 0.07], [0, tl * 0.5 + tn * 0.97, tw * 0.035]])) : [], vane ? as('vane', ...near(f(`0,${num(tl * 0.5 + tn * 0.8)}! ${vane},${num(tl * 0.5 + tn * 0.9)} 0,${num(tl * 0.5 + tn * 1.03)}! ${-vane},${num(tl * 0.5 + tn * 0.9)}`), 0.14)) : [],
    as('wing3', ...two((g) => f(shape(g, wing)))),
    shade(...two((g) => range(17).map((i) => { const x = 13 + i * 2.1; const x2 = x - 1.2 - (i > 8 ? (i - 8) * 0.12 : 0) + (i / 16) ** 2 * 5.4; const y1 = edge(x) + 1.3; const y2 = edge(Math.min(48.6, x2)) + depth(Math.min(48.6, x2)) * 0.93; return y2 > y1 + 0.6 ? k(`${num(g * x)},${num(y1)} ${num(g * (x * 0.4 + x2 * 0.6 + 0.3))},${num(y1 * 0.45 + y2 * 0.55)} ${num(g * x2)},${num(y2)}`, 0.1) : []; }).flat())),
    ...two((g) => [bone(g, hip, knee, tw * 0.17, tw * 0.1), bone(g, knee, ankle, tw * 0.1, tw * 0.06), ...[-0.5, 0, 0.5].map((d) => tail(m(g, [[ankle[0], ankle[1], tw * 0.055], [ankle[0] + d * ft * 0.5, ankle[1] + ft * 0.6, tw * 0.035], [ankle[0] + d * ft * 0.8, ankle[1] + ft, tw * 0.02]])))]),
    ...two((g) => [bone(g, F[3], F[4], 0.34, 0.12), bone(g, F[2], F[3], 0.46, 0.34), bone(g, F[1], F[2], 0.6, 0.46), bone(g, F[0], F[1], 0.74, 0.58), bone(g, W, K, 0.84, 0.74), bone(g, E, W, 1.06, 0.84), bone(g, base, E, 1.3, 1.04),
      as('claw2', ...[-0.7, 0, 0.7].map((d, i) => tube(m(g, [[K[0] - 0.4 - i * 0.5, K[1] - 0.3, 0.2 * claw], [K[0] - 0.1 - i * 0.8, K[1] - 1.3 * claw, 0.15 * claw], [K[0] - 0.7 - i * 0.9, K[1] - (2.1 + d * 0.2) * claw, 0.04]]))))]),
    f([[0, top - 0.6], [tw * 0.26, top], [tw * 0.5, sy], [tw * 0.52, sy + tl * 0.3], [tw * 0.4, tl * 0.24], [tw * 0.26, tl * 0.44], [0, tl * 0.56], [-tw * 0.26, tl * 0.44], [-tw * 0.4, tl * 0.24], [-tw * 0.52, sy + tl * 0.3], [-tw * 0.5, sy], [-tw * 0.26, top]].map(([x, y]) => `${num(x)},${num(y)}`).join(' ')), tube(NK), dot(...J, nr, false), ...head(kind, J[0], J[1], s, a),
    shade(...range(26).map((i) => { const x = (chance(i) - 0.5) * tw * 0.72; const y = sy + chance(i + 30) * tl * 0.8; const z = tl * 0.07; return k(`${num(x)},${num(y)} ${num(x + (chance(i + 60) - 0.5) * 0.3)},${num(y + z)}`, 0.1); }), k(`0,${num(sy + tl * 0.06)} 0,${num(tl * 0.42)}`, 0.12)),
  ] };
};

export const pterosaurs = {
  // As tall as a giraffe on the ground: a stiff long neck and a beak of two and a half metres.
  quetzalcoatlus: pterosaur({ arm: [5.2, 8.6, 11.4], tip: 6, chord: 16, trunk: [10, 6], neck: [23, 1.15], skull: ['azhdarchid', 23.5, -30], legs: [8, 12, 3], tail: [2] }),
  // Its heavier neighbour: massive skull on a short thick neck.
  hatzegopteryx: pterosaur({ arm: [5.6, 8.8, 9.4], tip: 6, chord: 16.6, trunk: [11, 7.4], neck: [13, 2.1], skull: ['hatzeg', 23.5, -26], legs: [8, 11.6, 3], tail: [2] }),
  pteranodon: pterosaur({ arm: [5, 7, 10.6], tip: 7, chord: 12.4, trunk: [9.6, 5.8], neck: [8.6, 1.35], skull: ['pteranodon', 20, -14], legs: [6, 8, 2.4], tail: [3.4] }),
  rhamphorhynchus: pterosaur({ arm: [4.6, 7.4, 2.8], tip: 11, chord: 11.6, trunk: [11, 5], neck: [5.6, 1.25], skull: ['rhamph', 11, -22], legs: [4, 5.4, 2.4], tail: [36, 2.6], claw: 1.1 }),
  pterodactylus: pterosaur({ arm: [6, 8.6, 6.4], tip: 7, chord: 14.6, trunk: [14, 6.6], neck: [12, 1.6], skull: ['dactyl', 17, -26], legs: [7, 9.6, 3.6], tail: [4], claw: 1.2 }),
  dimorphodon: pterosaur({ arm: [6, 8, 2.6], tip: 9, chord: 14, trunk: [14.4, 7], neck: [7.4, 1.9], skull: ['dimorph', 15.5, -18], legs: [7, 9.4, 4], tail: [35], claw: 1.8 }),
  nemicolopterus: pterosaur({ arm: [6.6, 8.4, 6.6], tip: 8, chord: 15.6, trunk: [15, 7.2], neck: [8.6, 1.7], skull: ['nemi', 15.6, -22], legs: [7, 8.6, 4], tail: [4.4], claw: 1.4 }),
};
