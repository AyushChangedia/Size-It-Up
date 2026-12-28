// Small and middle-sized mammals from the side, facing right, with their feet on y = 0. Most are drawn in percent of head
// and body (rump x = 0, nose x = 100), those measured at the shoulder in percent of that height.
import { as, dot, ell, f, far, k, l, limb, near, patch, range, see, tube } from './pen.mjs';
import { shade } from './upright.mjs';

/** Eye with a dark rim, an iris, a pupil and a glint. */
export const eye = (x, y, r, pupil = 0.55, rim = 1.35) => [as('dark', dot(x, y, r * rim, false)), as('eye', dot(x, y, r, false)), as('dark', dot(x + r * 0.08, y, r * pupil, false)), as('gleam', dot(x - r * 0.28, y - r * 0.38, r * 0.24, false))];
/** Small round eye that is dark all over. */
export const bead = (x, y, r) => [as('dark', dot(x, y, r, false)), as('gleam', dot(x - r * 0.3, y - r * 0.36, r * 0.27, false))];
/** Whiskers from x, y: each [dx, dy], a little bent. */
export const whiskers = (w, ...list) => as('streak', ...list.map(([x, y, dx, dy]) => l(`${x},${y}! ${x + dx * 0.55},${y + dy * 0.4 - 0.4} ${x + dx},${y + dy}!`, w)));
/** Gaps between the toes, from x upwards to the left. */
export const toes = (w, ...xs) => shade(...xs.map((x) => k(`${x - 2.2},-2.2 ${x},-0.4!`, w)));


export const furry = {
  // Naked mole-rat: a wrinkled roll with teeth that stand in front of the closed lips.
  // Platypus in percent of its whole length, tail included.
  // Honey badger: a pale mantle from the brow to the tail, everything below it black, digging claws in front.
  // Raccoon: arched back, ringed bushy tail, black mask between white brows and cheeks, long dark fingers.
  // Common wombat: a barrel on short legs with a broad head; its shoulder stands 42.6 high.
  // Capybara: high rump, deep blunt muzzle, eyes, ears and nostrils along the top of the head.
  // Aardvark: arched back, rabbit's ears, a snout like a pipe and spade-like claws.
  // Crested porcupine: banded quills over the back, a mane of long pale bristles, black below.
  // Hippopotamus: a barrel with the belly close to the ground and a head a quarter as long as the body.
  // Lystrosaurus in percent of its length: beak and two tusks, short tail, legs held out to the side.
  lystrosaurus: { at: { length: ['x', 0, 100] }, shapes: [
    far(f('28,-14 40,-15 43,-8 41,-3.6 45,-1.4 44.4,0! 31,0! 30.6,-6'), f('68,-16 78,-17 80,-9 78,-4 82.6,-1.4 82,0! 70,0! 69.6,-7')),
    f('0,-13.6 7,-19 17,-25.6 30,-30 45,-31.4 59,-30.6 70,-31 78,-27 78,-17 68,-11 54,-8.4 40,-8 26,-9.4 14,-11.4 4,-12'), patch('pale', f('8,-13 26,-13 44,-12 60,-12.6 74,-16 72,-4 8,-4')),
    ...near(f('18,-18 28,-24 38,-20 40,-11 35.4,-5 39,-2 40.4,-0.8 40,0! 24,0! 25,-5 21,-10.6')), ...near(f('57,-19 66,-24 74.4,-18.6 75,-10 71.4,-4.6 76,-2 77.6,-0.8 77,0! 62,0! 62.6,-5 59,-11')), as('claw', ...[40, 37.4, 34.8, 77, 74.4, 71.6].map((x) => tube([[x - 1.8, -1.5, 0.8], [x + 0.4, -1.2, 0.6], [x + 1.8, -0.1, 0.2]]))),
    ...near(f('70,-26 73,-34 80,-39 88,-39.4 94.6,-35.6 98.6,-29 100,-21 98.6,-14 95,-11 91.4,-13 88,-16 82,-16.6 75,-17.4'), 1), patch('beak', f('103,-26 97,-25.6 93,-20 90,-15.6 92,-9 103,-9')),
    f('78,-17.6 86,-17 91,-14 95,-11.6 94.4,-9.4 88,-9.6 81,-11.6 76,-15'), shade(k('97,-13 91.6,-14.6 86,-16.6 80,-17', 0.6)), as('tusk', ...near(tube([[89.6, -18, 1.7], [89.4, -11.6, 1.35], [90.6, -5.4, 0.3]]), 0.5)), ...eye(87, -32.6, 1.7, 0.55, 1.4), as('dark', ell(95, -29.4, 1, 0.8)), shade(k('80,-36 77,-30 78,-23', 0.7), see(k('74,-30 72,-22 74,-14', 0.8), 0.5)),
  ] },
  // Lar gibbon from the front, hanging from a branch: crown y = 0, rump y = 100.
  gibbon: { at: { hb: ['y', 0, 100] }, shapes: [
    as('trunk', f('-108,-84 -60,-88 0,-86 60,-89 108,-86 109,-72 62,-73 0,-71 -58,-73 -108,-70')),
    ...[-1, 1].flatMap((s) => [...near(limb([[s * 24, 34, 8.6], [s * 40, 6, 6.8], [s * 45, -14, 6], [s * 37, -44, 5], [s * 30, -66, 3.8]]), 1.4), as('white', ...range(4).flatMap((i) => near(limb([[s * (27 + i * 2.4), -66 + i * 0.6, 1.9], [s * (25.4 + i * 3.2), -78, 1.9], [s * (25 + i * 3.2), -88, 1.7], [s * (25.6 + i * 3.2), -92, 1.3]]), 0.5)))]),
    ...[-1, 1].flatMap((s) => [...near(limb([[s * 13, 92, 10], [s * 29, 108, 8.6], [s * 37, 124, 6.6], [s * 28, 142, 5.4], [s * 17, 154, 4.4]]), 1.4), as('white', ...near(limb([[s * 17, 154, 4.6], [s * 16, 163, 4.2], [s * 20, 172, 3]]), 0.6), ...near(limb([[s * 14, 156, 2.2], [s * 8.6, 163, 1.8]]), 0.4))]),
    f('0,26 11,27.4 22,30 30,36 31,46 27,58 24.4,70 25,82 23,92 16,99 7,101.6 0,100 -7,101.6 -16,99 -23,92 -25,82 -24.4,70 -27,58 -31,46 -30,36 -22,30 -11,27.4'), shade(see(k('-15,50 -7,54 0,52 7,54 15,50', 1), 0.35), see(k('0,60 0,86', 0.8), 0.25)),
    ...near(f('0,0 8.6,1 15,6 18,14 16.6,22.6 11,29 4,32 0,32.6 -4,32 -11,29 -16.6,22.6 -18,14 -15,6 -8.6,1'), 1.4), as('white', f('0,4.6 7.6,4.4 13,9 14.4,16 12.4,23 7.6,28.6 0,30.4 -7.6,28.6 -12.4,23 -14.4,16 -13,9 -7.6,4.4')),
    as('face', f('0,9.4 5.4,7.6 10,10.4 11,16 8.4,21.6 5.6,26.4 0,28 -5.6,26.4 -8.4,21.6 -11,16 -10,10.4 -5.4,7.6')), ...eye(-4.7, 14.6, 1.9, 0.5, 1.35), ...eye(4.7, 14.6, 1.9, 0.5, 1.35), as('dark', ell(-1.2, 20, 0.6, 0.8), ell(1.2, 20, 0.6, 0.8), k('-4.4,24 0,25 4.4,24', 0.6)), shade(see(k('-8,11 -4.6,10 -1.6,11.6', 0.7), 0.6), see(k('8,11 4.6,10 1.6,11.6', 0.7), 0.6)),
  ] },
};
