"""Dimension, mass, and interference checks after build.py, in millimetres."""
from samples import place, items
from state import mass, cq, np

def named(name):
    return [i for i in items if i[1] == name]

def grams(rows):
    return sum(mass(i) for i in rows) * 1000

pan, = named('Cross pan • integral bent flanges')
body = place(pan[0])
# The undeveloped sheet remains continuous within the strap/stop footprint
# except for the same eight circular holes. Check with a local section.
witness = cq.Solid.makeBox(212, 226, 5, (-106, -113, 24))
volume = body.intersect(witness).Volume()
assert abs(volume - (212*226 - 8*np.pi*2.55**2)*1.5875) < .01
print('Verified 212 x 226 mm battery/strap zone, 1.5875 mm sheet, 8 bores.')
rails = named('Drilled 2 × 1 rail')
def verify_pair(left,right):
    b = place(left[0]).intersect(place(right[0]))
    v = sum(abs(s.Volume()) for s in b.Solids())
    assert v < 1e-4, (left[0], right[0], v)
for rail in rails:
    verify_pair(pan, rail)
screws = named('Permanent deck clamp')
sets=[]
for screw in screws:
    # Locate the washer pair and locking nut by their fitted seats.
    m = screw[8]
    n = m[:3,2]
    base = m[:3,3]
    u = abs(base[np.argmin(abs(n[:2]))])
    assert np.isclose(u,0) or np.isclose(u,177.8 if abs(n[0])>.99 else 152.4)
    def at(name,radius):
        where = base + n * (radius - np.dot(base,n))
        part, = [p for p in named(name) if np.linalg.norm(p[8][:3,3]-where)<.001]
        return part
    rail=next(r for r in rails if np.isclose(r[8][:3,3]@n,342.9))
    inner = at('Frame washer',328.2125)
    outer = at('Frame washer',332.1875)
    nut = at('Frame thin lock nut',334.9624)
    sets.append([screw,inner,outer,nut])
    for pair in [(screw,pan),(screw,rail),(inner,pan),(outer,rail),(nut,rail)]:
        verify_pair(*pair)
assert len(sets)==12
print('Four pan/rail interfaces and 60 clamp/seat pairs below 0.0001 mm³ shared solid volume.')
# Compare against the retained v5 release using the same mass convention.
baseline = [1424.989584, 236.558716, 20.8]
current = [grams([pan]), grams(named('Backer load spreader')), sum(map(grams,sets))]
for name,old,new in zip(['Pan','Eight spacers','Independent clamp sets'],baseline,current):
    print(f'{name}   {old:.3f} g to {new:.3f} g   {new-old:+.3f} g')
print('Estimated assembly change %+.3f g' % (sum(current)-sum(baseline)))
