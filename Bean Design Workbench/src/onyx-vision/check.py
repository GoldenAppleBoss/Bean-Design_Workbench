"""Validate the installed v27 vision set and generate its self-contained close-up."""

from pathlib import Path
import gzip, json, numpy as np, base64, hashlib

root = Path(__file__).resolve().parent
cad = Path("src/crystal/onyx-r9.bin").read_bytes()
model = json.loads(gzip.decompress(cad))
html = Path("dist/play/Onyx-27.html").read_text(encoding="utf8")
assert base64.b64decode(html.split('id="asset-onyx-r9">')[1].split("<")[0]) == cad
assert Path("dist/assets/robots/onyx-r9.bin").read_bytes() == cad
meta = json.loads(Path("dist/step/Onyx-27.json").read_bytes())
assert meta["sha"] == hashlib.sha256(cad).hexdigest() and meta["sha"] in html
assert len(model["items"]) == meta["parts"] == len({item[0] for item in model["items"]})
for key, y in [("VIS-L01", 8.65), ("VIS-R12", -8.65)]:
    (carrier,) = [item for item in model["items"] if item[0] == key]
    assert carrier[2] == "Frame" and carrier[5:7] == [[16.62, y, 15.45], [0, 0, 0]], key
assert (
    json.loads(gzip.decompress(Path("dist/play/onyx-match.bin").read_bytes()))["items"]
    == model["items"]
)


def rotate(ang, xyz):
    for i, angle in enumerate(ang):
        a, b = (i + 1) % 3, (i + 2) % 3
        c, s = np.cos(angle), np.sin(angle)
        xyz[:, [a, b]] = xyz[:, [a, b]] @ np.array([[c, s], [-s, c]])
    return xyz


kit, context, points = [], [], {}
for i, p, a in json.loads(Path("dist/step/onyx-stowed.json").read_bytes()):
    model["items"][i][5:7] = [p, a]
for key, name, link, m, c, pos, ang, *_ in model["items"]:
    v, t = model["mesh"][m]
    xyz = rotate(ang, np.reshape(v, (-1, 3)) * 0.001) + pos
    lo, hi = xyz.min(0), xyz.max(0)
    if key in ("B0081", "B0053", "B0083", "B0055", "S0845", "S0610"):
        points[key] = xyz
    sign = int(np.sign(pos[1]))
    if key.startswith("VIS-"):
        assert link == "Frame" and hi[0] < 18.1
        if key in ("VIS-L01", "VIS-R12"):
            assert np.allclose(
                [lo[0], hi[0], max(abs(xyz[:, 1]))], [16.37, 17.08, 11.82], atol=0.001
            ), key
        kit.append([name, sign, c, xyz.round(4).flatten().tolist(), t])
    elif hi[0] > 13 and hi[2] > 8 and lo[2] < 21 and max(abs(xyz[:, 1])) > 6:
        context.append([name, sign, xyz.round(4).flatten().tolist(), t])
assert len(kit) == 24 and len([p for p in kit if p[0] == "Limelight 4"]) == 2
print(len(kit), "vision parts and", len(context), "surrounding parts")
# Check the actual brace, fastener, and eye datasets independently of the sweep envelopes.
for sign, head, washer, brace in [
    (1, "B0081", "B0083", "S0845"),
    (-1, "B0053", "B0055", "S0610"),
]:
    cap = next(
        xyz
        for name, side, c, v, t in kit
        if side == sign and name.startswith("Indexed")
        for xyz in [np.reshape(v, (-1, 3))]
    )
    screw, shim, rail = [points[i] for i in (head, washer, brace)]

    def radii(a):
        return np.hypot(a[:, 0] - 17.46, a[:, 2] - 12.635)

    rs = radii(screw).max()
    eye = cap[cap[:, 2] < 13]
    re = radii(eye).min()
    inner = np.min(sign * eye[:, 1])
    outer = np.max(sign * eye[:, 1])
    assert 0.005 < re - rs < 0.008 and np.max(
        sign * shim[:, 1]
    ) < inner < outer < np.max(sign * screw[:, 1])
    assert np.isclose(outer - inner, 0.150, atol=0.001)
    assert np.isclose(np.ptp(rail[:, 1]), 0.55, atol=0.001)
    print(
        head, "radial play", round(re - rs, 5), "engaged depth", round(outer - inner, 5)
    )
    camera, shield = [
        np.reshape(next(v for n, s, c, v, t in kit if n == k and s == sign), (-1, 3))
        for k in ("Limelight 4", "Lens grille")
    ]
    gap = shield[:, 0].max() - 0.095 - camera[:, 0].max()
    assert gap > 0.074 and shield[:, 0].max() < 18.1
    print("guard setback", round(gap + 0.095, 4), "in")

data = base64.b64encode(
    gzip.compress(json.dumps([kit, context], separators=(",", ":")).encode(), mtime=0)
).decode()
lib = Path("src/dumper-f3/three.js").read_text(encoding="utf8")
template = (root / "preview.html").read_text(encoding="utf8")
(root / "Onyx-Vision.html").write_text(
    template.replace("/*THREE*/", lib).replace("DATA64", data),
    encoding="utf8",
    newline="\n",
)
