"""Dumper F3 shaft retention and drive interfaces. Inches throughout.
Regenerate from a model exported after bankdrive before retain, the catalog
STEP files and hardware_step.json from hardware_step.py, using Manifold 4.
"""
import json, math, gzip, sys
from pathlib import Path
import numpy as np
from manifold3d import Manifold as S,Mesh64
import hardware_step as hs
def inputs():
    p=Path('retain_step_v3.json')
    if p.exists():return json.loads(p.read_text())
    hs.inputs.update({'1118':('x',0),'0776':('x',.14063),'0910':('x',0),'0913':('x',0),'0914':('x',0)})
    hs.inputs.update({'2237':('z',-.101,.190,-.1015),'0259':('z',-.101,.190,-.1015)})
    d={k:hs.convert(k) for k in ('1118','0776','0910','0913','0914','2237','0259')}
    p.write_text(json.dumps(d))
    return d
M=json.loads(gzip.decompress(Path('retained.gz').read_bytes()))
P={p['id']:p for p in M['parts']}
B=json.loads(Path('hardware_step.json').read_text())|inputs()
def solid(m):
    v,t=m
    return S(Mesh64(np.asarray(v,float).reshape(-1,3)/1000,np.asarray(t,np.uint64).reshape(-1,3)))
def local(k):return solid(M['mesh'][P[k]['mesh']])
def pos(k):return np.array(P[k]['pos'])
def stock(k):return solid(B[k])
def world(k):return local(k).rotate(np.degrees(P[k]['angle'])).translate(pos(k))
def rod(d,l):return S.cylinder(l,d/2,quality=72,center=True).rotate((90,0,0))
def box(w,h,d):return S.cube((w,h,d),center=True)
def clip(q,lo,hi):return q.trim_by_plane((0,1,0),lo).trim_by_plane((0,-1,0),-hi)
def trim(k,l):return clip(stock(k),-l/2,l/2)
def flip(sh,s):return sh if s>0 else sh.rotate((180,0,0))
def move(q,y):return q.translate((0,y,0))
def center(k,y):return [pos(k)[0],y,pos(k)[2]]
def annulus(od,inner,width):return rod(od,width)-rod(inner,width+.02)
def sheet(k,d,w):return trim(k,w)^rod(d,w+.01)
def turned(k,d,w):return trim(k,w)^rod(d,w+.01)
parts={};objects={}
def save(id,q,ref,y,label,sku=None,side=1,xyz=None,**meta):
    q=flip(q,side)
    pt=center(ref,y) if xyz is None else xyz
    assert str(q.status())=='No error' and q.volume()>0 and len(q.decompose())==1,(id,str(q.status()),q.volume(),len(q.decompose()))
    data=dict(id=id,label=label,pos=np.array(pt).round(8).tolist(),angle=[0,0,0])
    if id not in P:
        data.update(group=P[ref]['group'],spin=P[ref].get('spin',''),motion=P[ref].get('motion',''),material='Aluminum',color='#b2b9bd')
    if sku:
        data['source']='Retention · WCP-'+sku
        steel=sku in ['0034','0255','0259','0326','0523','0776','2057','1118','0135','2237']
        data.update(color='#526578' if steel else '#b2b9bd',material='Steel' if steel else 'Aluminum')
    parts[id]=data|meta
    objects[id]=q
def cut(id,q):
    save(id,q,id,pos(id)[1],P[id]['label'])
def emit():
    out=dict(base={},parts=[],mesh=[])
    ix={}
    for k,p in parts.items():
        q=objects[k].simplify(1.e-7)
        mesh=q.to_mesh64();vs=mesh.vert_properties
        arr=[(vs*1000).round(5).ravel().tolist(),mesh.tri_verts.ravel().tolist()]
        key=json.dumps(arr,separators=(',',':')).replace('-0.0,','0.0,')
        if key not in ix:
            ix[key]=len(ix);out['mesh'].append(arr)
        p['mesh']=ix[key];p['size']=np.ptp(vs,axis=0).round(7).tolist()
        if k in P:out['base'][k]=P[k]['pos']
        out['parts'].append(p)
    Path('retain.json').write_text(json.dumps(out,separators=(',',':')))
    print('Updated',len(out['base']),'Added',len(parts)-len(out['base']),'Definitions',len(ix))

def supports():
    for s,b in [(-1,'r'),(1,'l')]:
        id=b+'_feed_support'
        x,_,z=pos('sync')
        y=pos(id)[1]
        # Extend the .1875 sheet outline around the new bearing bore.
        boss=rod(1.24,.196).translate((x,0,z))
        tab=box(.31,.196,.51).translate((.47,0,14.29))
        outline=S.batch_hull([boss,tab])
        tool=rod(.879,.4).translate((x,0,z))
        localPlate=(local(id).translate((pos(id)[0],0,pos(id)[2]))+(stock('1316')^outline))-tool
        cut(id,localPlate.translate((-pos(id)[0],0,-pos(id)[2])))
        ref='Tower_0.'+str(s)+'.race0'
        save(b+'.syncRace',local(ref),'sync',pos(ref)[1],'Shaft support · 13.75 mm flanged bearing','2057',spin='')


def fullshaft():
    # Reuse the supplied full-length X60 output, opened at the #10-32
    # thread major diameter solely for representation alongside the screw.
    from motors_convert import clean,clip as trimMesh,patch
    f=np.load('motors_X60.npz')
    v,t=clean(f['arr_0'],f['arr_1'])
    v,t=trimMesh(v,t,.22013,True)
    v,t=patch(v,t)
    s=S(Mesh64(v[:,[0,2,1]]*[1,1,-1],t.astype('uint64')))
    return s-move(rod(.196,.6),1.30)


def shoulder(k,od,bore,a,b):
    return turned(k,od,b-a)-rod(bore,b-a+.04)
def hexSpacer(d,w):
    return turned('1142',d,w)
def fasten(k,ref,side,face,bolt='0034',wide=False,**meta):
    washer=sheet('1313',.780,.0625)-rod(.203,.1) if wide else stock('0523')-rod(.203,.1)
    width=.0625 if wide else .03125
    save(k+'.seat',washer,ref,side*(face+width/2),'Shaft end washer','1313' if wide else '0523',side,**meta)
    save(k+'.bolt',stock(bolt),ref,side*(face+width),'Axial retention · #10-32',bolt,side,**meta)
def rollers():
    for prefix in ('Lower_20T','Upper_20T'):
        axle=prefix+'_axle'
        # Through bore is .159. Show only the thread envelope at each end.
        lo,hi=-13.745,13.171
        q=clip(local(axle),lo,hi)
        for s,f in [(-1,lo),(1,hi)]:
            q-=move(rod(.196,.80),f)
            fasten(axle+str(s),axle,s,abs(f))
            save(axle+'.shim'+str(s),hexSpacer(.64,.060),axle,s*12.853,'Hub to inner race shim','1142')
        save(axle,move(q,-(lo+hi)/2),axle,(lo+hi)/2,'Rounded hex · tapped #10-32',sourcing='Machined stock')
    # Primer end spacers are matched to the bearing seats, leaving the
    # existing .005 in nominal spacer clearances between compliant wheels.
    clipEnds=local('primer_hex')
    for s,b in [(-1,'r'),(1,'l')]:
        k=b+'_primer_'
        for suffix,a,z in [('stop',11.782,12.165),('tail',13.063,13.458),('thrust',12.482,12.497)]:
            q=hexSpacer(.678,z-a)
            save(k+suffix,q,'primer_hex',s*(a+z)/2,'Primer · turned hex spacer','1142')
        fasten(k+'ret','primer_hex',s,13.46)
        clipEnds-=move(rod(.196,.8),s*13.46)
    cut('primer_hex',clipEnds)
    parts['primer_hex']['sourcing']='Machined stock'
def idlers():
    for key in ['Idler_U','Idler_L']:
        # .875 radial bearing in a turned shell. Inner race sits against
        # the sleeve shoulder. The screw clamps through to the sector nut.
        save(key,stock('0776'),key,-13.46,'Hood idler · radial bearing','0776')
        save(key+'.tire',sheet('1317',.9405,.25)-rod(.876,.27),key,-13.46,'Idler · bonded timing track','1317')
        b=.14063
        toe=13.46+b
        sleeve=move(trim('0913',toe-12.855),(toe+12.855)/2)
        sleeve-=move(rod(.200,1),13.17)
        sleeve-=move(rod(.6,.4)-rod(.373,.41),13.46-b+.2)
        sleeve-=move(rod(.6,.4)-rod(.413,.41),12.905)
        post=key+'_stub'
        save(post,move(sleeve,-(toe+12.855)/2),key,-(toe+12.855)/2,'Idler shoulder · .373 in journal',side=-1,source='Hood · WCP-0913',material='Aluminum')
        # Limit washer OD to the bearing's inner ring.
        save(key+'.head',stock('0523')^rod(.435,.04),key,-(toe+.015625),'Idler inner race keeper','0523')
        save(key+'.bolt',stock('0255'),key,-(toe+.03125),'Idler · through screw','0255',-1)
        save(key+'.seat',stock('0523')-rod(.203,.1),key,-12.839375,'Sector backing washer','0523')
        save(key+'.lock',stock('0326'),key,-12.73025,'Idler locknut','0326')
def drum():
    # Existing sleeves retain the torque-carrying hex. Add turned end
    # stops and carry the drum axial stack out to the shoulder washers.
    shaft='Main_live_shaft'
    cylinder=local('drum')
    hexcut=S.cylinder(.50,.503/math.sqrt(3),quality=6,center=True).rotate((90,30,0))
    for s,c in [(-1,'R'),(1,'L')]:
        end=13.640 if s<0 else 13.144
        fasten(c+'.drumRet',shaft,s,end,wide=True)
        # Four external dogs key the pilots into slots under the tread.
        dogs=box(3.84,.3,.375)+box(.375,.3,3.84)
        slot=box(3.90,.42,.385)+box(.385,.42,3.90)
        cylinder-=move(slot,s*11.801)
        pilot=(stock('1316')^(rod(3.651,.21)+(dogs^rod(3.777,.31))))-hexcut
        save(c+'.pilot',pilot,shaft,s*(11.785-.09375),'Drum · four-dog pilot','1316')
        save(c+'endcap',sheet('1317',3.864,.25)-hexcut,shaft,s*11.91,'Drum · hex end cap','1317')
        save('drum.drive'+str(s),hexSpacer(.624,.348).rotate((0,30,0)),shaft,s*12.210,'Drum · bearing shoulder','1142')
    cut('drum',cylinder)
    # Keep the original band dimensions and tessellate each tread on the
    # same 56 chords as the barrel so display facets clear its high points.
    for key,p in P.items():
        if not key.startswith('drum_band'):continue
        od=3.8 if '.spacer' in key else 4.
        def ring(h,r):return S.cylinder(h,r,quality=56,center=True).rotate((90,0,0))
        cut(key,ring(p['size'][1],od/2)-ring(p['size'][1]+.01,1.8951))
    lo,hi=-13.640,13.144
    qa=clip(move(local(shaft),pos(shaft)[1]),lo,hi)
    save(shaft,move(qa,-(lo+hi)/2),shaft,(lo+hi)/2,'Drum · tapped hex shaft')
    id='Input_40T'
    cut(id,(local(id)+rod(.72,.350))-hexcut)
    save('drum.pulley-1',hexSpacer(.644,.145).rotate((0,30,0)),shaft,-13.2115,'Drum · pulley thrust shoulder','1142')
def sync():
    # The central portion is rounded hex to drive both pinions directly.
    lo,hi=-13.109,13.875
    q=trim('0914',28).rotate((0,30,0))
    q=clip(q,lo,hi)
    for c in [lo,hi]:q-=move(rod(.196,.86),c)
    q-=move(rod(.62,.64)-rod(.498,.68),13.615)
    q-=box(1,.64,1).translate((.699,13.615,0))
    save('sync',move(q,-(lo+hi)/2),'sync',(lo+hi)/2,'Hood · tapped synchronizer with D output','0914')
    for s,b in [(-1,'R'),(1,'L')]:
        name=b+'10T'
        pinion=local(name)
        # Preserve the original perimeter in a machined .250 plate while
        # substituting a .503 AF broach for the oversize cylindrical bore.
        pinion+=sheet('1317',.59,.25)
        hexTool=S.cylinder(.30,.503/math.sqrt(3),quality=6,center=True).rotate((90,0,0))
        save(name,pinion-hexTool,name,s*12.98,'Hood sector pinion · hex broach','1317')
        save(b+'.syncSpacer',hexSpacer(.644,.371),'sync',s*12.6675,'Synchronizer · standoff','1142')
    save('sync.thrust',hexSpacer(.643,.199),'sync',13.2065,'Trim output · shoulder','1142')
    fasten('sync.neg','sync',-1,-lo)
    fasten('sync.pos','sync',1,hi)
    p=pos('l_flank');tool=rod(.73,.35).translate(center('sync',p[1])-p)
    cut('l_flank',local('l_flank')-tool)
    divider=local('feed_divider')
    for s in [-1,1]:divider-=box(.2,.45,1.30).translate((0,s*12.35,-2.99))
    cut('feed_divider',divider)
    parts['feed_divider']['sourcing']='Machined stock'


def motors():
    shaft=fullshaft()
    def motor(k,s,y,ext,rot):
        # Clock the independent rotating member to the supplier's 15-tooth
        # broach while preserving the existing housing cable exit direction.
        save(k,local(k),k,s*y,P[k]['label'],angle=P[k]['angle'])
        save(k+'.spline',shaft.rotate((0,20.65+s*rot,0)),k,s*y,'Kraken X60 · full SplineXS output',side=s)
        id=k+'.adapter'
        w=ext-y
        save(id,local(id).scale((1,w/.47,1)),k,s*(ext+y)/2,'Kraken · pilot standoff',angle=P[id]['angle'])
    for s,b in [(-1,'R'),(1,'L')]:
        for i in [0,1]:
            tag=b+str(i)
            k=tag+'X60'
            x,_,z=pos(k)-pos('Main_live_shaft')
            phase=(math.degrees(math.atan2(z,x))*128/48)%7.5-3.75
            a=30-phase
            motor(k,s,11.385,12.16,a)
            save(tag+'spindle',stock('1118').rotate((0,s*a,0)),k,s*12.360,'Motor drive · SplineXS to hex','1118',side=s,sourcing='Supplier CAD')
            save(tag+'.spacer',shoulder('0913',.49,.318,11.61,11.86),tag+'spindle',s*11.735,'Drive · spline seat',source='Hood · WCP-0913')
            # Seat the gear on the original adapter. A thin inner collar
            # bears on the hex, clear of the .680 carrier opening.
            save(tag+'.boss',hexSpacer(.628,.500).rotate((0,a,0)),tag+'spindle',s*12.110,'Motor gear · inboard spacer','1142')
    # 1 in adapter turned over the bearing and D-flat portion. The motor
    # spline drives it directly. The screw runs into the factory thread.
    motor('hood_motor',1,11.735,12.055,0)
    id='trimshaft'
    r=stock('1118')^rod(.373,1.02)
    r-=box(1,.63,1).translate((.667,.235,0))
    # Face the adapter and recess the washer in the input hub so the
    # one-inch through-screw clears the 14 in side plane by .02075.
    save(id,clip(r,-.501,.476),id,13.370,'Trim · turned and milled SplineXS adapter','1118',sourcing='Machined hardware')
    cut('trim.input',local('trim.input')-move(rod(.640,.10),.30625))
    save('trim.inStep',shoulder('0913',.483,.318,11.96,12.742),id,12.351,'Trim · shoulder sleeve',source='Hood · WCP-0913')
    save('trim.inRace',shoulder('0910',.373,.318,12.743,12.870),id,12.8065,'Trim · journal extension',source='Hood · WCP-0910')
    save('trim.inSeat',shoulder('0913',.495,.378,13.06,13.307),id,13.1835,'Trim input · axial stop',source='Hood · WCP-0913')
    fasten('trim.inRet',id,1,13.847,'0255')
def motorBolts():
    for s,b in [(-1,'R'),(1,'L')]:
        id=b+'carrier'
        plate=local(id)
        for i in range(2):
            k=b+str(i)+'X60'
            a=k+'.adapter'
            case=objects[k]
            if i==0:
                objects[a]=objects[a].rotate((0,-30*s,0))
            for j in [-1,1]:
                # In housing coordinates the second gearbox uses the
                # unmodified vertical pair. First gearbox clears guard bolts.
                dx,dz=(0.,j) if i else (-.5*j*s,math.sqrt(3)*.5*j)
                case-=rod(.198,.32).translate((dx,-.10,dz))
                wx,wz=(j,0.) if i else (dx*s,dz)
                pt=np.array(center(k,s*12.285))+[wx,0,wz]
                plate-=rod(.205,.60).translate(pt-pos(id))
                plate-=rod(.376,.20).translate(pt-pos(id)+(0,.10*s,0))
                save(k+'.mount'+str(j),stock('2237'),k,0,'Shooter motor · recessed mount','2237',s,pt)
            objects[k]=case
        cut(id,plate)
    id='lt.truss';plate=local(id)
    k='hood_motor'
    for j in [-1,1]:
        pt=np.array(center(k,12.9945))+[0,0,j]
        objects[k]-=rod(.198,.32).translate((0,-.10,j))
        plate-=rod(.205,.50).translate(pt-pos(id))
        save(k+'.stand'+str(j),trim('0206',.7625),k,0,'Hood motor · spacer','0206',xyz=pt-[0,.55825,0])
        save(k+'.mount'+str(j),clip(stock('0259'),-1.50,.2),k,0,'Hood motor · mount','0259',xyz=pt)
    cut(id,plate)
if __name__=='__main__':
    supports();rollers();idlers();drum();sync();motors();motorBolts();emit()
