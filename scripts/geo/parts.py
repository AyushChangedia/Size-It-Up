"""Which pieces of a country count: the mainland, everything within so many km of it, or all in a box. Run it alone to list the extent of every country."""
import os, sys; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from geolib import *
from shapely.geometry import box
from shapely import affinity
import math
def pick(g, parts):
    g = unwrap(g); ps = sorted(polys(g), key=lambda p: -p.area)
    if parts == 'all': return MultiPolygon(ps)
    if parts.startswith('box:'):
        w, s, e, n = map(float, parts[4:].split(',')); B = box(w, s, e, n)
        keep = [p for p in ps if B.contains(p.representative_point())]
        return MultiPolygon(keep)
    km = 30 if parts == 'main' else float(parts[5:])
    got = [ps[0]]; rest = ps[1:]; lat = ps[0].centroid.y; f = math.cos(math.radians(lat))
    A = lambda p: affinity.scale(p, f, 1, origin=(0,0))
    gr = [A(ps[0])]; changed = True
    while changed:
        changed = False
        for p in rest[:]:
            q = A(p)
            if any(q.distance(h) * 111.2 < km for h in gr): got.append(p); gr.append(q); rest.remove(p); changed = True
    return MultiPolygon(got)
if __name__ == '__main__':
    rows = {r['ADMIN']: g for r, g in read('ne_10m_admin_0_countries_iso')}
    for l in open(os.path.join(HERE, 'countries.txt'), encoding='utf-8'):
        if l.startswith('#') or not l.strip(): continue
        ne, name, parts, fam, fact = [x.strip() for x in l.split('|')]
        force = None
        if '+' in parts: parts, force = parts.split('+')
        g = pick(rows[ne], parts)
        if g.is_empty: print('EMPTY', ne, parts, [tuple(round(v,1) for v in p.bounds) for p in sorted(polys(rows[ne]), key=lambda p: -p.area)[:4]]); continue
        ns, ew, pr = extents(g)
        print(f"{(name or ne)[:26]:26s} NS {ns:7.0f}  EW {ew:7.0f}  n={len(polys(g))}", force or '', end='\n' if len(name or ne) % 1 else '\n')
