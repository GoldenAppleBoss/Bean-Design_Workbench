"""Recover the original self-contained viewer and motion modes for each release."""

import subprocess, gzip, json, pathlib, hashlib, zipfile

root = pathlib.Path(__file__).resolve().parents[2]
output = root / "dist/assets/robots"
catalog = []
for rev, commit in zip(
    "ABCDEF", "1e2f42e 5914ee5 cba42ed a1d6da1 4da9b3c 242af27".split()
):

    def extract(name):
        return subprocess.check_output(
            ["git", "show", commit + ":dist/assets/robots/" + name], cwd=root
        )

    src = extract("cad-biobean.html")
    d = json.loads(src.split(b"const DATA=")[1].split(b";</script>")[0])["master"]
    filename = "bio-" + rev + ".gz"
    (output / filename).write_bytes(gzip.compress(src, compresslevel=9, mtime=0))
    pic = extract("biobean.png")
    subprocess.run(
        [
            "magick",
            "-",
            "-thumbnail",
            "640x380>",
            "-quality",
            "86",
            str(output / ("bio-" + rev + ".webp")),
        ],
        input=pic,
        check=True,
    )
    desc = "Original beforeCore concept."
    if rev != "A":
        with zipfile.ZipFile(
            root / ("src/bio/archive/BioBean-Rev" + rev + ".zip")
        ) as z:
            desc = json.loads(z.read("BioBean-master.json"))["architecture"]
    catalog.append(
        dict(
            id="bio-" + rev,
            label="BioBean v1 · Rev " + rev,
            history=rev,
            src="assets/robots/bio-" + rev + ".webp",
            count=len(d["parts"]),
            description=desc,
            sha256=hashlib.sha256(src).hexdigest(),
        )
    )
    print(rev, len(pic), len(d["parts"]), str(d.get("architecture"))[:90])
(root / "src/bio/history.json").write_text(
    json.dumps(catalog[::-1], ensure_ascii=False, indent=1) + "\n"
)
