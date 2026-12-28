import { loadBio } from "./bio-load.mjs";
import assert from "node:assert/strict";
import * as T from "three";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { beanRobot } from "./bio-model.mjs";
import { drum, liner } from "./bio-channel.mjs";
const b = {
  bioRevision: 6,
  team: 0,
  mouth: 1,
  leg: 0,
  deploy: 0,
  roll: 0,
  rollerAngle: 0,
};
const root = await beanRobot(
  b,
  async (id) => gunzipSync(readFileSync("../../dist/play/" + id + ".bin")),
  new T.MeshStandardMaterial(),
  [0xff0000],
  true,
);
root.tick(b);
root.updateMatrixWorld(true);
const added = [],
  base = [];
root.traverse((o) => {
  if (!o.isMesh) return;
  const id = Number(o.userData.records[0].studyId);
  o.geometry.computeBoundingBox();
  (id >= 4601 && id <= 4687 ? added : base).push(o);
});
assert.equal(added.length, 87);
assert(
  ![...added, ...base].some((o) =>
    /^(Rise|Bend) (belt|•)|Corner skate/.test(o.name),
  ),
);
assert.equal(
  added.filter((o) => o.name.endsWith("full-width tread")).length,
  5,
);
for (const o of added.filter((o) => o.name.endsWith("side belt"))) {
  const box = new T.Box3().setFromObject(o, true);
  assert(Math.min(Math.abs(box.min.y), Math.abs(box.max.y)) > 0.189);
}
const baseData = JSON.parse(
  gunzipSync(readFileSync("../../dist/play/biobean5.6.bin")),
);
const data = JSON.parse(
  gunzipSync(readFileSync("../../dist/play/biobean6.bin")),
);
const recovered = await loadBio("biobean6", async (id) => {
  if (id === "biobean6") throw "invalid gzip data";
  assert.equal(id, "biobean5.6");
  return gunzipSync(readFileSync("../../dist/play/" + id + ".bin"));
});
assert.deepEqual(recovered, data);
await assert.rejects(
  loadBio("biobean6", async () => new TextEncoder().encode("<html>")),
  /Recovery failed/,
);
for (const id of ["4131", "4137", "4234", "4003"])
  assert.deepEqual(
    data.parts.find((p) => p[0] === id),
    baseData.parts.find((p) => p[0] === id),
  );
assert(!data.parts.some((p) => p[0] === "4105" || p[1] === "Drum stator"));
assert.deepEqual(data.axes.Lead, baseData.axes.Lead);
assert.equal(
  added.filter((o) => o.name === "Continuous upper tread").length,
  1,
);
assert(!data.parts.some((row) => row[1] === "Upper roller section"));
const tread = root.getObjectByName("Continuous upper tread");
const a = new T.Box3().setFromObject(tread, true);
assert.equal(tread.parent.parent.name, "Drum");
assert(
  Math.abs(a.min.y + drum.half) < 0.00001 &&
    Math.abs(a.max.y - drum.half) < 0.00001,
);
assert(Math.abs(a.max.x - drum.x - drum.radius) < 0.00005);
assert(a.min.x > liner.tip);
for (const q of base.filter(
  (o) => o.name === "Rise belt" || o.name === "Internal Seed liner",
))
  assert(new T.Box3().setFromObject(q, true).max.x < a.min.x);
const belt = root.getObjectByName("162-3M-06 nose belt");
const run = new T.Box3().setFromObject(belt, true);
assert(
  Math.abs(run.min.y - 0.21365) < 1e-5 && Math.abs(run.max.y - 0.21965) < 1e-5,
);
const c = Math.hypot(drum.x - 0.629301985, drum.z - 0.1534),
  gap = (9 * 0.003) / (2 * Math.PI);
const angle = Math.asin(gap / c);
assert(
  Math.abs(
    2 * c * Math.cos(angle) + (0.003 * 39) / 2 + 2 * gap * angle - 0.162,
  ) < 1e-8,
);
assert(((Math.PI - 2 * angle) * 15) / (2 * Math.PI) > 7);
b.rollerAngle = 0.5;
root.tick(b);
assert(Math.abs(tread.parent.parent.rotation.y - 0.8) < 1e-8);
b.rollerAngle = 0;
b.drumAngle = 0.42;
root.tick(b);
assert(Math.abs(tread.parent.parent.rotation.y - 0.42) < 1e-8);
assert.equal(
  root.getObjectByName("Lead 24T 3M hex driver").parent.parent.name,
  "Lead",
);
b.drumAngle = 0;
const ray = new T.Ray(),
  p = new T.Vector3(),
  v = new T.Vector3();
function pierce(t, u) {
  for (const [a, b] of [
    [t.a, t.b],
    [t.b, t.c],
    [t.c, t.a],
  ]) {
    const size = v.subVectors(b, a).length();
    if (size < 1e-7) continue;
    ray.set(a, v.normalize());
    if (
      ray.intersectTriangle(u.a, u.b, u.c, false, p) &&
      p.distanceTo(a) > 1e-6 &&
      p.distanceTo(a) < size - 1e-6
    )
      return true;
  }
  return false;
}
function triangles(o, mat, box, visit) {
  const g = o.geometry,
    ix = g.index.array,
    attr = g.attributes.position,
    t = new T.Triangle();
  for (let j = 0; j < ix.length; j += 3) {
    t.a.fromBufferAttribute(attr, ix[j]).applyMatrix4(mat);
    t.b.fromBufferAttribute(attr, ix[j + 1]).applyMatrix4(mat);
    t.c.fromBufferAttribute(attr, ix[j + 2]).applyMatrix4(mat);
    if (box.intersectsTriangle(t) && visit(t)) return true;
  }
}
const hit = new Map(),
  bb = new T.Box3(),
  mat = new T.Matrix4(),
  identity = new T.Matrix4();
for (let i = 0; i <= 100; i++) {
  b.mouth = Math.max(0, 1 - i / 80);
  b.deploy = Math.max(0, (i - 80) / 20);
  root.tick(b);
  root.updateMatrixWorld(true);
  for (const o of [
    ...added,
    ...base.filter((q) =>
      ["4064", "4100", "4160"].includes(q.userData.records[0].studyId),
    ),
  ]) {
    const a = o.geometry.boundingBox.clone().expandByScalar(-0.000002);
    const inv = o.matrixWorld.clone().invert();
    for (const q of base) {
      if (o === q) continue;
      // Ignore pre-existing press fits, check only the new ends of the plates.
      if (base.includes(o))
        a.min.x = o.name === "Slapdown truss" ? 0.6435 : 0.646;
      if (i && q.userData.records[0].link === "Lift") continue;
      mat.multiplyMatrices(inv, q.matrixWorld);
      if (!bb.copy(q.geometry.boundingBox).applyMatrix4(mat).intersectsBox(a))
        continue;
      if (
        triangles(q, mat, a, (t) =>
          triangles(
            o,
            identity,
            bb.setFromPoints([t.a, t.b, t.c]),
            (u) => pierce(t, u) || pierce(u, t),
          ),
        )
      )
        hit.set(o.name + " / " + q.name, i);
    }
  }
}
console.log("101 sampled poses, intersections", [...hit]);
assert.equal(hit.size, 0);
