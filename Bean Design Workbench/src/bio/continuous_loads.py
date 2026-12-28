"""Compare short-stroke current estimates, without changing hardware limits."""

from pathlib import Path
import math, json, sys
from types import SimpleNamespace

base = Path(__file__).resolve().parent
sys.path.insert(0, str(base / "v5.4"))
from loads import projection

parts = json.loads((base.parent / "play/continuous-mass.json").read_text())
spec = json.loads((base / "v5.4/adverse-loads.json").read_text())
a = SimpleNamespace(**spec["assumptions"])
for k, name, T, angle in [
    ("fold", "Fold", 0.74, 160),
    ("pitch", "Pitch brake", 0.34, 33),
]:
    p = spec[k]
    J = p["loaded_inertia_kg_m2"]
    gravity = p["gravity_Nm"]
    if k == "fold":
        # Subtract the trimmed guide tips by centroid. Omitting their local
        # second moment leaves a conservative inertia estimate.
        J -= 0.032906 * (0.2562232**2 + 0.2570337**2)
        gravity -= 0.032906 * 9.81 * math.hypot(0.2562232, 0.2570337)
        for g, x, y, z, ix, iy, iz, ixz in parts:
            J += g * 1e-9 * ((x - 329) ** 2 + (z - 333.5) ** 2 + iy)
            gravity += g * 9.81e-6 * math.hypot(x - 329, z - 333.5)
    for stages in [(4, 5), (5, 5)]:

        def screen(t):
            alpha = 4 * math.radians(angle) / t**2
            q = projection(
                a,
                {name: stages},
                name,
                p["motor"],
                t / 2,
                gravity + J * alpha,
                alpha * t / 2,
                alpha,
            )
            return {
                key: round(q[key], 3)
                for key in ("stator_A", "supply_A", "torque_margin_Nm")
            }

        print(name, stages, T, screen(T))
        feasible = next(
            (
                i / 100
                for i in range(round(T * 100), 200)
                if screen(i / 100)["torque_margin_Nm"] > 0
            ),
            None,
        )
        print("Minimum screened seconds", feasible)
