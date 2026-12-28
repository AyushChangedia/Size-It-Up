# Places: outlines and measurements

`data/geo/outlines.json` and the numbers for countries, states, islands, lakes, seas and cities come from
[Natural Earth](https://www.naturalearthdata.com/) (public domain, 1:10 million).

1. Download and unpack these layers, each into a folder with its own name:
   `ne_10m_admin_0_countries`, `ne_10m_admin_0_countries_iso`, `ne_10m_admin_0_countries_ind`,
   `ne_10m_admin_0_map_units`, `ne_10m_admin_1_states_provinces`, `ne_10m_land`, `ne_10m_minor_islands`,
   `ne_10m_lakes`, `ne_10m_geography_regions_polys`, `ne_10m_geography_marine_polys`,
   `ne_10m_populated_places`.
2. `pip install pyshp shapely pyproj numpy`
3. `NE_DIR=/path/to/that/folder python build_geo.py` writes the outlines and prints a list that compares
   each map measurement with the published figure where there is one. `dist.py` does the same for distances
   between cities.

How a place is measured:

- **Countries and regions**: the longer of north–south and west–east, as true distances on the globe (WGS84).
  North–south runs along the meridian between the two outermost latitudes. West–east adds up how far the land
  reaches on either side of its middle meridian, because a parallel is not the shortest way across. Very wide
  countries in the far north (Canada, Russia) and a few others are measured north–south in any case.
- Far-off islands are left out where they would hide the shape of the country; the text next to the measurement
  then says "mainland" or "the main islands". Australia and Canada use the official figures of their agencies.
- **Islands and lakes**: the longest straight line, or the published greatest length.
- **Seas, deserts, peninsulas**: published lengths, marked as approximate; the outline comes from the map.

The outlines are drawn at true scale around the middle of each place (azimuthal equidistant projection), so the
drawing and the number belong together.

The text files hold one place per line: name on the map, name in the game, parts to include, how well known it
is (and a published size, if one is used), and a fact. The first line of each file explains its columns.

The numbers in the game are kept in `data/objects/geography.json`; after a rebuild, compare them with the
`geo-lines.txt` that `build_geo.py` writes.

Borders follow the ISO view of Natural Earth with a few changes (Ukraine includes Crimea, India is drawn as India
itself draws it). They are simplified, some are disputed, and the game takes no position on them.
