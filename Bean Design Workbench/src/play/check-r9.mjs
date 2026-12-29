import { gunzipSync } from "node:zlib";
import * as T from "three";
import "./cavern-view.mjs";
import { onyxPreview } from "./cavern-view.mjs";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import motion from "../crystal/motion.js";
const asset = (path) =>
  readFileSync(new URL("../../dist" + path, import.meta.url));
globalThis.fetch = async (url) => new Response(asset(url.split("?")[0]));
assert.equal(motion.sample("summit", motion.length.summit).deploy, 0);
assert.equal(motion.sample("summit", 10).deploy * 2.43, 0.92);
assert.equal(motion.sample("summit", 10).tray, 0.92);
for (const mode of ["low", "high", "slot", "gem", "jewel", "linkage", "grip"]) {
  const home = motion.sample("cad", 0).sx;
  let travel = 0;
  for (let i = 0; i <= 200; i++) {
    const q = motion.sample(mode, (motion.length[mode] * i) / 200);
    assert.equal(q.deploy, 0, mode);
    travel = Math.max(travel, q.sx - home);
  }
  assert(travel > 12, mode + " did not move the carriage");
}
for (const inspect of [false, true]) {
  const b = { team: 0, m: { id: "strata" }, rollerDown: 0, roll: 0 };
  const root = await onyxPreview(b, [0xf13f45, 0x2345af], inspect);
  let count = 0;
  root.traverse((o) => {
    if (o.isMesh) {
      count += o.userData.records.length;
      assert(o.geometry.attributes.position.count > 0);
      if (inspect)
        assert(
          o.userData.records.at(-1).start <
            o.geometry.attributes.position.array.length,
        );
    }
  });
  assert.equal(count, 3697);
  // A stale bundled guard can reject both models even when the source rig passes.
  const bundle = asset("/play/play.js").toString();
  const guard = bundle.match(
    /\.items\.length!==([0-9]+)\)throw Error\(["']Onyx assembly incomplete/,
  );
  assert.equal(
    Number(guard?.[1]),
    count,
    "Rebuild the deployed Playground rig with the installed Onyx count",
  );
  const rig = root.children[0],
    arm = rig.getObjectByName("Arm");
  checkAssembly21(rig, root, b);
  // Each assembly owns independent moving geometry. Exercise the index loop
  // through an arbitrary non-integer number of pitches and back to its datum.
  const data = await globalThis.BeanR9.load(
    "/assets/robots/onyx-r9.bin?v=27jaw",
  );
  // Both passive wrist loops must advance relative to the arm, then return.
  const sampleLinks = () =>
    data.armLoop.rows.map((row) => {
      let point;
      rig.traverse((o) => {
        const rec = o.userData.records?.find((x) => x.id === row[0]);
        if (rec)
          point = o.geometry.attributes.position.array.slice(
            inspect ? rec.start : rec.base * 3,
            (inspect ? rec.start : rec.base * 3) + 3,
          );
      });
      assert.equal(row.length, 90);
      assert.equal(point?.length, 3);
      return point;
    });
  const startLinks = sampleLinks();
  rig.updatePose({ ...data.home, a: data.home.a + 0.15 });
  for (const [i, p] of sampleLinks().entries())
    assert(Math.hypot(...p.map((v, j) => v - startLinks[i][j])) > 0.05);
  rig.updatePose(data.home);
  for (const [i, p] of sampleLinks().entries())
    assert(Math.hypot(...p.map((v, j) => v - startLinks[i][j])) < 1e-5);
  for (const x of data.items)
    assert(data.contact21[x[3]]?.length > 0, x[0] + " missing contact shape");
  let beltMesh;
  rig.traverse((o) => {
    if (o.userData.records?.[0]?.id === "R0020") beltMesh = o;
  });
  assert(beltMesh);
  const positions = beltMesh.geometry.attributes.position.array;
  const start = positions.slice(0, 3);
  rig.updatePose({ ...data.home, belt: 1.3 });
  assert(Math.hypot(...start.map((x, i) => x - positions[i])) > 0.05);
  rig.updatePose(data.home);
  assert(Math.hypot(...start.map((x, i) => x - positions[i])) < 1e-5);
  // Hold a ring tangent to the center wheel with 0.10 in interference.
  // Confirm contact affects the correct mesh and clears on unloading.
  const wheelRow = rig.getObjectByName("Roll0");
  const tread = wheelRow.children.find((m) =>
    m.userData.records?.some((r) => r.id === "DR-SKIN-0"),
  );
  assert(tread);
  const unloaded = tread.geometry.attributes.position.array.slice();
  rig.updateMatrixWorld(true);
  const ctr = new T.Vector3(...data.links.Roll0.center)
    .applyMatrix4(wheelRow.matrixWorld)
    .applyMatrix4(new T.Matrix4().copy(rig.matrixWorld).invert());
  rig.updatePose({
    ...data.home,
    ring: [ctr.x - 4.5, ctr.y, ctr.z + 1.9],
    angle: 0,
  });
  assert(
    tread.geometry.attributes.position.array.some(
      (x, i) => Math.abs(x - unloaded[i]) > 0.02,
    ),
  );
  rig.updatePose(data.home);
  assert.deepEqual(tread.geometry.attributes.position.array, unloaded);
  const observer = globalThis.BeanR9.matchChains26();
  observer(data.home, 0);
  const state = observer({ ...data.home, belt: 0.05 }, 1);
  assert(Math.abs(state.chain26.index[0]) > 0);
  assert.equal(state.chain26.index[5], 0);
  let changed = false;
  for (const key of [
    "intake",
    "gem",
    "climb",
    "summit",
    "high",
    "handoff",
    "low",
  ])
    for (let i = 0; i <= 20; i++) {
      rig.updatePose(motion.sample(key, (motion.length[key] * i) / 20));
      root.updateMatrixWorld(true);
      root.traverse((o) =>
        assert(o.matrixWorld.elements.every(Number.isFinite)),
      );
      if (Math.abs(arm.matrix.elements[0] - 1) > 0.001) changed = true;
    }
  assert(changed);
  for (const mode of ["low", "high", "slot"]) {
    root.tick({ ...b, job: { mode, t: 0.25, target: {} } });
    assert.equal(root.pose.deploy, 0);
    root.tick({ ...b, job: { mode, t: 1, target: {} } });
    assert.equal(root.pose.deploy, 0);
  }
  console.log(
    inspect,
    count,
    new T.Box3().setFromObject(root).getSize(new T.Vector3()),
  );
}

function checkAssembly21(rig, root, b) {
  const data = JSON.parse(gunzipSync(asset("/assets/robots/onyx-r9.bin"))),
    placements = JSON.parse(asset("/step/onyx-stowed.json"));
  rig.updatePose(data.home);
  root.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(rig.matrixWorld).invert();
  const changed = new Map(placements.map(([idx, p, a]) => [idx, [p, a]]));
  let worst = 0,
    margin = Infinity;
  for (const [i, [id, , link, , , p, a]] of data.items.entries()) {
    const frame = new T.Matrix4().multiplyMatrices(
      inv,
      rig.getObjectByName(link).matrixWorld,
    );
    const compose = (p, a) =>
      new T.Matrix4()
        .makeRotationFromEuler(new T.Euler(...a, "ZYX"))
        .setPosition(...p);
    const actual = frame.multiply(compose(p, a)),
      step = compose(...(changed.get(i) || [p, a]));
    if (id.startsWith("DR-")) {
      const [xyz] = data.mesh[data.items[i][3]],
        v = new T.Vector3();
      for (let j = 0; j < xyz.length; j += 3) {
        v.fromArray(xyz, j).multiplyScalar(0.001).applyMatrix4(actual);
        margin = Math.min(margin, v.x + 13, 18.1 - v.x, 14.25 - Math.abs(v.y));
        assert(margin >= 0, "Stowed intake outside frame perimeter at " + id);
      }
    }
    const delta = Math.max(
      ...actual.elements.map((v, j) => Math.abs(v - step.elements[j])),
    );
    assert(delta < 1e-6, "Stowed STEP mismatch " + id + " " + delta);
    worst = Math.max(delta, worst);
  }
  assert(Number.isFinite(margin));
  console.log("Intake frame clearance (in)", margin);
  // Check the physical end stop using the rig's actual rotation and both
  // detailed machined lands. The native STEP check verifies the bearing area.
  rig.updatePose({ ...data.home, deploy: 1 });
  root.updateMatrixWorld(true);
  const deployed = new T.Matrix4().multiplyMatrices(
    inv,
    rig.getObjectByName("Tray").matrixWorld,
  );
  for (const id of ["DR-LINKL-0", "DR-LINKR-0"]) {
    const row = data.items.find((r) => r[0] === id);
    const [verts] = data.mesh[row[3]];
    const v = new T.Vector3();
    let count = 0;
    for (let j = 0; j < verts.length; j += 3) {
      v.fromArray(verts, j).multiplyScalar(0.001).applyMatrix4(deployed);
      if (v.x >= -15.690001 && v.x <= -13.25) {
        assert(v.z >= 6.62 - 1e-6, id + " cuts into bumper hem");
        if (Math.abs(v.z - 6.62) < 1e-6) count++;
      }
    }
    assert(count >= 4, id + " does not seat on the bumper");
  }
  rig.updatePose(data.home);
  root.updateMatrixWorld(true);
  const wheel = rig.getObjectByName("Wheel0"),
    steer = rig.getObjectByName("Steer0");
  root.tick({ ...b, x: 0, y: 0, a: 0 });
  root.tick({ ...b, x: 0.0508, y: 0, a: 0 });
  assert(
    Math.abs(wheel.matrix.elements[0] - Math.cos(1)) < 1e-6,
    "One radian of forward travel",
  );
  root.tick({ ...b, x: 0.0508, y: 0.05, a: 0 });
  assert(Math.abs(steer.matrix.elements[0]) < 1e-6, "Swerve lateral direction");
  console.log(
    "Checked stowed CAD and STEP transforms, swerve travel and steering",
    { worst },
  );
}
