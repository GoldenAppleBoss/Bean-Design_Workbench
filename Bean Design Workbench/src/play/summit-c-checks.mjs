import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Box3, Vector3 } from "three";
import { buildSummit, studyMode } from "./summit-c.mjs";
import "../../dist/assets/lowline/low-vendor-h.js";
import "../../dist/assets/lowline/low-fabricated-h.js";

const dist = (path) =>
  readFileSync(new URL("../../dist/" + path, import.meta.url), "utf8");
const model = JSON.parse(dist("assets/lowline/summit-h.json"));
const root = buildSummit(model, globalThis.LowFabricated, globalThis.LowVendor);
const records = root.children
  .filter((o) => !o.userData.accessory)
  .map((body) => body.userData.records[0]);
const additions = root.children.filter((o) => o.userData.accessory);
assert.equal(additions.length, 34);
assert.equal(
  new Set(additions.map((o) => o.userData.records[0].studyId)).size,
  34,
);
assert.equal(
  additions.filter((o) => o.children.some((c) => c.userData.decal)).length,
  2,
);
assert.ok(
  Math.abs(
    additions.reduce((s, o) => s + o.userData.records[0].g, 0) - 1435.075,
  ) < 0.04,
);
assert.equal(records.length, 1053);
assert.equal(new Set(records.map((r) => r.studyId)).size, 1053);
assert.equal(records.filter((r) => r.review[2]).length, 175);
assert.equal(new Set(records.map((r) => r.assembly)).size, 12);
const extent = new Box3().setFromObject(root, true).getSize(new Vector3());
assert.ok(
  Math.abs(extent.x - 0.8255) < 0.002 &&
    Math.abs(extent.y - 0.8255) < 0.002 &&
    Math.abs(extent.z - 0.80272) < 0.002,
  JSON.stringify(extent),
);
const stowed = root.children.map((o) => o.position.clone());
for (const fraction of [50, 100, 0, 100]) {
  root.pose({ intake: fraction });
  for (const [i, body] of root.children.entries()) {
    if (fraction === 0) assert.ok(body.position.equals(stowed[i]));
    if (body.userData.accessory) {
      assert.ok(body.position.equals(stowed[i]));
      continue;
    }
    const p = model.parts[i];
    if (
      fraction === 100 &&
      [
        "Guard-tube",
        "kick-tread",
        "nose-tread",
        "bridge-tread",
        "crest-tread",
        "bend-tread",
      ].includes(p.id)
    )
      assert.ok(
        body.position.distanceTo(
          new Vector3(...p.work_center).multiplyScalar(0.001),
        ) < 1e-6,
        p.id,
      );
  }
}
assert.deepEqual(["cad", "intake", "climb", "medium", "high"].map(studyMode), [
  "cad",
  "feed",
  "high",
  "medium",
  "high",
]);
assert.match(dist("play/play.js"), /summit-h\.json/);
assert.match(dist("play/play.js"), /summit-legacy/);
console.log(
  "Summit H inspector geometry, assembly groups, suppliers, intake poses and build verified.",
);

assert.equal(model.beltRegister.filter((b) => b.kind === "belt").length, 16);
for (const id of [
  "Shield-L-liner",
  "Shield-R-liner",
  "Shield-apron-cover",
  "fold-sector",
  "fold-pinion",
  "fold-counter",
  "fold-wheel",
])
  assert.ok(
    records.some((r) => r.studyId === id),
    id,
  );
assert.equal(model.deployment.gear, 96);
assert.equal(model.intakeInterfaces.inboard.routes.length, 6);
assert.ok(
  model.massBudget.dryLb < 100 &&
    model.parts.filter((b) => b.shield).length > 0,
);
