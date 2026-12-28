// Where a named measurement runs on a silhouette: [axis, from, to] as fractions of its box.
// Used as "glyph:span" in the data, e.g. "camel:hump" scales the drawing at the hump. Drawings that are
// written in their own units say it with `at` instead.
const up = (a) => ['y', a, 1];
const x = (a, b) => ['x', a, b];
const y = (a, b) => ['y', a, b];
export const spans = {
  antelope: { shoulder: up(0.43) }, armadillo: { hb: x(0.09, 1) }, axolotl: { body: x(0, 1) }, bucket: { pail: y(0, 1) }, burger: { bun: x(0, 1) },
  camel: { hump: up(0.02) }, 'christ-redeemer': { figure: y(0, 0.79), armspan: x(0, 1) }, cicada: { body: y(0.2, 0.93) }, cockroach: { body: x(0, 0.79) },
  copepod: { body: x(0, 1) }, 'crab-long': { legspan: x(0, 1) }, dromaeosaur: { hip: up(0.27) }, 'empire-state': { roof: up(0.14) }, frog: { body: y(0, 1) },
  goat: { shoulder: up(0.35) }, 'hot-dog': { bun: x(0.0427, 0.9573) }, kangaroo: { hb: x(0.24, 1), standing: y(0, 1) }, kidneys: { length: y(0, 0.81) },
  llama: { shoulder: up(0.37) }, lobster: { body: x(0, 0.63) }, mantis: { body: x(0, 1) }, millipede: { body: x(0, 0.95) }, monkey: { hb: x(0.33, 1), total: x(0, 1) },
  moose: { shoulder: up(0.22) }, narwhal: { body: x(0, 0.714) }, nose: { length: y(0, 0.76) }, paraceratherium: { shoulder: up(0.29) },
  'patch-cable': { thickness: y(0.2436, 0.7564) }, peacock: { total: x(0, 1) }, quetzalcoatlus: { wingspan: x(0, 1) }, rhino: { shoulder: up(0.05) },
  'sea-turtle': { shell: x(0, 0.78), total: x(0, 1) }, sloth: { hb: x(0.07, 1) }, snail: { shell: x(0.04, 0.74) }, spider3: { legspan: x(0, 1), body: y(0.25, 0.88) },
  spinosaurus: { sail: y(0, 0.5) }, 'statue-of-liberty': { figure: y(0, 0.54), total: y(0, 1) }, 'stick-insect': { total: x(0, 1) }, stingray: { disc: x(0, 1) },
  tapir: { hb: x(0, 0.97) }, teacup: { height: y(0, 1) }, 'thin-vessel': { inner: y(0.1277, 0.8723) }, tick: { body: x(0, 0.86) }, tortoise: { shell: x(0, 0.76) },
  turtle: { shell: x(0.1, 0.7) },
  // Drawn upright, so their length runs from top to bottom.
  ...Object.fromEntries('boxing-glove coco-de-mer corkscrew dart dna egg fish-hook hand paperclip plunger quartz-point shark-tooth test-tube tongue trex-tooth'.split(' ').map((id) => [id, { length: y(0, 1) }])),
};
