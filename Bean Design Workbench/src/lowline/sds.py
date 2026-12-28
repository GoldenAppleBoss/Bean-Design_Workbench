"""SDS supplier module frames. STEP geometry is kept separate from display LOD."""

from functools import lru_cache
from pathlib import Path
import hashlib, os, json
import numpy as np
from vendor import read_brep, assemble, move, load_part, mesh
from OCP.TopAbs import TopAbs_SOLID
from OCP.TopExp import TopExp_Explorer
from OCP.BRepAlgoAPI import BRepAlgoAPI_Cut
from OCP.BRepCheck import BRepCheck_Analyzer
from OCP.BRepPrimAPI import BRepPrimAPI_MakeCylinder
from OCP.gp import gp_Ax2, gp_Dir, gp_Pnt

SOURCES = {
    "mk5nA": (
        0,
        "d07a0dfdf836404899c204d94af176e6d5ba1af24bf857a2816e49e9ab5b2070",
        "e31d56afbaf0c347c7637ff40d5c210fb680366db8b47127a1b38af792a4403c",
    ),
    "mk5nB": (
        1,
        "cb7d454d6b81f6aa2d54f64b7b9ba7304ae1edd5f5cb35bc2a2ea035d92ee4c8",
        "e2539de3cd4599e5eeba88cd2a463a551b1514ba012964506dfbe2972b3de927",
    ),
    "mk5i": (
        2,
        "b9a36e6bb3a948c04217f2f55293cf283b91d8151bd1ad5e7d789cff7008d203",
        "8bdc8a989d91da1540044885300d2fd2d65670f345fa22284991f9173f122b09",
    ),
}
ROOT = Path(os.environ["BEAN_CAD_CACHE"])
U = 25.4
R = [[1, 0, 0], [0, 0, -1], [0, 1, 0]]


def solids(body):
    it = TopExp_Explorer(body, TopAbs_SOLID)
    while it.More():
        yield it.Current()
        it.Next()


@lru_cache(None)
def kraken(kind):
    spec = json.loads((ROOT / "LowUpgrade/vendor.json").read_bytes())
    if kind == "X44":
        return load_part(kind, spec)
    # SDS installation step 26 for the drive motor. The supplier X60
    # solid integrates its shaft-side cooling screw with the casting.
    # Reproduce the approved port relief from the team's Bio v5.4 setup.
    ref = spec["X60"]["cache"][0]
    assert (
        ref["sha256"]
        == "7b2d066fb65d71448ad95e46a8195c3148f108337894168f3d789b8f015c07c4"
    )
    parts = list(solids(read_brep(ref["file"], ref["sha256"])))
    assert len(parts) == 6
    head = BRepPrimAPI_MakeCylinder(
        gp_Ax2(gp_Pnt(0, 27, 10.2), gp_Dir(0, 1, 0)), 4.80, 8
    ).Shape()
    can = BRepPrimAPI_MakeCylinder(30.070, 20).Shape()
    parts[3] = BRepAlgoAPI_Cut(parts[3], BRepAlgoAPI_Cut(head, can).Shape()).Shape()
    assert BRepCheck_Analyzer(parts[3]).IsValid()
    return move(assemble(parts), np.eye(3), [0, 0, -31.241])


def oriented_drive(body):
    # A rotated X60 fillet can acquire an unorientable wire on import.
    # Heal only a failed solid, retaining the motor volume and part count.
    from OCP.ShapeFix import ShapeFix_Shape
    from OCP.BRepGProp import BRepGProp
    from OCP.GProp import GProp_GProps

    def volume(s):
        p = GProp_GProps()
        BRepGProp.VolumeProperties_s(s, p)
        return p.Mass()

    parts = list(solids(body))
    for j, item in enumerate(parts):
        if BRepCheck_Analyzer(item).IsValid():
            continue
        fix = ShapeFix_Shape(item)
        fix.SetPrecision(1e-6)
        fix.SetMaxTolerance(0.002)
        fix.Perform()
        repaired = list(solids(fix.Shape()))
        if (
            len(repaired) != 1
            or not BRepCheck_Analyzer(repaired[0]).IsValid()
            or abs(volume(item) - volume(repaired[0])) > 0.001
        ):
            raise ValueError("X60 topology or volume changed during orientation repair")
        parts[j] = repaired[0]
    return assemble(parts)


@lru_cache(None)
def module(key):
    i, xt, cache = SOURCES[key]
    base = ROOT / "OnyxAudit" / ("SDS" + str(i))
    if hashlib.sha256(base.with_suffix(".x_t").read_bytes()).hexdigest() != xt:
        raise ValueError(key + " supplier revision")
    raw = list(solids(read_brep(str(base.with_suffix(".brep")), cache)))
    assert len(raw) == 10
    h = 1 if i == 0 else -1
    offset = [2.625 * U, h * 2.625 * U, 0]
    shapes = [move(s, R, offset) for s in raw]
    fork, wheel = (0, 1) if i == 0 else (1, 3)
    bodies = {
        "fixed": assemble([o for j, o in enumerate(shapes) if j not in [fork, wheel]]),
        "fork": shapes[fork],
        "wheel": shapes[wheel],
    }
    # Axes from the motor registers, not from the external housing box.
    if i == 2:
        axes = [("X60", 158.75, 56.515, -127.5), ("X60", 56.515, 158.75, -142.5)]
    else:
        axes = [
            ("X60", 160.4518, 55.4482, -130 if i == 0 else -50),
            ("X44", 144.525901965214, 105.000000058, -67 if i == 0 else -113),
        ]
    for tag, (name, x, y, angle) in zip(["drive", "steering"], axes):
        c, s = np.cos(np.deg2rad(angle)), np.sin(np.deg2rad(angle))
        shim = 0
        if i != 2:
            from sds_shim import GAUGE, module_shim

            shim = GAUGE
            bodies[tag + "-shim"] = module_shim(name, key, angle)
        bodies[tag] = move(
            kraken(name),
            [[c, -s, 0], [s, c, 0], [0, 0, 1]],
            [offset[0] - x, offset[1] - h * y, 116.68125 - shim],
        )
    if key == "mk5nB":
        bodies["drive"] = oriented_drive(bodies["drive"])
    return bodies


def placement(x, y, axis):
    sign = x * y
    hand = sign if axis == "X" else -sign
    key = "mk5i" if axis == "I" else ("mk5nA" if hand > 0 else "mk5nB")
    long_x = axis == "X" or (axis == "I" and sign < 0)
    rot = (
        [[x, 0, 0], [0, x, 0], [0, 0, 1]]
        if long_x
        else [[0, -y, 0], [y, 0, 0], [0, 0, 1]]
    )
    return key, np.asarray(rot), np.array([x * 10.25, y * 10.25, 0]) * U


def bake():
    root = Path(__file__).resolve().parents[2] / "dist/assets/lowline"
    # Preserve earlier projects' cache and hashes. Replace only the current
    # catalog's drive entries, and keep native solids out of the renderer.
    previous = (root / "low-vendor.js").read_text(encoding="utf8")
    public = json.JSONDecoder().raw_decode(previous.split("const catalog = ", 1)[1])[0]
    del public["swerve"], public["moduleBolt"]
    for k in ("mk5nA", "mk5nB"):
        shapes = module(k)
        payload = [
            dict(
                name=name,
                **mesh(
                    o, {"fixed": 35000, "wheel": 12000, "fork": 14000}.get(name, 16000)
                )
            )
            for name, o in shapes.items()
        ]
        lo = np.min([p["lo"] for p in payload], axis=0)
        hi = np.max([p["hi"] for p in payload], axis=0)
        public[k] = dict(
            name="SDS MK5n " + k[-1] + " with Kraken X60 and X44",
            sku="SDS MK5n " + k[-1],
            source="SDS" + str(SOURCES[k][0]) + ".x_t",
            sha256=SOURCES[k][1],
            R=R,
            geometry="Supplier Parasolid with five screws, spacer and both motors. X60 port relief. Two 0.127 mm stainless face shims. Tape omitted.",
            color=0x536473,
            bounds=[lo.tolist(), hi.tolist()],
            parts=payload,
        )
        print(k, lo, hi, flush=True)
    view = Path(__file__).with_name("vendor-view.js").read_text(encoding="utf8")
    (root / "low-vendor-h.js").write_bytes(
        view.replace(
            "/*{{vendor}}*/{}", json.dumps(public, separators=(",", ":"))
        ).encode()
    )


if __name__ == "__main__":
    bake()
