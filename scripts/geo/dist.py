import os, sys; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from geolib import *
P = {}
for r, g in read('ne_10m_populated_places'):
    for n in {r['NAMEASCII'], r['NAME']}:
        k = (n, r['ADM0NAME'])
        if k not in P or r['POP_MAX'] > P[k][0]: P[k] = (r['POP_MAX'], r['LONGITUDE'], r['LATITUDE'])
# city-hall coordinates where a few kilometres matter
XY = dict(London=(51.507,-.128), Paris=(48.857,2.352), Liverpool=(53.407,-2.985), Manchester=(53.479,-2.244), Edinburgh=(55.953,-3.189), Glasgow=(55.861,-4.251), Helsinki=(60.170,24.941), Tallinn=(59.437,24.745), Boston=(42.360,-71.058), Vienna=(48.208,16.372), Bratislava=(48.148,17.107), Delhi=(28.614,77.209), Agra=(27.177,78.008), Chennai=(13.083,80.270), Bangalore=(12.972,77.594), Tokyo=(35.682,139.759), Osaka=(34.694,135.502), Miami=(25.762,-80.192), Havana=(23.137,-82.359), Zurich=(47.377,8.542), Geneva=(46.204,6.143), Amsterdam=(52.370,4.895), Brussels=(50.847,4.352), Budapest=(47.498,19.040))
XY.update({'New York': (40.713,-74.006), 'Washington, D.C.': (38.897,-77.036), 'San Francisco': (37.775,-122.419), 'Los Angeles': (34.052,-118.243), 'Las Vegas': (36.170,-115.140), 'Rio de Janeiro': (-22.907,-43.173), 'Sao Paulo': (-23.551,-46.633)})
ALIAS = {('Delhi', 'India'): ('New Delhi', 'India'), ('Bangalore', 'India'): ('Bengaluru', 'India'), ('Hong Kong', 'China'): ('Hong Kong', 'Hong Kong S.A.R.')}
SHOW = {'Makkah': 'Mecca', 'Sao Paulo': 'São Paulo', 'Reykjavik': 'Reykjavík', 'Washington, D.C.': 'Washington', 'Bangalore': 'Bengaluru'}
out = ['', '## geography / distances on Earth', '@src naturalearth,calc', '@m Between the city centres, as the crow flies', '@art route{}']
for l in open(os.path.join(HERE, 'dist.txt'), encoding='utf-8'):
    a, b, fam, fact = [x.strip() for x in l.split('|')]
    if fam == '0': continue
    q = []
    for c in (a, b):
        n, _, k = c.rpartition(', '); key = ALIAS.get((n, k), (n, k))
        if key not in P: print('no', key, [x for x in P if x[0].startswith(n[:5]) and k[:5] in x[1]][:6]); q = None; break
        q.append((SHOW.get(n, n), (0, XY[n][1], XY[n][0]) if n in XY else P[key]))
    if not q: continue
    d = GEOD.inv(q[0][1][1], q[0][1][2], q[1][1][1], q[1][1][2])[2] / 1000
    v = round(d, -1) if d >= 1000 else round(d) if d >= 10 else round(d, 1)
    out.append(f"{q[0][0]} to {q[1][0]} | L {v:,.0f} km | | | {fam} | {fact} | | -")
open(os.path.join(HERE, 'dist-lines.txt'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('\n'.join(x[:44] for x in out[5:]))
