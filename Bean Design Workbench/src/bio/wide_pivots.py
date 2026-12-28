"""Screen the Playground triangular velocity profiles at peak speed and load."""

import sys, json, math
from pathlib import Path
from types import SimpleNamespace

base = Path(__file__).resolve().parent / "v5.4"
sys.path.insert(0, str(base))
from loads import projection

spec = json.loads((base / "adverse-loads.json").read_text())
a = SimpleNamespace(**spec["assumptions"])
for key, name, stroke, T in [
    ("fold", "Fold", 160, 0.74),
    ("pitch", "Pitch brake", 33, 0.34),
]:
    p = spec[key]
    # Bound the entire added mass at the farthest corner of the sweep.
    r = 0.059678 if key == "fold" else 0
    J = p["loaded_inertia_kg_m2"] + r * 0.53**2
    g = p["gravity_Nm"] + r * 9.81 * 0.53
    alpha = 4 * math.radians(stroke) / T**2
    for stages in [(4, 5), (5, 5)]:
        q = projection(
            a,
            {name: stages},
            name,
            p["motor"],
            T / 2,
            g + J * alpha,
            alpha * T / 2,
            alpha,
        )
        print(
            name,
            stages,
            {k: round(q[k], 3) for k in ["stator_A", "supply_A", "torque_margin_Nm"]},
        )
        if stages == (5, 5):
            assert q["torque_margin_Nm"] >= 0
