import assert from "node:assert/strict";
import {
  requiredRPM,
  exitSpeed,
  recovered,
  useDrum,
  pairedEstimate,
  qualifies,
  summitInterval,
} from "./summit-fire.mjs";
import { summitRow } from "./mechanisms.mjs";
import { Match } from "./engine.mjs";
import { inputs } from "./input.mjs";
import { shotPose } from "./assist.mjs";
import { loadCargo } from "./mechanisms.mjs";
import { syncPayload } from "./drive.mjs";
const { cos, sin, PI } = Math;
const u = inputs("heist", new Set(), {
  buttons: Array.from({ length: 17 }, (_, i) => ({ value: +(i === 7) })),
  axes: [0, 0, 0, 0],
});
function test(i, seed, load = 6, pose = null) {
  const m = new Match("heist", undefined, seed),
    b = m.bots[0],
    p = m.goals[i];
  for (const w of m.bots.slice(1)) w.body.setEnabled(false);
  m.bots = [b];
  for (const q of m.pieces) m.physics.remove(q);
  m.pieces = [];
  m.ticks = 2400;
  m.t = 37;
  Object.assign(b, {
    live: true,
    manualLock: true,
    goal: p,
    x: p.x - 1.49 * cos(p.a),
    y: p.y - 1.49 * sin(p.a),
    a: 0,
    vx: 0,
    vy: 0,
    omega: 0,
    brake: null,
    stuck: 0,
  });
  b.cargo = [];
  b.load = 0;
  for (; b.load < load; b.load++) loadCargo(b, true);
  syncPayload(b);
  const spot = pose?.r
    ? {
        p,
        range: pose.r,
        x: p.x - pose.r * cos(p.a + pose.a),
        y: p.y - pose.r * sin(p.a + pose.a),
      }
    : shotPose(m, b, p);
  b.shotSpot = spot;
  if (!pose?.drive) Object.assign(b, { x: spot.x, y: spot.y });
  b.a = m.aim(b, p) + (pose?.drive ? 0.3 : 0);
  b.body.setTranslation({ x: b.x, y: b.y, z: 0.134 }, true);
  b.body.setRotation({ x: 0, y: 0, z: sin(b.a / 2), w: cos(b.a / 2) }, true);
  const drum = useDrum({ ...b, x: spot.x, y: spot.y }, p);
  const lanes = [0, 0],
    shots = [],
    start = m.ticks;
  let hits = 0;
  const launch = m.physics.launch.bind(m.physics),
    land = m.land.bind(m);
  m.physics.launch = (f) => {
    launch(f);
    shots.push([
      (m.ticks - start) / 60,
      b.rpm,
      f.origin,
      f.lane,
      b.gates[f.lane],
    ]);
  };
  m.land = (f) => {
    if (f.hit && f.p === p) {
      hits++;
      lanes[f.lane]++;
    }
    land(f);
  };
  for (let n = 0; n < 500 && (b.load || m.flights.length); n++) {
    m.ticks++;
    m.t += 1 / 60;
    m.drive(b, u);
    b.intaking = false;
    m.physics.tick(false);
  }
  if (shots.length !== load)
    throw Error(
      "Only " + shots.length + " released " + i + " " + load + " " + b.action,
    );
  const pair = drum && load > 1;
  assert.equal(b.tries, load);
  assert.equal(b.cargo.length, 0);
  for (let j = 0; j < load; j++) {
    const [stamp, rpm, origin, lane, gate] = shots[j];
    assert.equal(gate, 1);
    assert.ok(rpm > 0 && origin.every(Number.isFinite));
    if (!pair && j) assert.notEqual(lane, shots[j - 1][3]);
    if (pair && j % 2) {
      assert.equal(stamp, shots[j - 1][0]);
      assert.notEqual(lane, shots[j - 1][3]);
      assert.ok(
        Math.abs(
          Math.hypot(...origin.map((q, k) => q - shots[j - 1][2][k])) - 0.2159,
        ) < 0.001,
      );
    } else if (j) assert.ok(stamp - shots[j - 1][0] >= summitInterval - 1e-6);
  }
  const result = {
    drum,
    lanes,
    i,
    seed,
    load,
    height: p.z,
    range: spot.range,
    hits,
    all: b.hits,
    first: shots[0][0],
    time: shots.at(-1)[0],
    span: shots.at(-1)[0] - shots[0][0],
  };
  if (process.env.SHOW)
    console.error(
      i,
      load,
      shots.map((x) => x[0].toFixed(3)),
      shots[0][2],
      shots[1]?.[2],
      hits,
      b.hits,
    );
  m.dispose();
  return result;
}
for (const count of [1, 2])
  for (const speed of [2.4, 6, 8, 10, 14]) {
    const rpm = requiredRPM(speed, count);
    assert.ok(Math.abs(exitSpeed(rpm, count) - speed) < 1e-8);
    assert.ok(
      recovered(rpm, rpm) &&
        !recovered(0.98 * rpm, rpm) &&
        !recovered(1.02 * rpm, rpm),
    );
  }
const m = new Match("heist"),
  b = m.bots[0],
  p = { a: 0, x: b.x + 4, y: b.y, z: 0.88 };
assert.equal(summitRow(b, p).length, 2);
const pose = (r, a, z = 0.88) => ({
  a: 0,
  x: b.x + r * cos((a * PI) / 180),
  y: b.y + r * sin((a * PI) / 180),
  z,
});
for (const sign of [-1, 1]) {
  assert(useDrum(b, pose(3.25, sign * 4.9)));
  assert(!useDrum(b, pose(3.25, sign * 5.1)));
  assert(useDrum(b, pose(4, sign * 12)));
  assert(!useDrum(b, pose(4, sign * 16.01)));
}
assert(!qualifies(360, 360, 323, 341, 342));
assert(!qualifies(10, 10, 10, 10, 10));
assert(!useDrum(b, pose(5.1, 0)));
assert(!useDrum(b, pose(6.3, 0, 1.42)));
assert(!useDrum(b, pose(4, 0, 1.99)));
assert(!useDrum(b, pose(4, 0, 0.94)));
assert(!useDrum(b, null));
for (const state of [
  { impact: 0.2 },
  { vx: 0.1 },
  { omega: 0.12 },
  { hood: true },
  { level: 2, live: false },
]) {
  assert(!useDrum({ ...b, ...state }, p));
}
assert(useDrum({ ...b, level: 0, live: true }, p));
assert(pairedEstimate(b, p).accuracy > 0.9);
assert.equal(
  summitRow({ ...b, lastSummitLane: 0 }, pose(6.3, 0, 1.42))[0].lane,
  1,
);
assert.equal(
  summitRow({ ...b, lastSummitLane: 1 }, pose(6.3, 0, 1.42))[0].lane,
  0,
);
b.cargo[0].s = 0;
assert.deepEqual(
  summitRow(b, p).map((c) => c.lane),
  [1],
);
b.cargo[1].s = 0;
assert.equal(summitRow(b, p).length, 0);
m.dispose();
// Optional independent holdout sweep. The same controller and contacts
// run as in a match. No aim, hit probability or mode overrides.
if (process.argv[2] === "sweep") {
  const job = +process.argv[3];
  let state = 987321 + job * 727;
  const random = () =>
    (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
  for (let cell = job; cell < 9; cell += 5) {
    const [lo, hi] = [
      [3.15, 3.5],
      [3.5, 4.5],
      [4.5, 5],
    ][cell % 3];
    const [a0, a1] = [
      [0, 5],
      [5, 10],
      [10, 16],
    ][Math.floor(cell / 3)];
    const lanes = [0, 0],
      side = [0, 0];
    let pairs = 0;
    for (let k = 0; k < 100; k++) {
      const r = lo + 0.01 + random() * (hi - lo - 0.02);
      const a =
        ((a0 + 0.05 + random() * (a1 - a0 - 0.1)) * (k % 2 ? 1 : -1) * PI) /
        180;
      // Keep the center of the chassis inside the playable area.
      const result = test(1 + (k % 4), Math.floor(random() * 2147483647), 6, {
        r,
        a,
      });
      if (result.drum) pairs++;
      for (let lane = 0; lane < 2; lane++) {
        lanes[lane] += result.lanes[lane];
        side[lane ^ (k % 2)] += result.lanes[lane];
      }
    }
    console.log(JSON.stringify({ cell, lo, hi, a0, a1, pairs, lanes, side }));
    assert(
      pairs === 0 || (pairs === 100 && Math.min(...lanes, ...side) >= 270),
    );
  }
} else {
  for (let i = 0; i < 6; i++)
    assert.equal(test(i, 50000 + i, 6, { drive: true }).span, 0.5);
  for (let n = 1; n <= 5; n++)
    for (let i of [0, 7, 10, 17]) test(i, 322 + n, n);
  for (let j = 0; j < Number(process.argv[2] || 1); j++)
    for (let i = 0; i < 20; i++)
      console.log(JSON.stringify(test(i, 1373 + 100 * j + i)));
}
