from pathlib import Path
import cadquery as c,json
parts=[]
for k,_,_,places,mesh in json.loads(Path('new.json').read_text()):
 s=c.importers.importStep(k+'.step').val()
 for j,row in enumerate(places):
  if len(row)!=4 or row[0]=='Frame':continue
  l,y,x,h=row
  a=s.translate((-25.4*x,25.4*h,-25.4*y))
  b=a.BoundingBox()
  for id,t,d in parts:
   if any(getattr(b,i+'min')+.0001>=getattr(d,i+'max') or getattr(d,i+'min')+.0001>=getattr(b,i+'max') for i in 'xyz'):continue
   v=t.intersect(a).Volume()
   if v>.0001:raise ValueError((k,j,id,v))
  parts.append((k+str(j),a,b))
print('checked',len(parts))
