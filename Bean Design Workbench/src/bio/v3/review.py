"""Trace the release bill back to purchased products or explicit exceptions."""
from collections import Counter
import csv, json
from pathlib import Path

def write_rows(target, heading, rows):
    with open(target,'w',encoding='utf-8',newline='') as f:
        out=csv.writer(f,lineterminator='\n')
        out.writerow(heading)
        out.writerows(rows)

sources=json.loads(Path('sources.json').read_text(encoding='utf-8'))
bom=list(csv.DictReader(open('BOM.csv',encoding='utf-8-sig')))
qty=Counter(i['SKU'] for i in bom)
exceptions=Counter((i['System'],i['Type'],i['Description'],i['Material']) for i in bom if not i['SKU'])
assert qty['']==sum(exceptions.values())
assert all(i['Type'] in ('Custom','Envelope') for i in bom if not i['SKU'])
assert sum(i['Type']=='Custom' for i in bom)==289
assert qty['WCP-0993']==12 and qty['WCP-2291']==4
assert qty['WCP-0226']==qty['WCP-0326']==20
assert qty['WCP-0258']==12 and qty['WCP-0259']==8
assert len(bom)==len(set(i['Occurrence'] for i in bom))==992
assert sum(int(i['STEP solids']) for i in bom)==1683
assert sum(i['Type']=='Routed belt' for i in bom)==48
assert qty['ZUSA-HT-2438']==1
rows=[]
seen=set()
for doc in sources.values():
    key=doc['sku']
    if key in seen:continue
    seen.add(key)
    # A supplier module comprises three motion groups per occurrence.
    count=qty[key]
    if key=='WCP-1702':
        assert count==12
        count//=3
    assert count>0
    rows.append([key,doc['description'],count,doc['geometry'],doc.get('family'),doc.get('id'),doc.get('onshape_url'),doc['step_url'] or doc['drawing_url'],doc['sha256'] or doc.get('drawing_sha256')])
assert seen==set(qty)-{''}
write_rows('product-index.csv',['Product ID','Description','Installed quantity','Geometry','FRCDesign family','Library ID','Onshape family','Supplier','SHA256'],rows)
write_rows('exceptions.csv',['System','Type','Description','Material','Occurrences'],[(*k,v) for k,v in sorted(exceptions.items())])
print(len(rows),'products,',len(exceptions),'distinct exception labels,',sum(exceptions.values()),'unlinked occurrences')
