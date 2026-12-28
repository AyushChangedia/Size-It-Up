// Where a named measurement runs on a silhouette: [axis, from, to] as fractions of its box.
// Used as "glyph:span" in the data, e.g. "elephant:shoulder" scales the drawing at the shoulder.
const up = (a) => ['y', a, 1];
const x = (a, b) => ['x', a, b];
const y = (a, b) => ['y', a, b];
export const spans = {
  
  cow2: { shoulder: up(0.15) }, 
  camel: { hump: up(0.02), shoulder: up(0.28) }, 
  goat: { shoulder: up(0.35) }, moose: { shoulder: up(0.22) },
  llama: { shoulder: up(0.37) }, antelope: { shoulder: up(0.43) }, rhino: { shoulder: up(0.05), hb: x(0.02, 0.98) },
  dog: { shoulder: up(0.36) }, 'dog-side': { shoulder: up(0.33) }, 
  tapir: { shoulder: up(0.02), hb: x(0, 0.97) }, paraceratherium: { shoulder: up(0.29) },
  squirrel: { hb: y(0.15, 1) }, monkey: { hb: x(0.33, 1), total: x(0, 1) }, kangaroo: { hb: x(0.24, 1), standing: up(0) },
  
  fly: { body: x(0.1, 1), wingspan: y(0.07, 0.93) }, 
  cicada: { body: y(0.2, 0.93), wingspan: x(0, 1) }, 
  bee: { body: x(0.3, 1), wingspan: y(0, 1) }, spider3: { legspan: x(0, 1), body: y(0.25, 0.88) },
  tire: { diameter: y(0, 1) },
  tick: { body: x(0, 0.86) }, 'stick-insect': { body: x(0, 0.93), total: x(0, 1) }, mantis: { body: x(0, 1) },
  'crab-long': { legspan: x(0, 1), carapace: x(0.4, 0.6) }, lobster: { body: x(0, 0.63), total: x(0, 1) },
  shrimp: { body: y(0.05, 1) }, octopus: { armspan: x(0, 1) }, 'squid-giant': { total: y(0, 1), mantle: y(0, 0.52) },
  snail: { shell: x(0.04, 0.74), body: x(0, 1) }, turtle: { shell: x(0.1, 0.7), total: x(0, 1) },
  'sea-turtle': { shell: x(0, 0.78), total: x(0, 1) }, tortoise: { shell: x(0, 0.76), total: x(0, 1) }, copepod: { body: x(0, 1) },
  quetzalcoatlus: { wingspan: x(0, 1) }, stingray: { disc: x(0, 1), total: y(0, 1) }, manta: { disc: x(0, 1) }, sunfish: { length: x(0, 1), height: y(0, 1) },
  narwhal: { body: x(0, 0.714), total: x(0, 1), tusk: x(0.714, 1) },
  'statue-of-liberty': { figure: y(0, 0.54), total: y(0, 1) }, 'christ-redeemer': { figure: y(0, 0.79), total: y(0, 1), armspan: x(0, 1) }, 'statue-of-unity': { figure: y(0, 0.758), total: y(0, 1) },
  'stag-beetle': { body: x(0, 1) }, 'horn-beetle': { body: x(0, 1) }, cockroach: { body: x(0, 0.79) }, flea: { body: x(0, 1) }, axolotl: { body: x(0, 1) }, millipede: { body: x(0, 0.95) }, onion: { bulb: x(0, 1) },
  kidneys: { length: y(0, 0.81) },
  spinosaurus: { sail: y(0, 0.5) }, dromaeosaur: { hip: up(0.27) },
  ladder: { up: y(0, 1) }, 
  hummingbird: { length: x(0.28, 1) }, dove: { wingspan: x(0, 1) },
  peacock: { total: x(0, 1) }, bicycle: { length: x(0, 1) }, frog: { body: y(0, 1) }, scorpion: { body: x(0, 1) },
  // Drawn upright, so their length runs from top to bottom.
  ...Object.fromEntries('dart boxing-glove bowling-pin fish-hook corkscrew sledgehammer pickaxe monkey-wrench katana paperclip bic-lighter saxophone tuba screw bow plunger spade slipper light-bulb shark-tooth trex-tooth seahorse test-tube egg pear tooth hand stapes tongue coco-de-mer baby dna quartz-point'.split(' ').map((id) => [id, { length: y(0, 1) }])),
  koala: { hb: y(0, 1) }, sloth: { hb: x(0.07, 1) }, armadillo: { hb: x(0.09, 1) }, parrot: { length: y(0, 1) },
  'empire-state': { roof: up(0.14) }, 'standing-buddha': { figure: y(0, 0.84) }, 'mount-rushmore': { face: y(0.165, 0.72) }, galleon: { deck: x(0, 0.86) },
  nose: { length: y(0, 0.76) }, teacup: { height: y(0, 1) }, 'cocktail-glass': { glass: up(0.133) }, 
  burger: { bun: x(0, 1) }, 'hot-dog': { bun: x(0.0427, 0.9573) }, bucket: { pail: y(0, 1) }, 
  'patch-cable': { thickness: y(0.2436, 0.7564) }, 'thin-vessel': { inner: y(0.1277, 0.8723) },
};
