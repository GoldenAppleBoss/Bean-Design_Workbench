"""Rebuild the material volume ledger after changes to custom homogeneous parts."""

import json
import sys
from pathlib import Path
from OCP.BRepGProp import BRepGProp
from OCP.GProp import GProp_GProps
from export import definitions
from display import pack

HERE = Path(__file__).resolve().parent
DENSITY = {
    "SAE 660 bronze": 8800,
    "Polyurethane tread estimate": 1100,
    "6061-T6": 2700,
    "7075-T6": 2810,
    "Acetal": 1420,
    "Steel": 7850,
    "4140 alloy steel": 7850,
    "Polycarbonate": 1200,
    "UHMW-PE": 955,
    "UHMWPE": 940,
    "Carbon/epoxy laminate estimate": 1600,
}


def main():
    model = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    pieces = [b for b in model["parts"] if not b.get("vendor")]
    positions, shapes = definitions(pieces, {})
    pack(sys.argv[1], positions, shapes)
    out = {}
    for b in pieces:
        material = b.get("material")
        if material not in DENSITY:
            continue
        ident = b["id"]
        prop = GProp_GProps()
        key, loc = positions[ident]
        BRepGProp.VolumeProperties_s(shapes[key].Moved(loc), prop)
        vol = prop.Mass()
        if vol <= 0:
            raise ValueError(ident)
        center = [round(d, 5) for d in prop.CentreOfMass().Coord()]
        out[ident] = [round(vol, 5), DENSITY[material], center]
    (HERE / "mass-h.json").write_text(
        json.dumps(out, indent=1) + "\n", encoding="utf-8", newline="\n"
    )
    print(len(out), "homogeneous custom components")


if __name__ == "__main__":
    main()
