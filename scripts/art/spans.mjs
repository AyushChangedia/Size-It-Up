// Where a named measurement runs on a silhouette: [axis, from, to] as fractions of its box.
// Used as "glyph:span" in the data, e.g. "elephant:shoulder" scales the drawing at the shoulder.
const up = (a) => ['y', a, 1];
const x = (a, b) => ['x', a, b];
const y = (a, b) => ['y', a, b];
export const spans = {
  elephant: { shoulder: up(0.05) }, elephant2: { shoulder: up(0) }, mammoth: { shoulder: up(0.17) },
  horse: { shoulder: up(0.28) }, donkey: { shoulder: up(0.38) }, zebra: { shoulder: up(0.26), hb: x(0.05, 1) },
  cow: { shoulder: up(0.2) }, cow2: { shoulder: up(0.15) }, bull: { shoulder: up(0.13) }, bison: { shoulder: up(0.02) },
  camel: { hump: up(0.02), shoulder: up(0.28) }, boar: { shoulder: up(0.03) }, pig: { shoulder: up(0.02) }, sheep: { shoulder: up(0.05) },
  goat: { shoulder: up(0.35) }, deer: { shoulder: up(0.4) }, doe: { shoulder: up(0.47) }, moose: { shoulder: up(0.22) },
  llama: { shoulder: up(0.37) }, antelope: { shoulder: up(0.43) }, rhino: { shoulder: up(0.05), hb: x(0.02, 0.98) }, hippo: { shoulder: up(0.05), hb: x(0, 1) },
  lion: { shoulder: up(0.24), hb: x(0.11, 1) }, bigcat: { shoulder: up(0.17), hb: x(0.23, 1) }, tiger: { shoulder: up(0.17), hb: x(0.23, 1) }, leopard: { shoulder: up(0.17), hb: x(0.23, 1) },
  wolf: { shoulder: up(0.25), hb: x(0.24, 1) }, hyena: { shoulder: up(0.13), hb: x(0.1, 1) }, fox: { shoulder: up(0.3), hb: x(0.38, 1) },
  bear: { shoulder: up(0.12), hb: x(0, 1) }, 'polar-bear': { shoulder: up(0.02), hb: x(0, 1) }, panda: { shoulder: up(0.09), hb: x(0, 1) },
  dog: { shoulder: up(0.36) }, 'dog-side': { shoulder: up(0.33) }, cat: { shoulder: up(0.29), hb: x(0.13, 1) },
  tapir: { shoulder: up(0.02), hb: x(0, 0.97) }, capybara: { shoulder: up(0.22), hb: x(0, 1) }, smilodon: { shoulder: up(0.13) }, paraceratherium: { shoulder: up(0.29) },
  rabbit: { hb: x(0.05, 1) }, hare: { hb: x(0, 1) }, squirrel: { hb: y(0.15, 1) }, monkey: { hb: x(0.33, 1), total: x(0, 1) }, kangaroo: { hb: x(0.24, 1), standing: up(0) },
  mouse: { hb: x(0, 0.96) }, anteater: { hb: x(0.28, 1), total: x(0, 1) }, meerkat: { standing: up(0) }, beaver: { hb: x(0.14, 1), total: x(0, 1) },
  fly: { body: x(0.1, 1), wingspan: y(0.07, 0.93) }, ladybug: { body: x(0.02, 0.93) }, scarab: { body: x(0.18, 1) }, cricket: { body: x(0.1, 0.95) },
  mosquito: { body: y(0.27, 0.72), wingspan: x(0, 1) }, cicada: { body: y(0.2, 0.93), wingspan: x(0, 1) }, dragonfly: { body: y(0, 1), wingspan: x(0, 1) },
  bee: { body: x(0.3, 1), wingspan: y(0, 1) }, spider: { legspan: x(0, 1), body: y(0.37, 0.68) }, spider2: { legspan: x(0, 1), body: y(0, 0.9) }, spider3: { legspan: x(0, 1), body: y(0.25, 0.88) },
  tire: { diameter: y(0, 1) },
  tick: { body: x(0, 0.86) }, mite: { body: y(0.18, 1) }, locust: { body: x(0.03, 1) }, 'stick-insect': { body: x(0, 0.93), total: x(0, 1) }, mantis: { body: x(0, 1) },
  crab: { carapace: x(0.25, 0.77), legspan: x(0, 1) }, 'crab-long': { legspan: x(0, 1), carapace: x(0.4, 0.6) }, lobster: { body: x(0, 0.63), total: x(0, 1) },
  shrimp: { body: y(0.05, 1) }, jellyfish: { bell: x(0.15, 0.98), total: y(0, 1) }, octopus: { armspan: x(0, 1) }, 'squid-giant': { total: y(0, 1), mantle: y(0, 0.52) },
  snail: { shell: x(0.04, 0.74), body: x(0, 1) }, ammonite: { shell: x(0, 0.87) }, trilobite: { body: x(0, 0.91) }, turtle: { shell: x(0.1, 0.7), total: x(0, 1) },
  'sea-turtle': { shell: x(0, 0.78), total: x(0, 1) }, tortoise: { shell: x(0, 0.76), total: x(0, 1) }, copepod: { body: x(0, 1) },
  quetzalcoatlus: { wingspan: x(0, 1) }, stingray: { disc: x(0, 1), total: y(0, 1) }, manta: { disc: x(0, 1) }, sunfish: { length: x(0, 1), height: y(0, 1) },
  narwhal: { body: x(0, 0.714), total: x(0, 1), tusk: x(0.714, 1) },
  'statue-of-liberty': { figure: y(0, 0.54), total: y(0, 1) }, 'christ-redeemer': { figure: y(0, 0.79), total: y(0, 1), armspan: x(0, 1) }, 'statue-of-unity': { figure: y(0, 0.758), total: y(0, 1) },
  'stag-beetle': { body: x(0, 1) }, 'horn-beetle': { body: x(0, 1) }, cockroach: { body: x(0, 0.79) }, flea: { body: x(0, 1) }, axolotl: { body: x(0, 1) }, millipede: { body: x(0, 0.95) }, onion: { bulb: x(0, 1) },
  kidneys: { length: y(0, 0.81) }, 'heart-organ': { length: y(0.3, 1) }, lungs: { height: y(0.14, 1) },
  trex: { hip: up(0.36) }, spinosaurus: { sail: y(0, 0.5) }, dromaeosaur: { hip: up(0.27) },
  ladder: { up: y(0, 1) }, corn: { cob: y(0, 1) },
  bat: { wingspan: x(0, 1), length: y(0, 1) }, hummingbird: { length: x(0.28, 1) }, dove: { wingspan: x(0, 1) },
  peacock: { total: x(0, 1) }, bicycle: { length: x(0, 1) }, frog: { body: y(0, 1) }, scorpion: { body: x(0, 1) },
  // Drawn upright, so their length runs from top to bottom.
  ...Object.fromEntries('shuttlecock dart boxing-glove bowling-pin table-tennis-bat fish-hook corkscrew hammer sledgehammer pickaxe monkey-wrench katana paperclip bic-lighter saxophone tuba screw bow plunger spade slipper light-bulb shark-tooth trex-tooth seahorse test-tube egg pear tooth hand stapes tongue coco-de-mer baby dna quartz-point'.split(' ').map((id) => [id, { length: y(0, 1) }])),
  'patch-cable': { thickness: y(0.2436, 0.7564) }, 'thin-vessel': { inner: y(0.1277, 0.8723) },
};
