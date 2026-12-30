"""Check the published BTR host against the R4F installed AP214 and journal pitches."""
from pathlib import Path
from math import asin,cos,pi,dist
import json, gzip, hashlib, csv, struct, re
from patch import P,sha,divide,readgroup,H,removed
def review():
    data=gzip.decompress((P/'host.bin').read_bytes())
    kind,n,num=struct.unpack_from('<4sII',data)
    j=json.loads(data[12:12+n])
    assert len(data)==12+((n+3)&~3)+num
    current=json.loads((P/'verified.json').read_bytes())
    roller=current['rollerHead']
    assert sha(P/'host.bin')==roller['host_sha256']
    for file,digest in j['source'].items():
        if file=='retained/host.bin':continue
        assert sha(P/file)==digest
    assert len(j['items'])==1754
    assert set(range(len(j['bank'])))==set(row[-2] for row in j['items'])
    index={r[0]:r for r in j['items']}
    ids={r['ID'] for r in csv.DictReader((P/'host.csv').open(encoding='cp1252'))}
    assert ids==set(index)=={r['id'] for r in json.loads((P/'active.json').read_bytes())}
    with gzip.open(P/'frame.step.gz','rb') as source:
        block,tail=readgroup(source,None)
    del tail
    preamble,records=divide(block)
    retained=set(range(1,542))-removed
    assert retained==set(records)=={int(k[6:]) for k in ids if k.startswith('rigid-')}
    assert len(records)==486
    # AP214 wire references including unchanged hardware on either side of patches.
    found=bytearray(10000000)
    used=bytearray(10000000)
    count=0
    scan=re.compile(rb"'(?:[^']|'')*'|#([0-9]+)(\s*=)?")
    for rec in [preamble,*records.values()]:
        for m in scan.finditer(rec):
            if not m[1]:continue
            i=int(m[1])-20000000
            assert 0<=i<10000000,i
            if m[2]:
                assert not found[i],i
                found[i]=1
                count+=1
            else:used[i]=1
    assert int.from_bytes(used,'little') & ~int.from_bytes(found,'little')==0
    inp=j['motion']['inputAxes']
    assert not {'W','H'}&set(inp)
    belt={}
    for x,y,tx,ty,T in [('N','A1',24,15,51),('A1','C',15,15,47),('C','A2',15,15,40),('A2','E',15,15,40)]:
        d=dist(inp[x][:2],inp[y][:2])
        rx,ry=tx*5/(2*pi),ty*5/(2*pi)
        alpha=asin((rx-ry)/d)
        assert abs(inp[x][2]*rx-inp[y][2]*ry)<1e-10
        L=2*d*cos(alpha)+(pi+2*alpha)*rx+(pi-2*alpha)*ry
        assert abs(L-5*T)<.001
        belt[x+y]=dict(teeth=T,width_mm=9,center_distance_mm=round(d,5),wrap_small_deg=round((pi-2*alpha)*180/pi,2),installed_mm=round(L,3),engaged_teeth=round(ty*(pi-2*alpha)/(2*pi),3))
    old={r['id']:r for r in json.loads((H/'active.json').read_bytes())}
    new={r['id']:r for r in json.loads((P/'active.json').read_bytes())}
    def reach(rows):
        return round(max(r['hi'][0]for key,r in rows.items() if key.startswith('rigid-')),4)
    report=dict(artifact=roller['host_sha256'],step_intake_entities=count,step_intake_occurrences=len(records),step_dangling_refs=0,mesh_count=len(j['bank']),occurrences=len(ids),belt=belt,
         host_dry_g=current['summary']['massDryG'],host_delta_g=roller['delta_g'],intake_forward_limits_mm=[reach(old),reach(new)],
         rail_roller_origin_mm={k:inp[k][:2]for k in ['N','A1','C','A2','E']},minimum_brace_distance_mm=roller['minimumBraceGap_mm'],
         max_mesh_axis_error_mm=max(p['mesh_delta_mm'] for p in roller['parts'].values()))
    print(report)
    (P/'report.json').write_text(json.dumps(report,indent=2)+'\n')
if __name__=='__main__':review()
