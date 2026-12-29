import { loadBio } from "./bio-load.mjs";
import assert from "node:assert/strict";
import * as T from "three";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { beanRobot } from "./bio-model.mjs";
const b = {
  bioRevision: 6.3,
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
assert.equal(added.length, 23);
assert(
  ![...added, ...base].some((o) =>
    /^(Rise|Bend) (belt|Ã¢â‚¬Â¢)|Corner skate/.test(o.name),
  ),
);
const working = [...added, ...base].filter(
  (o) =>
    o.name.endsWith("full-width tread") ||
    o.name === "Lift roller silicone" ||
    o.name === "Lower transfer tread",
);
assert.equal(working.length, 4);
assert(
  !base.some((o) =>
    /inlet shoe|Ramp cross spacer|Shoe saddle|Passive squaring rail/.test(
      o.name,
    ),
  ),
);
for (const o of working)
  assert(
    new T.Box3().setFromObject(o, true).getSize(new T.Vector3()).y > 0.3599,
  );
const transfer = added.find((o) => o.name === "Lower transfer tread");
const center = new T.Box3()
  .setFromObject(transfer, true)
  .getCenter(new T.Vector3());
assert(
  Math.abs(center.x - 0.455) < 0.0001 &&
    Math.abs(center.z - 0.137569719) < 0.0001,
);
assert(
  Math.abs(
    Math.hypot(center.x - 0.499933134, center.z - 0.046) * 2000 + 24 * 3 - 276,
  ) < 0.1,
);
assert.equal(added.filter((o) => o.name === "Lower 24T 3M pulley").length, 2);
assert(added.some((o) => o.name === "Lower 276-3M-06 belt"));
const baseData = JSON.parse(
  gunzipSync(readFileSync("../../dist/play/biobean5.6.bin")),
);
const data = JSON.parse(
  gunzipSync(readFileSync("../../dist/play/biobean6.3.bin")),
);
const recovered = await loadBio("biobean6.3", async (id) => {
  if (id === "biobean6.3") throw "invalid gzip data";
  assert.equal(id, "biobean5.6");
  return gunzipSync(readFileSync("../../dist/play/" + id + ".bin"));
});
assert.deepEqual(recovered, data);
assert.equal(data.axes["Lower transfer"][3], data.axes["Sleeve lift"][3]);
assert(!data.parts.some((p) => p[0] === "4107"));
await assert.rejects(
  loadBio("biobean6.3", async () => new TextEncoder().encode("<html>")),
  /Recovery failed/,
);
for (const id of ["4131", "4137", "4234", "4003"])
  assert.deepEqual(
    data.parts.find((p) => p[0] === id),
    baseData.parts.find((p) => p[0] === id),
  );
assert(
  !data.parts.some((p) => /Drum|Rise belt|Bend belt|Corner skate/.test(p[1])),
);
assert(
  Math.abs(
    Math.hypot(data.axes.Elbow[0][0] - 329, data.axes.Elbow[0][2] - 333.5) - 85,
  ) < 1e-5,
);
assert(
  Math.abs(
    Math.hypot(
      data.axes.Elbow[0][0] - 629.301985,
      data.axes.Elbow[0][2] - 153.4,
    ) - 270,
  ) < 1e-5,
);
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
      [
        "4064",
        "4100",
        "4160",
        "4141",
        "4142",
        "4143",
        "4159",
        "4058",
        "4002",
        "4056",
        "4102",
        "4066",
      ].includes(q.userData.records[0].studyId),
    ),
  ]) {
    const a = o.geometry.boundingBox.clone().expandByScalar(-0.000002);
    const inv = o.matrixWorld.clone().invert();
    for (const q of base) {
      if (o === q) continue;
      // Ignore only the intended mechanical interfaces (fasteners, race
      // seats, hex fits, belt pitch surfaces and mating guard skins).
      if (i === 0) {
        const id = Number(o.userData.records[0].studyId),
          other = Number(q.userData.records[0].studyId);
        if (
          [4064, 4100].includes(id) &&
          /Flanged bearing|Fold drive spacer|SHCS|insert|washer/.test(q.name)
        )
          continue;
        if (
          [4141, 4142, 4143, 4159, 4160].includes(id) &&
          (/Guard cover SHCS/.test(q.name) ||
            [4141, 4142, 4143, 4159, 4160].includes(other))
        )
          continue;
        if ([4066, 4102].includes(id) && [4064, 4100].includes(other)) continue;
        if (
          ([4056, 4066, 4102].includes(id) && other === 4002) ||
          (id === 4002 && [4056, 4066, 4102].includes(other))
        )
          continue;
        if (
          (id === 4058 && [4056, 4057].includes(other)) ||
          (id === 4056 && other === 4058)
        )
          continue;
      }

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
        hit.set(
          o.userData.records[0].studyId +
            " " +
            o.name +
            " / " +
            q.userData.records[0].studyId +
            " " +
            q.name,
          i,
        );
    }
  }
}
console.log("101 sampled poses, intersections", [...hit]);
assert.equal(hit.size, 0);
