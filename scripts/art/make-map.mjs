// Compact authoring list → glyph-map.json. Format per line: id = set:name [options JSON]
// Options: rot (degrees, clockwise), flip, sub (keep / drop sub-paths), m (measured span), sym.
import fs from 'node:fs';
const G = 'game-icons', P = 'pinhead', T = 'temaki', F = 'fa7-solid', M = 'mdi', H = 'healthicons';
const L = `
mermaid G:mermaid
horse-rider G:mounted-knight
seated-king G:throne-king
seated-figure G:throne-king {"sub":[-1,-2,-3]}
ant G:ant {"rot":90,"m":["x",0.05,0.81]}
armadillo G:armadillo
bat G:bat
beaver G:beaver
bee G:bee
bison P:bison
boar G:boar
camel G:camel
canada-goose G:canadian-goose
capybara G:capybara
caterpillar G:caterpillar
centipede G:centipede
chicken G:chicken
rooster G:rooster
cow G:cow
cow2 H:animal-cow {"flip":true}
donkey H:animal-donkey {"flip":true}
pig G:pig
crab P:crab
cricket G:cricket
deer P:deer-with-antlers
doe G:deer
dimetrodon G:dimetrodon
diplodocus G:diplodocus
dodo G:dodo

dove G:dove
dragonfly G:dragonfly {"rot":-45}
duck G:duck
earthworm G:earth-worm
earwig G:earwig {"rot":-45}
elephant G:elephant
elephant2 P:elephant
finch G:finch
flamingo G:flamingo
flatfish G:flatfish
fly G:fly {"rot":90}
frog G:frog
gecko G:gecko {"rot":45}
squid-giant G:giant-squid

goose G:goose
gorilla G:gorilla
hedgehog G:hedgehog
heron G:heron
hummingbird G:hummingbird
ibis G:ibis
jellyfish G:jellyfish
kangaroo G:kangaroo
kiwi G:kiwi-bird
koala G:koala
ladybug G:ladybug {"rot":90}
spider G:long-legged-spider
spider2 G:spider-alt
spider3 H:animal-spider
maggot G:maggot
mammoth G:mammoth

mite G:mite
tick H:animal-tick {"rot":90}
mussel G:mussel
octopus G:octopus
ostrich G:ostrich
owl G:owl
parasaurolophus G:parasaurolophus
penguin G:penguin

polar-bear G:polar-bear
pufferfish G:porcupinefish
pterodactyl G:pterodactylus
rabbit G:rabbit
rat G:rat
rattlesnake G:rattlesnake
raven G:raven

scallop G:scallop
scarab G:scarab-beetle {"rot":90}
scorpion G:scorpion
starfish G:sea-star
sea-turtle G:sea-turtle
sea-urchin G:sea-urchin
seagull G:seagull
seahorse G:seahorse
sheep G:sheep
shrimp G:shrimp
sloth G:sloth
snail G:snail
snake G:snake
sparrow G:sparrow
squirrel G:squirrel
swan G:swan
tapir G:tapir
tortoise G:tortoise
turtle G:turtle {"rot":90}
toucan G:toucan
trilobite G:trilobite {"rot":90}
tropical-fish G:tropical-fish
clownfish G:clownfish
anglerfish G:angler-fish
raptor G:velociraptor
vulture G:vulture
ammonite G:ammonite
nautilus G:nautilus-shell
archaeopteryx G:archaeopteryx-fossil
cicada G:cigale
cat G:feline
pelican G:eating-pelican
bear P:bear
lion P:lion
sealion P:sea-lion
horse P:horse
giraffe P:giraffe
bull P:bull
dog P:dog
dog-side M:dog-side
dog-sitting P:dog-sitting
cat-sitting P:cat-sitting
parrot P:parrot
mosquito H:mosquito
shark M:shark
hippo F:hippo
otter F:otter
locust F:locust
mouse H:animal-rat {"flip":true}

spoon P:spoon {"rot":45}
teaspoon G:spoon {"rot":-45}
fork P:fork {"rot":45}
table-knife P:table-knife {"rot":45}
chefs-knife P:chefs-knife {"rot":45}
pocket-knife G:swiss-army-knife
pencil P:pencil {"rot":-45}
pen P:pen {"rot":-45}
fountain-pen G:fountain-pen {"rot":-45}
paintbrush G:paint-brush {"rot":-45}
eraser F:eraser
key P:key {"rot":-45}
old-key G:skeleton-key {"rot":-45}
usb-stick G:usb-key {"rot":45}
remote G:tv-remote {"rot":45}
rotary-phone G:rotary-phone
chair G:wooden-chair
office-chair G:office-chair
rocking-chair G:rocking-chair
director-chair G:director-chair
armchair P:club-chair
table G:table
picnic-table P:picnic-table
bed P:bed
bunk-bed T:bunk-beds
beer-bottle G:beer-bottle
soda-bottle G:soda-bottle
water-bottle P:water-bottle
wine-bottle P:wine-bottle {"rot":-45}
detergent P:detergent-bottle
pill-bottle P:pill-bottle
baby-bottle G:baby-bottle {"rot":45}
school-bag G:school-bag
backpack G:backpack
shopping-bag G:shopping-bag
gym-bag G:gym-bag
paper-bag G:paper-bag-folded
tea-bag P:tea-bag
pocket-watch G:pocket-watch
wristwatch P:analog-watch
scissors P:open-scissors
hammer F:hammer {"rot":-45}
sledgehammer G:thor-hammer {"rot":-45}
axe P:axe {"rot":45}
pickaxe P:pick-hammer {"rot":-45}
wrench P:wrench {"rot":45}
monkey-wrench G:monkey-wrench {"rot":-45}
screwdriver F:screwdriver {"rot":45}
handsaw G:crosscut-saw {"rot":45}
ladder P:ladder
stepladder P:step-ladder
broom F:broom {"rot":45}
bucket P:bucket
umbrella F:umbrella
beach-umbrella P:beach-umbrella-in-ground
glasses F:glasses
goggles G:protection-glasses
glasses-3d G:3d-glasses
floor-lamp P:floor-lamp
table-lamp P:table-lamp
street-lamp P:street-lamp-arm
desk-lamp G:desk-lamp
candle G:candle-holder
tealight G:candle-flame
trophy G:trophy-cup
mug P:coffee-mug
teacup F:mug-saucer
paper-cup T:hot-drink-cup
drink-cup T:drink-cup
bowl P:noodle-bowl
pot P:pot
coffee-pot G:coffee-pot
moka-pot G:moka-pot
teapot P:teapot
toaster G:toaster
fridge G:fridge
blender G:blender
toothbrush P:toothbrush {"rot":45}
comb P:comb {"rot":45}
razor-blade G:razor-blade {"rot":28}
straight-razor G:razor
needle P:needle {"rot":-45}
button P:button
sofa P:couch
bathtub F:bathtub
toilet P:sitting-tank-toilet
toilet-roll H:toilet-paper
porta-potty F:toilet-portable
book P:book
open-book P:open-book
alarm-clock G:alarm-clock
clock T:clock
cuckoo-clock G:cuckoo-clock
padlock P:locked-lock
screw G:screw {"rot":45}
hex-nut G:hexagonal-nut
paperclip P:paperclip
stapler F:stapler
envelope P:envelope
stamp P:postage-stamp
rubber-stamp F:stamp
diamond-ring G:diamond-ring
ring G:ring
life-ring P:life-ring
corkscrew G:corkscrew {"rot":-45}
whisk G:whisk {"rot":-45}
ladle G:ladle {"rot":-45}
pizza-cutter G:pizza-cutter {"rot":-45}

cigarette P:cigarette
smoking-pipe P:bent-tobacco-pipe
dice F:dice-six
chess-king F:chess-king
chess-queen F:chess-queen
chess-rook F:chess-rook
chess-bishop F:chess-bishop
chess-knight F:chess-knight
chess-pawn F:chess-pawn
playing-card G:card-ace-spades
puzzle-piece P:puzzle-piece
yarn G:yarn
safety-pin G:safety-pin {"rot":45}
bowling-pin P:bowling-pin
pushpin G:pin {"rot":45}
map-pin P:pin
fish-hook P:hook
hand-mirror G:mirror-mirror
rolling-suitcase G:rolling-suitcase
suitcase P:suitcase
wallet F:wallet
anvil G:anvil
barrel G:barrel
crown G:crown
electric-guitar G:guitar {"rot":45}
acoustic-guitar M:guitar-acoustic {"rot":45}
guitar-pick M:guitar-pick
violin G:violin {"rot":45}
cello G:violin {"rot":315}
trumpet M:trumpet
trombone G:trombone {"rot":-45}
saxophone G:saxophone
flute G:flute {"rot":45}
clarinet G:clarinet {"rot":-45}
harp G:harp
drum G:drum
drum-kit G:drum-kit
tuba G:tuba
accordion G:accordion
xylophone G:xylophone
banjo G:banjo {"rot":45}
grand-piano G:grand-piano
piano-keys P:piano-keys
tennis-racket P:racket {"rot":45}
badminton-racket P:badminton-racket {"rot":45}
baseball-bat G:baseball-bat {"rot":45}

table-tennis-bat P:table-tennis-paddle {"rot":-45}
skateboard M:skateboard
surfboard G:surf-board {"rot":45}
snowboard G:snowboard {"rot":45}
ice-skate P:ice-skate
roller-skate G:roller-skate
football-helmet G:american-football-helmet
motorbike-helmet G:full-motorcycle-helmet
hard-hat F:helmet-safety
top-hat G:top-hat
cowboy-hat G:western-hat
sneaker M:shoe-sneaker
shoe P:shoe
heel M:shoe-heel
boot G:leather-boot
tshirt G:t-shirt
sock G:socks
boxing-glove P:boxing-glove-up
baseball-glove G:baseball-glove
hockey-stick P:field-hockey-stick {"rot":-45}
dart G:dart {"rot":45}
arrow P:archery-arrow {"rot":45}
bow P:archery-bow {"rot":45}
banana P:banana {"rot":307}
apple P:apple
strawberry G:strawberry
pineapple M:fruit-pineapple
watermelon G:watermelon
carrot G:carrot {"rot":-45}
corn P:corn-cob
pumpkin P:pumpkin
mushroom M:mushroom
egg P:egg
bread P:loaf-of-bread
baguette T:bread {"rot":45}
bread-slice P:slice-of-pan-bread
burger F:burger
pizza G:full-pizza
pizza-slice P:pizza-slice
hot-dog F:hotdog {"rot":45}
donut P:donut
cookie G:cookie
wedding-cake G:stairs-cake
birthday-cake F:cake-candles
cupcake G:cupcake
sushi P:sushi
taco P:taco
fries G:french-fries
croissant G:croissant
pretzel G:pretzel
cheese P:cheese-wedge
lemon F:lemon
cherry M:fruit-cherries
pear G:pear
avocado G:avocado
potato G:potato
tomato G:tomato
garlic G:garlic
aubergine G:aubergine
chilli G:chili-pepper {"rot":45}
broccoli G:broccoli
pea-pod G:peas {"rot":45}
peanut G:peanut {"rot":45}
almond G:almond {"rot":45}
acorn G:acorn
grapes P:grapes
orange-fruit G:orange
peach G:peach
candy-cane F:candy-cane
lollipop G:spiral-lollipop {"rot":45}
popcorn G:popcorn
milk-carton G:milk-carton
jar P:jar
can P:can
soda-can G:soda-can
wine-glass P:wine-glass
sausage P:sausage
steak G:steak
honeycomb G:honeycomb
beetroot G:beet
bell-pepper G:bell-pepper
camera F:camera-retro
cctv G:cctv-camera
headphones F:headphones
gamepad G:console-controller
keyboard P:keyboard-in-rectangle
computer-mouse M:mouse-scroll-wheel
speaker P:speaker
radio P:portable-radio
printer M:printer
vr-headset F:vr-cardboard
cassette G:audio-cassette
floppy P:three-point-five-inch-floppy-disk
light-bulb G:light-bulb
plug P:plug
car-battery P:car-battery
washing-machine G:washing-machine
vacuum P:canister-vacuum-cleaner
robot-vacuum M:robot-vacuum
clothes-iron M:iron
ceiling-fan M:ceiling-fan
microphone P:microphone {"rot":45}
projector M:projector
film-projector G:film-projector
robot G:vintage-robot
robot-arm M:robot-industrial
drone H:drone
typewriter M:typewriter
calculator M:calculator
hard-drive M:harddisk
radio-telescope G:radar-dish
telescope G:telescope
microscope G:microscope
flask G:erlenmeyer
round-flask G:round-bottom-flask
test-tube M:test-tube
syringe G:syringe {"rot":90}
thermometer G:medical-thermometer {"rot":45}
magnet G:magnet {"rot":45}
stethoscope G:stethoscope
capsule G:pill {"rot":45}
observatory G:observatory
apollo-capsule G:apollo-capsule
lunar-module G:lunar-module
rover G:mars-curiosity
space-suit G:space-suit
satellite F:satellite {"rot":45}

space-shuttle G:space-shuttle
teddy M:teddy-bear
kite G:kite {"rot":-45}
rubber-duck G:plastic-duck
spinning-top G:spinning-top {"rot":45}
balloon P:balloon
toy-brick M:toy-brick
slide P:slide
seesaw M:seesaw
swing P:swing
basketball-hoop G:basketball-basket
basketball P:basketball
football-ball G:soccer-ball
american-football P:american-football
tennis-ball P:tennis-ball
volleyball F:volleyball
golf-ball F:golf-ball-tee
baseball P:baseball
rugby-ball M:rugby {"rot":45}
bowling-ball P:bowling-ball
hockey-puck M:hockey-puck
golf-flag G:golf-flag
shuttlecock G:shuttlecock
curling-stone P:curling-stone
golf-cart P:golf-cart
dumbbell P:dumbbell {"rot":45}
barbell P:barbell
traffic-cone G:traffic-cone
traffic-light F:traffic-light
stop-sign G:stop-sign
hydrant P:hydrant
mailbox G:mailbox


bench P:bench-with-armrests-and-backrest
flag G:flying-flag
bin F:trash-can
wheelie-bin P:wheelie-bin
gravestone G:tombstone
door G:wooden-door
fence G:wooden-fence
sword G:broadsword {"rot":45}
katana G:katana {"rot":-45}
cannon G:cannon
boomerang G:boomerang
binoculars P:binoculars
flashlight G:flashlight {"rot":45}
lantern G:old-lantern
compass G:compass
globe G:globe
hourglass G:hourglass
bell P:bell
whistle G:whistle
gong G:gong
feather G:feather {"rot":45}
amphora P:amphora
vase G:porcelain-vase
person P:person-standing
person-side G:person
person-dress P:person-standing-wearing-dress
person-arms H:body
child F:child
baby P:baby
baby-crawl P:baby-crawling
stroller F:baby-carriage
wheelchair F:wheelchair
hand P:hand
foot P:foot
footprint M:foot-print {"rot":-20}
fingerprint H:fingerprint
snowman F:snowman
gingerbread G:gingerbread-man
heart-organ P:heart-organ
brain G:brain
lungs P:lungs
kidneys P:kidneys
liver P:liver
stomach P:stomach
eye P:eye
ear P:ear
nose G:nose-side
tooth P:molar-tooth
femur H:bone-long {"rot":-45}
skull G:death-skull
trex-skull G:t-rex-skull
sperm H:sperm {"rot":45}
egg-cell H:egg-cell
blood-cells H:blood-cells
dna H:dna
virus H:virus
bacteria H:bacteria
cell H:cell-nuclei

bicycle P:bicycle
penny-farthing M:bicycle-penny-farthing
motorcycle P:motorcycle
scooter H:vespa-motorcycle
kick-scooter P:kick-scooter
city-car G:city-car
car-hatch M:car-hatchback
car-side M:car-side
car-estate M:car-estate
car-pickup M:car-pickup
car-sports M:car-sports
car-convertible M:car-convertible
car-limo M:car-limousine
f1-car G:f1-car
race-car G:race-car
van M:van-utility
van-passenger M:van-passenger
camper-van G:surfer-van
rv M:rv-truck
caravan F:caravan
ambulance H:ambulance
bus G:bus
bus-double M:bus-double-decker
school-bus M:bus-school
box-truck P:box-truck
semi-truck G:truck
dump-truck M:dump-truck
mine-truck G:mine-truck
tanker-truck M:tanker-truck
garbage-truck P:trash-truck
fire-truck M:fire-truck
food-truck P:food-truck
monster-truck F:truck-monster
tractor G:farm-tractor
bulldozer P:bulldozer
excavator M:excavator
bucket-excavator G:bucket-wheel-excavator
forklift G:forklift
tank G:battle-tank
ww1-tank G:great-war-tank
steam-locomotive G:steam-locomotive
tram P:tram-profile
rail-car M:train-car-passenger
rail-tank M:train-car-tank
rail-box M:train-car-box
go-kart M:go-kart
atv M:atv
snowmobile P:snowmobile
golf-buggy P:golf-cart
rickshaw M:rickshaw
helicopter G:helicopter
biplane G:airplane
hot-air-balloon G:air-balloon
zeppelin G:zeppelin
hang-glider P:person-piloting-hang-glider
parachute G:parachute
canoe P:canoe
sailboat P:sailboat
sailing-ship P:sailing-ship
schooner G:shooner-sailboat

submarine G:submarine
speedboat P:motorboat
anchor P:anchor
lighthouse P:lighthouse
windmill T:windmill
wind-turbine P:wind-turbine
castle P:castle
castle-tower P:castle-keep
maya-pyramid G:mayan-pyramid
step-pyramid P:mesoamerican-pyramid
louvre G:louvre-pyramid
pagoda G:pagoda
greek-temple G:greek-temple
church G:church
mosque H:mosque
cathedral-dome F:landmark-dome
capitol P:classical-building-with-dome-and-flag
torii P:torii
moai G:moai
statue P:classical-statue
sphinx G:egyptian-sphinx
obelisk P:obelisk-on-plinth
tv-tower G:tv-tower
radio-mast G:radio-tower
water-tower G:water-tower
cooling-tower P:cooling-tower
pylon P:lattice-power-tower
control-tower T:tower
crane-tower G:crane
port-crane P:crane
oil-pump G:oil-pump
oil-rig G:oil-rig
factory G:factory
silo P:silo
house G:house
family-house G:family-house
row-house P:row-houses
hut P:thatched-roof-hut
barn P:barn
tent P:a-frame-tent
big-tent P:army-tent
igloo F:igloo

treehouse G:treehouse
doghouse G:dog-house
birdhouse G:bird-house
well G:well
fountain P:fountain-from-fountain-basin
ferris-wheel P:ferris-wheel
roller-coaster P:roller-coaster
carousel P:carousel
stonehenge P:megalith
tower-bridge G:tower-bridge
gopuram F:gopuram
dam G:dam
cable-car P:aerial-gondola
watermill G:water-mill
galleon G:galleon
column G:ionic-column
slipper M:shoe-ballet

trebuchet G:trebuchet
catapult G:catapult
cactus-saguaro T:tree-cactus
cactus G:cactus
sunflower G:sunflower
rose G:rose
daisy P:daisy
dandelion G:dandelion-flower
clover G:clover
shamrock G:shamrock
maple-leaf M:leaf-maple
oak-leaf G:oak-leaf
monstera G:monstera-leaf
fern G:fern
bamboo G:bamboo
wheat G:wheat
venus-flytrap G:venus-flytrap
lily-pad G:lily-pads
lotus G:lotus
snowflake G:snowflake-2
snowflake2 G:snowflake-1
iceberg G:iceberg
volcano P:cindercone-volcano-erupting
tornado G:tornado
coral G:coral
conifer P:conifer-tree
palm P:palm-tree
coconut-palm G:palm-tree
broadleaf P:broadleaved-tree
oak-tree G:oak
bonsai G:bonsai-tree
willow G:willow-tree
baobab G:holy-oak
rock G:rock
geyser P:fountain-from-ground
asteroid-rock G:asteroid
ufo G:ufo
fossil-shell G:spiral-shell
turtle-shell G:turtle-shell {"rot":90}
dino-egg G:dinosaur-egg
meteor G:comet-spark


manhole M:circle-double
park-swing G:tree-swing
vending-machine P:vending-machine

piano-upright M:piano
trampoline T:trampoline

bow-tie G:bow-tie
sextant G:sextant
sundial G:sundial
wheel G:car-wheel
tire P:tire
gear G:gears
rolling-pin G:dough-roller {"rot":45}
cleaver G:meat-cleaver {"rot":45}
gas-pump F:gas-pump
propane-tank P:propane-tank
fire-extinguisher F:fire-extinguisher
hair-dryer M:hair-dryer
sewing-machine G:sewing-machine
spinning-wheel G:spinning-wheel
rake G:rake {"rot":-45}
shovel F:trowel {"rot":45}
spade G:spade {"rot":0}
wheelbarrow G:wheelbarrow
lawn-mower M:mower
shopping-cart M:cart
basket M:basket
tape-measure M:tape-measure
flute-glass M:glass-flute
cocktail-glass G:martini
beer-mug F:beer-mug-empty
pint P:pint-glass
coat-hanger G:hanger
pillow G:pillow
plunger G:plunger {"rot":315}

shower G:shower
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
