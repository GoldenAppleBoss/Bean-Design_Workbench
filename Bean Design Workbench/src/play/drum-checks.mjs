import assert from "node:assert/strict";
import * as T from "three";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { beanRobot } from "./bio-model.mjs";
import { drum, wing, tipFor } from "./bio-wings.mjs";
const b = {
  bioRevision: 5.5,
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
  (id >= 4301 && id <= 4322 ? added : base).push(o);
});
assert.equal(added.length, 22);
const tread = root.getObjectByName("Continuous pickup tread"),
  bounds = new T.Box3().setFromObject(tread, true);
assert(
  Math.abs(bounds.max.y - drum.half) < 0.00001 &&
    Math.abs(bounds.min.y + drum.half) < 0.00001,
);
assert(Math.abs(bounds.max.x - drum.x - drum.radius) < 0.00005);
for (const o of added.filter((o) => o.name === "Internal feed vane")) {
  const a = new T.Box3().setFromObject(o, true);
  assert(a.max.x < bounds.min.x && a.min.y >= -0.30001 && a.max.y <= 0.30001);
  assert(Math.abs(a.max.x - tipFor(a.min.y)) < 0.00001);
  assert(
    Math.abs(a.min.z - wing.bottom) < 0.00001 &&
      Math.abs(a.max.z - wing.top) < 0.00001,
  );
}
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
  for (const o of added) {
    const a = o.geometry.boundingBox.clone().expandByScalar(-0.000002);
    const inv = o.matrixWorld.clone().invert();
    for (const q of base) {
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
