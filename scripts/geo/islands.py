"""Finds an island by its name or by a point on it. Run it alone to list the greatest length and the area of every island in islands.txt."""
import os, sys, re; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from geolib import *
from shapely.strtree import STRtree
land = [p for r, g in read('ne_10m_land') for p in polys(g)] + [p for r, g in read('ne_10m_minor_islands') for p in polys(g)]
tree = STRtree(land)
reg = {}
for r, g in read('ne_10m_geography_regions_polys'):
    if r['FEATURECLA'] in ('Island', 'Island group'): reg.setdefault(r['NAME_EN'] or r['NAME'], g)
def island(sel):
    n, _, at = sel.partition('@')
    if at:
        x, y = map(float, at.split(',')); pt = Point(x, y); i = tree.query(pt, predicate='within')
        if len(i): return land[i[0]]
        j = tree.nearest(pt); d = land[j].distance(pt) * 111
        return land[j] if d < 12 else None
    g = reg[n]; best = max((land[i] for i in tree.query(g)), key=lambda p: p.intersection(g).area, default=None)
    return best
if __name__ == '__main__':
    k = 0
    for l in open(os.path.join(HERE, 'islands.txt'), encoding='utf-8'):
        if l.startswith('#') or not l.strip(): continue
        sel, name, fam, fact = [x.strip() for x in l.split('|')]
        if name == '-': continue
        try: g = island(sel)
        except KeyError: print('\nMISSING', sel); continue
        if g is None: print('\nNONE', sel); continue
        L = longest(unwrap(g))[0]; c = g.centroid; k += 1
        A = abs(GEOD.geometry_area_perimeter(g)[0]) / 1e6
        print(f"{name[:26]:26s} {L:7.1f} km {A:9.0f} km2 {len(g.exterior.coords):5d}p", end='\n' if k % 3 == 0 else '   ')
