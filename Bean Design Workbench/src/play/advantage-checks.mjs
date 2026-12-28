import assert from "node:assert/strict";
import { Match, library, lineup } from "./engine.mjs";
import { inputs } from "./input.mjs";
import { chaseHeading, cargoPos } from "./mechanisms.mjs";
import { handleManta, mantaIndex, mantaPiece, rad } from "./advantage.mjs";
import { dockControl } from "./climbing.mjs";

for (const key of ["heist", "reef", "rebuilt"]) {
  const m = new Match(key);
  const press = (n) =>
    inputs(key, new Set(), {
      buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === n })),
      axes: [0, 0, 0, 0],
    });
  for (let i = 0; i < 17; i++) assert.equal(press(i).flip, i === 11);
  assert(
    !press(11).low && !press(11).climb && press(6).intake && press(7).score,
  );
  for (const b of m.bots)
    assert.equal(chaseHeading(b, b.i, true), chaseHeading(b, b.i, false));
  if (key === "heist") {
    for (const b of m.bots.slice(0, 2))
      for (const g of m.goals) {
        b.x = g.x + 0.12;
        b.y = g.y - Math.sign(g.y) * 0.77;
        m.player(b, {});
        m.player(b, press(7));
        const d = (p) => Math.hypot(b.x - p.x, b.y - p.y);
        assert.equal(
          d(b.goal),
          Math.min(...m.goals.map(d)),
          "nearest district from " + b.m.name,
        );
      }
  }
  m.dispose();
}
console.log(
  "R3 only, consistent player heading, closest district with either scoring mechanism",
);
let count = 0;
for (const t of Object.values(library)) {
  const slots = lineup(t.game);
  slots[0].id = t.id;
  const m = new Match(t.game, slots),
    b = m.bots[0];
  m.previewClimb(0);
  if (!t.climb) {
    assert(!m.demo);
    m.dispose();
    continue;
  }
  assert.equal(m.demo === b, true);
  if (t.game === "crystal") {
    // The Cave Exit uses job progress and its own hanging flag.
    while (!m.done && m.ticks < 600) m.step();
    assert(m.done && b.hanging && b.lift === 1 && b.end === 20, t.id);
    assert.equal(m.penalties.length, 0);
    count++;
    m.dispose();
    continue;
  }
  if (t.game === "beforecore") {
    // A drive-on Barn has no hanging clamp. Demand full deployment and the supported pose.
    while (!m.done && m.ticks < 600) {
      m.step();
      if (b.grade > 0) assert.equal(b.leg, 1);
      if (!m.done) assert(!b.end);
    }
    assert.equal(m.t, 6.25);
    assert.equal(m.total(0), 0);
    assert.equal(b.end, 10);
    assert.equal(b.lift, 1);
    assert(Math.abs(b.gradeZ - 0.3628) < 0.002);
    assert(Math.abs(b.grade - Math.atan(0.75)) < 1e-5);
    count++;
    m.dispose();
    continue;
  }
  b.x += 0.25;
  assert(!dockControl(b));
  b.x -= 0.25;
  let grip = 0;
  while (!m.done && m.ticks < 600) {
    m.step();
    if (b.hang?.clamped && !grip) grip = m.t;
    if (b.lift > 0) assert(grip > 0 && m.t > grip && b.hang.clamped);
    if (b.lift < 1) assert(!b.end);
  }
  assert(b.lift === 1 && b.end > 0 && m.total(0) === 0, t.id);
  if (t.id === "summit") {
    assert(Math.abs(m.t - 5.56) < 0.017);
    assert.equal(b.hang.up, 47 * 0.0254);
  }
  count++;
  m.dispose();
}
console.log(count, "docked climbs and game-specific preview poses");
{
  // Trench relay opens with Darwin's eight preloaded balls. A random
  // neutral rush collects more fuel before shooting and changes the rows.
  const m = new Match("rebuilt", lineup("rebuilt"), 1833, [], 1),
    b = m.bots[1],
    flights = new Set(),
    spans = new Map();
  assert(b.darwin && b.dumper && !b.m.climb);
  assert.equal(b.plan[1].cmd, "score");
  assert.equal(b.load, 8);
  for (let i = 0; i < 163; i++) {
    m.step();
    for (const c of b.cargo) assert(cargoPos(b, c).every(Number.isFinite));
    for (const f of m.flights)
      if (f.b === b && !flights.has(f)) {
        flights.add(f);
        assert([...f.origin, ...f.velocity].every(Number.isFinite));
        const side =
          -(f.origin[0] - b.x) * Math.sin(b.a) +
          (f.origin[1] - b.y) * Math.cos(b.a);
        if (!spans.has(i)) spans.set(i, []);
        spans.get(i).push(side);
      }
  }
  assert.equal(flights.size, 8);
  assert.equal(b.hopper.widest, 4);
  assert.equal(spans.size, 2);
  for (const row of spans.values()) {
    assert.equal(row.length, 4);
    assert(Math.max(...row) - Math.min(...row) > 0.32);
  }
  console.log(
    "Darwin launch offsets (m)",
    [...spans.values()].map((row) => row.map((x) => +x.toFixed(3))),
  );
  m.dispose();
}
{
  const m = new Match("reef"),
    b = m.bots[0],
    q = b.ma,
    modes = new Set();
  let top = 0,
    down = 0;
  for (let i = 0; i < 900; i++) {
    m.step();
    modes.add(q.mode);
    top = Math.max(top, q.travel);
    down = Math.min(down, q.wrist);
    assert(mantaPiece(b).every(Number.isFinite));
  }
  console.log("Manta", b.hits, "placements", Array.from(modes));
  assert(b.hits === 6 && top > 1.5 && down < -0.8);
  assert.equal(
    m.placed.filter((f) => f.b === b && f.guided && f.set === 2).length,
    1,
  );
  assert.equal(
    m.placed.filter((f) => f.b === b && f.guided && f.set === 3).length,
    2,
  );
  assert.equal(
    m.placed.filter((f) => f.b === b && f.guided && f.set === 4).length,
    3,
  );
  for (const pose of [
    "Funnel",
    "Hard stop",
    "Back-index",
    "Raise L4",
    "Dispense",
  ])
    assert(modes.has(pose), pose);
  b.placing = b.goal = null;
  b.intaking = false;
  b.load = 1;
  for (const [type, z] of [
    ["coral", 0.065],
    ["algae", 1.31],
    ["algae", 0.203],
  ]) {
    b.type = b.mode = type;
    mantaIndex(b, {
      type,
      x: b.x + (type === "coral" ? -0.6 : 0.54) * Math.cos(b.a),
      y: b.y + (type === "coral" ? -0.6 : 0.54) * Math.sin(b.a),
      z,
    });
    for (let i = 0; i < 200 && q.transfer; i++) {
      handleManta(b);
      assert(mantaPiece(b).every(Number.isFinite));
    }
    assert(!q.transfer, "transfer " + type + " " + z);
  }
  m.dispose();
}
