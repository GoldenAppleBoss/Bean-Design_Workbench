"""Tessellate the two Onshape Generic Belt STEP exports without inventing a belt profile."""
from motors import STEPControl_Reader, triangulate, clean, np, json
out={}
for tag, nominal, diameter in [('PrimerFinal',140,31.831),('PickupFinal',277.5,38.1972)]:
    r=STEPControl_Reader()
    r.ReadFile(tag+'.step')
    r.TransferRoots()
    v,t=clean(*triangulate(r.OneShape()))
    if not np.allclose(np.ptp(v,axis=0)*25.4,[9,diameter,nominal+diameter],atol=.01):
        raise ValueError('Stale or incorrect Onshape configuration '+tag)
    v[:,1]+=diameter/50.8
    out[tag]={'width':9/25.4,'radius':diameter/50.8,'centers':nominal/25.4,
              'vertices':v.tolist(),'triangles':t.flatten().tolist()}
with open('belts.json','w') as f: json.dump(out,f,separators=(',',':'))
