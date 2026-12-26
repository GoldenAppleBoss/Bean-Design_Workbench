"""Build a compact display package from swerve.py output.
Skip the enclosed negative shells on the two housing castings: the offline
FACETED_BREP writer treats disconnected shells as additive solids.
"""
import numpy as np, json
from pathlib import Path
from motors_convert import reduce
def exterior(v,t):
    joined=[[] for _ in v]
    for i,row in enumerate(t):
        for a in row:joined[a].append(i)
    seed=np.argmax(v[:,0]);seen=set()
    pending=[seed]
    for i in pending:
        for f in joined[i]:
            if f not in seen:
                seen.add(f)
                pending.extend(t[f])
    faces=t[sorted(seen)]
    sel,ix=np.unique(faces,return_inverse=True)
    return v[sel],ix.reshape(faces.shape)
def optimize():
    source=json.loads(Path('swerve.json').read_text())
    for hand in ['A','B']:
        for key,goal in [('wheel',5500),('steer',6100),('body',18700),('plate',2700)]:
            d=source[hand][key]
            v,t=d['mesh']
            v=np.array(v).reshape((-1,3))/1000;t=np.array(t).reshape((-1,3))
            if key in ['steer','body']:v,t=exterior(v,t)
            # Hand B needs the original pocket at the Kraken drive seat.
            # Reducing this casting fills part of the bearing land.
            if hand!='B' or key!='body':v,t=reduce(v,t,goal)
            print(hand,key,len(v),len(t),np.round(v.max(axis=0)-v.min(axis=0),6))
            d['mesh']=[(v*1000).round(4).flatten().tolist(),t.flatten().tolist()]
    del source['I']
    Path('swerve_display.json').write_text(json.dumps(source,separators=(',',':')))
if __name__=='__main__':optimize()
