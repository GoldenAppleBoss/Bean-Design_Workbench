import assert from "node:assert/strict";
import { Match, lineup } from "./engine.mjs";
import { standing, exitDock } from "./cavern.mjs";
import model from "../crystal/model.js";
import { inputs } from "./input.mjs";
const game = "crystal",
  bots = lineup(game);
function inventory(m) {
  const n =
    m.mine.flat().reduce((a, b) => a + b, 0) +
    m.bots.reduce((s, b) => s + b.load, 0) +
    m.goals.reduce((s, g) => s + g.stack.length, 0) +
    m.pieces.length;
  assert.equal(n, 112);
  assert(m.goals.every((g) => g.stack.length <= 4));
  assert(m.bots.every((b) => b.load === 0 || b.load === 1));
}
const pad = (i) =>
  inputs(game, new Set(), {
    buttons: Array.from({ length: 16 }, (_, j) => ({ pressed: i === j })),
  });
for (const [i, key] of [
  [6, "intake"],
  [7, "score"],
  [5, "special"],
  [4, "eject"],
  [10, "climb"],
])
  assert.equal(pad(i)[key], true);
for (const [i, k] of [
  [1, 1],
  [2, 2],
  [3, 3],
  [0, 4],
]) {
  assert.equal(pad(i).set, k);
  assert(!pad(i).climb && !pad(i).fold);
}
for (let k = 0; k <= 4; k++) {
  const m = new Match(game, bots, 1833, [], k);
  assert.equal(m.pieces.length, 16);
  assert.equal(m.goals.length, 24);
  for (let i = 0; i < 1080; i++) {
    m.step();
    for (const b of m.bots)
      assert(
        b.s * b.x >
          Math.abs(Math.cos(b.a)) * b.hx + Math.abs(Math.sin(b.a)) * b.hy,
        "Keep bumpers on the starting half",
      );
  }
  assert(!m.disabled);
  inventory(m);
  console.log(
    "Opening",
    k,
    m.auto,
    m.auton.contacts,
    m.bots.map((b) => b.hits),
  );
  assert(!m.auton.contacts);
  if (k) {
    assert(m.auto.every((n) => n >= 26));
    assert(m.bots.every((b) => b.hits === 2));
    if (k === 4) assert.deepEqual(m.classified, [1, 1]);
  } else assert.deepEqual(m.auto, [6, 6]);
  if (k === 1) {
    while (!m.done) m.step();
    inventory(m);
    assert(m.bots.every((b) => b.hits > 3 && Number.isFinite(b.meters)));
    assert(m.climbs.every((r) => r.length <= 1));
    assert(m.access === 0 || m.access === 1);
    console.log(
      "Final",
      m.points,
      m.bots.map((b) => b.hits),
      m.climbs,
    );
  }
  m.dispose();
}
const teams = [
  {
    style: 3,
    order: [1, 2, 0],
    tune: [{ speed: 2.25, sweep: 1.5, delay: 0.4 }, {}, {}],
  },
  { style: 4, order: [3, 5, 4], tune: [{}, {}, {}] },
];
const m = new Match(game, bots, 1833, [], { teams });
const b = m.bots[1];
assert.equal(b.caveLane, 0);
assert.equal(b.autoSpeed, 2.25);
assert.equal(b.pickSpeed, 1.5);
for (let i = 0; i < 22; i++) m.step();
assert(Math.hypot(b.vx, b.vy) < 0.01);
while (m.ticks < 1080) m.step();
assert.deepEqual(m.points, [34, 29]);
assert.deepEqual(
  m.auto,
  m.points.map((n, i) => n + m.foulPoints[i]),
);
m.step(1, { set: 1, x: 1, intake: true });
assert.equal(b.set, 1);
assert(b.requestX > 2.7);
assert.equal(m.total(1), m.points[1] + m.foulPoints[1] + m.protectedPoints[1]);
m.dispose();
for (const which of ["previewClimb", "previewMechanisms"]) {
  const demo = new Match(game);
  demo[which](2);
  for (let j = 0; j < 1770 && !demo.done; j++) demo.step();
  assert(demo.done);
  assert.equal(
    demo.demo[which === "previewClimb" ? "end" : "hits"],
    which === "previewClimb" ? 20 : 3,
  );
  if (which === "previewMechanisms")
    assert.equal(demo.gems[demo.demo.team], "practice");
  demo.dispose();
}
const blocked = new Match(
  game,
  bots,
  1833,
  [{ x: 4.13, y: -3.45, r: 0.14 }],
  1,
);
assert(blocked.auton.errors.length > 0);
blocked.dispose();
console.log(
  "Pads, assignments, speeds, delays, scoring, inventory, preview and start checks passed",
);
// Isolate each driver command in a fixed approach pose, with live drivetrain,
// game-piece bodies and the same advancing clock as a match.
const previous = bots.map((bot) => ({ ...bot, id: "sounder" }));
const live = new Match(game, previous, 1833, [], 0);
const pilot = live.bots[0];
for (const other of live.bots.slice(1)) other.body.setEnabled(false);
live.bots = [pilot];
live.ticks = 1081;
live.t = 15.0167;
function station(x, y, a) {
  Object.assign(pilot, { x, y, a, vx: 0, vy: 0, omega: 0, brake: null });
  pilot.body.setTranslation({ x, y, z: 0.134 }, true);
  pilot.body.setRotation(
    { x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) },
    true,
  );
  pilot.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
  pilot.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
}
function run(action, frames) {
  for (let i = 0; i < frames; i++) {
    live.ticks++;
    live.t += 1 / 60;
    pilot.live = true;
    live.drive(pilot, action);
    live.physics.tick(false);
  }
}
const pole = live.goals[11],
  dock = pole.dock;
station(dock.x, dock.y, dock.a);
run({ score: true, set: 2 }, 160);
assert.equal(pilot.hits, 1);
assert.equal(pole.stack.length, 1);
station(5.85, -2.772, Math.PI);
run({ intake: true }, 95);
assert.equal(pilot.load, 1);
assert.equal(pilot.color, 0);
station(7.47, 1.442, 0);
run({ special: true }, 95);
assert.equal(live.classified[0], 1);
assert(!pilot.load);
station(4.699, 3.55, Math.PI);
run({ climb: true }, 5);
assert.equal(pilot.engaged, 0);
live.access = 0;
live.t = 135;
live.ticks = 135 * 60 + 180;
station(
  4.129 + 1.557 * Math.cos((5 * Math.PI) / 8),
  1.557 * Math.sin((5 * Math.PI) / 8),
  (-3 * Math.PI) / 8,
);
run({ set: 3, score: true }, 245);
assert.equal(pilot.gem, true);
station(0.9144, 0, Math.PI);
run({ set: 4, score: true }, 145);
assert.equal(live.gems[0], "jewelry");
assert.equal(live.total(0), 35);
live.dispose();
console.log(
  "Held RT, LT, RB, endgame gating, Gemstone pickup and Jewelry placement passed",
);
// Keep the rigid bumper live. The old vertex-aligned pose was displaced by
// about three inches, yet the simulation still awarded a successful pickup.
for (const seat of [0, 3])
  for (let face = 0; face < 4; face++) {
    const sim = new Match(game, previous, 1833, [], 0),
      bot = sim.bots[seat];
    for (const other of sim.bots)
      if (other !== bot) other.body.setEnabled(false);
    sim.bots = [bot];
    sim.access = bot.team;
    sim.t = 135;
    sim.ticks = 8280;
    const a = (face * Math.PI) / 2 + Math.PI / 8,
      angle = Math.atan2(-Math.sin(a), -bot.s * Math.cos(a));
    const x = bot.s * (4.129 + 1.557 * Math.cos(a)),
      y = 1.557 * Math.sin(a);
    Object.assign(bot, { x, y, a: angle, live: true, load: 0 });
    bot.body.setTranslation({ x, y, z: 0.134 }, true);
    bot.body.setRotation(
      { x: 0, y: 0, z: Math.sin(angle / 2), w: Math.cos(angle / 2) },
      true,
    );
    for (let i = 0; i < 245; i++) {
      sim.drive(bot, { set: 3, score: true });
      sim.physics.tick(false);
      assert(
        Math.hypot(bot.x - x, bot.y - y) < 0.012,
        "Cave displaced bumper at " + [seat, face, i],
      );
    }
    assert(bot.gem && sim.gems[bot.team] === "carried");
    sim.dispose();
  }
console.log("Eight flat-face pickups held alignment");
// Seat on each rung with the balanced hook offset during driver control.
for (const seat of [0, 1, 3, 4]) {
  const sim = new Match(game, bots, 1833, [], 0),
    car = sim.bots[seat];
  for (const w of sim.bots) if (w !== car) w.body.setEnabled(false);
  sim.bots = [car];
  sim.ticks = 135 * 60 + 180;
  sim.t = 135;
  const { x, y, a, rung } = car.dock;
  Object.assign(car, { x, y, a, load: 0, live: true });
  car.body.setTranslation({ x, y, z: 0.134 }, true);
  car.body.setRotation(
    { x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) },
    true,
  );
  for (let j = 0; j < 20; j++) {
    sim.ticks++;
    sim.t += 1 / 60;
    sim.drive(car, { climb: true });
    sim.physics.tick(false);
  }
  car.hookFault = seat % 2 ? "left" : "right";
  for (let j = 0; j < 170; j++) {
    sim.ticks++;
    sim.t += 1 / 60;
    sim.drive(car, { climb: true });
    sim.physics.tick(false);
  }
  assert(
    !car.hanging && !car.end && !car.lift && car.job?.failed,
    "Single-hook loading on seat " + seat + " " + car.action,
  );
  car.hookFault = null;
  for (let j = 0; j < 230; j++) {
    sim.ticks++;
    sim.t += 1 / 60;
    sim.drive(car, { climb: true });
    sim.physics.tick(false);
  }
  assert(
    car.hanging && car.end === 20,
    "Climb failed on seat " + seat + " " + car.action,
  );
  assert(
    Math.abs(car.x - 0.0127 * Math.cos(car.a) - car.s * [4.699, 5.316][rung]) <
      0.012,
  );
  sim.dispose();
}
console.log(
  "BEAN Onyx v27 driver climb passed on both alliances and both rungs",
);
assert(
  pad(15).traverse && pad(15).climb && inputs(game, new Set(["KeyT"])).traverse,
);
for (const seat of [0, 1, 3, 4])
  for (const miss of [false, true]) {
    const sim = new Match(game, bots, 1833, [], 0),
      car = sim.bots[seat];
    for (const w of sim.bots) if (w !== car) w.body.setEnabled(false);
    sim.bots = [car];
    sim.ticks = 135 * 60 + 180;
    sim.t = 135;
    const { x, y, a, rung } = exitDock(car.s, car.dock.rung, car, true);
    Object.assign(car, { x, y, a, load: 0, live: true, highFault: miss });
    car.body.setTranslation({ x, y, z: 0.134 }, true);
    car.body.setRotation(
      { x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) },
      true,
    );
    for (let i = 0; i < 630; i++) {
      sim.ticks++;
      sim.t += 1 / 60;
      sim.drive(car, pad(15));
      sim.physics.tick(false);
      if (car.exitPose?.dx > 0) assert(car.exitPose.onHigh);
      assert(car.end <= 20);
    }
    assert.equal(car.end, 20);
    assert.equal(car.exitPose.onHigh, !miss);
    assert.equal(car.exitPose.onLow, miss);
    assert(Math.abs(car.x - x - (miss ? 0 : 0.623824 * Math.cos(a))) < 0.002);
    assert.deepEqual(sim.climbs[car.team], [rung + (miss ? 0 : 2)]);
    assert.equal(standing(sim, car.team).move, 20);
    sim.dispose();
  }
const tr = new Match(game);
tr.previewClimb(3, true);
for (let i = 0; i < 600 && !tr.done; i++) tr.step();
assert(tr.done && tr.demo.exitPose.onHigh && tr.demo.end === 20);
tr.dispose();
console.log(
  "Traversal and failed High capture passed on four approaches, both alliances and preview",
);
for (const i of [0, 1, 3, 4]) {
  const m = new Match("crystal", lineup("crystal"), 1833, [], 0);
  const hi = m.bots[i],
    lo = m.bots[i + (i % 3 === 0 ? 1 : -1)];
  for (const bot of m.bots)
    if (bot !== hi && bot !== lo) bot.body.setEnabled(false);
  m.bots = [hi, lo];
  for (const b of m.bots) {
    const g = exitDock(b.s, b.dock.rung, b, b === hi);
    const { x, a } = g,
      y = g.y - (b === hi ? 0.45 : 1.55);
    Object.assign(b, { x, y, a, live: true, load: 0 });
    b.body.setTranslation({ x, y, z: 0.134 }, true);
    b.body.setRotation(
      { x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) },
      true,
    );
  }
  const ends = [];
  for (let j = 1; j <= 900; j++) {
    m.ticks = 135 * 60 + 180 + j;
    m.t = 135 + j / 60;
    m.drive(hi, { climb: true, traverse: true });
    m.drive(lo, { climb: true });
    m.physics.tick(false);
    if (!ends[0] && hi.exitPose?.onHigh && !hi.job) ends[0] = j / 60;
    if (!ends[1] && lo.hanging) ends[1] = j / 60;
  }
  assert(ends[0] < 15 && ends[1] < 15 && standing(m, hi.team).move === 40);
  console.log(i, hi.action, lo.action, ends, standing(m, hi.team).move);
  m.dispose();
}
assert(
  pad(14).summit &&
    pad(14).climb &&
    inputs(game, new Set(["KeyV"])).summit &&
    !pad(15).summit,
);
// Aligned footprints include the partially tipped slapdown on the rear.
const outerRoller = model
  .make()
  .find((p) => p.label === "Hex tube" && p.joint === "roller0");
function envelope(car) {
  const pose = car.exitPose;
  const rear = pose
    ? Math.max(16.25, 1.64 - model.transform(outerRoller, pose)[0])
    : 16.25;
  const offset = (0.0254 * (rear - 16.25)) / 2;
  return [car.x - offset * Math.cos(car.a), 0.41275 + offset];
}
for (const seat of [0, 1, 3, 4])
  for (const live of [false, true]) {
    const m = new Match(game);
    m.previewClimb(seat, "trio");
    const plan = m.trial,
      team = m.demo.team,
      side = plan[0].dock.rung;
    const cars = plan.map((p) => m.bots[p.i]);
    if (live) {
      m.demo = m.trial = null;
      m.exitPlans = [null, null];
      m.t = 135;
      m.ticks = 135 * 60 + 180;
    }
    let elapsed,
      clear = Infinity,
      intakeRoom = Infinity;
    for (let j = 1; j <= 900 && !m.done; j++) {
      if (live) m.step(seat, pad(14));
      else m.step();
      if (!elapsed && cars.every((b) => b.hanging && !b.job)) elapsed = j / 60;
      for (let k = 1; k < 3; k++)
        for (let l = 0; l < k; l++) {
          const a = cars[k],
            b = cars[l];
          clear = Math.min(
            clear,
            Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) - 0.8255,
          );
          const [xa, wa] = envelope(a),
            [xb, wb] = envelope(b);
          intakeRoom = Math.min(
            intakeRoom,
            Math.max(Math.abs(xa - xb) - wa - wb, Math.abs(a.y - b.y) - 0.8255),
          );
        }
    }
    assert(
      elapsed < 15 && clear > 0 && intakeRoom > 0,
      "clearance " + intakeRoom,
    );
    assert.deepEqual([...m.climbs[team]].sort(), [side, 3 - side, 4 + side]);
    assert(cars[0].exitPose.onTop && cars[1].exitPose.onHigh);
    assert.equal(m.points[team], 60);
    console.log(
      "Three Onyx",
      seat,
      live ? "driver" : "preview",
      elapsed,
      clear,
      intakeRoom,
    );
    m.dispose();
  }
for (const fault of ["topFault", "highFault", null]) {
  const m = new Match(game);
  m.previewClimb(0, "summit");
  if (fault) m.demo[fault] = true;
  for (let j = 0; j < 750 && !m.done; j++) m.step();
  assert(m.done && m.demo.end === 20);
  const q = m.demo.exitPose;
  assert(
    fault === "topFault"
      ? q.onHigh && !q.onTop
      : fault
        ? q.onLow && !q.onHigh
        : q.onTop && !q.onHigh,
  );
  m.dispose();
}
