import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
// The v5.6 archive predates the v6.4 receiver liners.
const liner = { open: 0.1535 + (0.07 * 48.5) / 85, tip: 0.6 };
import { leadRoller } from "./bio-channel.mjs";

const model = (v) =>
  JSON.parse(
    gunzipSync(
      readFileSync(
        new URL("../../dist/play/biobean" + v + ".bin", import.meta.url),
      ),
    ),
  );
const base = model("5.4"),
  current = model("5.6");
assert.equal(current.solids, base.solids);
assert.equal(current.parts.length, base.parts.length);
assert.deepEqual(current.axes, base.axes);
const ids = new Set(["4131", "4137"]);
const changed = new Set();
for (const [i, part] of current.parts.entries()) {
  const [id, label, , , paint, , link] = part;
  if (!ids.has(id)) {
    assert.deepEqual(part, base.parts[i]);
    continue;
  }
  assert.equal(label, "Internal Seed liner");
  assert.equal(paint, "#303338");
  assert.equal(link, "Lift");
  assert.deepEqual(part.slice(0, 9), base.parts[i].slice(0, 9));
  assert(part[9] < base.parts[i][9]);
  const k = part[3],
    points = current.mesh[k][0];
  changed.add(k);
  let tip = 0,
    minY = Infinity;
  for (let j = 0; j < points.length; j += 3) {
    const x = points[j] / 100,
      y = Math.abs(points[j + 1] / 100),
      z = points[j + 2] / 100;
    // Match the 1/100 mm tessellation tolerance. These linear bounds
    // also contain the edges and interiors of the triangular faces.
    assert(y <= 207.42 && x >= 490 && x <= 600 && z <= 225);
    assert(z + 0.011 >= 33 + 0.83 * (x - 500));
    if (x === 600) minY = Math.min(minY, y);
    tip = Math.max(tip, x);
  }
  assert.equal(tip, liner.tip * 1000);
  assert(leadRoller[0] - tip > 29);
  assert(Math.abs(minY - 1000 * liner.open) < 0.01);
}
assert.equal(changed.size, 2);
for (const [i, geometry] of current.mesh.entries()) {
  if (!changed.has(i)) assert.deepEqual(geometry, base.mesh[i]);
}
console.log(
  "Original intake envelope, two trimmed plates, original joints and all other part meshes verified",
);
