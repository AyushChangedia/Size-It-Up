# Credits

## Drawings

Nearly everything on the board was drawn for this game: 1028 of the 1080 silhouettes in `scripts/art/*.mjs`, and all the
towers, bridges, planets, galaxies, molecules, ships, aircraft, cars and many more that the code in `src/art/builders/`
draws. The other 52 silhouettes come from open icon collections. They were trimmed, sometimes turned or cut down to one
part, measured for this game and given colours and materials.

| Collection | Licence | Silhouettes |
| --- | --- | ---: |
| [game-icons.net](https://game-icons.net) by Lorc, Delapouite and contributors | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | 27 |
| [Pinhead](https://pinhead.ink) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | 20 |
| [Health Icons](https://healthicons.org) | [MIT](https://github.com/resolvetosavelives/healthicons/blob/main/LICENSE) | 2 |
| [Font Awesome Free](https://fontawesome.com) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 2 |
| [Material Design Icons](https://pictogrammers.com) by Pictogrammers | [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0) | 1 |

`scripts/art/glyph-map.json` lists which silhouette comes from which icon. The textures (fur, bark, brushed metal and so
on) are computed in the browser; there are no photographs.

## Maps

Outlines of countries, islands, lakes and other places are made with [Natural Earth](https://www.naturalearthdata.com)
(public domain). They are simplified. Some borders are disputed: India is shown with the borders it claims, everything
else follows the map source with the few changes named in [scripts/geo/README.md](scripts/geo/README.md). The game takes
no position on any of them.

## Typeface

[Mona Sans](https://github.com/github/mona-sans) by GitHub, SIL Open Font License 1.1, delivered through
[Fontsource](https://fontsource.org).

## Program

[React](https://react.dev) (MIT), built with [Vite](https://vite.dev), [Vitest](https://vitest.dev) (both MIT) and
[TypeScript](https://www.typescriptlang.org) (Apache 2.0). The sounds are made in the browser; there are no recordings.

## Measurements

`data/sources.json` names every source, and every object says which of them to check it against. The figures were compiled
and reviewed for this game; the [README](README.md#can-you-trust-the-numbers) says how, and what the limits are.

Product, team and building names belong to their owners and only say what is being compared.

## Inspiration

The idea of resizing one thing next to another was inspired by Size It Up at sizeitup.games. Name, design, drawings, texts,
data and code here are this game's own.
