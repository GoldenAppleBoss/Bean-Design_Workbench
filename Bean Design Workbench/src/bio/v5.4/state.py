from model import *
items,mesh,props,axes=pickle.load(open('data.pkl','rb'))
def mass(i):
 k=i[3];return i[9] or props[k][0]*D[i[5]]*1e-6
def state(q):
 R={link:pose(link,*q) for link in set(x[6] for x in items)}
 mats=np.array([R[i[6]]@i[8] for i in items])
 if q[2]:
  for j,i in enumerate(items):
   axle=axes.get(i[7])
   if axle and axle[2]=='liftLeg':
    mats[j]=turn(axle[0],(deg(q[2]*math.acos(1-258/218)*axle[3]),0,0))@mats[j]
 return mats
def metrics(q):
 ma=np.array([mass(i) for i in items])
 mat=state(q)
 cg=np.average([(m@np.r_[props[i[3]][1],1])[:3] for i,m in zip(items,mat)],axis=0,weights=ma)
 lo,hi=np.array([[(v@m[:3,:3].T+m[:3,3]).min(0),(v@m[:3,:3].T+m[:3,3]).max(0)] for i,m in zip(items,mat) for v,f in [mesh[i[3]]]]).transpose(1,0,2)
 return ma.sum(),cg,lo.min(0),hi.max(0)
if __name__=='__main__':
 for q in [(0,0,0),(1,0,0),(0,1,0),(0,0,1)]:print(q,metrics(q))
 for a in range(1,8):
  c=collections.Counter()
  for i in items:
   if i[2]==a:c[i[1]]+=mass(i)
  print(a,round(sum(c.values()),2),[(n,round(m,2)) for n,m in c.most_common(5)])

def contact_mesh(fcl, item, M, rigid):
 # FCL transforms are rigid only. Compress spring vertices before
 # sending the rigid component of their transform to the solver.
 if 'Spring' not in item[6]:
  return fcl.CollisionObject(rigid,fcl.Transform(M[:3,:3],M[:3,3]))
 r=M[:3,:3];v,f=mesh[item[3]];m=fcl.BVHModel()
 m.beginModel(len(f),len(v));m.addSubModel(v@r.T,f);m.endModel()
 return fcl.CollisionObject(m,fcl.Transform(np.eye(3),M[:3,3]))
