"""Finds a lake by its name or by a point in it, and joins its parts. Run it alone to list the greatest length and the area of every lake in lakes.txt."""
import os, sys, re; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from geolib import *
L = [(r['name'] or '', r['featurecla'], g) for r, g in read('ne_10m_lakes')]
def lake(sel):
    if '=' in sel: sel = sel.split('=')[1]
    if '@' in sel:
        x, y = map(float, sel.split('@')[1].split(',')); pt = Point(x, y)
        n, f, g = min(L, key=lambda q: q[2].distance(pt)); return g if g.distance(pt) < 0.12 else None
    gs = []
    for n in sel.split('+'):
        n = n.rstrip('*'); m = [g for q, f, g in L if q == n]
        if not m: return None
        gs.append(max(m, key=lambda g: g.area))
        if n in ('Dead Sea',): gs[-1] = max(m, key=lambda g: g.area)
    return unary_union([g.buffer(0.0005) for g in gs]) if len(gs) > 1 else gs[0]
if __name__ == '__main__':
    k = 0
    for l in open(os.path.join(HERE, 'lakes.txt'), encoding='utf-8'):
        if l.startswith('#') or not l.strip(): continue
        sel, name, fam, fact = [x.strip() for x in l.split('|')]
        g = lake(sel)
        if g is None: print('\nNONE', sel, [q for q, f, h in L if sel.strip('@*').split('@')[0][:5].lower() in q.lower()][:5]); continue
        ps = sorted(polys(g), key=lambda p: -p.area); D = longest(MultiPolygon(ps))[0]; k += 1
        A = abs(GEOD.geometry_area_perimeter(g)[0]) / 1e6
        print(f"{name[:24]:24s} {D:6.1f} km {A:8.0f} km2 {len(ps)}/{sum(len(p.exterior.coords) for p in ps):5d}p", end='\n' if k % 3 == 0 else '   ')
