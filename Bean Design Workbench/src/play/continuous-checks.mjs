import { loadBio } from "./bio-load.mjs";
import assert from "node:assert/strict";
import * as T from "three";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { beanRobot } from "./bio-model.mjs";
import { liner } from "./bio-channel.mjs";
const drum = { x: 0.679301985, radius: 0.0225, half: 0.202 };
const b = {
  bioRevision: 5.8,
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
  (id >= 4501 && id <= 4514 ? added : base).push(o);
});
assert.equal(added.length, 14);
const baseData = JSON.parse(
  gunzipSync(readFileSync("../../dist/play/biobean5.6.bin")),
);
const data = JSON.parse(
  gunzipSync(readFileSync("../../dist/play/biobean5.8.bin")),
);
const recovered = await loadBio("biobean5.8", async (id) => {
  if (id === "biobean5.8") throw "invalid gzip data";
  assert.equal(id, "biobean5.6");
  return gunzipSync(readFileSync("../../dist/play/" + id + ".bin"));
});
assert.deepEqual(recovered, data);
await assert.rejects(
  loadBio("biobean5.8", async () => new TextEncoder().encode("<html>")),
  /Recovery failed/,
);
assert.deepEqual(data.parts.slice(0, baseData.parts.length), baseData.parts);
assert.deepEqual(data.mesh.slice(0, baseData.mesh.length), baseData.mesh);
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
b.drumAngle = 0.42;
root.tick(b);
assert(Math.abs(tread.parent.parent.rotation.y - 0.42) < 1e-8);
assert.equal(root.getObjectByName("Drum stator").parent.parent.name, "Pickup");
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
