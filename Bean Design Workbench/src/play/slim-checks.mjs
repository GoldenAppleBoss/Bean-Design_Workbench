import { liner, linerLow, linerHigh } from "./bio-channel.mjs";
import { loadBio } from "./bio-load.mjs";
import assert from "node:assert/strict";
import * as T from "three";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { beanRobot } from "./bio-model.mjs";
const b = {
  bioRevision: 6.7,
  team: 0,
  mouth: 1,
  leg: 0,
  deploy: 0,
  roll: 0,
  rollerAngle: 0,
};
const root = await beanRobot(
  b,
  async (id) =>
    gunzipSync(
      readFileSync(new URL("../../dist/play/" + id + ".bin", import.meta.url)),
    ),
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
  const id = Number(o.userData.records?.[0].studyId);
  o.geometry.computeBoundingBox();
  (id >= 4601 && id <= 4687 ? added : base).push(o);
});
assert.equal(added.length, 35);
assert(
  ![...added, ...base].some((o) =>
    /^(Rise|Bend) (belt|•)|Corner skate/.test(o.name),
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
  Math.abs(center.x - 0.454) < 0.0001 &&
    Math.abs(center.z - 0.110887574) < 0.0001,
);
assert(
  Math.abs(
    Math.hypot(center.x - 0.499933134, center.z - 0.046) * 2000 + 24 * 3 - 231,
  ) < 0.1,
);
assert.equal(added.filter((o) => o.name === "Lower 24T 3M pulley").length, 2);
assert(added.some((o) => o.name === "Lower 231-3M-06 belt"));
for (const [id, travel] of [
  [4623, 72],
  ...[4624, 4625, 4626].map((id) => [id, -2 * Math.PI * 23.199]),
  [4627, -2 * Math.PI * 23.199],
  [4629, -2 * Math.PI * 23.199],
]) {
  const rec = added.find((o) => +o.userData.records?.[0].studyId === id)
    .userData.records[0];
  assert.equal(rec.bioDrive, "rollerAngle");
  assert(Math.abs(rec.advance * 2000 * Math.PI - travel) < 1e-6);
}
const baseData = JSON.parse(
  gunzipSync(readFileSync("../../dist/play/biobean5.6.bin")),
);
const data = JSON.parse(
  gunzipSync(readFileSync("../../dist/play/biobean6.7.bin")),
);
const recovered = await loadBio("biobean6.7", async (id) => {
  if (id === "biobean6.7") throw "invalid gzip data";
  assert.equal(id, "biobean5.6");
  return gunzipSync(
    readFileSync(new URL("../../dist/play/" + id + ".bin", import.meta.url)),
  );
});
assert.deepEqual(recovered, data);
assert.equal(data.axes["Lower transfer"][3], data.axes["Sleeve lift"][3]);
assert(!data.parts.some((p) => p[0] === "4107"));
await assert.rejects(
  loadBio("biobean6.7", async () => new TextEncoder().encode("<html>")),
  /Recovery failed/,
);
const byId = (id) => base.find((o) => o.userData.records?.[0].studyId === id);
const bounds = (o) => new T.Box3().setFromObject(o, true);
const near = (a, b) =>
  assert(Math.abs(a - b) < 0.000012, `${a} does not match ${b}`);
const receiverGuides = ["4131", "4137"];
for (const [j, id] of receiverGuides.entries()) {
  const side = j ? 1 : -1,
    plate = byId(id),
    web = byId(j ? "5085" : "5029");
  // Each brass envelope shares its exact nominal cylinder with the bore.
  // Check the paired radii, centers and seating depths independently of
  // triangle phasing before excluding just this pair from the mesh sweep.
  for (const [i, [x, z]] of [
    [0.507, 0.145],
    [0.443, 0.217],
    [0.474, 0.247],
  ].entries()) {
    const id = String((j ? 4138 : 4132) + i),
      insert = byId(id);
    const b = bounds(insert);
    near((b.min.x + b.max.x) / 2, x);
    near((b.min.z + b.max.z) / 2, z);
    near(b.max.y - b.min.y, 0.008);
    const point = new T.Vector3();
    for (const o of [insert, plate]) {
      const pos = o.geometry.attributes.position;
      const ends = [0, 0];
      for (let k = 0; k < pos.count; k++) {
        point.fromBufferAttribute(pos, k).applyMatrix4(o.matrixWorld);
        const r = Math.hypot(point.x - x, point.z - z);
        if (o === insert) assert(r <= 0.003187);
        if (Math.abs(r - 0.003175) > 0.000012) continue;
        for (const [n, y] of [
          o === insert ? 0.1994125 : 0.153,
          0.2074125,
        ].entries())
          if (Math.abs(point.y * side - y) < 0.000012) ends[n]++;
      }
      assert(
        ends.every((count) => count >= 8),
        o.name + " bore at " + x + " " + ends,
      );
    }
  }
  const box = bounds(plate);
  near(box.min.x, liner.end);
  near(box.max.x, liner.tip);
  near(bounds(web).max.x, liner.web);
  near(j ? bounds(web).min.y : -bounds(web).max.y, liner.webHalf);
  near(box.min.x - bounds(web).max.x, 0.003);
  assert(box.max.x <= 0.554 && box.min.x <= 0.356);
  assert(Math.max(Math.abs(box.min.y), Math.abs(box.max.y)) <= 0.20742);
  // Shoot from the center of the intake at the actual inner face.
  const cast = new T.Raycaster(new T.Vector3(), new T.Vector3(0, side, 0));
  const sample = (o, x, z) => {
    cast.ray.origin.set(x, 0, z);
    return cast.intersectObject(o, false)[0]?.distance;
  };
  for (const x of [0.322, 0.325, 0.34, 0.35])
    near(sample(web, x, 0.245), liner.webHalf);
  for (const x of [
    0.356, 0.376, 0.395, 0.426, 0.44, 0.465, 0.49, 0.507, 0.515, 0.53, 0.55,
    0.552,
  ]) {
    const y =
      liner.half +
      Math.max(0, (x - liner.knee) / (liner.tip - liner.knee)) *
        (liner.open - liner.half);
    const low = linerLow(x),
      high = linerHigh(x);
    near(sample(plate, x, low + 0.0005), y);
    near(sample(plate, x, high - 0.0005), y);
    assert.equal(sample(plate, x, low - 0.0005), undefined);
    assert.equal(sample(plate, x, high + 0.0005), undefined);
  }
  assert(sample(plate, 0.53, 0.15) > 0.169);
  assert.equal(sample(plate, 0.56, 0.12), undefined);
}
for (const id of ["4234", "4003"])
  assert.deepEqual(
    data.parts.find((p) => p[0] === id),
    baseData.parts.find((p) => p[0] === id),
  );
assert(
  !data.parts.some((p) => /Drum|Rise belt|Bend belt|Corner skate/.test(p[1])),
);
assert(
  Math.abs(
    Math.hypot(data.axes.Elbow[0][0] - 329, data.axes.Elbow[0][2] - 333.5) -
      185,
  ) < 1e-5,
);
assert(
  Math.abs(
    Math.hypot(
      data.axes.Elbow[0][0] - 629.301985,
      data.axes.Elbow[0][2] - 153.4,
    ) - 210,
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
  if (i === 80) {
    const rail = base.find((o) => o.userData.records?.[0].studyId === "1004");
    const edge = new T.Box3().setFromObject(rail, true).max.x;
    assert(Math.abs(edge - 0.3556) < 1e-5);
    for (const o of [...base, ...added]) {
      if (o.userData.records?.[0].link !== "Lift") continue;
      const { min, max } = new T.Box3().setFromObject(o, true);
      assert(
        Math.max(max.x, -min.x, max.y, -min.y) <= edge - 0.002,
        o.name + " exceeds stow envelope",
      );
    }
  }
  for (const o of [
    ...added,
    ...base.filter((q) =>
      [
        ...receiverGuides,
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
      ].includes(q.userData.records?.[0].studyId),
    ),
  ]) {
    const a = o.geometry.boundingBox.clone().expandByScalar(-0.000002);
    const inv = o.matrixWorld.clone().invert();
    for (const q of base) {
      if (o === q) continue;
      // Ignore only the intended mechanical interfaces (fasteners, race
      // seats, hex fits, belt pitch surfaces and mating guard skins).
      if (i === 0) {
        const id = Number(o.userData.records?.[0].studyId),
          other = Number(q.userData.records?.[0].studyId);
        if (
          (id === 4131 || id === 4137) &&
          other > id &&
          other <= id + 3 &&
          q.name === "Liner 10-32 insert"
        )
          continue;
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

      if (i && q.userData.records?.[0].link === "Lift") continue;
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
          o.userData.records?.[0].studyId +
            " " +
            o.name +
            " / " +
            q.userData.records?.[0].studyId +
            " " +
            q.name,
          i,
        );
    }
  }
}
console.log("101 sampled poses, intersections", [...hit]);
assert.equal(hit.size, 0);
