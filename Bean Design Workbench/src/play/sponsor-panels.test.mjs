import assert from "node:assert/strict";
import { test } from "node:test";
import * as T from "three";
import "../crystal/stickers.js";
import "../sponsor-panels.js";
import "../sponsor-biobean.js";
import "../sponsor-dumper.js";
import "../sponsor-lowline.js";
import "../lowline/climb.js";
import fs from "node:fs";

const { layout, mark, install } = globalThis.BeanPanels;
const kits = {
  BioBean: BeanBioPanels,
  Summit: BeanLowlinePanels,
  match: BeanLowlineMatchPanels,
  Dumper: BeanDumperPanels,
};
for (const [name, panels] of Object.entries(kits)) {
  test(
    name + " carries the Onyx split, clear of holes and hardware, facing out",
    () => {
      const tiers = new Map(
        ["Platinum", "Gold", "Silver", "Bronze", "Supporter"].map((t) => [
          t,
          [],
        ]),
      );
      for (const p of panels) {
        const art = layout(p),
          used = [];
        assert.equal(art.length, 12);
        assert.deepEqual(
          new Set(art.map((a) => a.name)),
          new Set(BeanStickers.onyx(p.side).map((a) => a.name)),
        );
        for (const { x, z, w, h, name, tier } of art) {
          assert.ok(h < 0 && w * p.side < 0);
          const l = Math.min(x, x + w),
            r = Math.max(x, x + w),
            b = z + h,
            t = z;
          tiers.get(tier).push(Math.abs(w * h));
          if (p.printPlan) {
            assert.ok(-h >= 12, name + " printed height");
            const original = BeanStickers.onyx(p.side).find(
              (m) => m.name === name,
            );
            assert.ok(
              Math.abs(w / h - original.w / original.h) < 1e-6,
              name + " aspect",
            );
            for (const [u, v, R] of p.holes)
              assert.ok(
                Math.hypot(
                  Math.max(0, l - u, u - r),
                  Math.max(0, b - v, v - t),
                ) >=
                  Math.max(7, R) + 4,
                name + " hole margin",
              );
            for (const prev of used)
              assert.ok(
                Math.hypot(
                  Math.max(0, l - prev.r, prev.l - r),
                  Math.max(0, b - prev.t, prev.b - t),
                ) >= 5,
                name + " separation",
              );
          }
          assert.ok(
            BeanPanels.spaces(p).some(
              ([a, y, W, H]) =>
                l >= a - 1e-6 &&
                r <= a + W + 1e-6 &&
                b >= y - 1e-6 &&
                t <= y + H + 1e-6,
            ),
            name,
          );
          for (const [u, v, R] of p.holes || [])
            assert.ok(
              Math.hypot(Math.max(0, l - u, u - r), Math.max(0, b - v, v - t)) >
                Math.max(7, R),
              name,
            );
          for (const prev of used)
            assert.ok(
              l > prev.r || r < prev.l || b > prev.t || t < prev.b,
              name,
            );
          used.push({ l, r, b, t });
        }
        if (p.printPlan) {
          const area = BeanPanels.spaces(p).reduce(
            (s, [, , w, h]) => s + w * h,
            0,
          );
          assert.ok(
            area >= { bio: 119000, summit: 81000, legacy: 56000 }[p.printPlan],
          );
          assert.ok(
            art.reduce((s, m) => s + Math.abs(m.w * m.h), 0) >= 0.6 * area,
          );
        }
        const mesh = mark(T, p, 1),
          g = mesh.geometry,
          u = g.attributes.position,
          t = g.index.array;
        assert.equal(mesh.material.side, T.FrontSide);
        assert.ok(t.length > 300);
        for (let i = 0; i < t.length; i += 3) {
          const [a, b, c] = [t[i], t[i + 1], t[i + 2]];
          const ny =
            (u.getZ(b) - u.getZ(a)) * (u.getX(c) - u.getX(a)) -
            (u.getX(b) - u.getX(a)) * (u.getZ(c) - u.getZ(a));
          assert.ok(ny * p.side >= -1e-6, "Reversed face");
          assert.ok(
            Math.abs(u.getY(a) - (p.side > 0 ? p.to : p.from)) < 0.0001,
          );
        }
      }
      let max = Infinity;
      for (const [tier, areas] of tiers) {
        assert.ok(Math.max(...areas) < max, tier);
        max = Math.min(...areas);
      }
    },
  );
}
test("Both Summit rigs center every installed post on the four registered tube walls", () => {
  for (const p of [...BeanLowlinePanels, ...BeanLowlineMatchPanels]) {
    const root = new T.Group();
    install(T, root, p, 0.001);
    const posts = root.children.filter((o) =>
      o.name.startsWith("Hollow mount post"),
    );
    assert.equal(posts.length, 2);
    posts.forEach((post, i) => {
      const expected = new T.Box3();
      for (const { c, size } of p.hardware.slice(i * 13, i * 13 + 4))
        expected.union(
          new T.Box3().setFromCenterAndSize(
            new T.Vector3(...c),
            new T.Vector3(...size),
          ),
        );
      const actual = new T.Box3().setFromObject(post);
      for (const end of ["min", "max"])
        assert.ok(
          actual[end].multiplyScalar(1000).distanceTo(expected[end]) < 0.001,
        );
      const cg = post.userData.records[0].centerMM;
      assert.ok(
        new T.Vector3(...cg).distanceTo(expected.getCenter(new T.Vector3())) <
          0.001,
      );
    });
  }
});
test("Summit high and medium climb include installed panel mass and moments", () => {
  const model = JSON.parse(
    fs.readFileSync(
      new URL("../../dist/assets/lowline/summit-h.json", import.meta.url),
    ),
  );
  const root = new T.Group();
  for (const panel of BeanLowlinePanels) install(T, root, panel, 0.001);
  const extra = root.children
    .map((o) => o.userData.records[0])
    .map((r) => ({ kg: r.g / 1000, center: r.centerMM, id: r.studyId }));
  const parts = model.parts.concat(extra);
  const delta = LowClimb.masses(parts).kg - LowClimb.masses(model.parts).kg;
  assert.ok(Math.abs(delta - 1.435075) < 0.0001);
  for (const level of ["medium", "high"]) {
    const run = LowClimb.run({
      parts,
      level,
      ratio: 16,
      voltage: 12,
      deployment: model.deployment,
    });
    assert.ok(run.frames.length > 20);
    console.log(
      level,
      run.metrics.outcome,
      run.metrics.cadKg,
      run.metrics.success,
      run.metrics.liftIn,
    );
    assert.ok(run.metrics.success, level);
    assert.ok(Number.isFinite(run.frames.at(-1).up));
  }
});
