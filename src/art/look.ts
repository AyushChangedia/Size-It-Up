/**
 * Looks: short descriptions of what a thing is made of, for example
 *   "fur #d5812c; belly cream; stripes black"
 *   "leaf #5d8a35; bottom 30 bark #6b4a30"
 * See docs/DRAWINGS.md for every word that may be used.
 */
import { MATERIALS, type Mark, type Material, type Part, type RGB } from './relief';

export const COLORS: Record<string, string> = {
  white: '#eceae4', black: '#2b2d32', grey: '#8d9196', silver: '#c3c8cc', steel: '#9aa6b0', iron: '#5f666d', rust: '#a3542e',
  gold: '#e2b23a', brass: '#c9a24a', copper: '#c27a4a', bronze: '#9a6b3c', verdigris: '#7fae98',
  red: '#c8342c', orange: '#e08228', yellow: '#eec52e', green: '#3f8a3c', blue: '#2f6ec0', navy: '#2c4168', purple: '#7a4aa0', pink: '#e59ab0', turquoise: '#3fb0ac',
  brown: '#7a5334', tan: '#c9a877', cream: '#efe3c8', ivory: '#eee6d0', sand: '#d8bf8f', skin: '#dca582',
  oak: '#b98a52', pine: '#d3ac6f', walnut: '#6b452b', mahogany: '#7d3b25', ebony: '#38302c', bark: '#6e5138',
  leaf: '#5a8a34', grass: '#6f9a3c', olive: '#7b7d3a', moss: '#4d6b30',
  stone: '#b1a892', limestone: '#d9ceb0', sandstone: '#c9a06a', granite: '#8c8a88', marble: '#e6e2da', slate: '#59626c', brick: '#a65a42', concrete: '#a9a79f', terracotta: '#c0714a',
  sky: '#6fa8dc', sea: '#2b6c9e', glass: '#a9c6d4', window: '#3b5568', tyre: '#303338', rubber: '#3a3c40', blood: '#a81f24', bone: '#e6dcc4',
};

/** Surfaces of tagged pieces of a drawing (wheels, windows, leaves …) unless a look says otherwise. */
export const TONES: Record<string, string> = {
  // glass, metal, wood and the like
  glass: 'glass window', mirror: 'chrome #c2ced6', tyre: 'rubber tyre', metal: 'metal steel', silver: 'metal silver', gold: 'gold gold', brass: 'gold brass', wood: 'wood oak', cord: 'cloth tan',
  light: 'lamp #ffe6a0', dark: 'plain #1d1f23', white: 'plain white', thread: 'cloth white', flag: 'cloth red', flame: 'fire #ffab3d',
  'red-light': 'lamp #ff4a3d', 'green-light': 'lamp #56e06a', 'blue-light': 'lamp #4a86ff',
  // screens, machines and gadgets
  screen: 'screen #17212b', lcd: 'screen #8fa27c', keys: 'plastic #33363b', button: 'plastic #a8325e', bezel: 'plastic #565b66', strap: 'rubber #2c2f35', plug: 'plastic #2c2f35', chip: 'plastic #1d1f22', solar: 'glass #24497e',
  block: '#6f62a8', block2: '#4b8a98', block3: '#a57f52', block4: '#5f8f62', head: 'plaster #b5342c', band: 'gold copper', center: 'gold #d9b04a',
  // print and pictures
  ink: 'plain #2a2c31', line: 'paper #f1f3ee', label: 'paper cream', foil: 'gold gold', print: 'paper #3b73ad', photo: 'screen #4f6f86',
  canvas: 'cloth #5b573a', hair: 'hair #35261c', skin: 'skin skin', dress: 'cloth #40302a', sky: 'cloth #8fb4cc', sunlight: 'cloth #f6dc8a', hills: 'cloth #62754a', field: 'cloth #8f8a45', figure: 'cloth #4a3428',
  // games and grounds
  squares: 'wood walnut', squares2: 'wood #e0c594', felt: 'cloth #1f7a4a', turf: 'turf grass', endzone: 'turf #3b6f9a', mesh: 'cloth #a4a9ad', drink: 'water #c98a3a', swirl: 'glass orange', spot: '#6b4a30',
  // plants and landscapes
  leaf: 'leaf leaf', woods: 'leaf #45593a', crag: '#55504d', banks: 'land #78855a', fringe: 'leaf #4f6b3a', lagoon: '#58bdbf', deep: '#1d4a66', curb: 'stone #a39c90', hull: 'metal #6d2f2a', pipe: 'concrete #aeaca5', glow2: '#8fa2ff', trunk: 'bark bark', stem: 'blade grass', petal: 'petal white', ground: 'rock #77705f', land: 'land #6c8a42', snow: 'snow white', cap: 'snow white', water: 'water #2f7fa8', fall: 'water #cfe3ea', foam: 'cloud white',
  // buildings
  roof: 'tiles slate', dome: 'metal verdigris', statue: 'metal bronze', aerial: 'metal #c9ced3', pod: 'metal #aab4bc', deck: 'paint yellow', cabin: 'paint white', post: 'metal #dfe2e4',
  clockface: 'paper #f0ead6', hands: 'plain #23262c', crown: 'chrome #d3d8da', skypark: 'paint #e6e8e6', cornice: 'stone #d8ccb0', saucer: 'paint #e9e6dc', lantern: 'metal #3c4248', pedestal: 'stone #a49b8a', quadriga: 'metal verdigris', spire: 'metal #78858c', terrace: 'marble #e2ddd0', podium: 'concrete #c0a88e',
  masonry: 'blocks #a89a80', window: 'glass window', pane: 'glass #9fc0d0', door: 'wood #6b4128', pitch: 'concrete #c9cccb', car: 'paint #d8382f', bluework: 'paint #7fb0d0', roadway: 'concrete #7d8084', steel: 'metal steel',
  // things about the house
  side: 'cloth #2a4f77', pocket: 'cloth #35608f', tongue: 'cloth #9c2f2b', inside2: 'metal #2b2927', crust: 'crumb #8a5426', crumb2: 'crumb #e6c48c', bristle2: 'hair #8fc7e6', hollow: 'metal #aeb6bc', hollow2: 'fruit #6d7d2c', wood2: 'wood #b98a52', lid: 'metal #d3d8dc', cushion: 'cloth #a8473a', spindle: 'wood #9a6236', lcd2: 'screen #16323a', drum2: 'metal #7f878d', porthole: 'glass #6f8794', red2: 'plastic #d3362c',
  bulbglass: 'glass #e8e2cf', stem2: 'glass #b9c4c6', filament2: 'lamp #ffc860', cap2: 'paint #e9c53a', cap3: 'metal #d8dde1', griptape: 'cloth #2d2f33', wheel2: 'plastic #efe9dc', beak2: 'plastic #ef7d25', stem3: 'wood #6a4a2c', ridge: 'fruit #b98f1e', spot2: 'fruit #7a5420', purple2: 'petal #a888b0', roots: 'hair #a08c66', label2: 'paper #23262b',
  juice: 'plastic #d8507a', mustard: 'wet #ecc02a', tomato: 'fruit #d5321f', cotton: 'cloth #f4f2ea',
  reel: 'plastic #e6e3da', medium: 'plain #4a3a30', shutter: 'metal #b5babe', grip: 'plastic #2c2f34', cork: 'cloth #c98f52', ash: 'stone #a3a29e', pimples: 'rubber #c22f2a', flight: 'plastic #d8342c', roller: 'plastic #f0e6c8', bar: 'paint #d8742a', mat: 'cloth #2f62b0', mound: 'sand #b08a5a', ball: 'plastic white', golfball: 'plastic white', liner: 'plain #2c2722',
  'plate-red': 'rubber #c4302c', 'plate-blue': 'rubber #2f62b0', 'plate-yellow': 'rubber #e6bd2c', steam: 'cloud #aab2b7', toast: 'crumb #c98a45', eggwhite: 'wet #f3f1ea', yolk: 'wet #f0a92c', can: 'paint #c8282a', sticker: 'paper #efe4c2', stopper: 'metal #d3a93a', surface: '#f3dca0',
  sauce: 'wet #b5361f', cheese: 'crumb #f0c65a', pepperoni: 'wet #a8321f', icing: 'plastic #e88aa8', patty: 'crumb #5a3422', sausage: 'wet #a8452c', seed: '#ecd68a', pit: 'wood #7a4626', rind: 'fruit #245c2c', husk: 'leaf #7f9f45', olive: 'fruit #7b7d3a',
  sheet: 'cloth #e6e4dc', pillow: 'cloth #f4f2ec', blanket: 'cloth #4a78a8', iron: 'metal #3f454a', leather: 'leather #8a5a34', vase: 'marble #5f8fae', wallpaper: 'plaster #bfae92', lampshade: 'cloth #e0c48a', book1: 'cloth #a8342c', book2: 'cloth #2f5f8f', book3: 'cloth #d8a93a', book4: 'cloth #3f7a4f', book5: 'cloth #e6dcc4', book6: 'cloth #6a4a86', book7: 'cloth #c9703a',
  bristle: 'hair #cdb07a', soil: 'rock #5f4530', tray: 'paint #3f7a4a', tape: 'metal #ecc83a', wrapper: 'paper #d8452f', sole: 'rubber #eceae4', teat: 'rubber #d9a870', ring1: 'plastic #7fc4e0', canopy: 'cloth #2f4a6a', 'amber-light': 'lamp #ffb52e',
  property1: 'paper #8a5a3a', property2: 'paper #6fb8d8', property3: 'paper #c8428a', property4: 'paper #e0822c', property5: 'paper #c8282a', property6: 'paper #2f8a4a', property7: 'paper #d8342c',
  ebony: 'wood #3a3330', pearl: 'plastic #f4f1e8', soundboard: 'wood #d8ab72', inside: 'gold #7a5a22', grip2: 'cloth #e9e6dc', leg4: 'paint #24262b', neck: 'wood #7a4a2c', bridge: 'wood #d9b07a', drumhead: 'cloth #efece0', 'keys-white': 'plastic #f0eee6', bellows: 'cloth #2f3238', ochre: '#d9a04a',
  // vehicles
  engine: 'metal #b4bbc1', tail: 'paint #2f6ec0', keel: 'paint #8e302a', funnel: 'paint #d8743a', sail: 'cloth #ece5d2', mast: 'wood #8a6238', stripe: 'paint #2f6ec0', wheel: 'metal #4a4e54', bumper: 'paint red', roofing: 'metal #7f868c', nozzle: 'metal #54595f', capsule: 'paint white', booster: 'paint white',
  rim: 'metal #b9c0c6', box: 'paint white', cab: 'paint white', helmet: 'plastic white', wing: 'paint #20232a', gondola: 'paint #4c5259', blade: 'metal #7c838a', strut: 'wood #b98a52', prop: 'wood #7a4d2c', track: 'metal #45484a', roadwheel: 'paint #5b6048',
  // ways and grounds
  sleeper: 'wood #6b5238', bank: 'rock #8f8569', coral: 'rock #c98f6a', coral2: 'rock #8fae7a', coral3: 'rock #d9b98a', dust: 'cloud #a88f70', eye: 'water #24557f', core: 'petal #e2ae2c', core2: 'petal #b9801f', begin: 'plastic #4a86d8', goal: 'plastic #e0483c',
  // molecules, viruses and cells
  strand2: '#4a86c8', pore: 'cell #e8dcc8', corona: 'cell #d8a25e', subunit: 'cell #5f8fc4', wall: 'cell #e0a898', redcell: 'cell #c3352f', deepwater: 'water #123c66', jet: 'cloud #e9eef0', stormcloud: 'cloud #5d666e',
  bond: 'plastic #9aa0a6', proton: 'atom #d5463c', neutron: 'atom #6f8fc4', 'light-chain': '#e0a040', strand: '#d8743a', spike: '#c8453c', nucleoid: '#e9dfa8',
  nucleus: 'cell #6a4a9a', nucleolus: 'cell #3f2a66', vacuole: 'cell #a9cfe0', cytoplasm: 'cell #cfe0a8', chloroplast: 'cell #4f8a34', organelle: 'cell #d8743a', fat: 'cell #efcf6a', dots: 'cell #3f7a2c', daughter: 'cell #5a9a3c',
  faceplate: 'metal #b9bfc6', pits: 'metal #56627c', joint: 'plastic #565c64', sleeve: 'plastic #25282c', port: 'plastic #767c84', visor: 'glass #14181d', bench: 'leather #33363b', lower: 'plastic #8f9296', leg3: 'plastic #26292d', core3: 'plastic #17191c', clearplug: 'glass #cfdce4', frame2: 'metal #454a50',
  top: 'paint #d9dcda', ripper: 'metal #6d7277', girder: 'metal #a3abb0', bucket: 'metal #8a6a4a', tower2: 'paint #e0762a', hopper: 'metal #7d858b', bamboo: 'wood #c9a65f', thatch: 'thatch #b08a4c', emblem: '#8f2f22', bench2: 'wood #a5703c', frame: 'paint #2f6fa8', 'leg-shield': 'plastic #efe9d8', 'rick-top': 'cloth #e8b828', cage: 'paint #2b2e33', fender: 'paint #24282a', spoke: 'wood #a8824e', bonnet: 'paint #c9ced2', rearpart: 'paint #1d2338', lowerpart: 'paint #f1efe6', skirt2: 'paint #e7a0b0', softtop: 'cloth #2b2d30', pane2: 'metal #b9bec2', leather2: 'leather #7a4a2c', cream: 'paint #efe6cf', red: 'paint red', blue: 'paint #2f5fa8',
  decal: '#5a6068', tiles3: 'tiles #26282c', interstage: 'plain #24262a', 'rotor-blade': 'plastic #2b2e33', hatch: 'metal #9aa0a6', 'boost-skirt': '#d8dad6', leg2: 'plastic #2b2e33', module: 'paint #e6e8e8', dish: 'paint #eceeee', air: 'lamp #8fc8f0', radiator: 'paint #e8eaea', truss: 'metal #9aa1a7',
  hydrogen: 'lamp #f0607a', hot: 'lamp #fff0d8', outer: 'mist #8a3038', deepsky: 'plain #1c2450', filament: 'lamp #8f7ae0', cmb: 'lamp #e08a4a', cmb2: 'lamp #6f8fe0', hole: 'plain #030304',
  'heat-white': 'lamp #fff6e4', 'heat-yellow': 'lamp #ffd27a', 'heat-orange': 'lamp #ff9a3c', 'heat-red': 'lamp #c8481c', 'star-green': 'lamp #8fd8a0', 'sky-night': 'plain #121a33',
  'cloud-belt': '#b9744a', penumbra: 'sun #b5672a', umbra: 'plain #1c0f0a', 'grain-rim': 'sun #c9772c', 'canyon-step': 'rock #8a4428', 'canyon-step2': 'rock #6a3220', 'canyon-floor': 'sand #4a2418', land2: 'land #7d7f4a',
  up: 'atom #e8684a', down: 'atom #4f86d8', force: 'plastic #e8d27a', sodium: 'atom #9a66d8', chlorine: 'atom #4bc04b', edge: 'plastic #7d858c',
  tails: 'plastic #e2c46a', plate: 'shell #eee9dc', veil: 'cell #a9c0e6', whip: 'cell #9fb4d8', eyespot: 'cell #d8402c', spark: 'lamp #7fd8ff', 'disc-stack': 'cell #2f6b28', fibre: 'hair #b9a67c', 'cell-plug': 'cell #8a6a48', embryo: 'cell #7a4a26',
  // space
  'red-spot': 'gas #bf5538', zone: 'gas #efe2c8', 'belt-dark': 'gas #a56a48', 'belt-mid': 'gas #c79a72', 'belt-deep': 'gas #7d4a34', 'belt-grey': 'gas #a89a8a', festoon: 'gas #7f8fa0', ring: 'plain #d8c7a2', ring2: 'plain #bfac88', ring3: 'plain #6e6250', ring4: 'plain #e9dcba', wall2: 'rock #8f8a84', peak: 'rock #b5afa6', crack: '#7a4a36', ray: '#dcdad4', 'nucleus-ice': 'rock #cfd6da',
  'star-white': 'lamp #f4f1ea', 'star-blue': 'lamp #a9c6ff', 'star-gold': 'lamp #ffd98a', 'star-pink': 'lamp #ffb3b8', lane: 'mist #3a2418', shell: 'mist #e0704a', inner: 'mist #7fd0c8', disc: 'mist #d9d3ff', node: 'lamp #ffd98a',
  'open-sea': 'sea #17506e', shallows: '#2f8389',
  from: 'moon #4f86c4', to: 'moon #b5b1a8', 'sea-ball': 'moon #2f6ea8', hall: 'paint #d8743a', floor: '#8a7a62',
  // birds, by the names of the parts in bird books (see builders/birds.ts)
  remiges: '#3a3129', rectrices: '#3f352c', tectrices: '#5f4a36', median: '#6b543e', tips: '#231f1c', wingbar: '#d9d2c2', barring: '#2b241d', edging: '#a58f70', scapular: '#6b543e',
  pileum: '#8a6a48', auricular: '#e8e2d4', loral: '#3a2c20', malar: '#3a2c20', supercilium: '#e8e2d4', gular: '#a8502c', pectoral: '#c8622e', crissum: '#e8e2d4', ruff: '#efece4', crestfeather: '#4a4d52',
  rostrum: 'bone #3a3632', nail2: '#1f1d1c', tarsus: 'skin #b08a4a', pouch: 'skin #c8322c', tarsus2: 'skin #7d6236', mandible: 'bone #3a3632', cere: 'skin #5f7fb8', ridge2: 'shell #d8641c', secondary: '#4a3d31', shoulder: '#6b543e', rectrices2: '#3f352c', eyering: '#e09a2c', gleam: 'plain #dfe6e8',
  neckskin: 'skin #c79f8c', faceskin: '#6f8fa0', casque: 'bone #6b5d4c', wattle: 'skin #c2332c', wattle2: 'skin #97271f', nuchal: '#c8462a', thigh: '#2a2b2f', thigh2: '#1e1f22', wisp: '#8a7a62', wisp2: '#4a3d2f', plumes: '#eeeae0', tertials: '#7d868d', mottles: '#6f6a5c',
  train: '#3f7a3a', train2: '#5a8a34', scales2: '#4f7a3c', eyegold: '#a8892f', eyecopper: '#8a5626', eyeblue: '#25a6b4', eyedeep: '#1b1d58',
  // animals: "far" is the shaded far side of anything
  membrane: 'skin #4a3629', fingers: 'skin #6a4c3a', feeler: 'chitin #6b4a2c', wingcase: 'chitin #a67c4a', collar2: 'chitin #7a5430', limb: 'chitin #2a211d', suture: 'chitin #2a1712', facets: 'chitin #2f8f7a', tail2: 'chitin #2f8fd0', plume: 'feathers #6b4c33', ear: 'leather #3a2c25', streak: 'hair #c9a878', breast: 'feathers #6b3f2a', folded: 'feathers #8f877c', speculum: 'feathers #2f55b0', yellow2: 'scales #f0c62e', fin2: 'scales #2f86c4', bluework2: 'scales #3a7ad8', scalelines: 'scales #d8c04a', crownring: 'scales #45b4f0', crownspot: 'scales #16244a', mane: 'hair #5a3a22', mane2: 'hair #9a6b38', snout: 'skin #6b5348', tusk: 'bone ivory', horn: 'bone #6f5b43', antler: 'bone #a1825c', beak: 'bone #d99a35', leg: 'skin #b98a5c', quill: 'hair #d3c9b4', quill2: 'hair #4a3a2c', brush: 'fur #7d7a78', paw: 'skin #d79a92', paddle: 'leather #46403b', face: 'fur #3a332d', mask: 'fur #35302d', hood: '#1f6a48', mantle: '#8f989f',
  hazel: 'wet #3a2214', earskin: 'skin #7a5a48', muzzle: '#2e211b', pad: 'wet #1c1613', hoof: 'bone #2b2521', split: 'plain #6a5a4c', hairline: 'plain #120c09', hairline2: 'plain #b9b2a4', horn2: 'bone #35302b', horntip: 'bone #26221f', antler2: 'bone #5f4d38',
  saddle: '#4f463c', sorrel: '#a2602f', coal: '#26221f', hairline3: '#5a5048', hairlight: '#c4bdb1', crescent: '#e0b070', lipline: 'plain #1c1411', whisker: 'plain #ece6da', rose: '#9a6a2e',
  toenail: 'bone #b9ad98', toenail2: 'bone #857c6c', tusk2: 'bone #a89f88', blush: '#b58f84',
  tuft: 'hair #2a1d16', point: '#241a15', sock: 'hair #ece8df', sock2: 'hair #a7a39b', beard: 'hair #2f241c', rump: '#d9b98a', fair: '#efe8da', fair2: '#cfc4b2', grizzle: '#8a8178',
  comb: 'skin #c2332c', gill: 'wet #b5463f', flesh: 'wet #c98f70', throat: 'wet #d9d6a8', eyeball: 'wet #c9a437', spots: '#33261b', pale: '#d3dcdc', ocelli: '#2f8fb0', wings: 'glass #b4c2c6', wingspot: '#efe9dc', 'fly-eye': 'chitin #8e2f24', scute: 'shell #5a5432', shellrim: 'shell #7d7146', spiral: 'shell #9a6d40', lip: 'shell #e8a693',
  // people and what they are made of
  nappy: 'cloth #f4f2ec', ocean: 'sea #1f4f78',
  lips: 'skin #b9655c', nail: 'shell #f0cfc0', shirt: 'cloth #4a78a8', trousers: 'cloth #39424f', shoe: 'leather #2b2522', collar: 'cloth #e8ecef', suit: 'cloth #2c313a', tie: 'cloth #8e2f34', gown: 'cloth #a8343f', cloak: 'cloth #2f3e5c',
  artery: 'wet #c3352f', vein: 'wet #4c6d9c', cartilage: 'wet #e6d3c4', cerebellum: 'wet #bd7f78', brainstem: 'wet #d9b49c', enamel: 'shell #f3efe4', stack: 'cell #c0566f', freckle: 'skin #a5693f',
  // flowers, mushrooms and gems
  pot: 'plaster terracotta', spadix: 'fruit #c9b24a', silk: 'hair #dcc27a', corn: 'fruit #e8c13c', bolt: 'lamp #fff3b0',
  stalk: 'plaster #f0ead8', gills: 'plaster #ddd3ba', skirt: 'cloth #f3eedf', warts: 'crumb #f6f1e2', fluff: 'hair #f4f5f2', stamens: 'petal #f0c43c', seedpod: 'fruit #c9b93f',
  // eyes
  iris: 'wet #4b7fa6', pupil: 'wet #101114',
  // zones of a map
  taiga: '#4c6640', tundra: '#8b8a66', steppe: '#a79c58', desert: '#cfab74', jungle: '#3d6b33', high: '#8d7a62', fertile: '#6f8f42', ice: '#eef3f6',
  // and of planets and moons
  maria: '#6d6a66', heart: '#efe3cf',
};
/** Zones of a map: they fray at the border instead of ending at a line. */
export const ZONES = new Set(['taiga', 'tundra', 'steppe', 'desert', 'jungle', 'high', 'fertile', 'ice', 'maria', 'heart']);

const PATTERNS = new Set<string>(['belly', 'back', 'deep', 'stripes', 'bands', 'rings', 'belts', 'clouds', 'spots', 'rosettes', 'patches', 'blotches', 'mottle', 'peaks', 'floors']);

interface Surface {
  material?: Material;
  color?: string;
}
export type Region =
  | { kind: 'top' | 'bottom' | 'left' | 'right'; at: number }
  | { kind: 'box'; at: [number, number, number, number] }
  | { kind: 'oval'; at: [number, number, number, number] }
  | { kind: 'area'; at: [number, number][] }
  | { kind: 'holes' | 'gaps' };
export interface Look {
  base: { material: Material; color: string };
  marks: Mark[];
  regions: { where: Region; surface: Surface }[];
  tones: Record<string, Surface>;
  /** settings of the main surface */
  tune: Pick<Part, 'gloss' | 'grain' | 'thick' | 'scale' | 'bump' | 'run'>;
  /** share of the size up to which gaps close to dark seams */
  seam?: number;
  /** painted regions fade into each other */
  soft?: boolean;
  /** a world seen from space: hills and waves are too small to see */
  globe?: boolean;
  /** every disc in the drawing is a ball of its own */
  balls?: boolean;
  /** round about an axis, like a bottle (y = upright) or a pencil (x = lying) */
  turned?: 'x' | 'y';
}

export const rgb = (hex: string): RGB => { const n = Number.parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const isColor = (w: string | undefined): w is string => !!w && (/^#[0-9a-f]{6}$/.test(w) || Object.hasOwn(COLORS, w));
const hex = (w: string): string => (w[0] === '#' ? w : COLORS[w]);

/** Reads "[material] [colour]" from a list of words, leaving what follows. A colour name wins only where no material can stand. */
function surface(words: string[], where: string): Surface {
  const s: Surface = {};
  if (words[0] && Object.hasOwn(MATERIALS, words[0]) && (words.length > 1 || !isColor(words[0]))) s.material = words.shift() as Material;
  if (isColor(words[0])) s.color = hex(words.shift() as string);
  if (!s.material && !s.color) throw new Error(`"${where}" names neither a material nor a colour`);
  return s;
}
const number = (w: string | undefined, where: string): number => {
  const v = Number(w);
  if (w === undefined || !Number.isFinite(v)) throw new Error(`"${where}" needs a number instead of "${w ?? ''}"`);
  return v;
};

/** Adds one description on top of another. Throws when a word is not understood. */
function extend(look: Look, text: string): Look {
  const out: Look = { ...look, marks: [...look.marks], regions: [...look.regions], tones: { ...look.tones }, tune: { ...look.tune } };
  text.split(';').map((c) => c.trim()).filter(Boolean).forEach((clause, i) => {
    const words = clause.split(/\s+/);
    const [head] = words;
    const end = () => { if (words.length) throw new Error(`"${clause}": "${words.join(' ')}" is not understood`); };
    if (i === 0 && (Object.hasOwn(MATERIALS, head) || isColor(head))) {
      const s = surface(words, clause);
      // A new material starts afresh, a new colour alone keeps the rest of the look.
      if (s.material) { out.marks = []; out.regions = []; out.tune = {}; }
      out.base = { material: s.material ?? out.base.material, color: s.color ?? out.base.color };
      return end();
    }
    words.shift();
    if (PATTERNS.has(head)) {
      if (words[0] === 'none') { out.marks = out.marks.filter((m) => m.kind !== head); return; }
      const mark: Mark = { kind: head as Mark['kind'], color: rgb(surface(words, clause).color ?? '#000000') };
      if (words.length) mark.size = number(words.shift(), clause);
      if (words.length) mark.strength = number(words.shift(), clause);
      out.marks = [...out.marks.filter((m) => m.kind !== head), mark];
      return end();
    }
    switch (head) {
      case 'top': case 'bottom': case 'left': case 'right': out.regions.push({ where: { kind: head, at: number(words.shift(), clause) / 100 }, surface: surface(words, clause) }); break;
      case 'box': case 'oval': out.regions.push({ where: { kind: head as 'box', at: [0, 1, 2, 3].map(() => number(words.shift(), clause) / 100) as [number, number, number, number] }, surface: surface(words, clause) }); break;
      case 'area': {
        const at: [number, number][] = [];
        while (words[0]?.includes(',')) at.push((words.shift() as string).split(',').map((v) => number(v, clause) / 100) as [number, number]);
        if (at.length < 3) throw new Error(`"${clause}" needs at least three points`);
        out.regions.push({ where: { kind: 'area', at }, surface: surface(words, clause) });
        break;
      }
      case 'holes': case 'gaps':
        out.regions = out.regions.filter((r) => r.where.kind !== head);
        if (words[0] === 'none') words.shift();
        else out.regions.push({ where: { kind: head }, surface: surface(words, clause) });
        break;
      case 'plain-regions': out.regions = []; break;
      case 'gloss': case 'grain': case 'thick': case 'scale': case 'bump': out.tune[head] = number(words.shift(), clause); break;
      case 'round': out.tune.thick = 9; break;
      case 'flat': out.tune.thick = 0.01; break;
      case 'run': out.tune.run = words.shift() as Part['run']; break;
      case 'seam': out.seam = number(words.shift(), clause) / 100; break;
      case 'open': out.seam = 0; break;
      case 'soft': out.soft = true; break;
      case 'hard': out.soft = false; break;
      case 'balls': out.balls = true; break;
      case 'globe': out.globe = true; break;
      case 'turned': {
        const way = words.shift();
        if (way === 'none') delete out.turned;
        else if (way === 'x' || way === 'y') out.turned = way;
        else throw new Error(`"${clause}" needs x, y or none`);
        break;
      }
      default:
        if (!head.endsWith(':')) throw new Error(`"${head}" in "${clause}" is not understood`);
        out.tones[head.slice(0, -1)] = surface(words, clause);
    }
    end();
  });
  return out;
}

const PLAIN: Look = { base: { material: 'plain', color: '#b9bcb6' }, marks: [], regions: [], tones: {}, tune: {} };
const known = new Map<string, Look>();
/** Combines descriptions, the most general first. */
export function readLook(...texts: (string | undefined)[]): Look {
  const key = texts.filter(Boolean).join(' | ');
  let look = known.get(key);
  if (!look) {
    look = texts.reduce<Look>((l, t) => (t ? extend(l, t) : l), PLAIN);
    known.set(key, look);
  }
  return look;
}
const mix = (a: string, b: string, t: number): string => { const [p, q] = [rgb(a), rgb(b)]; return `#${p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join('')}`; };
const surfaces = new Map<string, Surface>();
/** The surface of a tagged piece: from the look, or the usual one. "shade", "far" and "tint" are darker, a little darker and lighter than the thing itself. */
export function toneSurface(look: Look, tone: string): Surface {
  if (look.tones[tone]) return look.tones[tone];
  if (tone === 'shade') return { color: mix(look.base.color, '#0c0d10', 0.55) };
  if (tone === 'far') return { color: mix(look.base.color, '#0c0d10', 0.34) };
  if (tone === 'tint') return { color: mix(look.base.color, '#ffffff', 0.5) };
  let s = surfaces.get(tone);
  if (!s) surfaces.set(tone, (s = TONES[tone] || tone.includes(' ') ? surface((TONES[tone] ?? tone).split(' '), tone) : isColor(tone) ? { color: hex(tone) } : {}));
  return s;
}
