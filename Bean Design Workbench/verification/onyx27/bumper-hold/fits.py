"""Native engagement checks. Run inside the populated bumper-hold output."""
from arm import *
def model(name):
    q=cq.importers.importStep(name+'.step').val()
    assert q.isValid() and len(q.Solids())==1
    return q

def clearance(a,b,expect):
    gap=a.distance(b)/25.4
    assert abs(gap-expect)<1.e-6,(gap,expect)
    if gap<1.e-6:assert a.intersect(b).Volume()/25.4**3<1.e-8

p=model('HOLD-Stage')
barrel=model('HOLD-Keyed')
for t in [0,.0625,.122,.125]:
    q=p.translate(xyz(0,-t,0))
    clearance(q,barrel,0 if t==.125 else .00025)
for dx in (-.00025,.00025):
    clearance(p.translate(xyz(dx,0,0)),barrel,0)
    assert p.translate(xyz(dx*1.1,0,0)).intersect(barrel).Volume()>1.e-5
print('Native pilot radially clear .00025, shoulder touches at .125 in.')
for k,y in [('S0921',9.58),('S0686',9.58),('S0992',8.50),('S0757',8.50)]:
    q=frame(model(k+'-world'))
    if k in ['S0686','S0757']:q=q.mirror('XZ')
    for n in [-nn,nn]:
        nose=p.translate(xyz(m1,y,n))
        clearance(nose,q,math.hypot(.046,.0035))
        for u in (.0625,.11,.125):
            dog=nose.translate(xyz(0,-u,0))
            clearance(dog,q,.0005)
        for sign in [-1,1]:
            clearance(dog.translate(xyz(sign*.0003,0,0)),q,.0002)
            clearance(dog.translate(xyz(sign*.0005,0,0)),q,0)
            assert dog.translate(xyz(sign*.00051,0,0)).intersect(q).Volume()>1.e-5
    print(k,'pilot offsets, loaded contact, free travel and overrun checked')
