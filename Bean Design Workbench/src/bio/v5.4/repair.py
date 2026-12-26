import cadquery as cq
def x60(s):
 sub=s.Solids();assert len(sub)==6
 shells=sub[3].Shells();assert len(shells)==14
 sub[3]=cq.Solid.makeSolid(max(shells,key=lambda t: len(t.Faces())))
 return cq.Compound.makeCompound(sub)
if __name__=='__main__':
 q=x60(cq.Shape.importBrep('cache/0940.brep'))
 q.exportBrep('cache/0940H.brep')
 print('outer and 5 leads',len(q.Solids()),q.isValid())
