import "../cad-finish.js";
import "../crystal/stickers.js";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { preferenceKey } from "./preferences.mjs";
import assert from "node:assert/strict";
import * as T from "three";
const { apply, swap, arcs } = globalThis.BeanFinish;

// Standalone CAD and field viewers read the same browser key. Exercise the
// real Three.js mesh and shader hooks without requiring a GPU for the test.
function viewer(storage) {
  const ctx = { window: { localStorage: storage } };
  runInNewContext(readFileSync(new URL("../cad-finish.js", import.meta.url), "utf8"), ctx);
  return ctx.BeanFinish;
}
const stock = () => new T.Mesh(
  new T.CylinderGeometry(0.5, 0.5, 0.35, 20),
  new T.MeshStandardMaterial(),
);
function checkFinish(finish, active) {
  const mesh = stock(), g = mesh.geometry, key = mesh.material.customProgramCacheKey();
  finish.apply(mesh);
  finish.swap(mesh, () => {
    assert.equal(mesh.geometry.index.count > g.index.count, active);
    if (!active) assert.equal(mesh.geometry, g);
  });
  const shader = {
    uniforms: {}, vertexShader: "#include <defaultnormal_vertex>",
    fragmentShader: "#include <opaque_fragment>",
  };
  mesh.material.onBeforeCompile(shader);
  assert.equal(shader.fragmentShader.includes("stockCAD"), active);
  assert.equal(mesh.material.customProgramCacheKey() !== key, active);
  assert.equal(mesh.geometry, g);
}
test("basic mode skips subdivision, material injection and the arena depth pass", () => {
  let advanced = false, reads = 0;
  const finish = viewer({ getItem(key) {
    reads++;
    return key === preferenceKey ? JSON.stringify({ advanced, graphics: "ultra" }) : null;
  }});
  checkFinish(finish, false);
  const mesh = stock(), g = mesh.geometry;
  assert.equal(finish.arcs(g.attributes.position.array, g.index.array), undefined);
  const calls = reads;
  let frames = 0;
  const renderer = {
    isWebGLRenderer: true, capabilities: { isWebGL2: true },
    render(s) { assert.equal(s, mesh); frames++; },
  };
  finish.draw(T, renderer, mesh, {}, true, [{ body: mesh }]);
  assert.equal(frames, 1);
  assert.equal(reads, calls, "no storage access on frame updates");
  // Opening a different model in the already imported joint editor.
  advanced = true;
  checkFinish(finish, true);
  advanced = false;
  checkFinish(finish, false);
});
test("missing, invalid and blocked preference storage preserve existing CAD detail", () => {
  for (const raw of [null, "broken", '{"advanced":"false"}', '{"advanced":true}']) {
    checkFinish(viewer({ getItem: () => raw }), true);
  }
  checkFinish(viewer({ getItem() { throw Error("denied"); } }), true);
});

test("round stock gains real radius samples while preserving cap seams and material attributes", () => {
  for (const indexed of [true, false]) {
    const tube = new T.CylinderGeometry(0.5, 0.5, 0.35, 20);
    const g = indexed ? tube : tube.toNonIndexed(),
      mat = new T.MeshStandardMaterial();
    const mesh = new T.Mesh(g, mat),
      source = g.attributes.position.array.slice();
    const count = g.index?.count || source.length / 3;
    apply(mesh);
    swap(mesh, () => {
      const dg = mesh.geometry,
        attr = dg.attributes.position;
      assert.ok(dg.index.count >= count * 8);
      assert.equal(attr.count, dg.attributes.uv.count);
      // Six angular stations per original facet, shared at the cap seams.
      const stations = new Set();
      for (let i = 0; i < attr.count; i++)
        if (Math.hypot(attr.getX(i), attr.getZ(i)) > 0.1)
          stations.add(
            [attr.getX(i), attr.getZ(i)]
              .map((v) => Math.round(v * 1e5))
              .join("/"),
          );
      assert.equal(stations.size, 120);
      const edges = new Map();
      const point = (i) =>
        [attr.getX(i), attr.getY(i), attr.getZ(i)]
          .map((x) => Math.round(x * 1e6))
          .join("/");
      for (let i = 0; i < dg.index.count; i++) {
        const a = point(dg.index.getX(i)),
          b = point(dg.index.getX(i % 3 === 2 ? i - 2 : i + 1));
        assert.notEqual(a, b);
        const key = [a, b].sort().join(":");
        edges.set(key, (edges.get(key) || 0) + 1);
      }
      for (const n of edges.values())
        assert.equal(n, 2, "open or nonmanifold edge");
      for (let i = source.length / 3; i < attr.count; i++)
        assert.ok(
          Math.abs(Math.hypot(attr.getX(i), attr.getZ(i)) - 0.5) < 1e-6,
        );
    });
    assert.equal(mesh.geometry, g);
    assert.deepEqual(g.attributes.position.array, source);
    assert.throws(() =>
      swap(mesh, () => {
        throw Error("draw failed");
      }),
    );
    assert.equal(mesh.geometry, g);
    g.attributes.position.needsUpdate = true;
    swap(mesh, () =>
      assert.equal(mesh.geometry, g, "deforming mesh must stay live"),
    );
  }
});
test("machined hard edges and planar surfaces are left alone", () => {
  const box = new T.BoxGeometry(0.4, 0.4, 0.2);
  assert.equal(arcs(box.attributes.position.array, box.index.array), undefined);
});
test("Onyx splits unique sponsor credits and tier sizes evenly between readable panels", () => {
  const names = new Set(),
    tiers = new Map(
      ["Platinum", "Gold", "Silver", "Bronze", "Supporter"].map((t) => [
        t,
        { balance: 0, areas: [] },
      ]),
    );
  for (const side of [-1, 1]) {
    const art = globalThis.BeanStickers.onyx(side);
    assert.equal(art.length, 12);
    const boxes = [];
    for (const { x, z, w, h, tier, name, paths } of art) {
      assert.ok(!names.has(name), "Duplicate credit " + name);
      names.add(name);
      const group = tiers.get(tier);
      group.balance += side;
      group.areas.push(Math.abs(w * h));
      assert.equal(Math.sign(w), -side);
      assert.ok(h < 0 && paths.length > 0, name);
      const x0 = Math.min(x, x + w),
        x1 = Math.max(x, x + w),
        z0 = z + h,
        z1 = z;
      assert.ok(x0 > -12.96 && x1 < 18.03 && z0 > 6.76 && z1 < 26.35, name);
      const roof =
        x0 < -10.8
          ? 14.2 + ((x0 + 12.96) * 1.37) / 2.16
          : 15.57 + ((x0 + 10.8) * 10.78) / 27.05;
      assert.ok(z1 < roof, name);
      for (const [px, pz] of [
        [-10, 7.32],
        [-12.48, 11.7],
        [17.46, 8.51],
        [-6.1, 16.72],
        [5.9, 21.51],
        [17.46, 25.01],
      ]) {
        assert.ok(
          Math.hypot(
            Math.max(x0 - px, px - x1, 0),
            Math.max(z0 - pz, pz - z1, 0),
          ) > 0.24,
          name,
        );
      }
      for (const b of boxes) {
        assert.ok(
          x0 >= b.x1 || x1 <= b.x0 || z0 >= b.z1 || z1 <= b.z0,
          name + " overlaps " + b.name,
        );
      }
      boxes.push({ x0, x1, z0, z1, name });
    }
  }
  assert.deepEqual(
    names,
    new Set(globalThis.BeanStickers.marks.map((m) => m.name)),
  );
  for (const donor of [
    "Christie & Keith Trawick",
    "Brenda Sarratt",
    "Avery Banks",
  ])
    assert.ok(names.has(donor), donor);
  let previous = Infinity;
  for (const [tier, { balance, areas }] of tiers) {
    assert.ok(Math.abs(balance) <= 1, "Uneven split for " + tier);
    assert.ok(
      areas.length && Math.max(...areas) < previous,
      "Sticker size for " + tier,
    );
    previous = Math.min(...areas);
  }
});
