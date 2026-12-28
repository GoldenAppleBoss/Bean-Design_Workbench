import assert from "node:assert/strict";
import * as T from "three";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { beanRobot } from "./bio-model.mjs";
// Historical v5.4 replacement leaf envelope.
const wing = { half: 0.285, bottom: 0.046, top: 0.109 },
  tipFor = (s) => (s < 0 ? 0.749 : 0.765);
const liner = { tip: 0.615, open: 0.202 };
const b = {
  bioRevision: 5.4,
  team: 0,
  mouth: 1,
  leg: 0,
  deploy: 0,
  roll: 0,
  roller: 0,
};
const root = await beanRobot(
  b,
  async (id) => gunzipSync(readFileSync("../../dist/play/" + id + ".bin")),
  new T.MeshStandardMaterial(),
  [0xff0000],
  true,
);
const guides = [];
root.traverse((o) => {
  if (o.name === "Slapdown centering leaf") guides.push(o);
});
assert.equal(guides.length, 2);
for (const o of guides) {
  const box = new T.Box3().setFromObject(o, true);
  assert(Math.abs(box.max.x - (box.min.y < 0 ? 0.753261 : 0.769643)) < 0.00003);
  assert(Math.max(-box.min.y, box.max.y) < 0.303);
}
const lift = root.getObjectByName("Pickup").children[0],
  tri = new T.Triangle(),
  bounds = new T.Box3(),
  hits = new Map();
for (let i = 0; i <= 100; i++) {
  b.mouth = Math.max(0, 1 - i / 80);
  b.deploy = Math.max(0, (i - 80) / 20);
  root.tick(b);
  root.updateMatrixWorld(true);
  for (const s of [-1, 1]) {
    const dx = tipFor(s) - liner.tip,
      dy = wing.half - liner.open;
    // Enclose the reliefs and 9 mm rolled return in a conservative sheared box.
    const inv = new T.Matrix4()
      .set(
        1,
        0,
        0,
        liner.tip,
        (s * dy) / dx,
        1,
        0,
        s * liner.open,
        0,
        0,
        1,
        0,
        0,
        0,
        0,
        1,
      )
      .premultiply(lift.matrixWorld)
      .invert();
    const box = new T.Box3(
      new T.Vector3(0.00001, Math.min(0, s * 0.022), wing.bottom),
      new T.Vector3(dx + 0.005, Math.max(0, s * 0.022), wing.top),
    );
    root.traverse((o) => {
      if (!o.isMesh || guides.includes(o)) return;
      const g = o.geometry;
      if (!g.boundingBox) g.computeBoundingBox();
      const mat = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld);
      if (!bounds.copy(g.boundingBox).applyMatrix4(mat).intersectsBox(box))
        return;
      const ix = g.index.array,
        v = g.attributes.position;
      for (let j = 0; j < ix.length; j += 3) {
        tri.a.fromBufferAttribute(v, ix[j]).applyMatrix4(mat);
        tri.b.fromBufferAttribute(v, ix[j + 1]).applyMatrix4(mat);
        tri.c.fromBufferAttribute(v, ix[j + 2]).applyMatrix4(mat);
        if (box.intersectsTriangle(tri)) {
          const key = s + " " + o.name;
          if (!hits.has(key))
            hits.set(key, [i, i, tri.a.toArray().map((x) => x.toFixed(3))]);
          hits.get(key)[1] = i;
          break;
        }
      }
    });
  }
}
assert.equal(hits.size, 0, JSON.stringify([...hits]));
console.log(
  "Both STEP guide extensions clear surrounding meshes through 81 intake and 20 pitch samples",
);
