import os, sys, re, json, unicodedata; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from geolib import *
from shapely.geometry import box
from parts import pick
from states import region, adm
from islands import island, reg
from lakes import lake
from climate import tints, globe, VIEWS
G = os.path.join(HERE, '')
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()).strip('-')
countries = {}
for r, g in read('ne_10m_admin_0_countries_iso'): countries.setdefault(r['ADMIN'], []).append(g)
countries = {k: unary_union(v) for k, v in countries.items()}
de_facto = {r['ADMIN']: g for r, g in read('ne_10m_admin_0_countries') if r['ADMIN'] in ('Pakistan',)}
ind = {r['ADMIN']: g for r, g in read('ne_10m_admin_0_countries_ind') if r['ADMIN'] == 'India'}
crimea = unary_union(adm[('Russia', 'Crimea')] + adm[('Russia', 'Sevastopol')])
countries['Ukraine'] = unary_union([countries['Ukraine'], crimea.buffer(0.002)])
countries['Russia'] = countries['Russia'].difference(crimea.buffer(0.004))
countries['Morocco'] = countries['Morocco'].intersection(box(-20, 27.667, 0, 40))
# Monaco is too small for the 1:10m map: outline sketched from the coordinates of its corners
km = lambda e, n: (7.4091 + e / 80.6, 43.7247 + n / 111.1)
countries['Monaco'] = Polygon([km(*q) for q in [(.35, .22), (.62, 0), (1.12, .3), (1.3, .56), (1.72, .74), (1.6, .9), (1.2, .93), (1.02, 1.12), (1.16, 1.32), (1.52, 1.34), (1.66, 1.62), (1.92, 1.86), (1.88, 2.1), (2.16, 2.42), (2.48, 2.8), (2.3, 3.02), (1.86, 2.6), (1.45, 2.32), (.9, 1.9), (.5, 1.42), (.1, .84), (0, .5)]])
# Singapore has grown far beyond the 1:10m map: outline sketched from the coordinates of its present coast
countries['Singapore'] = MultiPolygon([Polygon([(103 + x / 1000, 1 + y / 1000) for x, y in q]) for q in [
    [(634, 348), (650, 370), (664, 392), (689, 432), (705, 447), (725, 449), (740, 440), (769, 446), (780, 453), (800, 462), (817, 470), (838, 462), (847, 454), (858, 435), (862, 418), (875, 425), (893, 419), (910, 421), (928, 396), (949, 383), (970, 385), (988, 391), (1003, 380), (1018, 365), (1034, 345), (1038, 320), (1023, 312), (988, 313), (955, 307), (930, 302), (905, 298), (885, 291), (873, 282), (865, 267), (852, 262), (822, 263), (802, 264), (785, 262), (765, 272), (762, 290), (745, 297), (725, 303), (708, 302), (690, 299), (662, 303), (650, 297), (655, 270), (648, 240), (637, 221), (618, 218), (606, 230), (609, 260), (613, 290), (616, 315), (625, 335)],
    [(672, 288), (690, 292), (710, 290), (735, 282), (745, 265), (730, 250), (705, 240), (685, 238), (672, 252), (667, 270)],
    [(808, 258), (820, 256), (838, 249), (846, 243), (835, 241), (815, 251)],
    [(927, 420), (945, 426), (965, 421), (985, 414), (994, 405), (975, 402), (950, 406), (935, 410)]]])
countries['Pakistan'] = de_facto['Pakistan']; countries['India'] = ind['India']
great = unary_union([g for r, g in read('ne_10m_lakes') if r['name'] in ('Lake Superior', 'Lake Michigan', 'Lake Huron', 'Lake Erie', 'Lake Ontario', 'Georgian Bay', 'North Channel', 'Saginaw Bay', 'Whitefish Bay')])
regions = {}
for r, g in read('ne_10m_geography_regions_polys'):
    regions.setdefault(r['NAME'], g); regions.setdefault(r['NAME_EN'] or '', g)
marine = {}
for r, g in read('ne_10m_geography_marine_polys'): marine.setdefault(r['name_en'] or r['name'], []).append(g)

out = {}; colours = {}; lines = []; log = []
MORE = {'Canada': 280, 'Nunavut': 280, 'Denmark': 220, 'Greece': 220, 'Norway': 240, 'Philippines': 220, 'North America': 280, 'Asia': 300, 'Europe': 280, 'Indonesia': 220, 'United Kingdom': 220, 'Scotland': 200, 'Hong Kong': 170, 'Papua New Guinea': 170, 'Baffin Island': 170, 'Chile': 190, 'Croatia': 170, 'Japan': 200, 'Russia': 220, 'Sweden': 180, 'Finland': 170, 'Alaska': 220}
WIKI = {'Georgia': 'Georgia (country)', 'Ireland': 'Republic of Ireland', 'Georgia, US state': 'Georgia (U.S. state)', 'Hawaii, US state': 'Hawaii', 'New York State': 'New York (state)', 'Washington, US state': 'Washington (state)', 'Bahamas': 'The Bahamas', 'Gambia': 'The Gambia', 'Micronesia': 'Federated States of Micronesia', 'Punjab, Indian state': 'Punjab, India', 'Victoria, Australian state': 'Victoria (state)', 'Amazonas, Brazilian state': 'Amazonas (Brazilian state)', 'São Paulo, Brazilian state': 'São Paulo (state)', 'Rio de Janeiro, Brazilian state': 'Rio de Janeiro (state)', 'Chihuahua, Mexican state': 'Chihuahua (state)', 'Yucatán, Mexican state': 'Yucatán', 'Santa Cruz, Argentine province': 'Santa Cruz Province, Argentina', 'Provence and the French Riviera': "Provence-Alpes-Côte d'Azur", 'Yakutia': 'Sakha', 'Chukotka': 'Chukotka Autonomous Okrug', 'Kaliningrad Region': 'Kaliningrad Oblast', 'Tyrol': 'Tyrol (state)', 'Basque Country': 'Basque Country (autonomous community)', 'Galicia': 'Galicia (Spain)', 'Cape Verde': 'Cape Verde', 'Isle of Skye': 'Isle of Skye', 'Mainland, Orkney': 'Mainland, Orkney', 'Mainland, Shetland': 'Mainland, Shetland', 'Isabela, Galápagos': 'Isabela Island (Galápagos)', 'Andros, Bahamas': 'Andros, The Bahamas', 'Grande Terre, Kerguelen': 'Kerguelen Islands', 'Hawaiʻi, the Big Island': 'Hawaii (island)', 'Java': 'Java', 'Flores': 'Flores', 'Lombok': 'Lombok', 'Long Island': 'Long Island', 'Trinidad': 'Trinidad', 'Komodo': 'Komodo (island)', 'Phuket': 'Phuket Province', 'Penang': 'Penang Island', 'Lake Albert, Africa': 'Lake Albert (Africa)', 'Washington, D.C.': 'Washington, D.C.', 'Sylt': 'Sylt', 'Singapore, the main island': 'Pulau Ujong', 'Ireland, the island': 'Ireland', 'Taiwan, the island': 'Geography of Taiwan', 'Jersey': 'Jersey', 'Tristan da Cunha': 'Tristan da Cunha', 'Australia, the continent': 'Australia (continent)', 'Mizoram': 'Mizoram', 'Rub\' al Khali': 'Rub\' al Khali', 'Kalahari': 'Kalahari Desert', 'Seychelles': 'Seychelles', 'Lut Desert': 'Dasht-e Lut', 'Great Andaman': 'Great Andaman', 'Java': 'Java', 'Bali': 'Bali', 'Gotland': 'Gotland', 'Skye': 'Skye', 'Mälaren': 'Mälaren', 'Lake Tai': 'Lake Tai', 'Jutland': 'Jutland', 'Sumba': 'Sumba', 'Elba': 'Elba', 'Guam': 'Guam'}
def nice(km):
    if km >= 1000: return f'{round(km, -1):.0f}'
    if km >= 100: return f'{km:.0f}'
    return f'{km:.0f}' if km >= 20 else f'{km:.1f}'.rstrip('0').rstrip('.')
def add(name, g, fam, fact, note='', mode='', kind='', src='naturalearth', wiki=None):
    """mode: '', 'ns', 'ew' or 'line' (longest straight line)."""
    pub = None
    if '=' in fam: fam, pub = fam.split('=', 1)
    if '+' in fam: fam, mode = fam.split('+')[0], fam.split('+')[1]
    if pub and '+' in pub: pub, mode = pub.split('+')
    fam = int(fam)
    g = unwrap(g)
    if mode == 'line':
        km, a, b, pr = longest(g); shp, ax, by = rotate_to_axis(pr, a, b)
    else:
        ns, ew, shp = extents(g); by = 0
        if not mode: mode = 'ns' if ns >= ew else 'ew'
        km, ax = (ns, 'y') if mode == 'ns' else (ew, 'x')
    b0 = shp.bounds; full = ((b0[3] - b0[1]) if ax == 'y' else (b0[2] - b0[0])) / 1000  # size of the drawing along the measured axis
    size = max(b0[3] - b0[1], b0[2] - b0[0])
    big = max((max(p.bounds[2] - p.bounds[0], p.bounds[3] - p.bounds[1]) for p in polys(shp)))
    if big / size < 0.16: shp = shp.buffer(size * 0.004)
    o = outline(shp, points=MORE.get(name) or {3: 150, 2: 120, 1: 95}[fam] + (40 if len(polys(shp)) > 15 else 0))
    m = re.match(r'(~?)([\d.]+) km(\(.*\))?$', pub) if pub else None
    if pub and not m: raise ValueError((name, pub))
    val = float(m[2]) if m else float(nice(km))
    frac = val / full
    key = slug(name); assert key not in out, key
    rec = [o['w'], o['h'], o['d']]
    # the measured stretch, where it differs from the size of the drawing (published lengths, curved parallels)
    if frac < 0.975 and kind in ('lake', 'island', '') or 0.012 < abs(1 - frac) < 0.2 and not pub: rec += [round(0.5 - frac / 2, 3), round(0.5 + frac / 2, 3)]
    out[key] = rec
    if kind not in ('lake', 'sea'):
        zone = tints(g, projector(g, by), o['frame'], o['w'], o['h'])
        if zone: colours[key] = zone
    base = {'ns': 'North to south', 'ew': 'West to east'}.get(mode) or {'island': 'Longest straight line across the island', 'lake': 'Longest straight line from shore to shore', 'lake=': 'Greatest length', 'sea': 'Greatest length', 'land': 'Greatest length', 'land*': 'Longest straight line across'}[kind + ('=' if kind == 'lake' and pub else '')]
    meas = base + (', ' + note if note else '')
    dim = 'W' if mode == 'ew' else 'L'
    size_s = f"{m[1] if m else ''}{m[2] if m else nice(km)} km{(m[3] or '') if m else ''}"
    w = wiki or WIKI.get(name) or re.sub(r', the (main )?(island|Big Island)$', '', name)
    lines.append(f"{name} | {dim} {size_s} | {meas} | geo{{id:'{key}',ax:'{ax}'}} | {fam} | {fact} | {'britannica,' if pub else ''}{src} | {w}")
    if pub: log.append(f"{name}: published {val:g}, map {km:.0f} (drawn {full:.0f})")
def section(t): lines.append(f'\n## geography / {t}')
def rows(f):
    for l in open(G + f, encoding='utf-8'):
        if l.strip() and not l.startswith('#'): yield [x.strip() for x in l.split('|')]

section('countries')
for q in rows('countries.txt'):
    ne, name, parts, fam, fact = q[:5]; note = q[5] if len(q) > 5 else ''; force = ''
    if '+' in parts: parts, force = parts.split('+')
    g = countries[ne]
    if ne in ('United States of America', 'Canada'): g = g.difference(great)
    whole = pick(g, parts); add(name or ne, whole, fam, fact, note, force)
cur = None
for sel, name, group, fam, fact, *more in rows('regions.txt'):
    if group != cur: section(group); cur = group
    g = region(sel)
    if 'United States' in sel or 'Ontario' in sel: g = g.difference(great)
    add(name, pick(g, more[0] if more else 'near:60'), fam, fact, more[1] if len(more) > 1 else '')
PARTS = {'Spain': 'box:-10,35.9,3.4,44', 'Portugal': 'box:-10,35.9,3.4,44', 'Australia': 'box:113.1,-44,153.66,-10.75'}
section('islands')
for sel, name, fam, fact, *_ in rows('islands.txt'): add(name, island(sel), fam, fact, mode='line', kind='island')
section('lakes')
for q in rows('lakes.txt'): add(q[1], lake(q[0]), q[2], q[3], q[4] if len(q) > 4 else '', mode='ns' if q[1] in ('Lake Victoria', 'Lake Michigan', 'Lake Huron') else 'line', kind='lake')
section('seas and straits')
for q in rows('seas.txt'):
    names = q[0].split('+') + (['Alboran Sea'] if q[1] == 'Mediterranean Sea' and 'Alboran Sea' in marine else [])
    g = unary_union([h.buffer(0.02) for n in names for h in marine[n]]) if len(names) > 1 else unary_union(marine[names[0]])
    add(q[1], g, q[2], q[3], q[4] if len(q) > 4 else '', mode='line', kind='sea')
cur = None
for sel, name, group, fam, fact, *n in rows('lands.txt'):
    if group != cur: section(group); cur = group
    k, rest = sel.split(':', 1)
    if k == 'R': g = unary_union([regions[n0] for n0 in rest.split('+')])
    else: g = unary_union([pick(countries[c], PARTS.get(c, 'near:100')).buffer(0.06) for c in rest.split('+')]).buffer(-0.058)
    if len(n) > 1: g = pick(g, n[1])
    if name == 'Iberian Peninsula': g = max(polys(g), key=lambda p: p.area)
    add(name, g, fam, fact, n[0] if n else '', mode='line' if '+' not in fam else '', kind='land' if '=' in fam else 'land*')
section('cities')
for q in rows('cities.txt'):
    sel, name, fam, fact, note = q
    g = island(sel[2:]) if sel.startswith('I:') else countries[sel[2:]] if sel.startswith('H:') else region(sel)
    if name == 'Hamburg': g = pick(g, 'main')
    add(name, g, fam, fact, note, mode='line' if name == 'Manhattan' else '', kind='land')
open(G + 'geo-lines.txt', 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
json.dump(out, open(os.path.join(HERE, '..', '..', 'data', 'geo', 'outlines.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
json.dump(colours, open(os.path.join(HERE, '..', '..', 'data', 'geo', 'climate.json'), 'w'), separators=(',', ':'))
json.dump({v: globe(v) for v in VIEWS}, open(os.path.join(HERE, '..', '..', 'src', 'art', 'earth.json'), 'w'), separators=(',', ':'))
print(len(colours), 'climates', len(json.dumps(colours, separators=(',', ':'))) // 1000, 'KB')
print(len(out), 'outlines', len(json.dumps(out, separators=(',', ':'))) // 1000, 'KB'); print('\n'.join(log))
