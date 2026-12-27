from base import *
seat=.25
rod=.140
ext=23.285887415744867
u1=11.140
m1=u1-ext
hs=12.596121
nn=.315
def back(q):return q.rotate((0,0,0),(0,1,0),-math.degrees(R)).translate(xyz(*u))
def socket(q,y):
    # Project the return shoulder out across the journal, retaining 0.005 in above its flange.
    block=box(-12.465,-11.595,y+.055,y+.134,-.517,.517)
    block=block.cut(cyl(-hs,0,.224,y,y+.2))
    block=block.cut(cyl(-hs,0,.401,y,y+.075))
    block=block.fuse(box(-12.010,-11.595,y,y+.134,-.517,.517))
    for n in (-nn,nn):
        # Give the guide .020 in transverse room before these dogs see
        # rail-normal load. Keep .0005 in clearance on each axial flank.
        # Flat seat .193 in wide for the .192 double-D plunger.
        # Interior corner radius .034 leaves .252 in of straight flank.
        slot=(cq.Workplane("XZ",origin=(m1*25.4,(y+.20)*25.4,n*25.4))
              .rect(.193*25.4,.320*25.4).extrude(.30*25.4)
              .edges("|Y").fillet(.034*25.4).val())
        block=block.cut(slot)
    return q.fuse(block).clean()
def seatrail(q,y):
    for n in (-nn,nn):
        # Cantilevered return shell supports front and rear skin. Pocket
        # threads to 1/2-32, straight crest representation.
        shell=cyl(u1,n,.284,y,y+.940)
        shell=shell.fuse(box(u1-.52,u1,y,y+.940,n-.277,n+.277))
        q=q.fuse(shell).clean().cut(cyl(u1,n,seat,y-.020,y+.97)).clean()
    return q
if __name__=='__main__':
    for id,f,y in [('S0850','S0615',9.58),('S0921','S0686',8.50)]:
        q=way(id)
        q=seatrail(q,y)
        if id=='S0921':q=socket(q,y+.94)
        print(id,bb(q),q.Volume()/25.4**3,len(q.Solids()),len(q.Shells()),q.isValid(),flush=True)
        for s,ref in [(q,id),(q.mirror('XZ'),f)]:
            cq.exporters.export(back(s),ref+'-world.step')
        if id=='S0921':
            for n in [-nn,nn]:
                v=cyl(m1,n,.140,9.495,9.91).intersect(box(m1-.096,m1+.096,9.470,9.920,-1,1))
                print('receiver',q.distance(v)/25.4,'flange',v.distance(way('S0977'))/25.4)
            print('mount to flange',q.intersect(way('S0977')).Volume()/25.4**3)
            h=frame(cq.importers.importStep('S0850-world.step').val())
            for t in (0,ext,23.358114826,23.44):
                t2=q.translate(xyz(t,0,0))
                print('stage',t,h.distance(t2)/25.4,h.intersect(t2).Volume()/25.4**3,flush=True)
