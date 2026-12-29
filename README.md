# Vastly

<a href="https://ayushchangedia.github.io/Size-It-Up/"><img src="docs/images/play.svg" alt="Play Vastly" width="300"></a>

**Play it here: <https://ayushchangedia.github.io/Size-It-Up/>** (free, on a phone or a computer, nothing to install)

**Trust your eye. Then check it.** Two things meet on one board. One has its true size. The other one, in the yellow
frame, is yours to resize until it looks right. Then you see how close you were.

![Home screen: the word "vastly" growing from small to huge, with a giraffe, a woman and a cat to scale behind it](docs/images/home.webp)

The collection runs from a proton (1.7 femtometres) to a sheet of paper folded 103 times (107 billion light-years
thick): 3,245 objects, 44 trick questions about things that have no size at all, and no comparison that comes up twice.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.19 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open the address it prints, usually <http://localhost:5173>. To make the finished version and look at it:

```bash
npm run build
```

```bash
npm run preview
```

Every push to GitHub also builds the game and puts it online, see
[.github/workflows/pages.yml](.github/workflows/pages.yml).

`dist/` holds the whole game as plain files that work from any folder of any web host. Opening `index.html` straight
from the disk does not work, because browsers block that. Nothing is sent anywhere: progress, history and settings stay in
the player's browser.

## How to play

1. One thing has its true size, written above it in white. It is your yardstick.
2. Drag the one in the yellow frame bigger or smaller, or use any of the other ways below.
3. Press **Submit guess**. The guess is locked, and the thing grows or shrinks to its real size. Your guess stays
   visible as a blue outline.

| A round | The answer |
| --- | --- |
| ![An elephant next to a Tyrannosaurus rex in a yellow frame that is still too small](docs/images/round.webp) | ![The Tyrannosaurus at its real length, with the guess as a blue outline](docs/images/reveal.webp) |

| To resize | Mouse and keyboard | Touch |
| --- | --- | --- |
| On the board | drag, or pull the corner handle | drag, pinch, or pull the corner handle |
| Quickly | mouse wheel, Page Up and Page Down | hold the finger at the edge |
| Precisely | arrow keys, with Shift for bigger steps | − and + |
| On the ruler | drag it | drag it |
| By number | click the size and type it | tap the size and type it |

Enter submits, skips the reveal and starts the next round. M switches the sound on and off.

### Modes

| Mode | What happens |
| --- | --- |
| **Classic** | Five random comparisons (10 or 20 if you like) |
| **Endless** | Goes on until you press Finish. Nothing repeats, neither pairs nor objects |
| **Category** | Only from the categories you choose |
| **Extreme Scale** | One thing is at least 100,000 times the size of the other |
| **Challenge** | Surprising pairs, a trick question, and no reading while you resize |
| **Weigh-In** | Compares mass instead of size, and says so in every round |

### Points

Up to 1,000 a round. Half the true size is exactly as wrong as double. When two things are a billion times apart, being
off by a third costs less than when they are nearly alike. 80% accuracy counts as correct, 60 to 80% as close.

### What never repeats

- No object appears twice in one game, and no pair ever comes back, not even next week. The browser remembers it.
- Things you have not seen yet come first. Categories take turns, and every game mixes near misses with huge gaps.
- When every pair of a small category has been seen, the game says so and offers to clear the history. It never starts
  repeating on its own. The history can also be cleared in the settings.

## Can you trust the numbers?

Every object says **what** was measured ("shoulder height", "with antennas", "worldwide average"), in which unit, whether
the figure is exact or typical, and where it can be checked. Sizes that vary are marked "about", many with a range.

How the numbers came about, plainly:

- They were compiled for this game from general reference knowledge, not copied row by row from the listed pages. The
  source tells you where a figure can be checked.
- Nearly every size outside geography was then written down a second time without looking at the first list. Where the two
  disagreed, the entry was checked again and corrected if it was wrong. This comparison of more than 2,400 sizes is now an
  automatic test. It finds slips, but not an error made both times.
- In December 2026 a script compared every object that has an English Wikipedia article (3,184 of them) with that
  article. 2,083 articles contain a matching size (within 10 percent where the game says "about"). The others give a
  different one, often of something else, or none at all, as for most household things. Outside geography those were gone
  through by eye, and about a dozen sizes and weights were corrected. Where published figures of a place or a galaxy
  differ, the game shows both ends.
- Several dozen records, new buildings and doubtful figures were looked up online in December 2026. Records get broken, so
  some will age.
- Countries, islands and lakes were measured on the globe from [Natural Earth](https://www.naturalearthdata.com) maps
  and compared with published figures. [scripts/geo/README.md](scripts/geo/README.md) explains the method.
- Mistakes are still possible among several thousand entries. A wrong one is a
  [one-line fix](docs/ADDING_OBJECTS.md#correcting-a-size).

Things without a size of their own, such as the Big Bang, the internet or a rainbow, are never given an invented one.
They appear as trick questions with an explanation.

### What you see on the board

- Both things share one scale, always. The scale bar below the board shows it.
- There are no photographs. Every picture is painted by the game from a drawing with the proportions of the real thing,
  and gets the colour and texture of what it is made of. Atoms, cells and nebulae have no colour you could see; they wear
  the colours of models, stained slides and telescope pictures.
- When one thing would be too small to see, a round magnifier shows it and says how much it enlarges.
- The ruler is logarithmic: each long mark is ten times the one before.
- Very long and thin things (bridges, rivers, hairs) are drawn thicker than they are, or you would not see them. Their
  length is right.
- In Weigh-In, every mass is drawn as a cube of water that weighs the same.
- Some borders on maps are disputed. India is shown with the borders it claims, everything else follows the map source.
  The game takes no position.

## The collection

Version 1.0 holds:

| Category | Objects | | Category | Objects |
| --- | ---: | --- | --- | ---: |
| Geography | 755 | | Nature | 211 |
| Animals | 437 | | Vehicles | 186 |
| Everyday things | 401 | | Prehistoric life | 164 |
| Buildings | 269 | | Curiosities | 155 |
| Space | 229 | | Technology | 140 |
| Microscopic | 217 | | Human body | 81 |

989 of them also have a mass. The library in the game searches all of them, sorts them by size and shows each with its
measurement, source and drawing.

![The library: rows of animals, each drawn in its own colours](docs/images/library.webp)

**Adding an object takes one line of JSON** and no change to the program: see
[docs/ADDING_OBJECTS.md](docs/ADDING_OBJECTS.md). [docs/DRAWINGS.md](docs/DRAWINGS.md) explains how the drawings and
their materials are made.

## Tests

```bash
npm test
```

This checks the data, units, scoring, the camera, all modes, that every drawing fills exactly the stretch its number
measures, and that nothing repeats over hundreds of simulated games. The browser tests play the built game on a desktop and
a phone screen. They need Playwright once:

```bash
npm install --no-save playwright && npx playwright install chromium
```

```bash
npm run build && npm run test:e2e
```

## How it is built

React, TypeScript and Vite. The board is a canvas, the sounds are made by the browser, and there is no other library.

| Folder | What is in it |
| --- | --- |
| `data/` | The database: objects by category, sources, trick questions, hand-picked pairs, map outlines |
| `src/engine/` | The rules without any screen: units, scoring, matching, history, camera |
| `src/stage/` | The board, the ruler and everything that moves on it |
| `src/art/` | Silhouettes, code that draws towers, planets, ships, molecules and more to their real proportions, and the painter that turns both into fur, stone and metal |
| `src/screens/`, `src/components/` | Home, game, results, library, dialogs |
| `scripts/` | Checks and merges the data; tools that made the silhouettes and the maps |
| `tests/` | Unit tests and browser tests |

`src/generated/` is written by `npm run data`, which runs by itself before every start, build and test.

## Credits

Drawings, maps and the typeface come partly from open projects: see [CREDITS.md](CREDITS.md).
