import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { gunzipSync } from "node:zlib";
import occt from "occt-import-js";
import { stepSolids } from "./solids.mjs";
import { importModel } from "./cad-manager.mjs";
import { assemble } from "./articulate.mjs";
import * as T from "three";
const src = gunzipSync(readFileSync("../../dist/play/BioBean-v1.step.gz"));
const file = new File([src], "BioBean-v1.step");
const ref = JSON.parse(gunzipSync(readFileSync("../../dist/play/biobean.bin")));
const worker = await occt();
const result = worker.ReadStepFile(src, {
  linearUnit: "millimeter",
  linearDeflectionType: "bounding_box_ratio",
  linearDeflection: 0.004,
  angularDeflection: 0.56,
});
const raw = stepSolids(result);
const model = await importModel(
  [file],
  () => {},
  () => raw,
);
assert(model.traced);
assert.equal(model.parts.length, ref.parts.length);
const bounds = (a) => new T.Box3().setFromArray(a);
let mismatches = 0;
for (const [i, p] of model.parts.entries()) {
  const a = bounds(p.xyz),
    b = bounds(ref.parts[i][2].map((v) => v / 10));
  if (a.min.distanceTo(b.min) > 2 || a.max.distanceTo(b.max) > 2) {
    if (mismatches < 3)
      console.log("Mismatch", i, p.name, a.min.toArray(), b.min.toArray());
    mismatches++;
  }
}
console.log(
  "STEP bodies",
  raw.length,
  "different bounding boxes",
  mismatches,
  "groups",
  model.joints.length,
);
const root = assemble(model, true);
root.tick({ type: "seed", mouth: 1, deploy: 1, leg: 1 });
assert(Math.abs(root.nodes[1].position.x - 0.486232) < 0.0001);
assert(Math.abs(root.nodes.at(-1).rotation.y - (33 * Math.PI) / 180) < 1e-6);
assert.equal(root.parts.length, 9);
assert(mismatches === 0);
