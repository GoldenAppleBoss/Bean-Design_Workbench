"""Fit the WCP stock and hardware to the pre-hardware F3 assembly.
Run in a scratch directory with hardware_step.json, in.json.gz, NumPy, manifold3d v4.
All design coordinates are inches. Output is an occurrence delta and shared meshes.
"""
import gzip,json,math,re
from pathlib import Path
import numpy as np
from manifold3d import Manifold as Solid,Mesh64
d=json.loads(gzip.decompress(Path('in.json.gz').read_bytes()))
bank=json.loads(Path('hardware_step.json').read_text())
old={p['id']:p for p in d['parts']}
parts={};solids={};removed=[];cuts={};supply={}
def shape(mesh):
    v,t=mesh
    s=Solid(Mesh64(np.array(v,float).reshape(-1,3)/1000,np.array(t,np.uint64).reshape(-1,3)))
    assert str(s.status())=='No error'
    return s
def stock(k):
    if k not in supply:supply[k]=shape(bank[k])
    return supply[k]
def section(k,L):
    a=stock(k)
    return a.trim_by_plane((0,1,0),-L/2).trim_by_plane((0,-1,0),-L/2)
def along(sh,axis):return sh.rotate({1:(0,0,-90),-1:(0,0,90),2:(0,0,0),-2:(180,0,0),3:(90,0,0),-3:(-90,0,0)}[axis])
def relieved_washer():
    return stock('0523')-bore([0,0,0],2,.203,.06)
def tube(length,od):
    return section('1142',length).rotate((0,30,0))^Solid.cylinder(length+.02,od/2,quality=64,center=True).rotate((90,0,0))
def drum():
    # Retain the shaft span. Relieve the sharp corners for the rounded
    # broach in WCP's hollow hex stock. Only the bored end seats are turned.
    shaft=section('2053',27.2)^Solid.cylinder(27.22,.269,quality=72,center=True).rotate((90,0,0))
    record('Main_live_shaft','2053',[-8.24,-.21,14.96],mesh=shaft,label='1/2 in hex drum shaft')
    for s in [-1,1]:
        for suffix,start,stop,D in [('drive',11.80,12.385,.624),('pivot',12.795,13.138,.632)]+([('pulley',13.138,13.635,.644)] if s<0 else []):
            record('drum.'+suffix+str(s),'1142',[-8.24,s*(start+stop)/2,14.96],mesh=tube(stop-start,D),fromid='Main_live_shaft',label='Turned 1/2 in hex drum sleeve',spin='drum')
def bore(pos,ax,D,length):
    return Solid.cylinder(length,D/2,quality=32,center=True).rotate([(0,90,0),(90,0,0),(0,0,0)][ax-1]).translate(pos)
def record(id,k,pos,axis=2,mesh=None,label='',fromid=None,**kwargs):
    base=old[fromid or id]
    q=along(stock(k) if mesh is None else mesh,axis)
    mat='Aluminum' if k in ('0445','0446','0447','0202','0206','0217','0230','0308','0188','0728','2053','1142') else 'Plastic' if k in ('0788','0789','0790') else 'Steel'
    info=dict(id=id,pos=np.array(pos).round(8).tolist(),angle=[0,0,0],material=mat,color={'Aluminum':'#aab6c1','Steel':'#465461','Plastic':'#232d35'}[mat],source='WCP hardware · WCP-'+k,label=label+' · WCP-'+k)
    if fromid:info.update(group=base['group'])
    info.update(kwargs)
    parts[id]=info;solids[id]=q.translate(pos)
def existing(id):
    p=old[id]
    return shape(d['mesh'][p['mesh']]).rotate(np.rad2deg(p['angle'])).translate(p['pos'])
def machine(id,tool):
    assert not any(old[id]['angle'])
    if id not in cuts:cuts[id]=existing(id)
    cuts[id]=cuts[id]-tool
def centered(id,q):
    p=old[id];parts[id]={'id':id};solids[id]=q;parts[id]['pos']=p['pos']
def gears(a,k,s):
    # 80T/48T at 20DP share the old shaft centers and 5:3 ratio.
    # Both STEP parts have a tooth gap along +X. Phases below put
    # opposing flanks on either side of the working line of centers.
    hub=old[a+'60T']['pos'];x,_,z=hub
    record(a+'60T','0728',[x,s*12.59,z],label='80T drum gear · 20 DP',color='#dea950')
    removed.extend([k+'.face'+str(i) for i in range(3)]+[k+'.boss'+str(i)+'v'+str(j) for i in range(3) for j in range(6)])
    for j in [0,1]:
        tag=a+str(j)
        u,_,w=old[tag+'36T']['pos']
        assert abs(math.hypot(u-x,w-z)-3.2)<.0001
        alpha=math.degrees(math.atan2(w-z,u-x))
        phase=(alpha*128/48-3.75+3.75)%7.5-3.75
        def phase_mesh(q):return q.rotate((0,-phase,0))
        record(tag+'36T','0188',[u,s*12.611,w],mesh=phase_mesh(stock('0188')),label='48T motor gear · 20 DP')
        record(tag+'spindle','2053',[u,s*12.5095,w],mesh=phase_mesh(section('2053',.699)),label='1/2 in hex driver · tapped')
        record(k+'.gearWasher'+str(j),'0523',[u,s*12.875625,w],mesh=relieved_washer(),label='Motor gear retainer',fromid=tag+'36T',spin='motor')
        record(k+'.gearCap'+str(j),'0034',[u,s*12.89125,w],2*s,label='Motor gear screw',fromid=tag+'36T',spin='motor')
def primer():
    for id,p in old.items():
        if not id.startswith('flex_spacer_'):continue
        x,y,z=p['pos']
        for i,(k,l,off) in enumerate([('0790',.5,-.1875),('0789',.25,.1875),('0788',.125,.375)]):
            record(id if i==0 else id+'.'+k,k,[x,y+off,z],label='1/2 in hex primer spacer · '+str(l)+' in',fromid=id if i else None,spin='primer')
def anchors(a,k,s):
    for front,name in [(True,k+'_mount_foot'),(False,k+'t.foot')]:
        for u in (9.17,12.60):
            id=name+'.anchor'+str(u)
            record(id,'0524' if front else '0473',[u*(1 if front else -1),s*(12.66 if front else 12.8175),6.48],-2*s,label='1/4 in shoulder · mount bridge')
    for j in ('2','3','4'):
        name=k+'t.fastener'+j
        x,y,z=old[name+'.head']['pos']
        removed.extend([name+'.socket',name+'.shank'])
        record(name+'.head','1463',[x,s*12.9945,z],2*s,label='Truss through screw')
        L=.4525 if j=='2' else .4575
        spacer=section('0202',L)
        if j=='3':spacer=spacer^bore([0,0,0],2,.334,.6)
        record(k+'t.bridge'+j,'0202',[x,s*(12.8175-L/2),z],mesh=spacer,label='Truss spacer · cut to '+str(L)+' in')
        machine(k+'_rear_spine' if j=='2' else a+'carrier',bore([x,s*12.26,z],2,.199,.52))
def collector(a,k,s):
    record(k+'_stub2','0135',[15.98,s*13.15,7.34],2*s,label='Kicker retaining screw · #10-32 × 3/4 in')
    for j in (1,2):
        id=k+'.sleeve'+str(j)
        sleeve=section('0217',.66)-bore([0,0,0],2,.255,.7)
        record(id,'0217',old[id]['pos'],mesh=sleeve,label='Beam crush sleeve · bored to .255 in')
    for key in ('nose',):
        id=k+'.'+key
        x,y,z=old[id+'.cap']['pos']
        record(id+'.ret','0523',[x,s*13.636875,z],mesh=relieved_washer(),label='Flanged shaft washer')
        record(id+'.cap','0034',[x,s*13.6525,z],2*s,label='Shaft screw')
        # The corresponding tapped bore is part of the shaft package.
def guard(a,k,s):
    for j in ('1','2','3'):
        id=k+'.guardCap'+j
        x,y,z=old[id]['pos']
        record(id,'0034',[x,s*13.908062,z],2*s,label='Guard clamp screw')
        record(id+'.seat','0039',[x,s*13.902156,z],fromid=id,label='Guard load washer')
        record(k+'.guardStud'+j,'0230',[x,s*13.096875,z],mesh=section('0230',1.47375),label='Threaded guard pillar · trimmed')
def tracks(a,k,s):
    # One clamping bolt passes through each machined spacer. Replace the
    # separate decorative rivet and screw heads with the actual load path.
    removed.extend([id for id in old if id.startswith(('fix.'+str(s)+'.',k+'t.netTab'))])
    for n,z in enumerate((17.88,21.04)):
        nm=k+'_track_'+str(n)
        # Clear the upper pressure-wall screw at the final 1/2 degree of fold.
        if n:machine(nm+'_base',Solid.cube((.40,.16,.80),True).translate((13.325,s*13.69,z)))
        guide=k+'_guide'+str(n)
        for i,x in enumerate((2.98,4.43,6.45,8.20)):
            idx=[0,2,3,1][i];name=nm+'_spacer'+str(idx)
            record(name,'0308',[x,s*13.5375,z],mesh=section('0308',.225),label='Slide stand-off · cut to .225 in',fromid=guide if i in (1,2) else None)
            record(nm+'.clamp'+str(idx),'0034',[x,s*13.355,z],-2*s,label='Recessed rail clamp',fromid=guide)
            machine(guide,bore([x,s*13.375,z],2,.201,.2))
            machine(guide,bore([x,s*13.314,z],2,.344,.082))
            machine(nm+'_base',bore([x,s*13.69,z],2,.197,.15))
def panel(a,k,s):
    for i,z in enumerate([12.92,16.885,20.85]):
        nm=k+'_panel_retainer'
        washer='clamp'+str(s)+str(i)
        button=k+'_panel_button_'+str(i)
        record(washer,'0038',[24.999906,s*13.65,z],1,label='Panel washer')
        record(button,'2353',[25.005812,s*13.65,z],1,label='Recessed panel screw')
        machine(nm,bore([24.97,s*13.65,z],1,.15,.20))
        machine(nm,bore([25.03,s*13.65,z],1,.39,.072))
def chassis(a,k,s):
    # Widen just the return flange to reach the rail's factory hole row.
    cuts['panAngle'+a]=existing('panAngle'+a)+Solid.cube([14.14,.6,.12],True).translate((0,s*13.49,1.22))
    for i in range(7):
        x=(i-3)*2.3
        record('panNut'+a+str(i),'0447',[x,12.82*s,1.280001],3,label='Set pan rivet · 5/32 in')
        bit=bore([x,s*12.82,1.16],3,.163,.50)
        machine('panAngle'+a,bit)
        x=(-5,-3.5,-2,0,2,3.5,5)[i]
        id='railNut'+a+str(i)
        record(id,'0326',[x,13.50*s,1.906],3,label='Thin locknut')
        record(id+'.bolt','1463',[x,13.50*s,1.16],-3,fromid=id,label='Belly to frame bolt')
        record(id+'.spacer','0202',[x,13.50*s,1.515],3,mesh=section('0202',.470),fromid=id,label='Belly standoff · .470 in')
        machine('panAngle'+a,bore([x,13.5*s,1.22],3,.20,.20))
def retainer(a,k,s):
    tag=k+'t.pivot0'
    seat=existing(tag)
    center=old[tag]['pos'];thick=old[tag]['size'][1]
    cuts[tag]=seat+(bore(center,2,1.592,thick)-bore(center,2,1.22,.18))
    for i in range(6):
        ang=i*math.pi/3
        x=-10.65+.680*math.cos(ang);z=9.33396+.680*math.sin(ang)
        record(k+'t.mountKey'+str(i),'2354',[x,center[1]+s*thick/2,z],2*s,label='Bearing retainer')
        bit=bore([x,s*13.01,z],2,.125,.49)
        machine(tag,bit);machine(k+'t.truss',bit)
def flank(a,k,s):
    side=k+'_flank'
    panel=stock('0856')^existing(side).translate((-2.95,-s*13.935,-12.5))
    rear=stock('0856')^Solid.cube((11.5,.08,.45),True)
    for i in range(8):
        x=-2.5+1.5*i
        panel=panel-bore([x-2.95,0,3.95],2,.163,.09)
        rear=rear-bore([x-2.75,0,0],2,.163,.09)
        record(k+'_riv'+str(i),'0445',[x,s*13.948001,16.45],2*s,label='Flank rivet · set 5/32 in')
    record(side,'0856',[2.95,13.91675*s,12.5],mesh=panel,label='Hopper side guard · 1/16 in',material='Polycarbonate',color='#65a7bb')
    record(side+'.backer','0856',[2.75,13.85425*s,16.45],mesh=rear,label='Side guard backing strip',material='Polycarbonate',fromid=side,color='#65a7bb',alpha=.34)
def tray():
    # Cassette and pan through holes are cut by the electronics package.
    for s in (-1,1):
        for x in (1.05,3.99,6.93):
            suffix=str(s)+str(x)
            record('traybolt'+suffix,'0253',[x,s*4.07,.915],-3,label='Battery tray bolt')
            record('traywasher'+suffix,'0038',[x,s*4.07,1.165906],3,label='Battery tray washer')
            record('traynut'+suffix,'0326',[x,s*4.07,1.265312],3,label='Battery tray locknut')
def plate_stock():
    # Use the original profiles as the cutter paths. Flanges and channels
    # are sawn from 6061-T6 stock and faced to their fitted thickness.
    for id,p in old.items():
        if id.startswith('glide'):
            k,axis,name='1313',3,'Slide return lip'
        elif re.match(r'[lr]_track_[01]_base$',id):
            k,axis,name='1314',2,'Stationary slide channel'
        elif re.match(r'[lr]_guide[01]$',id):
            k,axis,name='1315',2,'Fixed rail'
        elif id in ('r_panel_retainer','l_panel_retainer'):
            k,axis,name='1315',1,'Pressure wall retainer'
        elif id in ('rt.truss','lt.truss'):
            k,axis,name='1316',2,'Pocketed tower doubler'
        elif id in ('Rcarrier','Lcarrier','l_rear_spine','r_rear_spine'):
            k,axis,name='1317',2,'Shooter carrier' if 'carrier' in id else 'Rear support'
        elif id in ('rt.pivot0','lt.pivot0'):
            k,axis,name=('1314' if p['size'][1]<.094 else '1316'),2,'Outer bearing retainer'
        else:continue
        center=p['pos']
        assert not any(p['angle'])
        if id in cuts:
            profile=cuts[id].translate(-np.array(center))
        else:
            profile=Solid.cube(p['size'],True)
        blank=along(stock(k),axis)
        # Preserve both datum faces and the original guide clearances.
        assert np.all(np.array(profile.bounding_box())[3:]<=np.array(blank.bounding_box())[3:]+1e-7)
        result=profile^blank
        record(id,k,center,mesh=result,label=name,material='6061-T6 aluminum',color=p['color'])
def saddle():
    for sx in (-1,1):
        for sy in (-1,1):
            id='branch'+str(sy)+str(sx)+'rivet'
            x=7.12*sx;y=7.4*sy
            record(id,'1631',[x,y,1.438],3,label='Harness saddle bolt')
            record(id+'.nut','0326',[x,y,.9465],-3,label='Saddle locknut',fromid=id)
def clocking():
    # WCP 1/4 in plate faced to .190. Preserve the SDS axis and clock angle.
    blank=along(stock('1317'),3)
    seat=blank^Solid.cylinder(.190,1.139,quality=72,center=True)
    seat=seat-bore([0,0,0],3,.772,.25)
    for i in range(12):
        theta=math.pi*i/6
        seat=seat-bore([math.cos(theta),math.sin(theta),0],3,.210,.25)
    for id,p in old.items():
        if not id.endswith('_drive_seat'):continue
        record(id,'1317',p['pos'],mesh=seat,label='X60 clocking spacer · .190 in',material='6061-T6 aluminum',color=p['color'],angle=p['angle'])
def fit():
    primer();drum();tray();saddle();clocking()
    for a,s in (('R',-1),('L',1)):
        for f in (gears,anchors,collector,guard,tracks,panel,chassis,retainer,flank):f(a,a.lower(),s)
    for k,solid in cuts.items():
        centered(k,solid)
    plate_stock()
def emit():
    out=dict(parts=[],remove=removed,mesh=[])
    names={}
    for id,part in parts.items():
        q=solids[id]
        assert str(q.status())=='No error' and q.volume()>0 and len(q.decompose())==1,id
        if id not in cuts:
            b=np.array(q.bounding_box())
            part['pos']=((b[:3]+b[3:])/2).round(8).tolist()
            if id.startswith('Main_live_shaft') or re.match(r'[LR](?:60|[01]36)T$',id):
                # Keep each spin datum exact, independent of tessellation.
                for axis in (0,2):part['pos'][axis]=old[id]['pos'][axis]
        local=q.translate(-np.array(part['pos']))
        if id in cuts:local=local.simplify(1e-7)
        m=local.to_mesh64()
        vs=np.array(m.vert_properties)
        ts=np.array(m.tri_verts)
        arr=[(vs*1000).round(5).ravel().tolist(),ts.ravel().tolist()]
        part['size']=(vs.max(0)-vs.min(0)).round(7).tolist()
        key=json.dumps(arr,separators=(',',':')).replace('-0.0,','0.0,')
        if key not in names:
            names[key]=len(out['mesh'])
            out['mesh'].append(arr)
        part['mesh']=names[key]
        out['parts'].append(part)
    out['base']={id:old[id]['pos'] for id in parts if id in old}
    print('Updated or added',len(parts),'parts including',len(cuts),'machined seats, removed',len(removed),'proxy components, shared definitions',len(names))
    Path('hardware.json').write_text(json.dumps(out,separators=(',',':')))
if __name__=='__main__':
    fit()
    emit()
