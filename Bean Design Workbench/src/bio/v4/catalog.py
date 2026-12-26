"""Write the occurrence exception list and product register from the exported BOM."""
from pathlib import Path
from collections import Counter,defaultdict
import csv,json
def table(name,keys,rows):
 with open(name,'w',encoding='utf-8-sig',newline='') as f:
  out=csv.writer(f);out.writerow(keys);out.writerows(rows)
rows=list(csv.DictReader(open('BOM.csv',encoding='utf-8-sig')))
custom=Counter();catalog=defaultdict(list)
for r in rows:
 sku=r['SKU']
 if sku:
  assert (r['STEP or ZIP'] or r['Drawing']),r
  if sku!='ZUSA-HT-2438':assert r['FRCDesign id'] and r['Onshape'],r
  assert r['Source SHA256'] or r['Type'] in ('Routed belt','Cut stock')
  catalog[sku].append(r)
 else:
  assert r['Type']=='Custom',r
  custom[(r['System'],r['Type'],r['Description'],r['Material'])]+=1
table('exceptions.csv',['System','Type','Description','Material','Occurrences'],[(*k,v) for k,v in sorted(custom.items())])
def index():
 for sku,group in sorted(catalog.items()):
  r=group[0];n=len(group)
  # Each base kit is split into four BOM groups. A corner is split into three.
  divisor=4 if sku=='WCP-1476' else 3 if sku.startswith('SDS MK5') else 1
  assert n%divisor==0
  yield [sku,r['Description from source'] if divisor<3 else sku+' assembly',n,n//divisor,
   r['FRCDesign family'],r['FRCDesign id'],r['Onshape'],r['STEP or ZIP'] or r['Drawing'],r['Source SHA256']]
table('product-index.csv',['Product ID','Description','Occurrences','Units or cuts before nesting','FRCDesign family','Library ID','Onshape family','Supplier','Source SHA256'],index())
print(len(rows),'occurrences',sum(custom.values()),'custom in',len(custom),'groups',len(catalog),'products')
