import assert from "node:assert/strict";
import { Match, lineup } from "./engine.mjs";
import { plans } from "./auto.mjs";
const config = {
  teams: [
    {
      style: 6,
      order: [1, 0, 2],
      tune: [{ speed: 3.25, sweep: 2.4, delay: 0.4 }, {}, {}],
    },
    { style: 5, order: [3, 5, 4], tune: [{}, {}, {}] },
  ],
};
const slots = lineup("rebuilt");
const m = new Match("rebuilt", slots, 1833, [], structuredClone(config));
assert.deepEqual(m.auton.errors, []);
assert.deepEqual(m.auton.holds, []);
assert.deepEqual(m.auton.styles, [6, 5]);
assert.deepEqual(
  m.bots.map((b) => b.autoLane),
  [1, -1, 0, -1, 0, 1],
);
const lead = m.bots[1],
  follower = m.bots[2];
assert(lead.plan.slice(1).every((p) => p.limit <= 3.25));
assert(
  lead.plan.filter((p) => p.cmd === "collect").every((p) => p.limit <= 2.4),
);
let entered = false,
  depot = false;
for (let i = 0; i < 1200; i++) {
  m.step();
  if (i < 22) assert(Math.hypot(lead.vx, lead.vy) < 0.03);
  if (Math.abs(follower.x) < 1.8) {
    assert(lead.sweeps > 0);
    entered = true;
  }
  if (m.bots[4].x > 7.3 && m.bots[4].y < -1.4) depot = true;
}
assert(entered && depot);
assert.equal(m.auton.contacts, 0);
for (const b of m.bots.filter((b) => b.sweepLead))
  assert(b.sweeps >= 2 && b.hits > 0);
console.log(
  "Split and follower rehearsal",
  m.bots.map((b) => [b.i, b.hits, b.sweeps]),
);
m.dispose();
for (const style of [4, 5, 6, 7]) {
  const q = new Match("rebuilt", slots, 1833, [], style);
  assert.deepEqual(q.auton.holds, []);
  assert.deepEqual(
    q.bots.filter((b) => b.sweepLead).map((b) => b.i),
    [0, 1, 3, 5],
  );
  const start = q.bots[0].plan[0];
  plans(q, style, [{ ...start, r: 0.12 }]);
  assert(
    q.auton.errors.some((e) => e.includes("blocks station 1")),
    "Reject a blocked start on the selected opening",
  );
  q.dispose();
}
const duplicate = structuredClone(config);
duplicate.teams[0].order = [0, 0, 2];
const q = new Match("rebuilt", slots, 1833, [], duplicate);
assert(q.auton.errors.length);
q.dispose();
