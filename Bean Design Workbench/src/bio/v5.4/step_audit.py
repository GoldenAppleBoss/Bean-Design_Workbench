"""Audit written AP214 hierarchy, independently traversing reference numbers."""
import json,sys,re,mmap,hashlib,collections,pathlib
p=pathlib.Path(sys.argv[1])
f=p.open('rb');s=mmap.mmap(f.fileno(),0,access=mmap.ACCESS_READ)
assert s[:13]==b'ISO-10303-21;' and b'END-ISO-10303-21;' in s[-128:]
shapes={};prod={};solids={};blocks=set();uses=[];rels={}
rx=rb'^#(\d+) = (PRODUCT_DEFINITION_SHAPE|SHAPE_DEFINITION_REPRESENTATION|ADVANCED_BREP_SHAPE_REPRESENTATION|SHAPE_REPRESENTATION|SHAPE_REPRESENTATION_RELATIONSHIP|MANIFOLD_SOLID_BREP|BREP_WITH_VOIDS|NEXT_ASSEMBLY_USAGE_OCCURRENCE)\(([^;]+)\);'
for row in re.finditer(rx,s,re.M):
 k=int(row[1]);kind=row[2];args=row[3];idx=[int(m) for m in re.findall(rb'#(\d+)',args)]
 if kind==b'PRODUCT_DEFINITION_SHAPE':prod[k]=idx[0]
 elif kind==b'SHAPE_DEFINITION_REPRESENTATION':shapes[idx[0]]=idx[1]
 elif kind in [b'ADVANCED_BREP_SHAPE_REPRESENTATION',b'SHAPE_REPRESENTATION']:solids[k]=idx
 elif kind==b'SHAPE_REPRESENTATION_RELATIONSHIP':rels[idx[0]]=idx[1]
 elif kind==b'NEXT_ASSEMBLY_USAGE_OCCURRENCE':
  label=re.search(rb'1833-26o-(\d{4})',args);uses.append((label[1].decode() if label else '',idx[-2],idx[-1]))
 else:blocks.add(k)
by={prod[a]:b for a,b in shapes.items() if a in prod}
expected=json.load(open('provenance.json'))
import pickle
items=pickle.load(open('data.pkl','rb'))[0]
ref={i[0]:expected['solids'][i[3]] for i in items}
seen={}
for name,parent,child in uses:
 if not name:continue
 sh=by[child];sh=rels.get(sh,sh)
 seen[name]=len(set(solids.get(sh,[])) & blocks)
print('STEP',len(uses),'placements',len(blocks),'unique solid definitions',len(seen),'part IDs',sum(seen.values()),'instanced solids')
print('Differences',[(k,v,seen.get(k)) for k,v in ref.items() if v!=seen.get(k)][:20])
assert seen==ref and len(uses)==len(items)+8
print('SHA256',hashlib.sha256(s).hexdigest())
