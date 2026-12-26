"""WCP cone bumper mounts, foam blanks and slotted hopper runners.
Use the supplier downloads in mounts_sources.json alongside transfer.py.
"""
from transfer import *
def rect(width,height):
    return [(s*width/2,t*height/2) for s,t in [(-1,-1),(1,-1),(1,1),(-1,1)]]
def build():
    for key,s in zip(['seat','insert','knob','stud'],it(stock('1109'),TopAbs_SOLID)):
        a=bounds(s);x,y,z=(a[:3]+a[3:])/2
        # Rotate local Y onto Z and local -Z onto the outboard normal.
        put(key,s,'mount',off=(x,-z,y))
        cache[key]['offset']=[x,-z,y]
        if key=='seat':
            # Keep five backing holes and the center cone on the side mounts.
            part=common(s,box(-1.25,-1,-1,1.25,2,1))
            put('short',part,'mount',off=(x,-z,y))
            cache['short']['offset']=cache[key]['offset']
    for key,length in [('front',34.75),('side',27)]:
        # Full 2.5 in depth. Finished fabric lies outside the foam.
        clear=length/2-.025
        q=common(stock('2497'),box(-clear,-3,-2,clear,3,2))
        put(key,q,'mount')
        # Folded team cover. Open at the inside. Its front is 0.012 in thick.
        c=box(-length/2,-1.256,-2.73,length/2,1.256,2.73)
        put(key+'Cover',subtract(c,box(-clear,-2,-2.5,clear,1.244,2.5)))
    for name,width,height in [('soft_mount',.4,3.7),('stay',.54,2.62),
             ('brace',2.942448,.29),('post',.54,4.54),('tension_stay',3.809278,.21),
             ('bow',.18,9.60)]:
        put(name,sheet('1313' if name=='bow' else '1314',rect(width,height)))
    for name,level in [('mid',-.06),('tip',.12)]:
        part=sheet('1313',rect(11.40,.54))
        cut=box(-5.35,-1,level-.073,5.35,1,level+.073)
        put(name,subtract(part,cut))
    # Face the small outboard tab to the existing .170 stack.
    put('lip_tab',common(stock('1316'),box(-.08,-.085,-.08,.08,.085,.08)))
    Path('mounts.json').write_text(json.dumps(cache,separators=(',',':')))
if __name__=='__main__':build()
