"""Install the vendor kit in the common STEP assembly frame."""
import csv

def place_vision(builder, plan, new):
    # The original installer wrote robot coordinates into STEP. Retain
    # the supplier solids, re-emit their placements through Builder.place.
    edits = {e['id']: e for e in plan['edits']}
    if not all(edits.get(k,{}).get('pos')==[16.62,y,15.45]
               for k,y in [('VIS-L01',8.65),('VIS-R12',-8.65)]):
        return
    with (builder.out/'base/r9-parts.csv').open(encoding='utf-8-sig') as f:
        kit = [row for row in csv.reader(f) if row and row[0].startswith('VIS-')]
    assert len(kit)==24
    for row in kit:
        k = row[0]
        if k in edits:
            assert k in ('VIS-L01','VIS-R12')
            continue
        assert k in new and row[2:4]==['A05','Frame']
        item = [k,row[1],row[3],int(row[5]),row[12],list(map(float,row[6:9])),
                list(map(float,row[9:12])),row[4],row[2]]
        builder.retire_occurrence(k)
        placed = builder.place(dict(item=item,replace=True,source=k))
        assert placed==new[k]
