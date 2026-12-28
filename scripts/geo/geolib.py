"""Outline and extent helpers for Vastly's geography entries (Natural Earth 1:10m)."""
import json, math, os, pickle, sys
import shapefile
from shapely.geometry import shape, Polygon, MultiPolygon, Point
from shapely.ops import unary_union, transform
from pyproj import CRS, Transformer, Geod
GEOD = Geod(ellps='WGS84')
HERE = os.path.dirname(os.path.abspath(__file__))
# Folder with one unpacked Natural Earth shapefile folder per layer
NE = os.path.join(os.environ.get('NE_DIR', os.path.join(HERE, 'natural-earth')), '')

_CACHE = os.path.join(NE, '.cache', '')
def read(name):
    """All features of a Natural Earth layer as (attributes, shape); parsed once, then cached."""
    f = _CACHE + name + '.pkl'
    if os.path.exists(f):
        with open(f, 'rb') as h: rows = pickle.load(h)
    else:
        rows = list(_read(name)); os.makedirs(_CACHE, exist_ok=True)
        with open(f, 'wb') as h: pickle.dump(rows, h, protocol=5)
    return iter(rows)

def _read(name):
    r = shapefile.Reader(f'{NE}{name}/{name}', encoding='utf-8', encodingErrors='replace')
    fields = [f[0] for f in r.fields[1:]]
    for sr in r.iterShapeRecords():
        if sr.shape.shapeType == 0: continue
        g = shape(sr.shape.__geo_interface__)
        if not g.is_valid: g = g.buffer(0)
        yield dict(zip(fields, sr.record)), g

def polys(g):
    if g.geom_type == 'Polygon': return [g]
    if g.geom_type in ('MultiPolygon', 'GeometryCollection'): return [p for q in g.geoms for p in polys(q)]
    return []

def unwrap(g):
    """Shift polygons across the date line so that the shape is in one piece."""
    ps = polys(g)
    xs = [x for p in ps for x in (p.bounds[0], p.bounds[2])]
    if max(xs) - min(xs) < 300: return g
    out = [transform(lambda x, y, z=None: (x + 360 if x < 0 else x, y), p) if p.bounds[2] < 0 else p for p in ps]
    # a second pass: use the western side when most of the area is there
    if sum(p.area for p in ps if p.bounds[2] < 0) > sum(p.area for p in ps if p.bounds[0] >= 0):
        out = [transform(lambda x, y, z=None: (x - 360, y), p) if p.bounds[0] > 0 else p for p in ps]
    return MultiPolygon([q for p in out for q in polys(p)])

def middle(g):
    """The meridian halfway between the western and the eastern end of a shape."""
    b = g.bounds
    return (((b[0] + b[2]) / 2 + 180) % 360) - 180

def flat(g):
    """Azimuthal equidistant projection: distances from the middle of the shape are true."""
    lat, lon = g.centroid.y, middle(g)
    crs = CRS.from_proj4(f'+proj=aeqd +lat_0={lat} +lon_0={lon} +ellps=WGS84 +units=m')
    return Transformer.from_crs(CRS.from_epsg(4326).geodetic_crs, crs, always_xy=True), (lat, lon)

def project(g):
    t, c = flat(g)
    def one(p):
        def ring(r):
            xs, ys = zip(*[(q[0], q[1]) for q in r.coords]); X, Y = t.transform([((q + 180) % 360) - 180 for q in xs], ys); return list(zip(X, Y))
        return Polygon(ring(p.exterior), [ring(i) for i in p.interiors])
    out = MultiPolygon([one(p) for p in polys(g)])
    return out if out.is_valid else out.buffer(0), c

def ns_km(lat0, lat1):
    """Length of the meridian between two latitudes."""
    return abs(GEOD.inv(0, lat0, 0, lat1)[2]) / 1000

def ew_km(g):
    """How far a shape reaches to the west and to the east of its middle meridian, added up."""
    lon0 = middle(g); west = east = 0.0
    for p in polys(g):
        for x, y, *_ in p.exterior.coords:
            d = math.radians(((x - lon0 + 180) % 360) - 180)
            if abs(d) < 1e-9: continue
            # nearest point of the middle meridian, then the distance to it on the ellipsoid
            foot = math.degrees(math.atan2(math.sin(math.radians(y)), math.cos(math.radians(y)) * math.cos(d)))
            km = GEOD.inv(((x + 180) % 360) - 180, y, lon0, foot)[2] / 1000
            if d < 0: west = max(west, km)
            else: east = max(east, km)
    return west + east

def extents(g):
    """(north–south km, west–east km, projected shape)."""
    b = g.bounds
    return ns_km(b[1], b[3]), ew_km(g), project(g)[0]

def longest(g):
    """Longest straight line between two shore points: (km, azimuth-like angle in the projection, projected shape)."""
    pr, c = project(g)
    hull = list(pr.convex_hull.exterior.coords)
    best = (0, None, None)
    for i in range(len(hull)):
        for j in range(i + 1, len(hull)):
            d = math.hypot(hull[i][0] - hull[j][0], hull[i][1] - hull[j][1])
            if d > best[0]: best = (d, hull[i], hull[j])
    t, _ = flat(g)
    a = t.transform(*best[1], direction='INVERSE'); b = t.transform(*best[2], direction='INVERSE')
    return GEOD.inv(a[0], a[1], b[0], b[1])[2] / 1000, best[1], best[2], pr

def outline(pr, points=130, small=45):
    """Simplified path in a 0-1000 box: large pieces share the point budget, small islands become small plain shapes."""
    parts = sorted(polys(pr), key=lambda p: -p.area)
    q = pr.bounds; W, H = q[2] - q[0], q[3] - q[1]; k = 1000 / max(W, H)
    dim = lambda p: max(p.bounds[2] - p.bounds[0], p.bounds[3] - p.bounds[1]) * k
    edge = lambda p: abs(p.bounds[0] - q[0]) < 1 or abs(p.bounds[1] - q[1]) < 1 or abs(p.bounds[2] - q[2]) < 1 or abs(p.bounds[3] - q[3]) < 1
    major = [p for i, p in enumerate(parts) if i == 0 or (p.area > parts[0].area * 0.02 and dim(p) > 60)][:14]
    minor = [p for p in parts if p not in major]
    minor = [p for i, p in enumerate(minor) if edge(p) or (i < small and dim(p) >= 6)]
    def ring(p, tol):
        s = p.simplify(tol, preserve_topology=True)
        return [list(s1.exterior.coords)[:-1] for s1 in polys(s)]
    lo, hi = 0.0, max(W, H) / 20
    for _ in range(26):
        mid = (lo + hi) / 2; n = sum(len(r) for p in major for r in ring(p, mid))
        if n > points: lo = mid
        else: hi = mid
    rs = [r for p in major for r in ring(p, hi)]
    for p in minor:
        tol = min(hi, dim(p) / k / 9); r = ring(p, tol)[0]
        while len(r) > 9: tol *= 1.4; r = ring(p, tol)[0]
        if len(r) < 4: r = list(p.minimum_rotated_rectangle.exterior.coords)[:-1]
        rs.append(r)
    # simplification may trim the tips: rescale to the simplified frame (error stays below the line width)
    xs = [x for r in rs for x, y in r]; ys = [y for r in rs for x, y in r]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys); k = 1000 / max(x1 - x0, y1 - y0)
    d = ''
    for r in rs:
        pts = [(round((x - x0) * k), round((y1 - y) * k)) for x, y in r]
        pts = [p for i, p in enumerate(pts) if i == 0 or p != pts[i - 1]]
        if len(pts) < 3 or Polygon(pts).area < 14:
            x = round(sum(p[0] for p in pts) / len(pts)); y = round(sum(p[1] for p in pts) / len(pts)); pts = [(x - 3, y), (x, y - 3), (x + 3, y), (x, y + 3)]
        px, py = pts[0]; d += f'M{px} {py}l'; seg = []
        for x, y in pts[1:]:
            seg.append(f'{x - px} {y - py}'); px, py = x, y
        d += ' '.join(seg).replace(' -', '-') + 'z'
    return {'w': round((x1 - x0) * k), 'h': round((y1 - y0) * k), 'd': d, 'frame': (x0, y1, k)}

def rotate_to_axis(pr, a, b):
    """Turn the shape so that the line a–b lies along the nearer axis; returns (shape, 'x'|'y')."""
    from shapely.affinity import rotate
    ang = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])); ang = (ang + 90) % 180 - 90  # -90..90
    by, ax = (-ang, 'x') if abs(ang) <= 36 else ((90 - ang) if ang > 0 else (-90 - ang), 'y')
    return rotate(pr, by, origin=(0, 0)), ax, by

def projector(g, by=0):
    """Projects other shapes the way `project` did with g, turned by the same angle."""
    from shapely.affinity import rotate
    t, _ = flat(g)
    def turn(q):
        ps = []
        for p in polys(q):
            xs, ys = zip(*[(c[0], c[1]) for c in p.exterior.coords])
            X, Y = t.transform([((x + 180) % 360) - 180 for x in xs], ys)
            r = Polygon(zip(X, Y)); ps += polys(r if r.is_valid else r.buffer(0))
        return rotate(unary_union(ps), by, origin=(0, 0)) if ps else MultiPolygon()
    return turn
