// Where a named measurement runs on a silhouette: [axis, from, to] as fractions of its box.
// Used as "glyph:span" in the data, e.g. "elephant:shoulder" scales the drawing at the shoulder.
const up = (a) => ['y', a, 1];
const x = (a, b) => ['x', a, b];
const y = (a, b) => ['y', a, b];
export const spans = {
  
  horse: { shoulder: up(0.28) }, zebra: { shoulder: up(0.26), hb: x(0.05, 1) },
  cow2: { shoulder: up(0.15) }, bull: { shoulder: up(0.13) }, 
  camel: { hump: up(0.02), shoulder: up(0.28) }, pig: { shoulder: up(0.02) }, 
  goat: { shoulder: up(0.35) }, moose: { shoulder: up(0.22) },
  llama: { shoulder: up(0.37) }, antelope: { shoulder: up(0.43) }, rhino: { shoulder: up(0.05), hb: x(0.02, 0.98) },
  bigcat: { shoulder: up(0.17), hb: x(0.23, 1) }, tiger: { shoulder: up(0.17), hb: x(0.23, 1) }, leopard: { shoulder: up(0.17), hb: x(0.23, 1) },
  wolf: { shoulder: up(0.25), hb: x(0.24, 1) }, hyena: { shoulder: up(0.13), hb: x(0.1, 1) }, fox: { shoulder: up(0.3), hb: x(0.38, 1) },
  bear: { shoulder: up(0.12), hb: x(0, 1) }, panda: { shoulder: up(0.09), hb: x(0, 1) },
  dog: { shoulder: up(0.36) }, 'dog-side': { shoulder: up(0.33) }, 
  tapir: { shoulder: up(0.02), hb: x(0, 0.97) }, smilodon: { shoulder: up(0.13) }, paraceratherium: { shoulder: up(0.29) },
  hare: { hb: x(0, 1) }, squirrel: { hb: y(0.15, 1) }, monkey: { hb: x(0.33, 1), total: x(0, 1) }, kangaroo: { hb: x(0.24, 1), standing: up(0) },
  anteater: { hb: x(0.28, 1), total: x(0, 1) }, meerkat: { standing: up(0) }, 
  fly: { body: x(0.1, 1), wingspan: y(0.07, 0.93) }, scarab: { body: x(0.18, 1) }, cricket: { body: x(0.1, 0.95) },
  mosquito: { body: y(0.27, 0.72), wingspan: x(0, 1) }, cicada: { body: y(0.2, 0.93), wingspan: x(0, 1) }, dragonfly: { body: y(0, 1), wingspan: x(0, 1) },
  bee: { body: x(0.3, 1), wingspan: y(0, 1) }, spider: { legspan: x(0, 1), body: y(0.37, 0.68) }, spider2: { legspan: x(0, 1), body: y(0, 0.9) }, spider3: { legspan: x(0, 1), body: y(0.25, 0.88) },
  tire: { diameter: y(0, 1) },
  tick: { body: x(0, 0.86) }, mite: { body: y(0.18, 1) }, 'stick-insect': { body: x(0, 0.93), total: x(0, 1) }, mantis: { body: x(0, 1) },
  crab: { carapace: x(0.25, 0.77), legspan: x(0, 1) }, 'crab-long': { legspan: x(0, 1), carapace: x(0.4, 0.6) }, lobster: { body: x(0, 0.63), total: x(0, 1) },
  shrimp: { body: y(0.05, 1) }, octopus: { armspan: x(0, 1) }, 'squid-giant': { total: y(0, 1), mantle: y(0, 0.52) },
  snail: { shell: x(0.04, 0.74), body: x(0, 1) }, turtle: { shell: x(0.1, 0.7), total: x(0, 1) },
  'sea-turtle': { shell: x(0, 0.78), total: x(0, 1) }, tortoise: { shell: x(0, 0.76), total: x(0, 1) }, copepod: { body: x(0, 1) },
  quetzalcoatlus: { wingspan: x(0, 1) }, stingray: { disc: x(0, 1), total: y(0, 1) }, manta: { disc: x(0, 1) }, sunfish: { length: x(0, 1), height: y(0, 1) },
  narwhal: { body: x(0, 0.714), total: x(0, 1), tusk: x(0.714, 1) },
  'statue-of-liberty': { figure: y(0, 0.54), total: y(0, 1) }, 'christ-redeemer': { figure: y(0, 0.79), total: y(0, 1), armspan: x(0, 1) }, 'statue-of-unity': { figure: y(0, 0.758), total: y(0, 1) },
  'stag-beetle': { body: x(0, 1) }, 'horn-beetle': { body: x(0, 1) }, cockroach: { body: x(0, 0.79) }, flea: { body: x(0, 1) }, axolotl: { body: x(0, 1) }, millipede: { body: x(0, 0.95) }, onion: { bulb: x(0, 1) },
  kidneys: { length: y(0, 0.81) },
  trex: { hip: up(0.36) }, spinosaurus: { sail: y(0, 0.5) }, dromaeosaur: { hip: up(0.27) },
  ladder: { up: y(0, 1) }, corn: { cob: y(0, 1) },
  bat: { wingspan: x(0, 1), length: y(0, 1) }, hummingbird: { length: x(0.28, 1) }, dove: { wingspan: x(0, 1) },
  peacock: { total: x(0, 1) }, bicycle: { length: x(0, 1) }, frog: { body: y(0, 1) }, scorpion: { body: x(0, 1) },
  // Drawn upright, so their length runs from top to bottom.
  ...Object.fromEntries('dart boxing-glove bowling-pin fish-hook corkscrew sledgehammer pickaxe monkey-wrench katana paperclip bic-lighter saxophone tuba screw bow plunger spade slipper light-bulb shark-tooth trex-tooth seahorse test-tube egg pear tooth hand stapes tongue coco-de-mer baby dna quartz-point'.split(' ').map((id) => [id, { length: y(0, 1) }])),
  koala: { hb: y(0, 1) }, sloth: { hb: x(0.07, 1) }, armadillo: { hb: x(0.09, 1) }, parrot: { length: y(0, 1) },
  'notre-dame': { towers: up(0.28) }, 'empire-state': { roof: up(0.14) }, 'hagia-sophia': { dome: up(0.105) }, 'standing-buddha': { figure: y(0, 0.84) }, 'mount-rushmore': { face: y(0.165, 0.72) }, galleon: { deck: x(0, 0.86) },
  nose: { length: y(0, 0.76) }, teacup: { height: y(0, 1) }, 'cocktail-glass': { glass: up(0.133) }, pot: { rim: x(0.1, 0.9) }, toaster: { body: x(0.165, 1) }, carrot: { root: x(0.32, 1) },
  burger: { bun: x(0, 1) }, 'hot-dog': { bun: x(0.0427, 0.9573) }, bucket: { pail: y(0, 1) }, 'tape-measure': { case: x(0, 0.7) }, 'rolling-suitcase': { case: up(0.345) }, 'hair-dryer': { length: x(0, 0.75) }, 'clothes-iron': { length: x(0, 0.755) },
  'patch-cable': { thickness: y(0.2436, 0.7564) }, 'thin-vessel': { inner: y(0.1277, 0.8723) },
};
