"""Finds states, provinces and parts of countries by name. Run it alone to list the extent of every region in regions.txt."""
import os, sys; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from geolib import *
from parts import pick
adm = {}
for r, g in read('ne_10m_admin_1_states_provinces'):
    adm.setdefault((r['admin'], r['name']), []).append(g); adm.setdefault((r['admin'], 'R:' + (r['region'] or '')), []).append(g)
unit = {}
for r, g in read('ne_10m_admin_0_map_units'): unit.setdefault(r['GEOUNIT'], []).append(g)
def region(sel):
    k, rest = sel.split(':', 1)
    if k == 'U': return unary_union(unit[rest])
    a, n = rest.split(':', 1)
    if k == 'R': return unary_union(adm[(a, 'R:' + n)])
    return unary_union([g for q in n.split('+') for g in adm[(a, q)]])
if __name__ == '__main__':
    for l in open(os.path.join(HERE, 'regions.txt'), encoding='utf-8'):
        if l.startswith('#') or not l.strip(): continue
        sel, name, group, fam, fact = [x.strip() for x in l.split('|')]
        try: g = pick(region(sel), 'near:60')
        except KeyError as e: print('MISSING', sel, e); continue
        ns, ew, pr = extents(g); print(f"{name[:30]:30s} NS {ns:6.0f} EW {ew:6.0f} n={len(polys(g))}")
