import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import { Match, lineup, library } from "./engine.mjs";
import { robot, cad } from "./models.mjs";
import { dockControl, climbOrigin } from "./climbing.mjs";
import { fieldVolume } from "./chase.mjs";
import { home, frameCamera } from "./cameras.mjs";
import {
  cageLanes,
  cagePose,
  bargePark,
  settleBarge,
  carpet,
  mounts,
  pipe,
} from "./reef-cage.mjs";

globalThis.fetch = async (url) =>
  new Response(
    readFileSync(new URL("../../dist/play/" + url, import.meta.url)),
  );
const V = T.Vector3;
const ids = Object.keys(library).filter((id) => library[id].game === "reef");
assert.deepEqual(ids.toSorted(), Object.keys(mounts).toSorted());
const field = await cad("reef");
const close = (a, b, why, tol = 0.00001) =>
  assert(Math.abs(a - b) < tol, why + " " + a + " / " + b);
function inspect(root, b, full) {
  const pivot = cagePose(b),
    id = b.m.id;
  root.tick(b);
  const [x, y, z] = climbOrigin(b);
  root.position.set(x, y, z + carpet);
  root.rotation.set(b.hang.roll, b.hang.pitch, b.a + (b.hang.yaw || 0), "ZYX");
  root.updateMatrixWorld(true);
  // Compare the modeled grip to the moving pipe, including chassis tilt.
  const frame = field.getObjectByName("Cage " + (b.i + 1));
  const bar = new V(
    b.s * pipe,
    -b.s * b.dock.post,
    b.dock.z - pivot.z,
  ).applyMatrix4(frame.matrixWorld);
  const grip = new V(...b.hang.grip).applyMatrix4(root.matrixWorld);
  close(grip.distanceTo(bar), 0, id + " grip");
  const col = b.body.rotation();
  close(
    Math.abs(root.quaternion.dot(new T.Quaternion(col.x, col.y, col.z, col.w))),
    1,
    id + " collider rotation",
  );
  const center = new V(0, 0, 0.134)
    .applyQuaternion(root.quaternion)
    .add(new V(x, y, z));
  close(center.distanceTo(b.body.translation()), 0, id + " collider position");
  // Test the visible triangles against the chain, not just a bumper box.
  const chain = new T.Box3(
    new V(-0.019, pivot.y - 0.019, pivot.z),
    new V(0.019, pivot.y + 0.019, 1.5),
  );
  const tri = new T.Triangle(),
    nearest = new V(),
    bounds = new T.Box3();
  let gap = Infinity,
    bottom = Infinity;
  root.traverseVisible((node) => {
    if (!node.isMesh) return;
    const p = node.geometry.attributes.position,
      idx = node.geometry.index?.array;
    assert(node.matrixWorld.elements.every(Number.isFinite), id);
    if (!full) {
      if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
      if (
        !bounds
          .copy(node.geometry.boundingBox)
          .applyMatrix4(node.matrixWorld)
          .intersectsBox(chain)
      )
        return;
    }
    for (let i = 0; i < (idx?.length ?? p.count); i += 3) {
      const { a, b, c } = tri;
      a.fromBufferAttribute(p, idx?.[i] ?? i).applyMatrix4(node.matrixWorld);
      b.fromBufferAttribute(p, idx?.[i + 1] ?? i + 1).applyMatrix4(
        node.matrixWorld,
      );
      c.fromBufferAttribute(p, idx?.[i + 2] ?? i + 2).applyMatrix4(
        node.matrixWorld,
      );
      bottom = Math.min(bottom, a.z, b.z, c.z);
      if (Math.max(a.z, b.z, c.z) >= pivot.z)
        assert(!chain.intersectsTriangle(tri), id + " intersects chain");
      if (
        full &&
        Math.max(a.z, b.z, c.z) > bar.z - 0.1 &&
        Math.min(a.z, b.z, c.z) < bar.z + 0.1
      ) {
        const d = bar.distanceTo(tri.closestPointToPoint(bar, nearest));
        if (Number.isFinite(d)) gap = Math.min(gap, d);
      }
    }
  });
  if (!full) return;
  // Two-prong grippers center between pipes. A single pipe has a 16.7 mm radius.
  assert(
    gap < (b.dock.post ? 0.02 : 0.094),
    id + " no visible gripper at contact " + gap,
  );
  if (b.lift === 1) assert(bottom > 0.02, id + " grounded " + bottom);
}
for (const id of ids) {
  const slots = lineup("reef");
  slots[0].id = id;
  const m = new Match("reef", slots),
    b = m.bots[0],
    root = await robot(b);
  field.tick(m);
  m.previewClimb(0);
  if (!b.m.climb) {
    assert.equal(id, "kit25");
    assert(!m.demo);
    m.dispose();
    continue;
  }
  assert(!dockControl(b), id + " must first align");
  let n = 0,
    twist = 0,
    maximum = 0,
    balancedAt;
  const p = mounts[id];
  while (!m.done && m.ticks < 550) {
    m.step();
    if (!b.hang?.clamped) {
      assert(!b.lift && !b.hang?.up && !b.hang?.tilt);
      if (b.hang)
        maximum = Math.max(maximum, Math.hypot(b.hang.forward, b.hang.side));
      continue;
    }
    if (b.lift > 0) assert(n >= 1, id + " latched before hoist");
    const floor =
      b.hy * Math.abs(Math.sin(b.hang.roll)) +
      b.hx * Math.abs(Math.sin(b.hang.pitch));
    assert(b.hang.up >= floor - 1e-5, id + " tips into carpet during pull");
    if (id === "daisy25" && b.lift >= 0.85 && b.lift <= 0.96) {
      close(
        b.hang.tilt,
        p.rotation,
        id + " cage balanced before vertical lift",
      );
      balancedAt ??= b.hang.up;
    }
    if (p.settle && n === 0) {
      close(
        Math.hypot(b.hang.forward, b.hang.side),
        p.travel,
        id + " final approach",
      );
      if (id === "manta")
        assert(maximum > p.travel + 0.024, "Manta backs onto the hook");
    }
    if (b.hang.settling) {
      assert.equal(b.end, b.m.climb * 6, id + " already suspended");
      twist = Math.max(twist, Math.abs(b.hang.yaw - p.yaw));
    }
    const full =
      b.lift >= [0, 0.5, 0.8, 1][n] ||
      (n === 4 && p.settle && !b.hang.settling);
    if (full || m.ticks % 4 === 0) {
      field.tick(m);
      field.updateMatrixWorld(true);
      inspect(root, b, full);
      if (full) n++;
    }
  }
  assert.equal(n, p.settle ? 5 : 4, id);
  if (p.settle) {
    assert(twist > Math.abs(p.twist) * 0.95, id + " initial swing");
    close(b.hang.yaw, p.yaw, id + " settled heading");
    close(b.hang.tilt, p.rotation, id + " final cage");
    if (id === "op25")
      assert(b.hang.tilt > Math.PI / 2, "Lightning rolls past horizontal");
    if (id === "daisy25")
      assert(
        b.hang.up > balancedAt + 0.025,
        "Miss Daisy completes vertical lift",
      );
  }
  assert.equal(b.end, b.m.climb * 6, id);
  assert.equal(m.total(0), 0, id + " preview");
  m.dispose();
}
// Rehearse all six approaches together. Start with a yaw error large
// enough to force the alignment controller, plus an off-centre bumper.
for (let start = 0; start < ids.length; start += 3) {
  const slots = lineup("reef");
  slots.forEach((q, i) => (q.id = ids[(start + (i % 3)) % ids.length]));
  const m = new Match("reef", slots);
  m.t = 136;
  m.ticks = (136 + 3) * 60;
  field.tick(m);
  field.updateMatrixWorld(true);
  for (const b of m.bots) {
    const { x, y, a, cy, seat } = b.dock;
    close(cy, -b.s * cageLanes[b.i % 3], "lane");
    const floor = new T.Box3().setFromObject(
      field.getObjectByName("Cage " + (b.i + 1)),
      true,
    ).min.z;
    close(floor, seat === 1 ? 0.765 : 0.0794, "cage staging", 0.002);
    Object.assign(b, {
      x: x + b.s * 1.45,
      y: y + b.s * 0.072,
      a: a + 1.2,
      load: 0,
      cargo: [],
      seek: null,
      goal: null,
    });
    b.body.setTranslation({ x: b.x, y: b.y, z: 0.134 }, true);
    b.body.setRotation(
      { x: 0, y: 0, z: Math.sin(b.a / 2), w: Math.cos(b.a / 2) },
      true,
    );
  }
  while (!m.done && m.ticks < 9500) m.step(0, { climb: true });
  assert(m.done);
  for (const b of m.bots) {
    assert.equal(b.end, b.m.climb * 6 || 2, b.m.id + " station " + b.i);
    if (b.m.climb) assert(b.hang.clamped && b.lift === 1);
    else assert(!b.hang && bargePark(b));
    close(b.dock.seat, b.m.climb, "assignment");
  }
  const pts = m.points.slice();
  settleBarge(m);
  assert.deepEqual(m.points, pts, "duplicate end points");
  m.dispose();
}
{
  const m = new Match("reef"),
    b = m.bots[0];
  m.previewClimb(0);
  while (b.lift < 0.6 && !m.done) m.step();
  assert(!b.end && b.hang.clamped);
  settleBarge(m);
  assert.equal(b.end, 12, "suspended at settlement");
  m.dispose();
}
// The inspection camera must remain below the truss. A stale obstacle at
// the focus previously triggered the overhead fallback right at capture.
const volume = fieldVolume(field);
for (let i = 0; i < 6; i++) {
  const slots = lineup("reef");
  slots[i].id = "manta";
  const sim = new Match("reef", slots),
    camera = new T.PerspectiveCamera(37, 1280 / 720, 0.033, 360);
  const v = {
    camera,
    el: { clientHeight: 720 },
    sim,
    seat: i,
    focus: new V(),
    mode: "Mechanism",
    volume,
  };
  camera.up.set(0, 0, 1);
  home(v);
  sim.previewClimb(i);
  while (!sim.done) {
    sim.step();
    if (sim.ticks % 16 && !sim.done) continue;
    frameCamera(v, -1, false);
    assert(camera.position.z < 1.5, "inspection camera above truss at " + i);
    const b = sim.bots[i],
      grip = new V(0, b.dock.cy, b.dock.z).project(camera);
    assert(
      Math.abs(grip.x) < 0.8 && Math.abs(grip.y) < 0.8,
      "capture out of frame at " + i,
    );
  }
  sim.dispose();
}
console.log(
  "REEFSCAPE",
  ids.length,
  "roster profiles, both alliances, physical grips, cage heights, clearance, parking, scoring and pose cameras passed",
);
