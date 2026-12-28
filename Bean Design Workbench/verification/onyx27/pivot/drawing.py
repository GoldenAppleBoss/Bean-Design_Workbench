"""Draw left pivot sections from the installed detailed mesh. Units in inches."""
import sys,gzip,json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from shapely.geometry import LineString
from shapely.ops import polygonize
d=json.load(gzip.open(sys.argv[1]))
rows={r[0]:r for r in d['items']}
def body(k):
    r=rows[k];v,t=d['mesh'][r[3]]
    v=np.array(v).reshape(-1,3)*.001
    for i,a in enumerate(r[6]):
        j,m=(i+1)%3,(i+2)%3
        v[:,[j,m]]=v[:,[j,m]]@np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]])
    return (v+r[5])[np.array(t).reshape(-1,3)]
ink='#1e3445'
def section(ax,k,plane,cut,color):
    tri=body(k)
    inside=tri[:,:,plane]<cut
    i,j=np.where(inside!=np.roll(inside,1,axis=1))
    u=tri[i,j];w=tri[i,j-1]-u
    p=u+w*((cut-u[:,plane])/w[:,plane])[:,None]
    p=p[:,[0,2] if plane==1 else [1,2]]
    seg=p.reshape(-1,2,2).round(7)
    paths=list(polygonize([LineString(q) for q in seg if np.any(q[0]!=q[1])]))
    assert paths,k
    for path in sorted(paths,key=lambda t:-t.area):
        if sum(1 for ring in paths if ring.exterior!=path.exterior and ring.exterior.envelope.contains(path.representative_point()) and ring.area>path.area and any(h.envelope.contains(path.representative_point()) for h in ring.interiors))%2:continue
        ax.fill(*path.exterior.xy,facecolor=color,edgecolor=ink,lw=1)
        for hole in path.interiors:ax.fill(*hole.xy,facecolor='white',edgecolor=ink,lw=1)
def leader(ax,point,label,text,align='left'):
    ax.annotate(text,point,label,ha=align,va='center',fontsize=10,color=ink,
        arrowprops=dict(arrowstyle='-',lw=.9,color=ink,shrinkA=3,shrinkB=1))
    ax.plot(*point,'o',color=ink,ms=2.6)
def dim(ax,y,x,X,text):
    ax.annotate('',(x,y),(X,y),arrowprops=dict(arrowstyle='<->',color=ink,lw=.9,shrinkA=0,shrinkB=0))
    ax.text((x+X)/2,y+.047,text,ha='center',color=ink,fontsize=10)
plt.rcParams.update({'font.family':'DejaVu Sans','svg.fonttype':'none'})
fig=plt.figure(figsize=(12,6.5))
a=fig.add_axes([.015,.055,.32,.81]);b=fig.add_axes([.335,.1,.65,.75])
fig.text(.043,.925,'ONYX    /    Intake pivot',fontsize=19,color=ink,weight='bold')
fig.text(.96,.932,'BEAN 1833   /   LEFT SIDE   /   INCHES',ha='right',fontsize=11,color=ink)
for ax in (a,b):
    ax.axis('off');ax.set_aspect('equal')
a.set_xlim(-13.7,-5.2);a.set_ylim(9.6,22.7)
section(a,'DR-LINKL-0',1,13.475,'#c4ced7')
section(a,'DR-PINL-0',1,13.475,'#8c99a4')
for i in range(5):section(a,'P30-SHCS-L'+str(i),1,13.475,'#88949f')
leader(a,(-9.55,20.26),(-8.72,20.31),'3 × 10-32')
leader(a,(-11.5,16.086),(-8.72,16.6),'2 × 1/4-28')
leader(a,(-11.8,14.64),(-8.73,15.02),'7075-T6 rib')
leader(a,(-9.96,12.52),(-8.72,12.69),'Stow face')
leader(a,(-12.40,10.94),(-8.72,10.57),'3/8 AF hex')
a.text(-13.35,22.15,'01   RIBBED SIDE PLATE',fontsize=11,color=ink,weight='bold')
b.set_xlim(9.84,13.91);b.set_ylim(9.78,12.18)
b.text(9.90,12.04,'02   SPINDLE SECTION    /    THROUGH THE HINGE AXIS',fontsize=11,color=ink,weight='bold')
for k in ['P33-CASE','DR-MOUNTL-0','P31-OUT-L','DR-BUSHL-0','P30-OUT-L','DR-PINL-0','DR-GEAR2-0','DR-COLLARL-0','PIV-WASHER-L-OUT','DR-LINKL-0','DR-LUGL-0','PIV-SCREW-L-OUT','PIV-SCREW-L-IN']:
    section(b,k,0,-12.359999,rows[k][4])
# Crop the tower to this section, keeping annotations off the metal.
for piece in b.patches:piece.set_clip_box(matplotlib.transforms.TransformedBbox(
    matplotlib.transforms.Bbox.from_extents(9.84,10.405,13.91,11.475),b.transData))
b.plot([9.9,13.73],[10.94]*2,'-.',color=ink,lw=.65)
for u in (10.49,12.75,13.36122):b.plot([u,u],[11.255,11.765],lw=.7,c=ink,ls=':')
dim(b,11.69,10.49,12.75,'2.260 bearing span')
dim(b,11.69,12.75,13.36122,'0.611')
leader(b,(9.94,10.61),(9.99,10.11),'Case','center')
leader(b,(10.277,10.577),(10.38,10.24),'20T gear','center')
leader(b,(10.52,10.659),(10.85,9.97),'Bronze bushing','center')
leader(b,(11.58,10.82),(11.59,10.2),'Ø 0.500 journal','center')
leader(b,(12.75,10.655),(12.43,9.97),'Outer seat','center')
leader(b,(13.02,10.665),(13.01,10.31),'Spacer','center')
leader(b,(13.32,10.56),(13.48,10.05),'Arm','center')
fig.text(.96,.05,'Stowed assembly     /     Nominal thread envelopes     /     Reference only',fontsize=10,color=ink,ha='right')
fig.savefig(sys.argv[2],dpi=125)
