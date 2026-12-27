"""A temporary disk-backed view of the pinned STEP delta."""
from contextlib import contextmanager
import gzip
import io
import hashlib
import mmap
import shutil
import tempfile

from impact import baseline

HASH = 'c779001bf12ee38e4793126b495e1b7016bb241d2beed16752cf7fd2c23df697'


@contextmanager
def original(repo, scratch):
    directory = scratch/'base'
    directory.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=directory) as tmp:
        data = baseline(repo, 'dist/step/Onyx-27.delta.bin')
        if hashlib.sha256(data).hexdigest() != HASH:
            raise ValueError('Unexpected source STEP')
        with tempfile.TemporaryFile(dir=tmp) as cache:
            with gzip.open(io.BytesIO(data), 'rb') as f:
                shutil.copyfileobj(f, cache, 1024*1024)
            del data
            cache.flush()
            with mmap.mmap(cache.fileno(), 0, access=mmap.ACCESS_READ) as raw:
                yield raw
