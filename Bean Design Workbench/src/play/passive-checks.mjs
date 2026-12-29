import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { Match } from "./engine.mjs";
import { inputs } from "./input.mjs";
import {
  passiveLimits as L,
  rollerReach,
  rail,
  mouth,
  seated,
  pickPose,
  facing,
  feedRPM,
} from "./bio-pick.mjs";
const { abs, cos, sin, hypot, PI, max, atan, tan } = Math,
  rad = PI / 180;
const near = (x, y, tol = 1e-6) => assert(abs(x - y) < tol, x + " vs " + y);
const residual = (a) => abs(atan(tan(a))) / rad;
const fix = (x) => +x.toFixed(5);
function setup(heading, j) {
  const m = new Match("beforecore"),
    b = m.bots[1];
  m.ticks = 1080;
  m.t = 15;
  m.human = () => {};
  const drive = m.drive.bind(m);
  m.drive = (bot, u) => {
    if (bot === b) drive(bot, u);
  };
  for (const other of m.bots) if (other !== b) other.body.setEnabled(false);
  if (!j) {
    m.supply[0]++;
    b.load = 0;
    b.seedCenters = [];
    b.seedSides = [];
    b.seedYaws = [];
  }
  b.a = heading * rad;
  b.body.setRotation({ x: 0, y: 0, z: sin(b.a / 2), w: cos(b.a / 2) }, true);
  return { m, b };
}
function place(m, b, yaw, y = 0, x = 1.8) {
  const p = m.drop(
    b.x + cos(b.a) * x - sin(b.a) * y,
    b.y + sin(b.a) * x + cos(b.a) * y,
    0.07366,
  );
  const a = (b.a - yaw * rad) / 2;
  m.supply[0]--;
  p.q = { x: 0, y: 0, z: sin(a), w: cos(a) };
  p.body.setRotation(p.q, true);
  return p;
}
function command(heading, controller) {
  const pad = controller
    ? {
        axes: [0, -1, 0, 0],
        buttons: Array.from({ length: 17 }, (_, i) => ({ value: +(i === 6) })),
      }
    : null;
  const keys = new Set(controller ? [] : ["KeyW", "KeyF"]);
  return inputs("beforecore", keys, pad, heading - PI / 2);
}
const rows = [];
function approach(heading, yaw, mm, j, controller) {
  const { m, b } = setup(heading, j),
    p = place(m, b, yaw, mm * 0.001);
  // Reproduce the 1 m/s CAD experiment with an explicit throttle.
  const a = b.a,
    u = { ...command(a, controller), speed: mouth.speed / b.speed };
  assert(u.intake && !u.score && !u.turn);
  let f,
    prevYaw,
    prevPos,
    travel = 0,
    turn = 0,
    maxTurn = 0,
    maxStep = 0,
    first,
    throat,
    exit,
    tick;
  let speed = Infinity;
  for (let i = 1; i <= 169; i++) {
    m.step(b.i, u);
    assert.equal(m.inventory(), 60);
    near(b.requestX, mouth.speed * cos(a));
    near(b.requestY, mouth.speed * sin(a));
    assert.equal(b.requestYaw, 0);
    assert.equal(b.stickRate, 0);
    if (j) assert.equal(b.seedCenters[0], rail.rear);
    if (!b.acquiring) {
      if (!f) continue;
      tick = i;
      break;
    }
    if (!f) {
      f = b.acquiring;
      first = i;
      assert(!p.body);
      near(
        f.initial.forward,
        rollerReach(f.initial.yaw, p.z, p.r, b.m.id === "biobean"),
        0.00005,
      );
      near(f.initial.side, mm * 0.001, 0.0002);
      assert(residual(f.initial.yaw - yaw * rad) < 0.05);
      prevYaw = f.initial.yaw;
      prevPos = [f.initial.forward, f.initial.side, 0.07366];
    }
    assert.equal(f, b.acquiring);
    assert(!b.deploy && !b.leg && !b.indexing && b.mouth === 1);
    assert.equal(f.yaw, b.seedYaws[j]);
    assert.equal(f.side, b.seedSides[j]);
    const pos = pickPose(f);
    const delta = abs(f.yaw - prevYaw),
      span = hypot(...prevPos.map((v, k) => v - pos[k]));
    maxTurn = max(maxTurn, delta / rad);
    maxStep = max(maxStep, span * 1000);
    turn += delta / rad;
    if (!throat && !f.reverse && !f.fault) {
      assert.equal(b.rpm, feedRPM);
      speed = Math.min(speed, b.vx * cos(a) + b.vy * sin(a));
      travel += hypot(b.x - b.tickX, b.y - b.tickY);
      if (f.transferred) {
        assert.equal(f.passive.status, "ready");
        near(pos[0], f.passive.forward);
        near(pos[2], f.passive.z, 0.0001);
        near(f.yaw, f.passive.yaw);
        throat = i;
        exit = f.yaw;
      }
    } else if (throat) {
      assert(delta < 15 * rad);
      exit = f.yaw;
    }
    prevPos = pos;
    prevYaw = f.yaw;
  }
  const outcome = !f
    ? "miss"
    : b.load === j + 1 && !b.acquiring
      ? "seat"
      : f.fault || "pending";
  if (outcome === "seat") {
    assert(throat && tick && seated(b) && f.entered && !f.reverse);
    exit = f.yaw;
    assert.equal(b.seedYaws[j], exit);
    assert(residual(exit) <= L.feedYaw / rad);
    assert(speed > 0.98 && travel > 0.08);
    assert(maxStep < 40 && maxTurn < 45);
    if (abs(yaw) > 20) assert(turn > abs(yaw) - 4);
  }
  rows.push([
    heading,
    yaw,
    mm,
    j,
    controller ? "LT" : "F",
    outcome,
    first,
    throat,
    tick,
    f ? fix(f.initial.speed) : "",
    f ? fix(f.yaw / rad) : "",
    f ? fix(residual(f.yaw)) : "",
    f ? fix(f.side * 1000) : "",
    fix(turn),
    fix(maxTurn),
    fix(maxStep),
    fix(travel * 1000),
    f ? fix(speed) : "",
    f ? fix(f.passive.sideDeflection * 1000) : "",
    f ? fix(f.passive.sideLoad) : "",
  ]);
  m.dispose();
}
const offsets = process.env.QUICK
  ? [0]
  : [-74, -60, -50, -40, -25, -20, -10, -4, 0, 10, 20, 25, 40, 50, 60, 74];
for (const heading of process.env.QUICK ? [0] : [0, -10, 10])
  for (let yaw = -90; yaw <= 90; yaw += 15)
    for (const mm of offsets)
      approach(heading, yaw, mm, heading < 0 ? 0 : 1, rows.length % 2);
for (const mm of offsets) {
  const set = rows.filter((r) => r[2] === mm),
    seats = set.filter((r) => r[5] === "seat");
  console.log(
    mm,
    "mm side",
    seats.length,
    "of",
    set.length,
    "seated. Failed entries by heading, yaw and reason",
    set.filter((r) => r[5] !== "seat").map((r) => [r[0], r[1], r[5]]),
  );
}
const fields =
  "heading_deg,yaw_deg,offset_mm,pocket,input,outcome,capture_tick,handoff_tick,seated_tick,approach_mps,final_deg,residual_deg,side_mm,yaw_travel_deg,max_step_deg,max_step_mm,throat_drive_mm,min_forward_mps,guide_deflection_mm,guide_load_N";
if (process.env.PASSIVE_CSV)
  writeFileSync(
    process.env.PASSIVE_CSV,
    [fields, ...rows.map((r) => r.join(","))].join("\n") + "\n",
  );
assert(rows.every((r) => r[5] === "seat"));
// Outside the opening, raised or moving away, the Seed stays in Rapier.
for (const [side, x, z, v] of [
  [0.13, L.x, 0.07366, 1],
  [-0.13, L.x, 0.07366, 1],
  [0, L.x, 0.125, 1],
  [0, L.x, 0.07366, -1],
  [0, 0.39, 0.07366, 1],
]) {
  const { m, b } = setup(0, 1);
  b.mouth = 1;
  b.vx = v;
  const p = place(m, b, 90, side, x);
  p.z = z;
  m.pickup(b);
  assert(p.body && !b.acquiring && b.load === 1);
  assert.equal(m.inventory(), 60);
  m.dispose();
}
// While contact is moving the Seed the sticks still work. Disable
// holds the pose. Manual reverse preserves orientation and rear cargo.
for (const a of [90, -45]) {
  const { m, b } = setup(0, 1);
  place(m, b, a);
  for (let i = 0; i < 110; i++) {
    m.step(b.i, { ...command(0, true), speed: 1 / b.speed });
    if (b.acquiring?.passive.age > 0.085) break;
  }
  const f = b.acquiring;
  assert(f && !f.transferred && !f.entered);
  const pause = [f.passive.ticks, ...pickPose(f), f.yaw];
  for (let i = 0; i < 20; i++) m.updateSeeds(new Map(), true);
  assert.deepEqual([f.passive.ticks, ...pickPose(f), f.yaw], pause);
  m.drive(b, { intake: true, x: -0.5, y: 0.75, turn: 0.68 });
  near(b.requestX, -0.5 * b.speed);
  near(b.requestY, 0.75 * b.speed);
  near(b.stickRate, 0.68);
  const angle = f.yaw;
  for (let i = 0; i < 60 && b.acquiring; i++) {
    m.drive(b, { eject: true });
    m.updateSeeds(new Map(), false);
    assert.equal(m.inventory(), 60);
    assert.equal(b.seedCenters[0], rail.rear);
  }
  assert(!b.acquiring && b.load === 1 && m.pieces.length === 1);
  assert(residual(facing(m.pieces[0], b.a).yaw - angle) < 1e-4);
  m.dispose();
}
console.log(
  "Misses, disable, in-contact steering, reverse, rear isolation and inventory passed.",
);
for (const door of [false, true]) {
  const { m, b } = setup(0, 0),
    yaw = [],
    side = [];
  b.scoreDoor = door;
  for (const angle of [-75, 90]) {
    place(m, b, angle);
    for (let i = 0; i < 160; i++) {
      m.step(b.i, { ...command(0, angle === 90), speed: 1 / b.speed });
      assert.equal(m.inventory(), 60);
      if (seated(b) && b.load > yaw.length) break;
    }
    assert(seated(b) && b.load === yaw.length + 1);
    yaw.push(b.seedYaws.at(-1));
    side.push(b.seedSides.at(-1));
    assert.deepEqual(b.seedYaws, yaw);
    for (let i = 0; i < 44; i++) m.step(b.i, {});
  }
  for (let i = 0; i < 700 && (b.load || m.flights.length); i++) {
    const old = b.tries;
    m.step(b.i, { score: true });
    assert.equal(m.inventory(), 60);
    if (old === b.tries) continue;
    const f = m.flights.at(-1),
      j = door ? 1 - old : old;
    assert.equal(f.yaw, yaw[j]);
    assert(residual(f.yaw) < L.feedYaw / rad);
    assert(abs(sin(f.rotation + f.yaw - b.a)) < 0.005);
    assert(
      abs(
        sin(f.rotation + f.yaw) * (b.x - f.origin.x) +
          cos(f.rotation + f.yaw) * (f.origin.y - b.y) -
          side[j],
      ) < 0.003,
    );
  }
  assert.equal(b.tries, 2);
  assert.equal(b.load, 0);
  assert.equal(b.hits, 2);
  console.log(
    door ? "Door" : "Silo",
    "paired release after two forward pickups. Residuals (deg)",
    yaw.map((t) => fix(residual(t))),
    b.hits,
    "hits.",
  );
  m.dispose();
}
