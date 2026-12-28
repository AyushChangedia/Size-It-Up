// Compact authoring list → glyph-map.json. Format per line: id = set:name [options JSON]
// Options: rot (degrees, clockwise), flip, sub (keep / drop sub-paths), m (measured span), sym.
import fs from 'node:fs';
const G = 'game-icons', P = 'pinhead', T = 'temaki', F = 'fa7-solid', M = 'mdi', H = 'healthicons';
const L = `
ant G:ant {"rot":90,"m":["x",0.05,0.81]}
armadillo G:armadillo
camel G:camel

frog G:frog

kangaroo G:kangaroo
spider3 H:animal-spider

tick H:animal-tick {"rot":90}


starfish G:sea-star
sea-turtle G:sea-turtle
seagull G:seagull
seahorse G:seahorse
sloth G:sloth
snail G:snail
snake G:snake
squirrel G:squirrel
tapir G:tapir
tortoise G:tortoise
turtle G:turtle {"rot":90}
cicada G:cigale

pencil P:pencil {"rot":-45}
chair G:wooden-chair
wristwatch P:analog-watch
scissors P:open-scissors
floor-lamp P:floor-lamp
moka-pot G:moka-pot
teapot P:teapot
comb P:comb {"rot":45}
needle P:needle {"rot":-45}
bathtub F:bathtub
book P:book
padlock P:locked-lock
paperclip P:paperclip
stamp P:postage-stamp
ring G:ring
ladle G:ladle {"rot":-45}

dice F:dice-six
playing-card G:card-ace-spades
bowling-pin P:bowling-pin
barrel G:barrel
violin G:violin {"rot":45}
cello G:violin {"rot":315}
flute G:flute {"rot":45}

boxing-glove P:boxing-glove-up
dart G:dart {"rot":45}
egg P:egg
baguette T:bread {"rot":45}
pizza G:full-pizza
donut P:donut
croissant G:croissant
peach G:peach
keyboard P:keyboard-in-rectangle
cassette G:audio-cassette
floppy P:three-point-five-inch-floppy-disk
vacuum P:canister-vacuum-cleaner
radio-telescope G:radar-dish
microscope G:microscope
flask G:erlenmeyer
capsule G:pill {"rot":45}
rover G:mars-curiosity
satellite F:satellite {"rot":45}

basketball P:basketball
american-football P:american-football
volleyball F:volleyball
baseball P:baseball
rugby-ball M:rugby {"rot":45}
curling-stone P:curling-stone
dumbbell P:dumbbell {"rot":45}
stop-sign G:stop-sign


wheelie-bin P:wheelie-bin
door G:wooden-door
fence G:wooden-fence
hourglass G:hourglass
feather G:feather {"rot":45}
amphora P:amphora
hand P:hand
kidneys P:kidneys
stomach P:stomach
eye P:eye
nose G:nose-side
trex-skull G:t-rex-skull
sperm H:sperm {"rot":45}
virus H:virus
bacteria H:bacteria
cell H:cell-nuclei

bicycle P:bicycle
kick-scooter P:kick-scooter
f1-car G:f1-car
ambulance H:ambulance
bus G:bus
forklift G:forklift
tank G:battle-tank
tram P:tram-profile
snowmobile P:snowmobile
rickshaw M:rickshaw
helicopter G:helicopter
biplane G:airplane

step-pyramid P:mesoamerican-pyramid
pagoda G:pagoda
silo P:silo

well G:well
stonehenge P:megalith
dam G:dam
column G:ionic-column
slipper M:shoe-ballet

cactus-saguaro T:tree-cactus
maple-leaf M:leaf-maple
monstera G:monstera-leaf
volcano P:cindercone-volcano-erupting
tornado G:tornado
conifer P:conifer-tree
bonsai G:bonsai-tree
turtle-shell G:turtle-shell {"rot":90}


manhole M:circle-double

trampoline T:trampoline

wheel G:car-wheel

`;
const S = { G, P, T, F, M, H };
const out = {};
for (const line of L.trim().split('\n')) {
  if (!line.trim()) continue;
  const m = /^(\S+) ([GPTFMH]):(\S+)(?: (\{.*\}))?$/.exec(line.trim());
  if (!m) { console.log('bad line', line); continue; }
  if (out[m[1]]) console.log('dup', m[1]);
  out[m[1]] = m[4] ? [S[m[2]], m[3], JSON.parse(m[4])] : [S[m[2]], m[3]];
}
fs.writeFileSync(new URL('./glyph-map.json', import.meta.url), `{\n${Object.entries(out).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`);
console.log(Object.keys(out).length, 'mapped');
