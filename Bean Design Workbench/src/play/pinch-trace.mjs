// node pinch-trace.mjs > pinch-trace.csv
import assert from "node:assert/strict";
import { rollerReach } from "./bio-pick.mjs";
import { startPassive, stepPassive } from "./passive.mjs";
const upper = ["lift band", "transfer band", "index wrap", "index belt"];
const lower = [
  "lift roller",
  "transfer roller",
  "forward idler",
  "rear idler",
  "index bridge",
  "index lip",
  "index belt",
];
console.log(
  "initial_side_mm,tick,x_mm,z_mm,upper,lower,upper_overlap_mm,lower_overlap_mm,upper_N,lower_N,normal_dot",
);
for (const side of [-0.074, 0, 0.074]) {
  const s = startPassive({ forward: rollerReach(0), speed: 4.511, side });
  while (s.status === "feed") {
    const { forward, z } = s;
    stepPassive(s, 1 / 1200);
    if (s.firstPinch == null) continue;
    const a = s.top,
      b = s.beds.reduce((x, y) => (y.g > x.g ? y : x));
    const dot = a.nx * b.nx + a.nz * b.nz;
    assert(dot < 0 && a.N > 0 && b.N > 0 && a.g > 0 && b.g > 0);
    console.log(
      [
        side * 1000,
        s.ticks,
        (1000 * forward).toFixed(4),
        (1000 * z).toFixed(4),
        upper[a.index],
        lower[b.index],
        (a.g * 1000).toFixed(5),
        (b.g * 1000).toFixed(5),
        a.N.toFixed(5),
        b.N.toFixed(5),
        dot.toFixed(5),
      ].join(","),
    );
  }
  assert.equal(s.status, "ready");
  assert(s.indexContact && s.beds[5].g > 0);
}
