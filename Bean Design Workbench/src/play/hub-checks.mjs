import assert from "node:assert/strict";
import { Match } from "./engine.mjs";
import { hubCounting, hubPosition, processHubs, shiftGrace } from "./hub.mjs";
import { scoreboard } from "./scoreboard.mjs";
import { judgeRelease } from "./referee.mjs";

function fixture(key = "rebuilt") {
  const m = new Match(key);
  for (const p of m.pieces) m.physics.remove(p);
  m.pieces = [];
  m.rand = () => 0.5;
  return m;
}
function setTele(m, fieldTick) {
  m.ticks = fieldTick + 180;
  m.t = fieldTick / 60;
}
function enter(m, team = 0) {
  const b = m.bots[3 * team],
    p = m.goals[team];
  m.land({ b, p, hit: true, type: "fuel", x: p.x, y: p.y, z: p.z });
  return m.hubQueue.at(-1);
}

// Misdirected fuel still passes through the other counter. A wrong-hub
// exit changes alliance points only, never a station's earned points.
for (const team of [0, 1]) {
  const m = fixture(),
    b = m.bots[3 * team],
    g = m.goals[1 - team];
  setTele(m, 1500);
  const f = {
    b,
    p: m.goals[team],
    type: "fuel",
    r: 0.075,
    x: g.x,
    y: 0,
    z: g.z - 0.01,
  };
  b.x = 0;
  judgeRelease(m, f);
  f.p = m.physics.crossed(f, g.z + 0.01, g.x, 0);
  assert.equal(f.p, g);
  m.land({ ...f, hit: true });
  const q = m.hubQueue[0];
  assert(q.x * g.x > 0 && q.vx * g.x < 0);
  assert.equal(m.total(1 - team), 0);
  m.ticks = q.exit;
  processHubs(m);
  assert.equal(m.total(team), 0);
  assert.equal(m.total(1 - team), 1);
  assert.equal(m.penalties.length, 0);
  assert.equal(g.received, 1);
  assert.equal(b.earned, 0);
  m.dispose();
}

// Run a descending pass through the rigid-body rim. A pass uses the
// same entrance detector and exit sensor as a shot intentionally aimed.
{
  const m = fixture(),
    b = m.bots[0],
    g = m.goals[0];
  m.first = 1;
  setTele(m, 1799);
  const ball = {
    b,
    p: { ferry: true },
    feed: true,
    type: "fuel",
    x: g.x,
    y: 0,
    z: g.z + 0.011,
    vx: 0,
    vy: 0,
    vz: -2,
    age: 0,
    trail: [],
  };
  const home = b.x;
  b.x = 0;
  judgeRelease(m, ball);
  b.x = home;
  assert.equal(m.penalties.length, 0);
  m.physics.spawn(ball, true);
  m.flights.push(ball);
  m.physics.tick(true);
  assert.equal(m.flights.length, 0);
  assert.equal(m.hubQueue.length, 1);
  assert.deepEqual(
    m.penalties.map((f) => f.rule),
    ["G407"],
  );
  assert.equal(m.foulPoints[1], 15);
  const q = m.hubQueue[0];
  assert.equal(q.p, g);
  assert.equal(q.exit - q.entered, 79);
  assert(
    hubPosition(q, q.entered).every(
      (x, i) => Math.abs(x - [g.x, 0, g.z][i]) < 1e-6,
    ),
  );
  for (let i = q.entered + 1; i < q.exit; i++) {
    setTele(m, i - 180);
    m.physics.tick(true);
    assert.equal(m.pieces.length + b.hits + m.points[0], 0);
  }
  setTele(m, q.exit - 180);
  assert(!m.active(0) && hubCounting(m, 0));
  m.physics.tick(true);
  assert.equal(m.hubQueue.length, 0);
  assert.equal(b.hits, 1);
  assert.equal(m.points[0], 1);
  assert.equal(m.pieces.length, 1);
  assert.equal(m.penalties.length, 1);
  const out = m.pieces[0];
  assert(out.fromHub && out.body && out.vx > 0 && out.x < 0);
  assert(
    hubPosition(q, q.exit).every(
      (x, i) => Math.abs(x - [out.x, out.y, out.z][i]) < 1e-6,
    ),
  );
  assert(!m.eligible(out, b));
  for (let i = 0; i < 50; i++) {
    m.ticks++;
    m.t += 1 / 60;
    m.physics.tick(true);
  }
  assert(!out.fromHub);
  assert.equal(m.points[0], 1);
  m.dispose();
}

// Check both possible AUTO outcomes and all deactivations. Include
// fuel admitted after lights-out and the first tick of reactivation.
for (const first of [0, 1]) {
  const m = fixture();
  m.first = first;
  for (const start of [30, 55, 80, 105]) {
    const off = 1 - ((first + (start - 30) / 25) % 2);
    setTele(m, start * 60);
    assert(!m.active(off) && m.active(1 - off));
    assert.equal(shiftGrace(m, off), 3);
    for (const [offset, credit] of [
      [179, 1],
      [180, 1],
      [181, 0],
      [25 * 60 - 1, 0],
      [25 * 60, 1],
    ]) {
      const at = start * 60 + offset,
        prior = m.total(off),
        balls = m.pieces.length;
      setTele(m, at - 79);
      const q = enter(m, off);
      setTele(m, at);
      assert.equal(q.exit, m.ticks);
      processHubs(m);
      assert.equal(
        m.total(off) - prior,
        credit,
        "exit at " + m.t + " s, alliance " + off,
      );
      assert.equal(m.pieces.length, balls + 1);
      assert(m.pieces.at(-1).vx * m.bots[3 * off].s < 0);
    }
  }
  assert(m.active(0) && m.active(1));
  m.dispose();
}

{
  const m = fixture();
  for (let i = 0; i < 8; i++) enter(m);
  const rows = m.hubQueue;
  assert.equal(new Set(rows.slice(0, 4).map((q) => q.y)).size, 4);
  assert(rows.slice(4).every((q, i) => q.exit >= rows[i].exit + 4));
  m.ticks = rows.at(-1).exit;
  processHubs(m);
  processHubs(m);
  assert.equal(m.points[0], 8);
  assert.equal(m.pieces.length, 8);
  m.dispose();
}

// AUTO is frozen for three seconds. A ball clearing on the last tick
// contributes to the opener. A later one belongs only to teleop.
{
  const m = fixture();
  m.ticks = 1380 - 79;
  m.t = 20;
  m.award(m.bots[3], 15, "Tower");
  enter(m);
  m.step();
  enter(m, 1);
  while (m.ticks < 1380) m.step();
  assert.equal(m.t, 20);
  assert.deepEqual(m.auto, [1, 15]);
  assert.equal(m.first, 1, "only AUTO fuel decides which hub is dark first");
  m.step();
  assert.deepEqual(m.points, [1, 16]);
  assert.deepEqual(m.auto, [1, 15]);
  m.dispose();
}

for (const key of ["rebuilt", "reef"]) {
  const m = fixture(key);
  m.t = m.g.time;
  m.ticks = m.buzzerTick;
  const b = m.bots[0],
    held = b.load;
  assert.deepEqual(scoreboard(m, true), {
    time: "0:00",
    phase: "Assessing · 0:03",
  });
  for (let i = 1; i <= 180; i++) {
    assert(!m.done && m.assessing && m.disabled);
    m.step(0, { score: true, intake: true, climb: true, x: 1 });
    if (key === "rebuilt" && (i === 101 || i === 102)) enter(m);
    assert.equal(m.t, m.g.time);
    assert.equal(b.load, held);
    assert.equal(m.points[0], +(key === "rebuilt" && i === 180));
  }
  assert(m.done && !m.assessing);
  if (key === "rebuilt") {
    assert.equal(m.hubQueue.length, 1);
    assert.equal(m.hubQueue[0].exit, m.finishTick + 1);
    m.step();
    assert.equal(m.points[0], 1);
  }
  assert.deepEqual(scoreboard(m, false), { time: "0:00", phase: "Final" });
  m.dispose();
}
console.log(
  "Checked physical hub entry, four exit lanes, both shift orders, grace boundaries, AUTO attribution and post-match assessment.",
);
