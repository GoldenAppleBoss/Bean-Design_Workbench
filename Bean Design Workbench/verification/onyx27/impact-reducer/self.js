   if((a.id==='S0826'||a.id==='S1061'||b.id==='S0826'||b.id==='S1061')){
     const lift=p=>['Carriage','Frame','Mast1','Mast2'].includes(p.cluster.key)
     {
       const u=d.links.Carriage.axis,shift=p=>!lift(p)?0:p.cluster.m.elements[12]*u[0]+p.cluster.m.elements[14]*u[2]
       const surface=p=>!lift(p)?railTree(Gg,d,d.items[p.index][3],p.mat):p.surface??=railTree(Gg,d,d.items[p.index][3],p.local)
       if(!railOverlap(surface(a),surface(b),shift(a)-shift(b)))continue
     }
   }
