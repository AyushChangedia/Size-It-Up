# Drawings

An object on the board is made in two steps:

- The **drawing** is its shape. It has the proportions of the real thing, because its outline is what gets measured.
- The **look** says what it is made of: `"fur #d5812c; belly cream; stripes black"`. The game inflates the shape a little,
  lights it from the upper left and covers it with fur, bark, brushed metal and so on. The outline is never changed by this.

To see every drawing and every recipe with its name, ready to copy:

```bash
npm run drawings
```

This opens a page in the browser. It paints with the game's own code, so it shows exactly what players will see.

## The three kinds of drawing

| In the data | What it is |
| --- | --- |
| `"art":"cuckoo-clock"` | A silhouette from `src/art/glyphs.json` |
| `"art":{"k":"tower","w":40,"h":210}` | A recipe: code in `src/art/builders/` that draws from dimensions |
| `"art":{"k":"geo","id":"iceland","ax":"x"}` | An outline cut out of a map, see [scripts/geo/README.md](../scripts/geo/README.md) |

Often the measurement covers only a part of the drawing. Then the name of that part follows, as in `"elephant:shoulder"`
or `"cat:hb"` (head and body without the tail). In a recipe it is called `span`: `{"k":"molecule","span":"centres",…}`.
Without a name, heights and depths are measured from top to bottom, and everything else from side to side. `"ax":"y"` or
`"ax":"x"` in a recipe says otherwise.

## Drawing a new silhouette

Silhouettes are written in `scripts/art/*.mjs` and collected into `src/art/glyphs.json`. An entry looks like this:

```js
'desk-lamp': { at: { height: ['y', 0, 45] }, shapes: [
  as('metal', tube([[34, 44, 0.8], [22, 24, 0.8], [33, 6, 0.8]]), box(20, 43, 28, 2, 1)),
  as('light', ell(38, 13.5, 5, 3)),
  f('30,2 33,0 37,1.5 48,10! 32,15! 28,6'),
] },
```

- Use any unit. x runs to the right and **y runs down**. (`upright.mjs` has the same tools with y running up.)
- Later shapes lie on top of earlier ones.
- `at` names the measured stretches in the units of the drawing: axis, start, end. A stretch has to begin and end exactly
  where the drawing does. A stretch called `height`, `length`, `width` or `diameter` is used without being asked for.
- What is measured along a curve, such as a tusk or a claw, gets the points of that curve:
  `at: { length: ['along', [[0, 0], [30, 12], [48, 40]]] }`. The ruler then bends with it. List the points so that the
  outside of the curve is on their left.
- `sym: true` marks a drawing that is the same from the left and from the right.

The most useful tools of `scripts/art/pen.mjs`. Points are written `"x,y x,y!"`; `!` makes a corner, the others are
passed in a smooth curve:

| Tool | What it draws |
| --- | --- |
| `f(points)` | a filled shape |
| `near(shape, width)` | puts a groove around a shape, for a limb in front of a body (`F(points, width)` is short for a filled one) |
| `far(shape, …)` | a limb on the far side, a little darker |
| `l(points, width)` | a line |
| `k(points, width)` | a groove cut into what is there |
| `shade(k(…))` | a dark painted line. Grooves show through whatever is painted over them later, painted lines do not |
| `c(points)` | a hole. With a name (see below) it is a patch that stays inside the drawing |
| `tube([[x, y, radius], …])` | a limb, a pipe, a branch |
| `tail(…)`, `limb(…)` | the same with one round end, with two |
| `box`, `ell`, `dot`, `line`, `cut` | simple shapes |
| `stripes`, `rings` | bands on a coat and around a leg, only where the animal is |
| `locks(points, out)`, `curls(points, r)` | an outline that runs out into hair, or into small bulges of fleece. `locks(points, out, true)` lets the hair hang |
| `soft('shade', x, y, rx, ry, 0.4)` | a stain without a border: light, shade or colour on everything drawn there so far |
| `brush('white', [[x, y, radius], …], 0.6)` | the same as a stroke of a brush. Wide strokes keep the file small |
| `chance(i)` | stands in for chance: always the same number from 0 to 1 for the same `i` |
| `mirror(half)`, `body(half)` | the left half from the right one |
| `T`, `R`, `arch`, `dome`, `hl`, `vl` | parts of buildings, in metres from the ground up |
| `p`, `pc`, `pk`, `pl` | fill, hole, groove and line from ordinary SVG path data |
| `as('glass', …)` | gives pieces a name |
| `patch('white', …)` | the same for markings: painted only where the drawing already is |
| `see(shape, 0.5)` | makes a piece see-through: the wings of a bee, the shell of a water flea |

Then collect the drawings. Some come from icon sets, so these are needed once:

```bash
npm install --no-save @iconify/json@2.2.573
```

```bash
node scripts/art/extract-glyphs.mjs
```

A new file in `scripts/art/` has to be added to the list in `extract-glyphs.mjs`. To take over an icon, add a line to
`scripts/art/make-map.mjs`, run it, and then `extract-glyphs.mjs`. Check the licence of the set and name it in
[CREDITS.md](../CREDITS.md).

### Animals on a body plan

Most animals are not drawn from nothing. A body plan knows where joints, folds and shadows are, and takes the proportions of
the species:

| Plan | File | For | In percent of |
| --- | --- | --- | --- |
| `hoofed`, `beast` | `hoofed.mjs` | horses, cattle, deer, antelopes, camels, pigs | shoulder height |
| `pawed` with `CAT`, `DOG`, `BEAR` | `pawed.mjs` | cats, wild dogs, bears; stout animals in `stout.mjs`, monkeys (`gait: 'ape'`) in `climbers.mjs` | shoulder height |
| `trunked` | `trunked.mjs` | elephants and mammoths | shoulder height |
| `crouch`, `spiny` | `crouched.mjs` | mice, squirrels, rabbits, hedgehogs | head and body |
| `biped`, `skull`, `teeth` | `saurians.mjs` | dinosaurs on two legs; those on four in `titans.mjs` | length |
| `fly`, `wasp`, `griffin`, `jointed` | `flies.mjs` | flies, bees, wasps, dragonflies; any insect's leg | body, or wingspan |

```js
fox: pawed({ ...DOG, L: 112, D: 45, head: ['fox', 43, 12, 124, -103], legs: [0.88, 0.8, 27], tailed: (E) => […] }),
```

This says how long the trunk is from rump to chest (`L`) and how deep the chest (`D`), which face the animal has, how
long that face is, how far it tilts and where it sits, how strong thigh and shank are and how high the heel stands. The
comments at the top of each file explain the rest.

What sets a species apart goes into the functions `behind`, `over`, `onto` and `front`: a mane, stripes, a tail. They
get the finished frame `E` with the places of all joints; `coat(E)` turns "so far along, so far down" into a point on
the trunk. `tufts` draws strokes of fur, `shingles` and `fringe` hair with an edge of tips, and `marks(tone, shapes)`
puts hundreds of spots into a single shape, which keeps the file small.

### Names for pieces

A drawing made of several materials gives them names: `as('tyre', …)`, `as('window', …)`. What each name is made of stands
in `TONES` in `src/art/look.ts`; a look can change it for one drawing or one object with `tyre: rubber #303338`. A name may
also be a surface itself, `as('sand #c8642c', …)`. Three names work everywhere: `far` (a limb on the far side) and `shade`
are darker than the object itself, `tint` is lighter. A name whose look has only a colour (`mark: #c47c4e`) becomes a smooth
painted patch on the material underneath; with a material of its own (`mark: fur #c47c4e`) it gets an edge like an inlay.

For icons, whose pieces have no names, `scripts/art/names.mjs` gives them by number: `rhino: 'far 0 1'`.

## Writing a recipe

Every function exported from a file in `src/art/builders/` is a recipe with the name of the function. A name can exist
only once; the game refuses to start otherwise. The function gets the values from the data and the object's id, and returns

```ts
{ w: 1000, h: 400, s: [/* shapes */], m: ['x', 0, 1], ms: { hull: ['x', 0, 0.94] } }
```

`w` and `h` are the box, `m` is the usual measured stretch and `ms` are the named ones, as fractions of the box. The shapes
are described in `src/art/types.ts`. For vehicles and machines, `measured(length, height)` in `src/art/pen.ts` is a pen that
works in real metres, with y running up from the ground. Anything random has to come from `seeded(id)`, so that an object
looks the same every time. The tone `self` paints a patch or a line in the drawing's own material. A `g` shape is a soft glow
behind everything; with `true` at its end it is a soft stain on top.

Recipes with a `style` draw many objects of one kind, each with its own proportions and markings:

| Recipe | File | Draws |
| --- | --- | --- |
| `soaring`, `hovering` | `flying.ts` | birds from below with wings spread, hummingbirds |
| `perched` | `perched.ts` | songbirds, parrots, crows, gulls and others from the side |
| `standing` | `standing.ts` | ostriches, cranes, storks, geese, penguins |
| `mountain`, `course`, `planet`, `nebula` | `structures.ts`, `courses.ts`, `space.ts`, `heavens.ts` | mountains by name, rivers and walls along their route, worlds, clouds of gas |
| `flat` | `flat.ts` | cards, notes, flags, a brick, a newspaper |

The feathers of all birds come from `plumage.ts`; what their parts are called stands in `TONES` under birds.

## Looks

A look is a list of clauses with semicolons between them:

```
fur #d5812c; belly cream; stripes black 0.03; eye: plain #0d0b0a; bottom 12 fur white
```

| Clause | Meaning |
| --- | --- |
| `fur #d5812c` (first) | Material and colour. A material alone or a colour alone is fine, too |
| `belly cream`, `stripes black 0.03 0.8` | A pattern: colour, size, strength. `stripes none` takes one away |
| `top 30 snow`, `left 20 paint red` | A part of the box, in percent, is made of something else |
| `box 10 0 40 20 glass`, `oval 50 50 12 8 wet red`, `area 0,0 40,0 20,30 rock` | The same for other shapes |
| `holes glass`, `gaps metal` | What is seen in openings, and in narrow gaps between pieces |
| `tyre: rubber #303338` | What the pieces of this name are made of |
| `text: #ffffff` | Colour of lettering |
| `gloss 0.6`, `grain 0.2`, `scale 0.5`, `bump 0.4` | How shiny, how rough, how coarse, how bumpy. Counts for named pieces of the same material too |
| `flat`, `round`, `thick 0.1` | How far it bulges |
| `turned y`, `turned x` | Round like a bottle (upright axis) or a pencil (lying). Handles are left out of it |
| `run x`, `run y`, `run along` | Direction of fibres |
| `seam 5`, `open` | Gaps up to 5% of the size close to a dark seam (2% if nothing is said), or none does. Thin legs, spines and hair need `seam 0.3`; wire, lattice and strings need `open` |
| `balls`, `globe` | Every disc is a ball of its own; a world seen from space |
| `soft`, `hard`, `plain-regions` | Whether regions fade into each other; no regions at all |

Colours are `#rrggbb` or one of the names in `COLORS` in `src/art/look.ts`.

| Materials | |
| --- | --- |
| Living things | `fur` `hair` `wool` `skin` `hide` `wet` `scales` `reptile` `feathers` `chitin` `shell` `bone` |
| Plants and food | `wood` `bark` `leaf` (foliage) `blade` `petal` `fruit` `crumb` |
| Ground and buildings | `stone` `marble` `rock` `sand` `brick` `blocks` `concrete` `plaster` `tiles` `thatch` `turf` `land` `sea` |
| Made things | `metal` `chrome` `gold` `paint` `plastic` `rubber` `glass` `screen` `paper` `cloth` `leather` `plain` |
| Weather, light, space | `ice` `snow` `water` `cloud` `fire` `lamp` `gas` `sun` `moon` `mist` |
| Under the microscope | `cell` `atom` |

| Patterns | |
| --- | --- |
| Coats | `belly` `back` `stripes` `spots` `rosettes` `patches` `blotches` `mottle` |
| Around the body | `bands` (upright) `rings` (level); the size is how many |
| Worlds | `belts` `clouds` `peaks` `deep` |
| Houses | `floors`: rows of windows |

### Where looks are written

The most general comes first, and each step may change the one before:

1. `categories`, then `groups` in `data/looks.json`
2. `drawings` (by name) or `recipes` (`"car"`, then `"car:bus"`) in the same file
3. `"look"` of the object itself in `data/objects/`

A step that begins with a material starts afresh and keeps only the names of the pieces. A step that begins with a colour
keeps the pattern and changes the colour: `"look":"#404040"` turns a brown bear into a black one. Looks used in many places
have a name under `named`, such as `"bronze"`, and are used by that name.

## What the tests check

`npm test` complains when a drawing does not fill the stretch its number describes, sticks out of its box or is used
nowhere, when a look cannot be read, and when two recipes share a name. What it cannot see is whether the drawing looks like
the thing. Open it in the library or with `npm run drawings`.
