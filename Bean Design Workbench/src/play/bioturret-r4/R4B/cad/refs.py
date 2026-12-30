"""Gzip assembly reference validation using a bounded 1 MiB window."""
from pathlib import Path
import re,gzip,sys,numpy as np,time,json,hashlib
P=Path(__file__).resolve().parent
def check(k):
    numeric=re.compile(rb'\d+')
    definitions=re.compile(rb'^#(\d+)\s*=',re.M)
    references=re.compile(rb'#(\d+)')
    words=re.compile(rb"'(?:[^']|'')*'")
    path=P/f'BioTurret-R4F.step.gz'
    tally=np.zeros(80_000_000,dtype=bool)
    refs=np.zeros_like(tally)
    top=0;count=0;occ=0;sha=hashlib.sha256()
    with gzip.open(path,'rb')as f:
        while content:=f.read(1<<20):
            content+=f.readline()
            # Keep multi-line quoted STEP strings inside one reference window.
            while not content.rstrip().endswith(b';') and (line:=f.readline()):content+=line
            sha.update(content)
            cleaned=words.sub(b"''",content)
            ids=np.array(definitions.findall(cleaned),dtype=np.int32)
            other=np.array(references.findall(cleaned),dtype=np.int32)
            tally[ids]=True;refs[other]=True
            count+=len(ids);occ+=cleaned.count(b'NEXT_ASSEMBLY_USAGE_OCCURRENCE(')
    missing=np.flatnonzero(refs&~tally)
    report=dict(assembly=path.name,uncompressedSHA256=sha.hexdigest(),occurrencesIncludingAssemblyNodes=occ,definitions=count,duplicates=count-int(tally.sum()),unresolved=len(missing),shiftedModuleEntities=int(tally[40_000_000:].sum()))
    print(report,flush=True)
    assert not report['duplicates'] and not report['unresolved'],missing[:10]
    expected=1754+273+len(json.loads((P/'B-yaw.json').read_bytes())['parts'])+33+36+6
    assert expected==occ,(expected,occ)
    (P/f'references-{k}.json').write_text(json.dumps(report,indent=2))
if __name__=='__main__':
    for name in sys.argv[1:]:check(name)
