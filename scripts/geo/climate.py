"""Colours of the land for the outlines and the globes: where there is desert, steppe, rainforest, mountains or ice.

Deserts, mountain ranges and glaciers come from Natural Earth, the other zones are rough shapes drawn by hand.
They only tint the drawings; nothing is measured with them.
"""
from geolib import *
from shapely.geometry import box
from shapely.affinity import rotate

P = lambda s: Polygon([tuple(map(float, q.split(','))) for q in s.split()])
ZONES = {
    'taiga': ['-168,60 -141,66 -122,68 -95,60 -78,58 -58,58 -55,50 -66,47 -80,47 -96,50 -110,55 -122,54 -136,57 -152,58',
              '5,60 12,64 20,68.5 40,67 60,66 90,69 130,70 170,68 180,65 164,60 142,53 128,53 108,51 90,54 60,56 40,57 28,59 14,59'],
    'tundra': ['-170,65 -160,71.5 -128,70 -112,65 -92,59 -84,56 -76,58 -62,58 -60,84 -128,84 -170,73', '-60,58 -20,58 -10,84 -75,84',
               '14,68 26,69.5 42,67.5 60,67 80,69 100,72 130,71.5 150,70 170,67.5 180,66 180,84 14,84', '-25,63 -13,63 -13,67 -25,67', '158,51 164,60 172,62 180,65 180,60 164,51',
               '-76,-49 -66,-56 -66,-52', '-62,-53 -57,-53 -57,-51 -62,-51'],
    'steppe': ['-17,17.5 0,18 20,17 36,17 38,11 30,8.5 14,10.5 0,10.8 -12,12.5', '34,4 42,12 51,12 48,2 40,-4 34,-9 30,-4', '12,-16 24,-16 34,-17 34,-24 30,-30 20,-34 16,-29 12,-20',
               '-10,36 -6,42 3,42 0,38 -3,36.5', '-10,30 11,37.5 11,34 -4,30', '26,36.5 36,41 46,41.5 62,37 74,36 74,29 62,25 48,30 36,36',
               '28,46 40,50 56,54 76,55 90,52 98,51 118,51 124,46 118,41 104,37 92,38 78,43 60,46 48,44 36,45', '68,30 76,32 80,26 79,14 75,16 71,22 68,24',
               '-114,50 -97,50 -97,30 -101,25 -106,22 -110,28 -118,35 -122,44', '-72,-20 -62,-22 -64,-38 -65,-54 -72,-50 -71,-36', '-46,-3 -36,-5 -38,-14 -46,-15',
               '-58,-10 -46,-9 -45,-20 -53,-21 -58,-17', '-75,11.5 -64,10.5 -62,8 -72,6.5', '113,-21 122,-17 133,-12 142,-12 146,-20 151,-26 149,-34 142,-38 134,-34 121,-34.5 115,-31', '43,-12.5 47.5,-16 47,-25.5 43,-25'],
    'desert': ['-17,18 -13,27.5 -9,30.5 0,33.4 9,34.4 11,32.5 20,30.8 26,31.6 32,31.3 34.8,31.4 37,23 38.5,18.5 36,17.4 22,16.6 4,17.4 -10,17.4', '34.6,29.5 39,34 42,34.6 45,31.6 48,29.6 51,25 56.4,25.6 60,22 55,17 45,12.7 42.4,16 39,21',
               '51,35.5 57,37.5 60,41 62,44.6 68,44.5 67,40.5 62,36 63,29.5 58,27.8 54,31', '75,38.6 80,41.6 90,42.5 100,44.6 110,45 111,42 104,39.4 96,38.4 88,36.6 80,36.4', '67,24.6 70,29 74,30.3 75,27 71,24.4',
               '-119,38.6 -113,39.6 -111,36 -106,34.5 -103,31 -102,26.6 -105.5,27.5 -109.5,31 -112,28 -109.6,23 -113,25 -115.5,30 -117.5,34.4', '-80.5,-5.6 -77.4,-12 -74,-17 -70.6,-19 -70,-27.6 -68.4,-27 -67.6,-22 -70,-17.6 -75.6,-14 -79,-7',
               '118,-22 126,-18.6 134,-18.5 140,-22 142.6,-28 139,-32 130,-31.4 122,-30.6 117.5,-27', '12,-17 14.4,-17 17.4,-24 21,-29.6 21,-32 17,-30.6 14.6,-25', '42.5,11 51,11.8 48.4,5 46.6,2.6 44,5 42.4,8', '38.6,11 43,12.6 42.6,10.6 40,9.6'],
    'jungle': ['-79,8.6 -72,7 -62,8.4 -52,5 -46,-1.6 -48,-6 -56,-9.6 -60,-14 -70,-14.6 -76,-10 -79,-3 -78,2', '-92,18.4 -88,16.4 -83,15.6 -82,9.6 -78,9.6 -83,8 -86,11.4 -92,15.6', '-39,-13 -41,-20.6 -48,-26.5 -50,-28 -47.6,-25 -44,-23.4 -38.8,-18',
               '-14,10 -8,8.4 -2,7.4 5,7.6 10,7 17,4.6 26,4.6 30,2 29,-4 22,-5.4 11,-5 8,3.6 2,5.6 -8,4 -13.6,7.6', '48,-13 50.6,-15.6 47.6,-25 46.6,-25 48,-18', '72.6,20 77.6,8 78,10 75.4,14 74.4,20',
               '88,28 97,29 105,23.6 109.4,20 109.4,11 105,9 100,7 98,10 94,17 92,21', '94,6 104,-7 116,-9 130,-9 142,-10 152,-11.5 162,-12 168,-20 156,-3 140,0 128,8 127,19 119,19 116,8 105,6', '145,-15 147,-19 146,-19 144,-15', '-85,22 -74,20.6 -66,19 -60,16 -60,10 -62,10 -64,17.4 -78,17.4', '78.8,7.4 80,5.6 82,6.6 81,8.6'],
    'fertile': ['29.8,31.6 32.6,31.5 31.5,30 31.4,27.6 33,26 33.2,24 32.7,24 32.4,25.8 30.6,27.4 30.8,29.8', '41,36.6 44,36 45.4,33 47.4,31 48.6,30 46.4,30.4 43.6,33.4', '71,34 75,32.4 73.4,29 69,26 68.6,24 67.4,24 67.6,26.6 70.4,30', '35,31.4 36,34.6 36.6,37 35.6,37 34.4,32'],
}
ORDER = ['taiga', 'tundra', 'steppe', 'desert', 'jungle', 'high', 'fertile', 'ice']
SMALL_RANGE = 1.2  # square degrees


def zones():
    """Every zone as one shape in degrees, without overlaps being removed: later ones are painted on top."""
    z = {k: [P(s) for s in v] for k, v in ZONES.items()}
    z['high'] = []; z['ice'] = []
    for r, g in read('ne_10m_geography_regions_polys'):
        k = r['FEATURECLA']
        if k == 'Desert' and r['NAME'] not in ('PUNJAB', 'Mu Us Desert', 'CAATINGAS', 'QIZILQUM DESERT', 'BETPAQDALA DESERT'): z['desert'].append(g.simplify(0.3).buffer(0.2))
        if k == 'Range/mtn' and g.area > SMALL_RANGE and g.bounds[1] > -60: z['high'].append(g.simplify(0.15))
        if r['NAME'] in ('PLATEAU OF TIBET', 'ALTIPLANO'): z['high'].append(g.simplify(0.4))
    for r, g in read('ne_10m_glaciated_areas'): z['ice'].append(g.simplify(0.02).buffer(0.03) if g.area > 0.02 else g.buffer(0.02))
    z['ice'].append(box(-180, -90, 180, -61))
    return {k: unary_union([p.buffer(0) for p in v]) for k, v in z.items()}


_ZONES = None
def tints(g, turn, frame, w, h):
    """The zones a place (in degrees) touches, as paths in the box of its outline. `turn` projects a shape like the outline, `frame` = (x0, y1, k)."""
    global _ZONES
    if _ZONES is None: _ZONES = zones()
    x0, y1, k = frame
    b = g.bounds; m = max(b[2] - b[0], b[3] - b[1]) * 0.06 + 0.02
    land = g.simplify(max(b[2] - b[0], b[3] - b[1]) / 400); area = land.area
    near = MultiPolygon(polys(unary_union([box(b[0] - m, max(-90, b[1] - m), b[2] + m, min(90, b[3] + m))])))
    out = []
    for name in ORDER:
        z = _ZONES[name]; wrapped = unary_union([z, transform(lambda x, y, _=None: (x + 360, y), z)]) if b[2] > 180 else z
        cut = wrapped.intersection(near)
        if cut.is_empty: continue
        share = cut.intersection(land).area / area
        if share < 0.004: continue
        if share > 0.985: out = []  # hides everything below it
        pr = turn(MultiPolygon(polys(cut.segmentize(max(b[2] - b[0], b[3] - b[1]) / 12))))
        if pr.is_empty: continue
        pr = pr.buffer(9 / k).buffer(-9 / k) if name in ('ice', 'high') else pr
        d = ''
        for p in sorted(polys(pr.simplify(9 / k)), key=lambda p: -p.area)[:26]:
            if p.area * k * k < 90: continue
            pts = [(round((x - x0) * k), round((y1 - y) * k)) for x, y in p.exterior.coords[:-1]]
            pts = [(max(-60, min(w + 60, x)), max(-60, min(h + 60, y))) for x, y in pts]
            pts = [q for i, q in enumerate(pts) if i == 0 or q != pts[i - 1]]
            if len(pts) < 3 or Polygon(pts).area < 60: continue
            px, py = pts[0]; d += f'M{px} {py}l'; seg = []
            for x, y in pts[1:]: seg.append(f'{x - px} {y - py}'); px, py = x, y
            d += ' '.join(seg).replace(' -', '-') + 'z'
        if d: out.append((name, d))
    return dict(out)


VIEWS = {'afro': (20, 15), 'america': (-90, 20), 'asia': (105, 15)}
def globe(view):
    """The side of the Earth that faces the viewer, as paths in a circle of 1000: land and its zones."""
    lon0, lat0 = VIEWS[view]
    global _ZONES
    if _ZONES is None: _ZONES = zones()
    la0 = math.radians(lat0)
    def ortho(g):
        rings = []
        for p in polys(g):
            pts = []
            for x, y, *_ in p.segmentize(2).exterior.coords:
                lo, la = math.radians(x - lon0), math.radians(y)
                front = math.sin(la0) * math.sin(la) + math.cos(la0) * math.cos(la) * math.cos(lo)
                X = math.cos(la) * math.sin(lo); Y = math.cos(la0) * math.sin(la) - math.sin(la0) * math.cos(la) * math.cos(lo)
                if front < 0:  # behind the horizon: push to the rim
                    q = math.hypot(X, Y) or 1; X, Y = X / q, Y / q
                pts.append((500 + 500 * X, 500 - 500 * Y))
            q = Polygon(pts)
            q = q if q.is_valid else q.buffer(0)
            if q.area > 12: rings.append(q)
        return unary_union(rings)
    def path(g, tol, least):
        d = ''
        for p in polys(g.simplify(tol)):
            if p.area < least: continue
            pts = [(round(x), round(y)) for x, y in p.exterior.coords[:-1]]
            px, py = pts[0]; d += f'M{px} {py}l'; seg = []
            for x, y in pts[1:]: seg.append(f'{x - px} {y - py}'); px, py = x, y
            d += ' '.join(seg).replace(' -', '-') + 'z'
        return d
    side = lambda g: MultiPolygon([p for q in polys(g) for p in polys(q.intersection(box(-180, -90, 180, 90)))])
    land = unary_union([g for r, g in read('ne_110m_land')])
    seen = ortho(side(land))
    out = {'land': path(seen, 2.2, 14)}
    for name in ORDER:
        z = _ZONES[name]
        d = path(ortho(side(z)).intersection(seen), 5, 60)
        if d: out[name] = d
    return out
