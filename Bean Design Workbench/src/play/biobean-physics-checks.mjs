import assert from "node:assert/strict";
import { Match } from "./engine.mjs";
import { bioLayout } from "./beforecore.mjs";
import { studyReview, manualStudy } from "./review-studies.mjs";
import { barnPose, climbDuration } from "./bio-barn.mjs";
import { launchTrack, barnTrack } from "./bio-motion.mjs";
import { releaseSeed, launcher, stepShot } from "./bio-shot.mjs";
import {
  poweredOverlap,
  advanceSeed,
  rail,
  seedPose,
  seedShape,
  sectionEnvelope,
  sectionFits,
  rollerReach,
  opening,
  mouth,
  rearMotion,
  rearFeed,
  seated,
} from "./bio-pick.mjs";
import {
  diameter,
  railContact,
  beltOverlap,
  rollers,
  contact,
  height,
  liner,
} from "./bio-channel.mjs";
import { startPassive, stepPassive } from "./passive.mjs";
import profile from "./bio-channel.json" with { type: "json" };
const { hypot, sin, cos, abs } = Math;
const near = (a, b, tolerance = 1e-7) =>
  assert(abs(a - b) <= tolerance, a + " vs " + b);
const endgame = (m) => {
  m.ticks = 8160;
  m.t = 133;
};
function fixture() {
  const m = new Match("beforecore"),
    b = m.bots[1];
  m.ticks = 1080;
  m.t = 15;
  return { m, b };
}
// Two-sided squeeze is required. The measured variants are not
// interchangeable. A drive without grip cannot self-feed stationary foam.
for (const d of [124.46, 146.8, 147.7, 170.18, NaN]) assert(!sectionFits(d));
assert(sectionFits(diameter));
const stalled = startPassive({ forward: 0.635, speed: 0, grip: 0, lower: 0 });
assert.equal(stepPassive(stalled, 1.3), "fault");
// No injected turn rate or directional bias on the flat sleeve. Include
// precisely end-on entries from rest against a backstop and on carpet.
for (const [forward, speed] of [
  [0.73, 1],
  [0.635, 0.35],
  [0.635, 1],
  [0.635, 3.5],
]) {
  for (let degrees = -90; degrees <= 90; degrees += 15) {
    for (const mm of [-50, -40, -25, -20, -10, 0, 10, 20, 25, 40, 50]) {
      const sample = startPassive({
        forward,
        speed,
        yaw: (degrees * Math.PI) / 180,
        side: mm * 0.001,
      });
      assert.equal(
        stepPassive(sample, 1.25),
        "ready",
        [forward, speed, degrees, mm, sample.fault].join(" "),
      );
    }
  }
}
// The internal liner cannot initiate a pickup. Vary yaw, lateral
// placement and speed from first roller contact, using the CAD profiles.
const [[leadX, leadZ], [kickX, kickZ]] = profile.rollers_mm;
near(kickZ - 15.875, 30.125);
near(hypot(leadX - kickX, leadZ - kickZ), 168.14);
near(leadZ - 24.199, 129.201);
assert(liner.tip < mouth.x && liner.open < 0.2074125);
near(rollerReach(0), 0.686029, 0.000001);
near(rollerReach(Math.PI / 2), 0.718238, 0.000001);
near(opening(0), 0.075);
near(opening(Math.PI / 2), 0.12834);
let count = 0,
  pinch = 0,
  sideClosure = 0,
  load = 0,
  worst = 0;
for (const speed of [0.35, 1, 2.25, 3.5, 4.511]) {
  for (let angle = -90; angle <= 90; angle += 10) {
    const yaw = (angle * Math.PI) / 180,
      forward = rollerReach(yaw);
    for (const f of [
      -0.995, -0.85, -0.7, -0.45, -0.25, -0.125, 0, 0.125, 0.25, 0.45, 0.7,
      0.85, 0.995,
    ]) {
      const sample = startPassive({
        speed,
        forward,
        yaw,
        side: f * opening(yaw),
      });
      assert.equal(
        stepPassive(sample, 1.25),
        "ready",
        [speed, angle, f, sample.fault].join(" "),
      );
      assert(
        !sample.freeTicks &&
          !sample.unopposed &&
          sample.firstRoller != null &&
          sample.lowerLoad > 0 &&
          sample.minimum > 0 &&
          sample.indexContact,
      );
      if (sample.firstGuide != null) {
        assert(
          sample.firstGuide <= liner.tip && sample.firstGuide >= liner.end,
        );
        assert(
          sample.guideTick > sample.firstRoller,
          "liner cannot be the first contact",
        );
      }
      assert(
        sample.peakClosure < 0.025 &&
          sample.seedCompression < 0.02 &&
          sample.sideDeflection < 0.02,
      );
      count++;
      pinch = Math.max(pinch, sample.peakClosure);
      sideClosure = Math.max(sideClosure, sample.sideDeflection);
      load = Math.max(load, sample.sideLoad);
      worst = Math.max(worst, sample.age);
    }
  }
}
console.log(
  count,
  "roller-first entries. Peak opposed / side compression (mm), side force (N), longest time (s)",
  ...[1000 * pinch, 1000 * sideClosure, load, worst].map((x) => +x.toFixed(3)),
);
// Free fall from two different elevations must produce different paths.
// No lookup of the nominal Z curve can satisfy both initial conditions.
for (const z of [0.09, 0.105]) {
  const s = startPassive({ forward: 0.78, z, speed: 0, vertical: 0.1 });
  stepPassive(s, 0.01);
  near(s.vz, 0.1 - 9.81 * 0.01);
  near(s.z, z + 0.001 - (9.81 * 78) / 1200 ** 2);
}
// The transfer roller must maintain contact with the Seed without a supporting plate.
for (let angle = -90; angle <= 90; angle += 10) {
  const yaw = (angle * Math.PI) / 180;
  for (const f of [-0.995, -0.7, 0, 0.7, 0.995]) {
    const sample = startPassive({
      yaw,
      side: f * opening(yaw),
      forward: rollerReach(yaw),
      speed: 4.511,
    });
    assert.equal(stepPassive(sample, 1.25), "ready");
    assert(
      sample.firstTransfer < sample.firstRear &&
        sample.lowerLoad > 0 &&
        sample.minimum > 0 &&
        sample.indexContact,
    );
  }
}
// With no taper or compliance a symmetric contact cannot turn an end-on
// Seed. At offsets that load a neighboring band the line of action shifts.
// Require a measurable off-center reaction and opposite yaw for mirror poses.
const kicks = new Map();
for (const mm of [-99, -95, -80, -61, -42, -23, -4, 0, 23, 36, 76, 95, 99]) {
  const fixture = { side: mm * 0.001, yaw: Math.PI / 2 };
  const rigid = startPassive({ ...fixture, compliance: 0, taper: 0 });
  if ([23, 95, 99].includes(abs(mm))) {
    while (rigid.status === "feed" && abs(rigid.omega) < 1e-6)
      stepPassive(rigid, 1 / 1200);
    assert.equal(rigid.top.index, 0);
    assert(abs(rigid.top.stripY) > 1e-4 && rigid.top.shear > 0);
    assert(rigid.torque * rigid.top.stripY < 0);
    kicks.set(mm, rigid.torque);
    if (mm > 0) near(rigid.torque, -kicks.get(-mm));
    assert.equal(stepPassive(rigid, 1.25), "ready");
  } else {
    assert.equal(stepPassive(rigid, 1.25), "fault");
    assert.equal(rigid.fault, "Feed timeout");
    assert(rigid.peakOmega < 1e-6);
  }
  for (const compliance of [0.1, 1, 10])
    assert.equal(
      stepPassive(startPassive({ ...fixture, compliance }), 1.25),
      "ready",
    );
}
assert.equal(rollers.length, 2);
let minimumDrive = Infinity;
for (let i = 6800; i >= 3023; i--) {
  const c = contact(i / 10, height(i / 10));
  for (let side = -28.4; side <= 28.401; side += 0.2)
    minimumDrive = Math.min(minimumDrive, poweredOverlap(c, side));
}
assert(minimumDrive > 0.7);
console.log("Minimum powered overlap (mm)", minimumDrive);
// Vary the cross-section without retuning the drives. Test both the 4Â°
// belt split and the 37Â° launch. The free drops are bounds under gravity
// alone. A lower strip may make contact sooner. They cannot prove grip.
const { minimum, maximum } = sectionEnvelope();
near(minimum, 147.1565, 0.001);
near(maximum, 147.6884, 0.001);
const transferSpeed = (rail.front - rail.rear) / rail.transferTime;
near(transferSpeed, 1.325);
const gRail = 9.81 * sin((4 * Math.PI) / 180);
for (const [offset, gap, drop, rearGap, rearDrop] of [
  [-3, 10.6, 0.313, 19.006, 2.45],
  [-1, 3.7, 0.038, 12.127, 0.927],
  [0, 0, 0, 8.931, 0.487],
  [1, 0, 0, 5.865, 0.204],
  [3, 0, 0, 0.056, 0.0],
]) {
  const size = diameter + offset;
  let overlap = Infinity,
    riseMax = 0,
    peak = 0,
    longest = 0;
  // Find the longest run without two-sided contact for a single lateral
  // position. Sample at 0.1 mm along and 0.2 mm across the path.
  for (let j = -142; j <= 142; j++) {
    let count = 0;
    for (let k = -150; k <= 150; k++) {
      const { above, below, rise } = railContact(k / 10, size, j / 5);
      overlap = Math.min(overlap, above, below);
      riseMax = Math.max(riseMax, abs(rise));
      const lost = Math.min(above, below) <= 0;
      if (lost) assert(abs(k) < 150);
      count = lost ? count + 1 : 0;
      longest = Math.max(longest, count);
    }
  }
  if (!offset) {
    near(overlap, 0.08176, 0.0001);
    near(riseMax, 0.58571, 0.0001);
  }
  for (let i = 6800; i >= 3023; i--)
    peak = Math.max(peak, contact(i / 10, height(i / 10), size).pinch);
  for (let i = 3040; i >= -1050; i--)
    peak = Math.max(peak, railContact(i / 10, size).pinch);
  const span = longest * 0.0001,
    arrivalSquared = transferSpeed ** 2 - 2 * gRail * span;
  assert(arrivalSquared > 0);
  const seconds = (2 * span) / (transferSpeed + Math.sqrt(arrivalSquared));
  const sag = 500 * 9.81 * cos((4 * Math.PI) / 180) * seconds ** 2;
  const launcher = rearFeed(size, rearMotion.speed);
  assert(launcher && launcher.speed > launcher.minSpeed);
  const toWheel = 1000 * (launcher.last - launcher.first);
  near(1000 * span, gap, 0.11);
  near(sag, drop, 0.01);
  near(toWheel, rearGap, 0.001);
  near(launcher.sag * 1000, rearDrop, 0.001);
  near(peak, 19.63158 + offset, 0.001);
  assert.equal(overlap <= 0, offset < 0);
  assert.equal(peak > 20, offset > 0);
  assert.equal(sectionFits(size), offset === 0);
  console.log(
    size.toFixed(2) +
      " mm Â· 4Â° gap/drop " +
      (1000 * span).toFixed(1) +
      "/" +
      sag.toFixed(3) +
      " mm Â· 37Â° gap/drop " +
      toWheel.toFixed(3) +
      "/" +
      (launcher.sag * 1000).toFixed(3) +
      " mm Â· peak squeeze " +
      peak.toFixed(3) +
      " mm Â· " +
      (sectionFits(size) ? "in model range" : "outside model range"),
  );
}
const { first, last, minSpeed, sag, station, timeAt, finish } = rearMotion;
near(last - first, 0.0089313, 1e-7);
near(sag, 0.0004872);
assert.equal(rearFeed(diameter, minSpeed - 0.001), null);
assert(railContact((first + last) * 500).pinch < 0);
const [x0, , z0] = seedPose(last, 1),
  [x1, , z1] = seedPose(first, 1);
const tilt = (37 * Math.PI) / 180;
near((x0 - x1) * sin(tilt) + (z0 - z1) * cos(tilt), sag);
for (let i = 0; i <= 160; i++)
  near(timeAt(station((finish * i) / 160)), (finish * i) / 160);
for (const s of [rail.rear, (last + first) / 2, rail.silo]) {
  const [x, , z] = seedPose(s, 1);
  near(
    seedShape(x, 1, z)[1] * diameter,
    diameter - Math.max(0, railContact(1000 * s).pinch),
  );
}
// Compare every release-study sample, not only the endpoint. Check that
// moving the chassis actually affects the shot and the returned impulse.
for (const door of [false, true]) {
  const { m, b } = fixture(),
    { g, p, aim } = m.goal(b, door, true),
    kind = door ? "door" : "silo";
  Object.assign(b, {
    ...p,
    a: aim,
    deploy: door ? 0 : 1,
    rpm: launcher[kind].rpm,
  });
  const f = releaseSeed(b, 0, g);
  let t = 0;
  for (const [time, run, , height] of launchTrack[kind]) {
    stepShot(f, time - t);
    t = time;
    near(hypot(f.x - f.origin.x, f.y - f.origin.y), run * 0.0254, 0.0006);
    near(f.z, height * 0.0254, 0.0006);
  }
  b.vx = 0.11;
  b.vy = -0.12;
  b.omega = 0.2;
  const moved = releaseSeed(b, 0, g);
  near(moved.vx - f.velocity[0], b.vx - b.omega * (f.origin.y - b.y));
  near(moved.vy - f.velocity[1], b.vy + b.omega * (f.origin.x - b.x));
  b.vx = b.vy = b.omega = 0;
  b.x -= sin(g.normal) * 0.36;
  b.y += cos(g.normal) * 0.36;
  const miss = releaseSeed(b, 0, g);
  m.flights.push(miss);
  b.load = 0;
  b.seedCenters = [];
  b.seedYaws = [];
  b.seedSides = [];
  for (let i = 0; i < 60 && m.flights.length; i++) {
    m.fly();
    assert.equal(m.inventory(), 60);
  }
  assert.equal(m.pieces.length, 1);
  assert.equal(b.misses, 1);
  assert.equal(b.hits, 0);
  const [q] = m.pieces;
  near(q.x, miss.x);
  near(q.y, miss.y);
  near(q.z, miss.z);
  assert(q.vx * cos(g.normal) + q.vy * sin(g.normal) > 0);
  assert(abs(q.vz) > 0.1);
  m.dispose();
}
// A front Seed cannot cross an occupied rear stop or acknowledge it.
{
  const { m, b } = fixture();
  b.load = 2;
  b.seedCenters.push(rail.front);
  b.seedSides.push(0);
  b.seedYaws.push(0);
  b.indexing = { door: true, j: 0 };
  assert.equal(advanceSeed(b, 0, 0.1), rail.rear);
  b.indexing = { door: false, j: 1 };
  b.deploy = 1;
  assert.equal(advanceSeed(b, 1, 0.1), rail.front);
  b.indexing = null;
  b.seedYaws[1] = 0.1;
  assert(!seated(b));
  m.dispose();
}
// After the meter lets go, releasing the trigger must not reverse a Seed
// through the spinning launcher. Before that instant the shot is cancelable.
for (const late of [false, true]) {
  const { m, b } = fixture(),
    { p, aim } = m.goal(b, false, true);
  Object.assign(b, { ...p, a: aim });
  for (let i = 0; i < 120; i++) {
    m.drive(b, { score: true });
    m.updateSeeds(null, false);
    if (late ? b.committed : b.seedCenters[0] < rail.rear) break;
  }
  assert(late ? b.committed : !b.committed && b.seedCenters[0] < rail.rear);
  for (let i = 0; i < 80; i++) {
    m.drive(b, { intake: true });
    m.updateSeeds(null, false);
    assert(!(b.mouth && b.deploy));
    assert.equal(m.inventory(), 60);
  }
  assert.equal(b.tries, +late);
  assert.equal(b.hits, +late);
  assert.equal(b.load, 1 - Number(late));
  assert(seated(b));
  m.dispose();
}
// A reverse against a solid wall cannot materialize a loose capsule outside it.
{
  const { m, b } = fixture();
  Object.assign(b, { x: 0, y: m.g.y - 0.55, a: Math.PI / 2, mouth: 1 });
  for (let i = 0; i < 80; i++) {
    m.drive(b, { eject: true });
    m.updateSeeds(null, false);
  }
  assert.equal(b.action, "Clear discharge path");
  assert.equal(m.pieces.length, 0);
  b.y -= 0.65;
  for (let i = 0; i < 80; i++) {
    m.drive(b, {});
    m.updateSeeds(null, false);
  }
  assert.equal(m.pieces.length, 1);
  assert.equal(m.inventory(), 60);
  m.dispose();
}
// A stationary AI runner retries the first Door, tries the opposite Door,
// then keeps its cargo and heads for the Silo. A human still owns the choice.
for (const manual of [false, true]) {
  const { m, b } = fixture();
  b.targetType = "door";
  b.scoreDoor = true;
  b.batch = true;
  const first = m.goal(b, true, manual).g.side;
  for (let i = 0; i < 3; i++) {
    for (let tick = 0; tick < 295; tick++)
      m.drive(b, manual ? { score: true } : null);
    if (i === 0) assert(!b.alternateDoor);
    if (i === 1 && !manual) assert.equal(b.alternateDoor, -first);
    assert.equal(b.load, 1);
    assert.equal(b.tries, 0);
  }
  m.drive(b, manual ? { score: true } : null);
  assert.equal(b.targetType, manual ? "door" : "silo");
  assert.equal(b.goal, m.goal(b, manual, manual).g);
  assert.equal(m.inventory(), 60);
  m.dispose();
}
// A pose or a stale flag alone never earns the high Barn score.
{
  const { m, b } = fixture();
  Object.assign(b, b.dock);
  m.climb(b);
  assert(!b.engaged);
  endgame(m);
  for (const [key, value] of Object.entries({
    x: 0,
    y: 1,
    a: 0.4,
    vx: 0.3,
    mouth: 0.1,
    deploy: 0.2,
    leg: 0.1,
    tilting: true,
    indexing: { j: 0 },
    acquiring: { j: 0 },
  })) {
    const old = b[key];
    b[key] = value;
    m.climb(b);
    assert(!b.engaged, key);
    b[key] = old;
  }
  m.imported.push({ x: b.s * bioLayout.toe(b.s), y: b.y, r: 0.18 });
  m.climb(b);
  assert(!b.engaged);
  m.imported.pop();
  m.climb(b);
  assert(b.engaged);
  for (let i = 0; i <= Math.ceil(60 * barnTrack.at(-1)[0]); i++) {
    m.drive(b, { score: true, eject: true, intake: true });
    assert(!b.mouth && !b.deploy && !b.acquiring && !b.indexing);
    assert.equal(b.tries, 0);
    m.ticks++;
  }
  assert(b.lift);
  m.ticks = b.lockTick + 179;
  m.finish();
  assert.notEqual(b.end, 10);
  const points = m.points[0];
  m.finish();
  assert.equal(m.points[0], points);
  m.dispose();
}
// Direct manipulation and every review sequence share the interlocks.
{
  const { m, b } = fixture();
  manualStudy(b, { intake: 100, pitch: 100, leg: 100 });
  assert(b.leg === 1 && !b.mouth && !b.deploy);
  for (const run of studyReview(b).runs) {
    const seconds = run.steps.reduce((n, step) => n + step.duration, 0);
    let t = 0,
      previous = 0;
    for (let i = 0; i <= Math.ceil(seconds * 240); i++) {
      t = Math.min(i / 240, seconds);
      const pieces = run.sample(t);
      assert(!((b.mouth && b.deploy) || (b.leg && (b.mouth || b.deploy))));
      assert(
        pieces.length <= 2 &&
          pieces.every((q) => [...q.pos, ...q.scale].every(Number.isFinite)),
      );
      if (run.id === "climb") {
        const pose = barnPose(t);
        near(b.hang.forward, pose.forward);
        near(b.hang.up, pose.rise);
        assert(pose.tread >= previous - 1e-8);
        previous = pose.tread;
      }
    }
  }
  const end = barnPose(climbDuration);
  assert(end.tread > abs(end.forward) && end.leg === 1 && end.done);
  m.dispose();
}
console.log(
  "BioBean Â· channel fit, coast, both trajectories, launch commit, wall purge, independent stops and Barn interlocks passed",
);
