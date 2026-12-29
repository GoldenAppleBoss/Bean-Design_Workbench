import assert from "node:assert/strict";
import { Match, library, lineup } from "./engine.mjs";
import { inputs } from "./input.mjs";
import { syncPayload } from "./drive.mjs";
const { cos, sin, hypot, abs, max, PI, atan2 } = Math;
const vec = (x = 0, y = 0, z = 0) => ({ x, y, z }),
  deg = 180 / PI;
const pad = { buttons: [], axes: [0, 0, 0, 0] },
  keys = new Set();
const report = [];
function trial(model, load = 0) {
  const key = model.game,
    slots = lineup(key);
  slots[0].id = model.id;
  const m = new Match(key, slots),
    h = m.physics,
    b = m.bots[0];
  // Level skid pad. Keep the live Rapier chassis, controller and inertia,
  // remove game traffic and disable field contacts on the test vehicle only.
  for (const p of m.pieces) h.remove(p);
  for (const w of m.bots.slice(1)) w.body.setEnabled(false);
  for (let n = 0; n < b.body.numColliders(); n++)
    b.body.collider(n).setCollisionGroups(0);
  m.bots = [b];
  m.pieces = [];
  // BioTurret keeps its preload in its own list, and drives gently with it.
  if (b.r2) b.r2.seeds = [];
  m.ticks = 2400;
  m.t = 37;
  function step(x = 0, y = 0, turn = 0) {
    pad.axes[0] = x;
    pad.axes[1] = -y;
    pad.axes[2] = -turn;
    m.drive(b, inputs(key, keys, pad));
    h.tick(false);
    m.ticks++;
    m.t += 1 / 60;
  }
  function runUp(left, a = 0) {
    Object.assign(b, {
      x: -5.3,
      y: 0,
      a,
      vx: 0,
      vy: 0,
      omega: 0,
      ax: 0,
      ay: 0,
      live: true,
      brake: null,
      load,
      cargo: [],
      deploy: 0,
      stuck: 0,
      pods: null,
    });
    b.body.setTranslation(vec(b.x, b.y, 0.134), true);
    b.body.setRotation({ ...vec(0, 0, sin(a / 2)), w: cos(a / 2) }, true);
    b.body.setLinvel(vec(), true);
    b.body.setAngvel(vec(), true);
    syncPayload(b);
    for (let n = 0; n < 60; n++) step(left);
  }
  let worst = 0,
    drift = 0,
    cut = 0,
    cut100 = 0,
    yaw90 = 0,
    slow = 0,
    full = 0,
    residual = 0,
    peakRatio = 0;
  for (const [angle, a] of [
    [90, 0],
    [-90, 0.42],
    [120, 0.7],
    [-45, -1.1],
    [180, 0],
  ]) {
    runUp(1, a);
    const x = b.x,
      start = b.a,
      target = angle / deg;
    let yaw = 0;
    for (let i = 0; i < 58; i++) {
      step(cos(target), sin(target));
      assert(
        !b.action.includes("High net"),
        "trial reached trench safety zone",
      );
      const error = b.a - start;
      yaw = max(yaw, abs(atan2(sin(error), cos(error))) * deg);
      if (angle === 90 && i === 5) cut100 = b.vy;
      if (angle === 90) cut = max(cut, b.x - x);
    }
    worst = max(worst, yaw);
    if (angle === 90) yaw90 = yaw;
    residual = max(residual, hypot(b.vx - b.requestX, b.vy - b.requestY));
  }
  for (const p of [0.65, 1]) {
    runUp(p);
    const start = b.x;
    for (let i = 0; i < 45; i++) step();
    if (p === 1) full = b.x - start;
    else slow = b.x - start;
    const ox = b.x,
      oy = b.y;
    // Xbox resting noise on both sticks after a snap to centre.
    for (let i = 0; i < 60; i++) step(0.082, 0.045, 0.091);
    drift = max(drift, hypot(b.x - ox, b.y - oy), abs(b.omega));
  }
  runUp(1);
  for (let i = 0; i < 60; i++) {
    step(1, 0, 1);
    if (i < 35) continue;
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        const rx = sx * b.axleX * cos(b.a) - sy * b.axleY * sin(b.a),
          ry = sx * b.axleX * sin(b.a) + sy * b.axleY * cos(b.a);
        peakRatio = max(
          peakRatio,
          hypot(b.vx - b.omega * ry, b.vy + b.omega * rx) / model.speed,
        );
      }
  }
  report.push({
    id: model.id,
    load,
    cut,
    cut100,
    yaw90,
    worst,
    slow,
    full,
    drift,
    peakRatio,
    residual,
  });
  m.dispose();
}
for (const model of Object.values(library)) trial(model);
trial(library.dumper, 36);
const summary = (row) =>
  Object.entries(row)
    .map(([k, v]) => k + " " + (typeof v === "number" ? v.toFixed(3) : v))
    .join(" ");
for (const row of report)
  if (["summit", "dumper", "manta", "biobean"].includes(row.id))
    console.log(summary(row));
for (const r of report) {
  const detail = summary(r);
  assert(r.worst < 0.25 && r.residual < 0.08, detail);
  assert(r.cut100 > 0.38 && r.cut < 1.18 * r.full, detail);
  assert(r.drift < 0.0005 && r.peakRatio <= 1.005, detail);
  assert(r.full > 0.3 && r.slow > 0 && r.slow < 0.38 * r.full, detail);
}
const [empty, loaded] = report.filter((r) => r.id === "dumper");
assert(empty.full < 0.74 && empty.slow < 0.25 && empty.cut < 0.81);
assert(loaded.full > empty.full && loaded.slow > empty.slow);
console.log(report.length, "gamepad trials including full payload");
for (const key of [
  "worst",
  "drift",
  "full",
  "residual",
  "peakRatio",
  "cut",
  "cut100",
]) {
  const sorted = report.slice().sort((a, b) => a[key] - b[key]);
  console.log(
    key,
    "min",
    sorted[0].id,
    sorted[0][key].toFixed(5),
    "max",
    sorted.at(-1).id,
    sorted.at(-1)[key].toFixed(5),
  );
}
