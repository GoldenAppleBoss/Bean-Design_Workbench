// Run directly in the integration tree. No installed assets or browser needed.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";
import * as T from "three";
import { chassis, colors, robot } from "./models.mjs";
import { lineup, Match } from "./engine.mjs";
import {
  manualPose,
  applyPose,
  profile,
  prepare,
  frameTime,
  frameAt,
  lastFrame,
} from "./review.mjs";
import { drum } from "./mechanisms.mjs";
import { f3 } from "./dumper-f3.mjs";
import { packDumper, readModel, source } from "./pack-dumper-f3.cjs";

const DF = createRequire(import.meta.url)(join(dirname(source), "motion.js"));
const master = readModel(process.argv[2]),
  asset = packDumper(process.argv[2]),
  stowed = join(dirname(source), "stowed.json");
globalThis.fetch = async (url) => {
  assert.equal(url, "dumper-f3.bin");
  return new Response(asset);
};
const slots = lineup("rebuilt");
slots[0].id = "dumper";
const sim = new Match("rebuilt", slots),
  b = sim.bots[0];
chassis.inspect = true;
const root = await robot(b),
  parts = new Map();
root.traverse((obj) => {
  for (const record of obj.userData.records || [])
    parts.set(record.studyId, { obj, start: record.start / 3, record });
});
assert.equal(parts.size, master.parts.length);
for (const p of globalThis.BeanDumperPanels) {
  const { obj } = parts.get(p.mountId);
  assert.equal(obj.material.opacity, 1);
  assert.ok(
    obj.children.some((o) => o.userData.decal),
    p.mountId,
  );
}
const inch = 0.0254,
  home = { intake: 100, drive: 0, hood: 60 };
function compare(label, ref, poses = ref.parts, include = () => true) {
  applyPose(root, b);
  const point = new T.Vector3(),
    target = new T.Vector3(),
    matrix = new T.Matrix4();
  let worst = 0,
    body;
  for (const [i, p] of ref.parts.entries()) {
    if (!include(p)) continue;
    const { obj, start } = parts.get(p.id),
      { pos, angle, scale } = poses[i];
    const [v, t] = ref.mesh[p.mesh];
    const xyz = obj.geometry.attributes.position;
    matrix
      .makeRotationFromEuler(new T.Euler(...angle))
      .setPosition(...pos.map((n) => n * inch));
    // The stowed export has the elastic cord length baked into its mesh.
    if (ref === master && scale) matrix.scale(new T.Vector3(scale, 1, 1));
    for (let j = 0; j < t.length; j++) {
      point.fromBufferAttribute(xyz, start + j).applyMatrix4(obj.matrixWorld);
      target
        .fromArray(v, 3 * t[j])
        .multiplyScalar(inch / 1000)
        .applyMatrix4(matrix);
      const err = target.distanceTo(point);
      if (!Number.isFinite(err)) assert.fail(p.id + " non-finite transform");
      if (err > worst) {
        worst = err;
        body = p.id;
      }
    }
  }
  assert(worst < 1e-6, label + " " + body + " max error " + worst + " m");
  console.log(
    label,
    ref.parts.filter(include).length,
    "bodies, max error",
    worst.toExponential(2),
    "m",
  );
}
manualPose(b, home);
compare("deployed", master);
// Each side has two leaves, a pivot pin and a bushing at every pitch.
// Pin location changes continuously by one pitch per 20° of arm travel.
const chain = master.parts.filter((p) => p.motion === "chain");
assert.equal(chain.length, 2 * 44 * 4);
assert(chain.every((p) => p.source?.includes("WCP-0764")));
const deployed = DF.chainPath(0),
  next = DF.chainPath(Math.PI / 9);
let pitchError = 0;
for (let k = 0; k <= 1080; k++) {
  const links = DF.chainPath((k * Math.PI) / 1800);
  for (const [i, a] of links.entries()) {
    const j = (i + 1) % 44,
      c = links[j];
    pitchError = Math.max(
      pitchError,
      Math.abs(Math.hypot(a.x - c.x, a.z - c.z) - 0.25),
    );
    if (!k)
      assert(
        Math.hypot(next[i].x - deployed[j].x, next[i].z - deployed[j].z) < 1e-8,
      );
  }
}
assert(pitchError < 0.00006, "Check pin spacing on the free chain spans");
console.log(
  "Two #25 loops, 1,081 poses, worst pitch error",
  pitchError.toFixed(7),
  "in",
);
// The SDS wheel and azimuth have separate bearings. Inspect their actual
// mounted transforms, including offsets from individual part origins.
const swerve = master.parts.filter((p) => Number.isInteger(p.module));
assert.equal(
  swerve.filter((p) => p.joint === "wheel").length,
  4,
  "Expected four tagged SDS wheels",
);
assert.equal(
  swerve.filter((p) => p.joint === "steer").length,
  4,
  "Expected four SDS azimuth assemblies",
);
manualPose(b, { ...home, steer: -35, wheel: 126 });
applyPose(root, b);
for (let i = 0; i < 4; i++) {
  assert(
    Math.abs(
      root.getObjectByName("Swerve " + i).rotation.z + (35 * Math.PI) / 180,
    ) < 1e-8,
  );
  assert(
    Math.abs(
      root.getObjectByName("Wheel " + i).rotation.y - (126 * Math.PI) / 180,
    ) < 1e-8,
  );
  const rows = swerve.filter((p) => p.module === i);
  const wheel = rows.find((p) => p.joint === "wheel"),
    fork = rows.find((p) => p.joint === "steer");
  assert.match(wheel.source, /SDS.*MK5[ni]/i);
  assert.equal(fork.source, wheel.source);
  assert(
    rows.some((p) => p.spin === "drive") &&
      rows.some((p) => p.spin === "steer"),
    "SDS shafts " + i,
  );
  const axle = wheel.axle;
  assert.equal(axle.length, 3, "SDS axle " + i);
  const pivot = new T.Vector3(...axle).multiplyScalar(inch);
  assert(
    pivot.distanceTo(
      new T.Vector3(
        (i < 2 ? -1 : 1) * b.axleX,
        (i % 2 ? 1 : -1) * b.axleY,
        0.0508,
      ),
    ) < 1e-5,
    "SDS mount vs physics " + i,
  );
  for (const p of rows) {
    if (p.spin) continue;
    const { obj, start } = parts.get(p.id),
      position = obj.geometry.attributes.position;
    for (const index of [start, start + 1, start + 2]) {
      const rest = new T.Vector3().fromBufferAttribute(position, index);
      const actual = rest.clone().applyMatrix4(obj.matrixWorld);
      if (p.joint) {
        rest.sub(pivot);
        if (p.joint === "wheel")
          rest.applyAxisAngle(new T.Vector3(0, 1, 0), (126 * Math.PI) / 180);
        rest
          .applyAxisAngle(new T.Vector3(0, 0, 1), (-35 * Math.PI) / 180)
          .add(pivot);
      }
      assert(actual.distanceTo(rest) < 1e-6, p.id + " swivel and wheel roll");
    }
  }
}
manualPose(b, { ...home, intake: 0 });
if (existsSync(stowed)) compare("stowed", readModel(stowed));
else compare("stowed", master, DF.pose(master, { fold: 108 }));
manualPose(b, { ...home, intake: 50, hood: 50 });
const spin = 0.371;
Object.assign(b, {
  roller: spin * f3.pickup,
  belt: spin * f3.bank1,
  rearBelt: spin * f3.bank2,
  primer: spin * f3.primer,
  rotor: (spin * f3.rpm * Math.PI) / 30,
});
const poses = DF.pose(master, { fold: 54, pitch: 10, spin });
const vertical = (p) => p.spin === "drive" || p.spin === "steer";
compare("fold + pass + spin", master, poses, (p) => !vertical(p));
// External 80T/48T mesh. Compare angular travel, independent of tooth phase.
for (const side of ["L", "R"]) {
  const turn = (id, spin) => {
    const i = master.parts.findIndex((p) => p.id === side + id);
    assert(i >= 0 && master.parts[i].spin === spin, side + id + " animation");
    return poses[i].angle[1] - master.parts[i].angle[1];
  };
  const wheel = turn("60T", "drum");
  assert(Math.abs(wheel + b.rotor) < 1e-7);
  for (const motor of ["036T", "136T"])
    assert(Math.abs(turn(motor, "motor") * 48 + wheel * 80) < 1e-6);
}
for (const p of master.parts.filter((p) =>
  p.source?.includes("Generic Belt"),
)) {
  const { record } = parts.get(p.id);
  assert(
    record.beltPath.length >= 4 &&
      record.beltPath.flat().every(Number.isFinite),
    p.id + " path",
  );
  assert(
    Number.isFinite(record.beltTravel(b)) && record.beltTravel(b) !== 0,
    p.id + " belt travel",
  );
}
for (const [side, number, bank, teeth] of [
  ["r", 4, "bank1", 43],
  ["l", 5, "bank2", 38],
]) {
  const part = (id) => master.parts.find((p) => p.id === id),
    key = side + "_bank_";
  const a = part(key + "input"),
    c = part(key + "output"),
    belt = part(key + "drive");
  const roll = part("floor_" + number + ".tube");
  assert.equal(a.spin, bank);
  assert.equal(c.spin, bank);
  assert.equal(belt.bankDrive, bank);
  assert.equal(c.pos[1], a.pos[1]);
  assert(Math.hypot(c.pos[0] - roll.pos[0], c.pos[2] - roll.pos[2]) < 1e-6);
  const centers = Math.hypot(...a.pos.map((v, i) => v - c.pos[i]));
  assert(Math.abs(2 * centers * 25.4 + 15 * 5 - teeth * 5) < 1e-6);
  const trace = parts.get(belt.id).record.beltTravel(b);
  assert(
    Math.abs(trace - (bank === "bank1" ? b.belt : b.rearBelt) * 0.464 * inch) <
      1e-8,
  );
}
if (master.parts.some(vertical)) {
  b.pods = Array.from({ length: 4 }, () => ({
    roll: (spin * f3.speed) / 0.0508,
    angle: spin,
  }));
  compare("drive and steering motor shafts", master, poses, vertical);
  // A stationary swerve module retains its most recent steering angle.
  b.pods = Array.from({ length: 4 }, () => ({ roll: 0, angle: 0 }));
  applyPose(root, b);
  b.pods = undefined;
}
manualPose(b, home);
b.hopper.crown = f3.rim + f3.stroke;
compare("full crown", master, DF.pose(master, { crown: f3.stroke / inch }));
const net = new Float64Array(81);
net[10] = 0.8;
net[41] = 4.5;
net[42] = 2;
Object.assign(b.hopper, { front: 17 * inch, net });
compare(
  "wall-first press and local net deflection",
  master,
  DF.pose(master, { wall: 17, net }),
  (p) => !!(p.edge || p.slide || p.anchor),
);
manualPose(b, { ...home, intake: 0 });
assert(Math.abs(b.hopper.front - f3.stow) < 1e-6 && b.hopper.angle === f3.fold);
const runs = profile(b).runs;
assert.deepEqual(
  runs.map((r) => r.id),
  ["fuel", "ferry", "check", "hopper"],
);
for (const run of runs) {
  const opt = { count: 4 },
    { length, capture, release } = prepare(run, opt);
  for (let k = 0; k <= lastFrame(length); k++)
    assert.equal(frameAt(frameTime(k, length), length), k);
  if (run.id === "check") {
    const span = run.steps.at(-1).duration;
    run.sample(length - span * 0.75);
    assert(b.pods.every((pod) => pod.roll > 0 && pod.angle > 0));
    run.sample(length - span * 0.25);
    assert(b.pods.every((pod) => pod.roll > Math.PI && pod.angle < 0));
  }
  if (run.id === "hopper") {
    for (const hopperFirst of [true, false]) {
      const options = { hopperFirst },
        trial = hopperFirst ? b.hopperReplay : b.hopperReplay.intakeFirst;
      const { length, capture, release } = prepare(run, options);
      const { departed, remaining, spilled, frames } = trial;
      assert.equal(trial.hopperFirst, hopperFirst);
      assert.equal(lastFrame(length), frames.length - 1);
      // The portable timeline carries the review fixture. Full capacity is
      // exercised separately by src/dumper-f3/discharge-check.cjs.
      assert.equal(f3.capacity, 52);
      assert.equal(master.fixtures[f3.capacity].balls.length, 52);
      const source = master.fixtures[f3.reviewLoad];
      assert(
        source.data.contacts > 0,
        "Settled trial starts with fuel touching the net",
      );
      assert.equal(trial.initial.contacts, source.data.contacts);
      assert.deepEqual(
        frames[0][5],
        source.net.heights.map((z) => Math.round(z * 1000)),
      );
      assert.equal(frames[0][2].length, source.balls.length);
      for (const [i, p] of source.balls.entries()) {
        assert(
          p.p.every(
            (n, j) => Math.abs(n * inch - frames[0][2][i][j]) < 0.000006,
          ),
        );
        assert.equal(frames[0][4][i].length, p.patches.length);
      }
      const active = frames.filter((f) => f[6].running);
      assert(active.length > 0, "Expected pulse control throughout discharge");
      assert(!frames[0][6].running && !frames.at(-1)[6].running);
      assert(
        active.every((f) =>
          [f[6].amplitude, f[6].torque, f[6].resistance, f[6].target].every(
            Number.isFinite,
          ),
        ),
      );
      assert(
        Math.max(...active.map((f) => f[6].amplitude)) > active[0][6].amplitude,
        "Pulse amplitude did not rise",
      );
      for (const i of [
        0,
        trial.hold,
        trial.first,
        trial.last,
        lastFrame(length),
        trial.first - 1,
        trial.first,
      ]) {
        run.sample(frameTime(i, length), options);
        assert.deepEqual(b.hopper.pid, frames[i][6], "Reversible frame " + i);
        assert.equal(b.hopper.angle, frames[i][0][0]);
      }
      assert.equal(run.sample(0, options).length, f3.reviewLoad);
      assert.equal(
        run.sample(capture, options).filter((p) => p.held).length,
        f3.reviewLoad,
      );
      const settled = b.hopper.net;
      assert.equal(settled.length, 81);
      assert(
        settled.every((z, i) =>
          i % 9 === 0 || i % 9 === 8 || i < 9 || i >= 72
            ? z === 0
            : Number.isFinite(z),
        ),
      );
      assert(
        new Set(settled).size > 3,
        "Net must deform locally under the load",
      );
      assert.equal(departed + remaining + spilled, f3.reviewLoad);
      assert.equal(
        departed,
        f3.reviewLoad,
        "The review replay must clear the whole load in both orders",
      );
      if (!remaining)
        assert.equal(
          run.sample(release, options).filter((p) => p.held).length,
          0,
        );
      else assert.equal(release, null);
      assert.equal(
        run.sample(length, options).filter((p) => p.held).length,
        remaining,
      );
      // Both modes command pulses immediately. The arm starts compressing
      // at the cam's 24° take-up angle, after the initial agitation stroke.
      const arm = frames.findIndex(([s]) => s[0] > (24 * Math.PI) / 180),
        wall = frames.findIndex(([s]) => s[1] < f3.deploy - 0.006);
      const pulse = frames.findIndex((f) => f[6].running);
      assert(
        pulse >= trial.hold &&
          pulse <= trial.first &&
          pulse < Math.min(arm, wall),
      );
      assert(
        arm >= 0 && wall >= 0 && arm > wall === hopperFirst,
        "Check command order, arm " + arm + " wall " + wall,
      );
      run.sample(Math.min(arm, wall) / 60, options);
      assert.equal(b.hopper.front, frames[Math.min(arm, wall)][0][1]);
      run.sample(capture, options);
      assert.deepEqual(b.hopper.net, settled);
      console.log(hopperFirst ? "Hopper first" : "Intake first", {
        departed,
        remaining,
        spilled,
        arm,
        wall,
        pulses: trial.jogs,
        backoffs: trial.backoffs,
      });
    }
  } else if (run.id !== "check") {
    assert.equal(run.sample(capture, opt).filter((p) => p.held).length, 4);
    run.sample(release, opt);
    const pitch = (b.hoodAngle * 180) / Math.PI;
    assert(
      Math.abs(pitch - (run.id === "fuel" ? 0 : 10)) < 0.1,
      run.id + " hood " + pitch,
    );
    assert(
      b.rpm < f3.rpm && b.rpm > f3.rpm * 0.7,
      "Loaded drum should lose speed",
    );
    for (const [i, trial] of b.hopperReplay.cycles[run.id].entries()) {
      assert.equal(trial.captured, i + 1);
      assert.equal(trial.shots, i + 1);
      assert(trial.frames.some((f) => f[5].some((p) => p[2].length > 0)));
      assert(trial.frames.at(-1)[5].every((p) => p[3]));
    }
  }
  for (let i = 0; i <= 100; i++) {
    const pieces = run.sample((length * i) / 100, opt);
    applyPose(root, b);
    assert(
      b.hopper.front >= f3.stow - 1e-5 && b.hopper.front <= f3.deploy + 1e-5,
    );
    assert(b.hoodAngle >= 0 && b.hoodAngle <= f3.pass + 1e-6);
    assert(pieces.every((p) => p.pos.every(Number.isFinite)));
    root.traverse((o) => assert(o.matrixWorld.elements.every(Number.isFinite)));
  }
  if (run.id !== "hopper" || !b.hopperReplay.remaining)
    assert(Math.abs(b.hopper.angle - f3.fold) < 1e-5);
  assert(Math.abs(b.rpm) < 0.1);
}
chassis.inspect = false;
for (const team of [0, 1]) {
  const field = await robot({ ...b, team }),
    alliance = new T.Color(colors[team]),
    c = new T.Color();
  let triangles = 0,
    tinted = false;
  field.traverse((o) => {
    if (!o.isMesh || o.userData.decal) return;
    triangles +=
      (o.geometry.index.count / 3) * (o.isInstancedMesh ? o.count : 1);
    c.fromBufferAttribute(o.geometry.attributes.color, 0);
    if (c.getHex() === alliance.getHex()) tinted = true;
  });
  assert(tinted);
  assert.equal(
    triangles,
    master.parts.reduce((n, p) => n + master.mesh[p.mesh][1].length / 3, 0),
  );
  field.tick({
    ...b,
    pods: Array.from({ length: 4 }, (_, i) => ({
      roll: 1 + i,
      angle: 0.1 * i,
    })),
  });
  for (let i = 0; i < 4; i++) {
    assert.equal(field.getObjectByName("Wheel " + i).rotation.y, 1 + i);
    assert.equal(field.getObjectByName("Swerve " + i).rotation.z, 0.1 * i);
  }
}
sim.dispose();
console.log(
  "F3 rig, 404 review samples, alliance colours and four swerve modules passed",
);
