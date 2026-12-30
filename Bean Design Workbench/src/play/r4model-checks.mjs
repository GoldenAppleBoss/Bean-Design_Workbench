// Run beside r4model.mjs or pass source and asset directories on the command line.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { gunzipSync } from "node:zlib";
const here = path.dirname(fileURLToPath(import.meta.url));
const play = path.resolve(process.argv[2] || here);
const assets = path.resolve(
  process.argv[3] || path.resolve(play, "../../dist/play/bioturret-r4"),
);
const load = (id) => import(pathToFileURL(path.resolve(play, id)));
const T = createRequire(path.join(play, "r4model.mjs"))("three");
await load("../crystal/stickers.js");
await load("../sponsor-panels.js");
const { r4Robot, r4HeldSeeds } = await load("r4model.mjs");
const { mount, parkYaw } = await load("r4/launcher.mjs");
const { createPickup } = await load("r4pickup.mjs");
const take = (file) => gunzipSync(fs.readFileSync(file));
const bin = (id) =>
  take(
    id === "bioturret-r4/match" && process.argv[4]
      ? process.argv[4]
      : path.join(assets, path.basename(id) + ".bin"),
  );
const { sin, cos, PI } = Math;
const b = {
  x: 0,
  y: 0,
  a: 0,
  vx: 0,
  vy: 0,
  omega: 0,
  mouth: 1,
  leg: 0,
  trackTravel: 0,
  team: 1,
  m: { id: "bioturret-r4" },
};
const h = mount(b),
  pickup = createPickup();
b.r4 = { h, pickup };
const model = (inspect) =>
  r4Robot(
    b,
    bin,
    new T.MeshStandardMaterial({ side: T.DoubleSide }),
    null,
    inspect,
  );
const live = await model(false),
  cad = await model(true);
function count(r) {
  let n = 0;
  r.traverse((m) => {
    if (m.isMesh) n++;
  });
  return n;
}
const close = (a, b, tol = 0.000001) =>
  assert(Math.abs(a - b) < tol, a + " vs " + b);
const center = (group, key) =>
  new T.Box3()
    .setFromObject(group.getObjectByName(key))
    .getCenter(new T.Vector3());
const ids = new Map();
cad.traverse((m) => {
  for (const rec of m.userData.records || []) ids.set(rec.studyId, m);
});
assert.equal(ids.size, 2472);
assert.equal(cad.userData.bio.occurrences, 2472);
assert.equal(live.userData.bio.occurrences, 2472);
assert.equal(live.userData.bio.triangles, 269727);
assert.equal(cad.userData.bio.triangles, 2496955);
assert(count(live) < 130);
close(live.userData.bio.dryKg, 50.634191915);
close(live.userData.bio.estimatedDryKg, 52.022191915);
const tick = () => {
  for (const model of [cad, live]) {
    model.tick(b);
    model.updateMatrixWorld(true);
    model.traverse((m) => {
      assert(m.matrixWorld.elements.every(Number.isFinite), m.name);
    });
  }
};
tick();
for (const [id, m] of ids) {
  // At park with the intake out all native part coordinates must be unchanged.
  const expected = new T.Matrix4();
  for (let j = 0; j < 16; j++)
    close(m.matrixWorld.elements[j], expected.elements[j]);
}
const face = center(cad, "Tip 1 Face"),
  arm = center(cad, "N nose sleeve");
close(face.y, 0.14675, 0.0005);
const spin = cad.getObjectByName("Upper12 Stealth 50A");
const port = cad.getObjectByName("Port turn 35A compliant wheel");
const balance = cad.getObjectByName("Port turn balance ring");
const land = cad.getObjectByName("Port turn sill");
const jaw = cad.getObjectByName("Tip 1 Face");
const base = cad.getObjectByName("L saddle");
// The paired 90:15 trains have distinct shaft axes. Check the full
// world-space rigid transforms, not just a shared animation group name.
for (const side of [-1, 1]) {
  const prefix = (side < 0 ? "Port" : "Starboard") + " turn ";
  const motor = h.s.M[side < 0 ? 2 : 3];
  const servoAxis = new T.Vector3(
    Math.cos((9 * PI) / 180),
    0,
    -Math.sin((9 * PI) / 180),
  );
  const worldUp = new T.Vector3(0, 0, 1);
  const toPark = (v) => v.applyAxisAngle(worldUp, PI + parkYaw);
  const output = toPark(new T.Vector3(43, side * 103, 492)).add(
    new T.Vector3(-194, 0, 0),
  );
  const normal = toPark(servoAxis);
  const offset = new T.Vector3(
    -Math.sqrt(39.375 ** 2 - 13.25 ** 2),
    side * 13.25,
    0,
  );
  offset.applyAxisAngle(new T.Vector3(0, 1, 0), (99 * PI) / 180);
  const input = output.clone().add(toPark(offset));
  close(output.distanceTo(input), 39.375);
  close(normal.dot(output.clone().sub(input)), 0);
  const rigid = (origin, angle) =>
    new T.Matrix4()
      .makeTranslation(origin.x / 1000, origin.y / 1000, origin.z / 1000)
      .multiply(new T.Matrix4().makeRotationAxis(normal, angle))
      .multiply(
        new T.Matrix4().makeTranslation(
          -origin.x / 1000,
          -origin.y / 1000,
          -origin.z / 1000,
        ),
      );
  const check = (labels, matrix) => {
    for (const label of labels) {
      const m = cad.getObjectByName(prefix + label);
      assert(m, "Missing mounted drive item " + prefix + label);
      m.updateWorldMatrix(true, false);
      matrix.elements.forEach((x, j) =>
        close(x, m.matrixWorld.elements[j], 1e-8),
      );
    }
  };
  for (const q of [0.175, -1.4, 4.5, 7.5]) {
    motor.angle = q;
    cad.tick(b);
    const follower = rigid(output, -side * q);
    const drive = rigid(input, (side * q) / 6);
    check(
      [
        "15T output",
        "output axle",
        "35A compliant wheel",
        "balance ring",
        "inner spacer",
        "outboard spacer",
        "pinion washer",
        "flywheel screw",
        "pinion screw",
      ],
      follower,
    );
    check(["90T input", "stepped hub", "gear washer", "spline screw"], drive);
    check(
      [
        "sill",
        "REV UltraSpeed",
        "servo carrier",
        "motor rail",
        "flanged bearing",
        "column 1",
        "column 3",
        "outboard bearing",
        "outboard rail",
      ],
      new T.Matrix4(),
    );
  }
  motor.angle = 0;
  cad.tick(b);
}

const topPoint = center(cad, "Upper12 Stealth 50A");
for (let i = -180; i <= 180; i++) {
  h.head.q = (i * PI) / 180;
  h.grip.q = (-i * PI) / 360;
  h.s.open = 0.1365 + 0.0095 * cos(h.head.q);
  h.s.motors[0].angle = 0.64;
  h.s.M[2].angle = 0.415;
  pickup.turnAngle = i / 17;
  live.tick(b);
  cad.tick(b);
  for (const m of [spin, jaw, port, balance, land, base])
    m.updateWorldMatrix(true, false);
  assert(port.matrixWorld.equals(balance.matrixWorld));
  assert(!port.matrixWorld.equals(land.matrixWorld));
  close(base.matrixWorld.elements[12], 0);
  const diff = h.head.q - parkYaw;
  const top = topPoint.clone().applyMatrix4(spin.matrixWorld);
  close(
    top.x,
    -0.194 + cos(diff) * (topPoint.x + 0.194) - sin(diff) * topPoint.y,
    0.00015,
  );
  close(
    top.y,
    sin(diff) * (topPoint.x + 0.194) + cos(diff) * topPoint.y,
    0.00015,
  );
  const p = face.clone().applyMatrix4(jaw.matrixWorld);
  close(
    p.y,
    cos(h.grip.q) * (face.y + h.s.open - 0.146) +
      sin(h.grip.q) * (face.x + 0.194),
  );
  close(
    p.x,
    -0.194 +
      cos(h.grip.q) * (face.x + 0.194) -
      sin(h.grip.q) * (face.y + h.s.open - 0.146),
  );
  close(
    p.z,
    face.z +
      0.001 *
        (Math.sqrt(625 - 9.5 ** 2) -
          Math.sqrt(625 - (1000 * h.s.open - 136.5) ** 2)),
  );
}
h.s.open = 0.146;
h.grip.q = 0;
h.head.q = parkYaw;
b.mouth = 0;
tick();
const stow = center(cad, "N nose sleeve");
const angle = (-101.5 * PI) / 180;
close(
  stow.x,
  0.20744 +
    cos(angle) * (arm.x - 0.20744) +
    sin(angle) * (arm.z - 0.22382675102667),
  0.0002,
);
for (const q of ["R", "L"]) {
  const m = cad.getObjectByName("BioTurret sponsor graphics " + q);
  const sheet = ids.get("SP-" + q + "-01");
  assert(m && m.geometry.attributes.position.count > 100);
  for (const v of [0, 0.15, 0.5, 0.7, 1]) {
    b.leg = v;
    tick();
    assert(m.matrixWorld.equals(sheet.matrixWorld));
    assert(
      sheet.matrixWorld.equals(
        ids.get(q === "R" ? "RD030" : "RD032").matrixWorld,
      ),
    );
    assert(
      ids.get(q === "R" ? "RD021" : "RD022").parent.parent.name === "Link0" + q,
    );
  }
}
for (const a of [-PI, 0, 1.141, PI]) {
  b.a = a;
  h.p = {
    x: -0.194,
    y: 0,
    z: 0.405,
    yaw: a + PI / 2 + 0.31,
    theta: 0.71,
    pitch: 0.2,
    fieldId: "A",
  };
  pickup.seeds = [
    { x: 0.104, y: 0.005, z: 0.25, yaw: -0.04, theta: 1.22, fieldId: "B" },
  ];
  const [lower, upper] = r4HeldSeeds(b);
  assert.equal(lower.fieldId, "B");
  assert.equal(upper.fieldId, "A");
  const axis = new T.Vector3(0, 1, 0).applyQuaternion(upper.q);
  close(axis.x, -sin(0.31) * cos(0.2));
  close(axis.y, cos(0.31) * cos(0.2));
  close(axis.z, sin(0.2));
}
console.log(
  JSON.stringify(
    {
      version: "R4F",
      parkFrames: ids.size,
      yawChecks: 361,
      matchTriangles: live.userData.bio.triangles,
      inspectionTriangles: cad.userData.bio.triangles,
      drawMeshes: count(live),
      sponsorCarriers: 2,
      climbSamplesPerSide: 5,
      seedPoseChecks: 8,
    },
    null,
    2,
  ),
);
