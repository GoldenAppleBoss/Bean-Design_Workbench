"""Verify Onyx bumper contact from native CAD. Python 3.12, CadQuery, NumPy, Matplotlib.

python seat.py WORKBENCH onyx-r9.bin ARMS OUT [--angle -2.445] [--cache EXTRACTED]
ARMS holds the generated DR-LINK{L,R}-0.step. Optional EXTRACTED is a
lean-step/fetch.py cache of S0026, S0028 and DR-E248B21-0. Without it,
fetch the original definitions from the pinned local Git/STEP archive.
"""
import argparse
import gzip
import json
import math
from pathlib import Path
import sys
import cadquery as cq
import numpy as np

MM = 25.4
BUMPER, HEM, CHEEK = 'S0026', 'S0028', 'DR-E248B21-0'
ARMS = ['DR-LINKL-0', 'DR-LINKR-0']


def bounds(body):
    pts = np.array([v.toTuple() for v in body.Vertices()]) / MM
    return pts.min(axis=0), pts.max(axis=0)


def matrix(i, a):
    m = np.eye(3)
    j, k = (i + 1) % 3, (i + 2) % 3
    m[j,j] = m[k,k] = math.cos(a)
    m[j,k], m[k,j] = math.sin(a), -math.sin(a)
    return m


def load(a):
    sys.path.insert(0, str(a.repo / 'verification/onyx27/lean-step'))
    from fetch import extract, placed
    keys = [BUMPER, HEM, CHEEK]
    if a.cache is None:
        a.cache = a.out / 'cache'
        extract(a.repo, a.cache, keys)
    solids = {k: placed(a.cache, k) for k in keys}
    for key in ARMS:
        body, = cq.importers.importStep(str(a.arms / (key+'.step'))).solids().vals()
        assert body.isValid()
        solids[key] = body
    with gzip.open(a.bin) as f:
        data = json.load(f)
    tray = data['links']['Tray']
    assert tray['axis'] == [0,1,0] and tray['parent']=='Frame'
    pt = np.array(tray['center'])
    items = {r[0]:r for r in data['items']}
    error = {}
    for k, s in solids.items():
        _,_,link,mid,_,pos,rot,*_ = items[k]
        assert link == ('Frame' if k in (BUMPER,HEM) else 'Tray')
        vertices = np.array(data['mesh'][mid][0]).reshape(-1,3)*.001
        for i, angle in enumerate(rot):
            vertices = vertices @ matrix(i, angle)
        vertices += pos
        if link == 'Tray':
            vertices = (vertices-pt) @ matrix(1, a.angle) + pt
            s = s.rotate(tuple(pt*MM), tuple(pt*MM+[0,1,0]), math.degrees(a.angle))
            solids[k] = s
        b = s.BoundingBox()
        box = np.array([[b.xmin,b.ymin,b.zmin],[b.xmax,b.ymax,b.zmax]]) / MM
        error[k] = float(np.max(abs(box - np.array([vertices.min(0),vertices.max(0)]))))
        assert error[k] < .002, (k,error[k])
    return solids, tray, error


def top(body):
    # Imported flat B-spline patches may not be labelled PLANE.
    return max((f for f in body.Faces() if f.normalAt().z > .999999 and
                f.BoundingBox().zlen < 1e-5), key=lambda f:f.Center().z)


def verify(solids, tray, error, angle):
    hem, foam = solids[HEM], solids[BUMPER]
    h, b = top(hem), top(foam)
    results = {}
    for k in ARMS:
        arm = solids[k]
        land, = [f for f in arm.Faces() if f.normalAt().z < -.999999 and
                 f.BoundingBox().zlen < 1e-5 and f.distance(h) < 1e-5]
        contact = land.intersect(h)
        lo, hi = bounds(contact)
        width = hi[1]-lo[1]
        gap = arm.distance(hem)/MM
        contact_area = contact.Area()/MM**2
        penetration = {name: sum(s.Volume() for s in arm.intersect(solids[name]).Solids())/MM**3
                       for name in (HEM, BUMPER)}
        assert gap < 1e-7 and arm.distance(foam) > 0 and not any(penetration.values())
        assert abs(contact_area - (hi[0]-lo[0])*width) < 1e-7
        assert .95 < contact_area/(land.Area()/MM**2) <= 1
        results[k] = dict(minHemGapIn=gap, minBareBumperGapIn=arm.distance(foam)/MM,
                          landHeightIn=land.Center().z/MM, verticalGapToBareTopIn=land.distance(b)/MM,
                          penetrationIn3=penetration, landAreaIn2=land.Area()/MM**2,
                          landLengthIn=land.BoundingBox().xlen/MM,
                          flatContactAreaIn2=contact_area, contactWidthIn=width,
                          contactLengthIn=contact_area/width,
                          contactXIn=[lo[0],hi[0]],contactYIn=[lo[1],hi[1]])
    assert abs(results[ARMS[0]]['flatContactAreaIn2']-results[ARMS[1]]['flatContactAreaIn2']) < 1e-7
    return dict(hinge=tray,deployedRad=angle,hemTopIn=h.Center().z/MM,bareBumperTopIn=b.Center().z/MM,
                flatContactAreaBothIn2=sum(r['flatContactAreaIn2'] for r in results.values()),
                viewerBoundsMaxErrorIn=error,arms=results,
                method='Native STEP face intersections and minimum solid distances. Inspector mesh only cross-checks deployed bounds.',
                limits='Nominal rigid surfaces. Gaps below 1e-7 in are numerical contact. No allowance for sewing, compression, preload, or impact. Area is not a load rating.')


def sections(s):
    contours = {}
    for k in [CHEEK, BUMPER, HEM, ARMS[0]]:
        body = s[k]
        y = s[ARMS[0] if k in (HEM,BUMPER) else k].BoundingBox().center.y
        cut = cq.Workplane('XZ',origin=(0,y,0)).newObject([body]).section()
        wires = sorted(cut.wires().vals(), key=lambda w:-w.Length())
        assert wires and all(w.IsClosed() for w in wires)
        contours[k] = [np.array([(p.x/MM,p.z/MM) for p in w.sample(.002)[0]]) for w in wires]
    return contours


def main():
    parser = argparse.ArgumentParser()
    for k in ('repo','bin','arms','out','--cache'):
        parser.add_argument(k,type=Path)
    parser.add_argument('--angle', type=float, default=-2.445, help='Signed deployed Tray angle in radians, matching generated arms')
    a = parser.parse_args()
    a.out.mkdir(parents=True,exist_ok=True)
    solids, tray, error = load(a)
    r = verify(solids, tray, error, a.angle)
    (a.out/'seat.json').write_text(json.dumps(r, indent=2)+'\n', encoding='utf-8')
    print(json.dumps(r, indent=2),flush=True)
    contours = sections(solids)
    plot(a.out, contours, r)


def plot(out, contours, report):
    import matplotlib
    matplotlib.use('Agg')
    from matplotlib import pyplot as plt
    from matplotlib.patches import Rectangle,PathPatch
    from matplotlib.path import Path as PlotPath

    row = report['arms'][ARMS[0]]
    ink, muted, orange = '#142C41','#4A6879','#C55113'
    pale = '#F4F8FA'
    fig = plt.figure(figsize=(16,8.6),facecolor='white')
    def caption(x,y,text,size=11,color=ink,weight='normal',ha='left'):
        fig.text(x,y,text,fontsize=size,va='center',ha=ha,color=color,weight=weight)
    caption(.044,.946,'ONYX    /    INTAKE PIVOT',11,'#027C79','bold')
    caption(.954,.946,'NATIVE STEP   /   DIMENSIONS IN INCHES',10,muted,'bold','right')
    caption(.043,.879,'Bumper saddle at full deployment',26,ink,'bold')
    caption(.045,.809,'A     LEFT SIDE',11,ink,'bold')
    caption(.532,.809,f"Tray angle  {report['deployedRad']:.5f} rad",10,muted,'normal','right')
    caption(.559,.809,'B     SEAT DETAIL',11,ink,'bold')
    a,b = [fig.add_axes([x,.207,w,.576]) for x,w in [(.044,.489),(.558,.398)]]
    colors = {CHEEK:('#D1DBE3','#546D80'), ARMS[0]:('#91D5CA','#11635D'),
              HEM:('#FEA141','#B34C0E'), BUMPER:('#A7C8EF','#2A5691')}
    def draw(ax,keys):
        ax.set_aspect('equal',adjustable='box')
        ax.set_facecolor(pale)
        for sp in ax.spines.values():
            sp.set_visible(False)
        ax.set_xticks([])
        ax.set_yticks([])
        for k in keys:
            paths = []
            for i,p in enumerate(contours[k]):
                if (np.sum(p[:,0]*np.roll(p[:,1],-1)-p[:,1]*np.roll(p[:,0],-1))>0) == (i>0):
                    p = p[::-1]
                paths.append(PlotPath(np.vstack([p,p[0]]),closed=True))
            fill,edge = colors[k]
            ax.add_patch(PathPatch(PlotPath.make_compound_path(*paths),facecolor=fill,
                                   edgecolor=edge,lw=1.05,joinstyle='round'))
    draw(a,[CHEEK,BUMPER,HEM,ARMS[0]])
    draw(b,[BUMPER,HEM,ARMS[0]])
    a.set_xlim(-29.75,-7.79)
    a.set_ylim(-.9,13.0)
    b.set_xlim(-16.68,-14.69)
    b.set_ylim(5.71,7.258)
    def call(ax,txt,xy,start,side='left'):
        ax.annotate(txt,xy,start,fontsize=11,color=ink,fontweight='bold',
                    ha=side,va='center',arrowprops=dict(arrowstyle='-',color=ink,lw=.95,
                    connectionstyle='angle,angleA=0,angleB=65,rad=0'))
        ax.plot(*xy,'o',markersize=3.4,color=ink)
    call(a,'Citrus cheek',(-23.35,4.34),(-28.75,7.22))
    call(a,'Pivot arm',(-16.19,8.37),(-21.9,10.98))
    a.text(-15.0,4.0,'Bumper',ha='center',va='center',color=ink,fontsize=10,weight='bold')
    a.add_patch(Rectangle((-16.68,5.73),1.99,1.51,fill=False,ls=(0,(3,2)),lw=1.5,ec=orange))
    a.text(-14.48,5.83,'B',va='center',color='white',weight='bold',
           bbox=dict(boxstyle='circle',fc=orange,ec='none',pad=.35))
    x1,x2 = row['contactXIn']
    h = report['hemTopIn']
    for x in (x1,x2):
        b.plot([x,x],[h+.015,h+.255],color=ink,lw=.85)
    b.annotate('',(x1,h+.204),(x2,h+.204),
               arrowprops=dict(arrowstyle='<->',color=ink,shrinkA=0,shrinkB=0,mutation_scale=13,lw=1))
    b.text((x1+x2)/2,h+.251,f"{row['contactLengthIn']:.3f} contact",fontsize=11,weight='bold',
           ha='center',va='bottom',color=ink)
    b.plot([x1,x2],[h,h],color=orange,lw=2.6,solid_capstyle='butt')
    call(b,f"{row['verticalGapToBareTopIn']:.3f} fabric hem",(-15.01,6.605),(-15.54,6.365))
    call(b,'Corner relief',(-16.215,6.298),(-16.57,6.89))
    b.text(-15.52,5.98,'Bumper',ha='center',va='center',color=ink,fontsize=12,weight='bold')
    caption(.045,.168,'Cheek shown at its own midplane. Arm, hem and bumper share one section.',10,muted)
    caption(.559,.168,f"Land length {row['landLengthIn']:.3f}      /      Minimum corner clearance {row['minBareBumperGapIn']:.4f}",10,muted)
    fig.add_artist(Rectangle((0,0),1,.132,transform=fig.transFigure,fc=ink,ec='none',zorder=-1))
    caption(.045,.084,f"Nominal contact   {row['contactLengthIn']:.3f} × {row['contactWidthIn']:.3f} in",14,'white','bold')
    caption(.438,.084,f"{row['flatContactAreaIn2']:.4f} in² per side",14,'white','bold')
    caption(.735,.084,f"{report['flatContactAreaBothIn2']:.4f} in² combined",14,'white','bold')
    caption(.045,.035,'Rigid CAD contact only. Fabric compression, sewing tolerances and impact capacity require physical verification.',10,'#C0D2E3')
    fig.savefig(out/'seat.png',dpi=155)
    plt.close(fig)



if __name__ == '__main__':
    main()
