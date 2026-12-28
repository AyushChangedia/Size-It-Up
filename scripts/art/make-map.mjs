// Compact authoring list → glyph-map.json. Format per line: id = set:name [options JSON]
// Options: rot (degrees, clockwise), flip, sub (keep / drop sub-paths), m (measured span), sym.
import fs from 'node:fs';
const G = 'game-icons', P = 'pinhead', F = 'fa7-solid', M = 'mdi', H = 'healthicons';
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
tapir G:tapir
tortoise G:tortoise
turtle G:turtle {"rot":90}
cicada G:cigale
chair G:wooden-chair
scissors P:open-scissors
floor-lamp P:floor-lamp
moka-pot G:moka-pot
teapot P:teapot
comb P:comb {"rot":45}
bathtub F:bathtub
padlock P:locked-lock
paperclip P:paperclip
ladle G:ladle {"rot":-45}
dice F:dice-six
playing-card G:card-ace-spades
bowling-pin P:bowling-pin
violin G:violin {"rot":45}
cello G:violin {"rot":315}
boxing-glove P:boxing-glove-up
dart G:dart {"rot":45}
egg P:egg
croissant G:croissant
peach G:peach
cassette G:audio-cassette
floppy P:three-point-five-inch-floppy-disk
radio-telescope G:radar-dish
microscope G:microscope
flask G:erlenmeyer
american-football P:american-football
rugby-ball M:rugby {"rot":45}
curling-stone P:curling-stone
dumbbell P:dumbbell {"rot":45}
stop-sign G:stop-sign
wheelie-bin P:wheelie-bin
amphora P:amphora
hand P:hand
kidneys P:kidneys
stomach P:stomach
nose G:nose-side
trex-skull G:t-rex-skull
sperm H:sperm {"rot":45}
kick-scooter P:kick-scooter
f1-car G:f1-car
step-pyramid P:mesoamerican-pyramid
silo P:silo
bonsai G:bonsai-tree
turtle-shell G:turtle-shell {"rot":90}
wheel G:car-wheel
`;
const S = { G, P, F, M, H };
const out = {};
for (const line of L.trim().split('\n')) {
  if (!line.trim()) continue;
  const m = /^(\S+) ([GPFMH]):(\S+)(?: (\{.*\}))?$/.exec(line.trim());
  if (!m) { console.log('bad line', line); continue; }
  if (out[m[1]]) console.log('dup', m[1]);
  out[m[1]] = m[4] ? [S[m[2]], m[3], JSON.parse(m[4])] : [S[m[2]], m[3]];
}
fs.writeFileSync(new URL('./glyph-map.json', import.meta.url), `{\n${Object.entries(out).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`);
console.log(Object.keys(out).length, 'mapped');
