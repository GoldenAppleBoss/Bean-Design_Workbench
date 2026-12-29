import { Match, library, lineup } from "./engine.mjs";
import { inputs } from "./input.mjs";
import assert from "node:assert/strict";
import { syncPayload } from "./drive.mjs";
import { moveSystems } from "./flow.mjs";
const frame = (m, count) => {
  for (let i = 0; i < count; i++) m.physics.tick(false);
};
{
  const m = new Match("reef"),
    p = m.pieces.find((p) => p.type === "coral"),
    ball = m.pieces.find(
      (q) => q.type === "algae" && Math.hypot(p.x - q.x, p.y - q.y) < 0.01,
    );
  assert(p.body && ball.body);
  frame(m, 160);
  assert(ball.z > 0.48, "unsupported stage " + ball.z);
  m.pieces.splice(m.pieces.indexOf(p), 1);
  m.physics.remove(p);
  frame(m, 180); // Allow the unseated ball to complete its rebounds.
  assert(Math.abs(ball.z - 0.203) < 0.015, "floating " + ball.z);
  assert(m.pieces.filter((q) => q.mounted).every((q) => !q.body));
  const b = m.bots[0],
    goal = { net: true, x: 0, y: 2.24, z: 2.02 };
  const f = {
    b,
    p: goal,
    x: 0,
    y: 2.24,
    z: 2.56,
    vz: -1,
    vx: 0.12,
    vy: 0.05,
    type: "algae",
    age: 0,
    trail: [],
  };
  m.physics.spawn(f, true);
  m.flights.push(f);
  const original = f.body;
  frame(m, 200);
  assert.equal(m.netBalls.length, 1);
  assert.equal(m.netBalls[0].body, original);
  assert.equal(m.points[b.team], 4);
  assert(m.netBalls[0].z > 2.1 && m.netBalls[0].z < 2.2);
  console.log("Unstacked algae height", ball.z, "net height", m.netBalls[0].z);
  m.dispose();
}
const pad = (...pressed) =>
  inputs("reef", new Set(), {
    buttons: Array.from({ length: 17 }, (_, i) => ({
      pressed: pressed.includes(i),
    })),
    axes: [],
  });
for (const robot of Object.values(library).filter((q) => q.game === "reef")) {
  const slots = lineup("reef");
  slots[0].id = robot.id;
  const m = new Match("reef", slots),
    b = m.bots[0];
  m.ticks = 2400;
  m.t = 37;
  Object.assign(b, {
    x: 1.8,
    y: -1.7,
    a: 0,
    live: true,
    load: 0,
    mode: "coral",
    type: "coral",
    cool: 0,
  });
  syncPayload(b);
  let last = 0;
  for (let i = 0; i < (robot.extra === "L1" ? 1 : 4); i++) {
    for (let j = 0; j < 88; j++) {
      m.drive(b, j === 0 ? pad(i) : pad());
      moveSystems(b, m);
    }
    const h = b.ma?.travel ?? b.elevator;
    assert(
      h > last + 0.03 && b.set === i + 1 && !b.goal,
      robot.id + " L" + (i + 1) + " height " + h,
    );
    last = h;
  }
  const p = m.drop(
    b.x + (b.manta || ["undertow", "op25"].includes(robot.id) ? -0.6 : 0.6),
    b.y,
    "coral",
    0,
    0,
    0,
    0.067,
  );
  m.takePiece(b, p);
  assert(!b.load, "folded " + robot.id);
  for (let j = 0; j < 65 && !b.load; j++) {
    b.intaking = true;
    m.drive(b, pad(6));
    moveSystems(b, m);
  }
  assert.equal(b.load, 1, robot.id + " could not ground intake");
  assert(b.deploy >= 0.79 && !!(b.acquire || b.ma?.transfer));
  if (["undertow", "op25"].includes(robot.id)) {
    assert(b.acquire.point[0] < 0);
    b.load = 0;
    b.acquire = null;
    m.takePiece(b, m.drop(b.x + 0.6, b.y, "coral", 0, 0, 0, 0.067));
    assert.equal(b.load, 0, "coral bypassed rear collector");
  }
  m.dispose();
}
console.log("All 2025 floor intakes and independent lift setpoints passed");
