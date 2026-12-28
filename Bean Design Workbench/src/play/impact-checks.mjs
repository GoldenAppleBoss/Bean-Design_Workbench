import assert from "node:assert/strict";
import { Match, lineup, dt } from "./engine.mjs";
import { loadCargo } from "./mechanisms.mjs";
import { syncPayload, brakeGrip } from "./drive.mjs";
import { cadPaths } from "./paths.mjs";
import { f3 } from "./dumper-f3.mjs";
import { physicsHz } from "./physics.mjs";
function rig(ids) {
  const slots = lineup("rebuilt");
  ids.forEach((id, i) => (slots[i * 3].id = id));
  const m = new Match("rebuilt", slots);
  for (const p of m.pieces) m.physics.remove(p);
  m.pieces = [];
  for (const b of m.bots)
    if (b.i % 3 || b.i / 3 >= ids.length) b.body.setEnabled(false);
  m.bots = m.bots.filter((b) => b.body.isEnabled());
  m.ticks = 2400;
  m.t = 37;
  return m;
}
function place(b, x, y, load = 0) {
  Object.assign(b, {
    x,
    y,
    a: 0,
    live: true,
    stickRate: 0,
    load: 0,
    cargo: [],
    vx: 0,
    vy: 0,
    omega: 0,
  });
  while (b.load < load) {
    loadCargo(b, true);
    b.load++;
  }
  // Compare loads with the arm in the same pose.
  if (b.f3) {
    Object.assign(b.hopper, { angle: 0, front: f3.deploy });
    b.deploy = 1;
  }
  // The standard preload helper only knows eight seats. Repeating its
  // last row 28 times injected coincident balls into the impact test.
  if (b.f3 && load === f3.reviewLoad) {
    b.hopper.crown = f3.rim + f3.stroke;
    for (const [i, [x, y, z]] of cadPaths.fuel.entries())
      Object.assign(b.cargo[i].ball, { x, y, z });
    assert.equal(
      new Set(b.cargo.map((c) => JSON.stringify(c.ball))).size,
      load,
    );
  }
  syncPayload(b);
  b.body.setTranslation({ x, y, z: 0.134 }, true);
  b.body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
}
function strike(shift, id, n, v, offset, hold, target, targetLoad, cross) {
  const m = rig([id, target]),
    [a, b] = m.bots;
  const end = (cross ? 6.95 : 0.05) + shift,
    y = cross ? 1.68 : 0;
  place(a, cross ? -5.95 : -2.61, y + offset, n);
  place(b, end, y, targetLoad);
  // Present the same pair of bumpers at every load. Otherwise the
  // deployed intake hits first only in the full-load run.
  if (a.f3) {
    a.a = Math.PI;
    a.body.setRotation({ x: 0, y: 0, z: 1, w: 0 }, true);
  }
  let peak = 0,
    contact = -1,
    approach = 0,
    dist = 0;
  for (let i = 0; i < 330; i++) {
    if (contact < 0) approach = a.vx;
    a.requestX = contact < 0 || hold ? v : 0;
    b.requestX = 0;
    m.ticks++;
    m.t += 1 / 60;
    m.physics.tick(false);
    if (b.vx > 0.01 && contact < 0) contact = i;
    peak = Math.max(peak, b.vx);
    dist = Math.max(dist, b.x - end);
    if (contact >= 0 && i - contact > 64) break;
  }
  assert(contact >= 0);
  if (a.f3 && b.f3 && !offset && !hold) {
    // A central strike on a stationary target transfers momentum according
    // to the two running masses and bumper restitution. Check that transfer
    // separately so a weak strike cannot excuse a short stopping distance.
    const shared = (approach * a.mass) / (a.mass + b.mass);
    const rebound = shared * (1 + b.col.restitution());
    const brake = 9.81 * brakeGrip(b.mu);
    assert(
      Math.abs(approach - v) <= brake * dt,
      "Did not reach the requested impact speed",
    );
    assert(
      peak >= shared - brake * dt && peak <= rebound + brake * dt,
      "Unexpected impact speed " + peak,
    );
    // Kinetic energy divided by peak braking force gives v²/(2a). Allow a
    // control tick for the unknown contact phase. The controller can lose
    // up to 46% of braking, tapering linearly to zero loss over 140 ms.
    const stop = rebound ** 2 / (2 * brake),
      phase = rebound * dt;
    const recovery = (rebound * 0.46 * 0.14) / 2;
    assert(
      dist >= stop - phase && dist <= stop + phase + recovery,
      "Target displacement " +
        dist +
        " outside braking envelope " +
        [stop - phase, stop + phase + recovery],
    );
  }
  m.dispose();
  return [approach, peak, dist];
}
// The gap left when contact starts changes how the solver splits a hit.
// Average starts spread over the distance covered in one physics step.
function hit(
  id,
  n,
  v,
  offset = 0,
  hold = false,
  target = "dumper",
  targetLoad = 0,
  cross = false,
) {
  const count = 12,
    mean = [0, 0, 0];
  for (let k = 0; k < count; k++)
    strike(
      ((k / count) * v) / physicsHz,
      id,
      n,
      v,
      offset,
      hold,
      target,
      targetLoad,
      cross,
    ).forEach((x, i) => (mean[i] += x / count));
  console.log(
    cross ? "Across both bumps" : "Level",
    id,
    n,
    v,
    offset,
    hold,
    target,
    targetLoad,
    ...mean.map((x) => x.toFixed(3)),
  );
  return { peak: mean[1], dist: mean[2] };
}
const { speed, reviewLoad: capacity } = f3;
const slow = hit("dumper", capacity, 1),
  moderate = hit("dumper", capacity, 3);
const empty = hit("dumper", 0, speed),
  full = hit("dumper", capacity, speed);
const side = hit("dumper", capacity, speed, 0.72),
  heavy = hit("dumper", capacity, speed, 0, false, "dumper", capacity);
const sustained = hit("dumper", capacity, speed, 0, true);
assert(
  slow.dist < 0.03 && moderate.dist < 0.13 && full.dist > empty.dist + 0.02,
);
// An offset striker keeps more speed and shoves for longer, so the distance
// can match a central hit. The speed it passes on must be lower.
assert(side.peak < 0.8 * full.peak && side.dist < 1.1 * full.dist);
assert(
  heavy.dist < full.dist && sustained.dist > full.dist && sustained.dist < 0.69,
);
assert(hit("reblitz", 55, 4.8).dist < 0.4);
assert(hit("kit26", 0, 3.35).dist < 0.14);
assert(hit("ripcurrent", 100, 4.76).dist < 0.42);

// Start in the far alliance zone and leave space to recover speed after
// landing from the second bump. Measure the target's displacement.
const run = (n, hold = false) =>
  hit("dumper", n, speed, 0, hold, "dumper", 0, true).dist;
const lightRun = run(0),
  loadedRun = run(capacity),
  keepDriving = run(capacity, true);
assert(lightRun < loadedRun);
// Continued drive adds work after impact. Retain its separate regression
// range normalized to the original 4.77 m/s trial.
const energy = (speed / 4.77) ** 2;
assert(
  keepDriving > loadedRun &&
    keepDriving > 0.51 * energy &&
    keepDriving < 0.7 * energy,
);
