"""Create browser-streamable gzip blocks. Keep the exact R2 AP214 bytes."""
from pathlib import Path
import json,hashlib,gzip,sys,zlib
source=Path(sys.argv[1]).resolve()
destination=Path(__file__).resolve().parents[2]/'dist'/'play'
folder=destination/'bioturret-r2-step'
folder.mkdir(exist_ok=True,parents=True)
chunk=2400000
def encode(key):
    name='BioTurret-R2-'+key+'.step'
    compressor=zlib.compressobj(level=5,wbits=31)
    files=[]
    sha=hashlib.sha256()
    size=0
    def save(part):
        fp=folder/(hashlib.sha256(part).hexdigest()[:24]+'.bin')
        if fp.exists():assert fp.read_bytes()==part
        else:fp.write_bytes(part)
        files.append([fp.relative_to(destination).as_posix(),len(part)])
    def push(raw):
        nonlocal size
        size+=len(raw)
        sha.update(raw)
        return compressor.compress(raw)
    with gzip.open(source/(name+'.gz'),'rb')as f:
        header=f.read(50000)
        offset=header.index(b'\n#13000071 = ')
        assert header.startswith(b'ISO-10303-21;')
        # Reset compression history once after each revision-specific header.
        # The resulting byte-identical frame blocks are fetched by both modes.
        save(push(header[:offset])+compressor.flush(zlib.Z_FULL_FLUSH))
        block=bytearray(push(header[offset:]))
        while raw:=f.read(4<<20):
            block.extend(push(raw))
            while len(block)>=chunk:
                save(block[:chunk])
                del block[:chunk]
        block.extend(compressor.flush())
        while block:
            save(block[:chunk]);del block[:chunk]
    reader=zlib.decompressobj(31);actual=hashlib.sha256()
    for rel,n in files:
        part=(destination/rel).read_bytes()
        assert len(part)==n
        actual.update(reader.decompress(part))
    actual.update(reader.flush())
    assert reader.eof and not reader.unused_data and actual.digest()==sha.digest()
    manifest={'files':files,'length':size,'sha256':sha.hexdigest()}
    (destination/(name+'.json')).write_text(json.dumps(manifest,separators=(',',':'))+'\n',encoding='ascii')
    print(name,len(files),'files',size,'bytes',actual.hexdigest(),flush=True)
    return {path for path,_ in files}
a=encode('yaw')
b=encode('fixed')
print(len(a&b),'shared blocks;',len(a|b),'blocks total')
