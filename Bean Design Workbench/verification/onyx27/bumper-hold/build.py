from arm import *
data=[]
def step(key,file,desc,link,material,pos=(0,0,0),angle=0,review=None,child=None):
    e=dict(id=key,file=file+'.step',description=desc,material=material,pos=pos,rot=[angle,0,0],link=link,subsystem='A06' if key in ('S1137','S1200') else 'A05',review=review or desc)
    if key.startswith('HOLD-'):e['color']='#BCC5CE'
    if child:e['linkDef']=child
    data.append(e)
def world(x,y,n):return [u[0]+math.cos(R)*x-math.sin(R)*n,y,u[2]+math.sin(R)*x+math.cos(R)*n]
def b(r,l,h):return cyl(0,0,r,l,h)
def ann(r,R,l,h):return b(R,l,h).cut(b(r,l-.001,h+.001))
def generate():
    # Front face spanner holes. 1/2-32 thread crest indicated by exact OD
    # on the front .125 inches only. Rear is an unthreaded slip pilot.
    sleeve=ann(.141,.25,0,.125).fuse(ann(.141,.248,.125,.165),ann(.230,.248,.165,.605)).clean()
    for x in [-.196,.196]:sleeve=sleeve.cut(cyl(x,0,.026,-.001,.04))
    # Double-D pilot bridges lock flats into the threaded nose for every
    # plunger position. The two spanner holes clock the installed barrel.
    dog=sleeve
    for side in (-1,1):
        bridge=b(.153,0,.165).intersect(box(.09625,.18,-.01,.17,-.16,.16))
        dog=dog.fuse(bridge if side==1 else bridge.mirror("YZ")).clean()
    assert dog.isValid() and len(dog.Solids())==1
    cq.exporters.export(dog,'HOLD-Keyed.step')
    cap=ann(.141,.230,.565,.605)
    # Pot the two mirror-wound film-insulated copper coils inside the can.
    # Both terminals route out the rear through the open annulus.
    for x in [-.199,.199]:cap=cap.cut(cyl(x,0,.022,.56,.62))
    for file,shape in [('Can',sleeve),('Cap',cap),('Coil',ann(.180,.230,.168,.362)),('PM',b(.174,.315,.540)),('Tail',b(.174,.540,.565))]:
        assert shape.isValid() and len(shape.Solids())==1
        cq.exporters.export(shape,'HOLD-'+file+'.step')
    for k,h in [('Stage',.040),('Seat',.006)]:
        shank=b(.140,h,.290)
        if k=='Stage':
            # Ground .192 in wide key. A short lead-in locates the unloaded
            # dog before both full-width flanks develop contact.
            path=[(-.093,.040),(.093,.040),(.096,.043),(.096,.291),(-.096,.291),(-.096,.043)]
            segment=cq.Workplane('XY',origin=(0,0,-4)).polyline([(x*25.4,y*25.4) for x,y in path]).close().extrude(8).val()
            shank=shank.intersect(segment)
        pin=shank.fuse(b(.174,.29,.315)).clean()
        cq.exporters.export(pin,'HOLD-'+k+'.step')

def station(key,hold,parent,side,pos):
    handed='P' if side>0 else 'N'
    move='Hold'+hold+handed
    rot=0 if side>0 else math.pi
    def add(name,file,desc,mat,link=parent,extra=0,child=None):
        x,y,z=pos
        step('HOLD-'+key+handed+'-'+name,'HOLD-'+file,desc,link,mat,[x,y+side*extra,z],rot,child=child)
        if hold in ('Frame','Mast1'):
            data[-1]['rot'][1]=-R
    if hold in ('Frame','Mast1'):
        add('Barrel','Keyed','Clocked double-D barrel | 1/2-32 front land, retained threadlocker, align flats to rail axis','17-4 PH stainless steel')
    else:
        add('Barrel','Can','Polarized dog barrel | front 1/2-32 x .125 thread, face spanner holes, retained threadlocker','17-4 PH stainless steel')
    add('Keeper','Cap','Rear keeper ring | fitted and retaining-compound secured, two lead holes','17-4 PH stainless steel')
    add('A','Coil','Latching actuator front winding | bonded 72-turn AWG 30 pack','Copper winding')
    add('B','Coil','Latching actuator aft winding | opposing 72-turn AWG 30 pack','Copper winding',extra=.200)
    child=dict(parent=parent,type='slide',axis=[0,-side,0],center=[0,0,0],stroke=.125)
    if any(r['link']==move for r in data):child=None
    add('Pin','Stage' if hold in ('Frame','Mast1') else 'Seat','Captive .280 transverse dog with integral plunger flange | unloaded release','Aged alloy 718',move,child=child)
    add('PM','PM','Axially magnetized plunger | bonded to flange and keeper','NdFeB',move)
    add('End','Tail','Rear plunger spacer | bonded to magnet','7075-T6',move)
if __name__=='__main__':
    generate()
    for side,inner,web,boss in [(1,'S0992','S1061','S1200'),(-1,'S0757','S0826','S1137')]:
        step(inner,inner+'-world','Inner mast | extended shoulder with paired dog bores and integral shoe cartridge seat','Mast2','7075-T6')
        step(web,web+'-world','Carriage | transverse dog pocket, threaded arm-lock support and web','Carriage','7075-T651')
        step(boss,boss+'-world','Annular pivot boss with integral lock tab | finish bore at settled arm index','Arm','7075-T651')
        for key,hold,y in [('F','Frame',9.58),('M','Mast1',8.50)]:
            for k,n in [('U',nn),('L',-nn)]:
                station(key+k,hold,hold,side,world(u1,y*side,n))
        station('S','Mast2','Mast2',side,world(9.460,7.73*side,0))
        x,z=at(phi)
        station('A','Arm','Carriage',side,[x,6.585*side,z])
    assert len({r['id'] for r in data})==90
    Path('manifest.json').write_text(json.dumps(data,indent=2)+'\n')
    print(len(data),'rows',sum('linkDef'in r for r in data),'links')
