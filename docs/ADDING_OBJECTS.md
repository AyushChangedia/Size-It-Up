# Adding and correcting objects

The whole collection is plain JSON in `data/`. The game reads it when it starts, so nothing in `src/` has to change.

1. Open the file of the category in `data/objects/` and add a line. The order does not matter.
2. Run the checks:

   ```bash
   npm test
   ```

   A mistake is reported with the file, the id and what is wrong with it.
3. Look at it with `npm run dev`: search for the name in the library and open it. It appears next to something familiar, both
   at the same scale, so a wrong size or a badly shaped drawing is easy to see.

## One object

```json
{"id":"cuckoo-clock","name":"Cuckoo clock","category":"everyday","group":"furniture","dimension":"height","value":30,"unit":"cm","measured":"Case without the weights","approx":true,"range":[20,50],"description":"Two small bellows make the bird's call.","source":["dimensions"],"art":"cuckoo-clock","familiarity":2},
```

Every line but the last one in the file ends with a comma.

| Field | What goes in |
| --- | --- |
| `id` | Small letters, digits and single hyphens. Players' histories are kept by id, so do not rename one later. |
| `name` | What the player reads. Each name exists once. |
| `category` | `everyday`, `animals`, `human`, `vehicles`, `buildings`, `nature`, `geography`, `prehistoric`, `space`, `science`, `technology` or `oddities`. |
| `group` | A family inside the category, such as `coins` or `big cats`. Two things of one group hardly ever meet, and big families are toned down. Use an existing group where one fits. |
| `dimension` | `length`, `height`, `width`, `diameter`, `depth` or `wingspan`. |
| `value`, `unit` | The figure as published, in the published unit. The game converts it. |
| `measured` | What exactly was measured: "Shoulder height", "With antennas", "Main span". |
| `approx` | `true` if it varies or is an estimate. The game then says "about". |
| `range` | Optional: the usual smallest and largest, in the same unit. Only together with `"approx": true`. |
| `description` | One short fact, at most 170 characters, that no other object has. |
| `source` | One or more ids from `data/sources.json`: where a reader can check the size. |
| `art` | The drawing, see below. |
| `familiarity` | 3 = everybody knows it, 2 = many do, 1 = a discovery. Well-known things come up more often, and an obscure one is paired with a famous one. |
| `mass` | Optional: `{"value":5.5,"unit":"kg","approx":true}`. Only objects with a mass can appear in Weigh-In. |
| `wiki` | Optional: title of the English Wikipedia article, for the "Read more" link. |

Units of length: `fm` `pm` `nm` `µm` `mm` `cm` `m` `km` `million km` `billion km` `AU` `ly` `million ly` `billion ly`
`solar radii` `in` `ft` `yd` `mi` `thou`. Units of mass: `µg` `mg` `g` `kg` `t` `lb` `oz`.

## Good measurements

- Take a figure from a source you can name. If there is none, leave the object out. Never estimate one to fill a gap.
- Say what was measured. "Length" of an animal can mean with or without its tail, and a bridge has a total length and a
  main span.
- One specimen, one model or a legal size is exact. A species, a kind of thing or an old estimate is `approx`.
- Never use mass as a size. It has its own field and its own mode.
- Something without a size (an idea, an event, the internet) belongs in the trick questions.

## The drawing

The game stretches a drawing until the measured part has the right length, and keeps its proportions. So the drawing must
have the same proportions as the real thing.

To see every drawing with its name, and an example of each recipe to copy:

```bash
npm run drawings
```

That writes `drawings.html` into the project folder. Open it in a browser.

**A silhouette**: `"art":"cuckoo-clock"`. Where the measurement covers only a part, the name of that part follows:
`"elephant:shoulder"` scales the elephant at its shoulder, `"cat:hb"` a cat's head and body without the tail.

**A recipe**, for things that are best drawn from their dimensions:

```json
"art":{"k":"tower","w":40,"h":210,"style":"grid"}
```

`k` names the recipe, the rest are its numbers. Widths, lengths and heights are in real metres or simply in proportion to
each other; `a` is height divided by width. `"ax":"y"` measures the drawing from top to bottom, `"ax":"x"` from side to
side, if the game's own choice is wrong (heights and depths run up, everything else runs across).

**An outline from the map**: `"art":{"k":"geo","id":"iceland","ax":"x"}`. New places are cut out of map data as described
in [scripts/geo/README.md](../scripts/geo/README.md).

**Your own silhouette**: add it to `src/art/glyphs.json`. It needs its width, its height and an SVG path that fits this
box exactly, because the edges are what gets measured:

```json
"my-lamp":{"w":400,"h":1000,"s":[["p","M100 0H300L400 400H0zM180 400H220V950H180zM80 950H320V1000H80z"]]},
```

`"p"` fills a path, `"c"` cuts one out, `["k","M…",12]` cuts a line 12 units wide and `["s","M…",12]` draws one. If you
ever rebuild that file from the icon sets with `scripts/art/extract-glyphs.mjs`, add the drawing in
`scripts/art/things.mjs` too, or it will be lost.

## Sources, trick questions and hand-picked pairs

`data/sources.json`, one line each. `url` can be left out for sources without a page of their own:

```json
{"id":"dimensions","title":"Dimensions of everyday objects","publisher":"Dimensions.com","url":"https://www.dimensions.com/"},
```

`data/concepts.json` holds the trick questions. `answer` counts from 0:

```json
{"id":"a-hole","name":"A hole","question":"…","options":["…","…","…","…"],"answer":2,"explanation":"…","source":["britannica"]},
```

`data/surprises.json` holds pairs worth showing in Challenge. `why` appears with the answer:

```json
{"a":"the-moon","b":"australia","why":"Australia is wider than the whole Moon."},
```

## Correcting a size

Change `value` (and `measured`, if something else was measured) in `data/objects/`. Most sizes are written down a second
time in `tests/unit/figures.json`, so that slips are noticed. If the test then complains about the object you corrected,
correct it there as well. New objects do not have to be listed there.
