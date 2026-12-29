import assert from "node:assert/strict";
import { Match, lineup } from "./engine.mjs";
function fixture(ids) {
  const slots = lineup("rebuilt");
  slots.forEach((s, i) => Object.assign(s, { id: ids[i % 3], level: 3 }));
  return new Match("rebuilt", slots, 1833, [], 3);
}
const m = fixture(["op26", "cyclone", "darwin"]);
const leads = m.bots
  .filter((b) => b.sweepLead)
  .map((b) => ({ b, phase: 0, cycles: 0, rolling: 0 }));
assert.equal(leads.length, 2);
for (let i = 0; i < 1200; i++) {
  m.step();
  for (const q of leads) {
    const { b } = q,
      x = Math.abs(b.x),
      y = Math.abs(b.y);
    if (!q.phase && x < 3.8 && x > 3.4 && y > 3.1) q.phase = 1;
    if (q.phase === 1 && x < 1.5 && b.load > 0) q.phase = 2;
    if (q.phase === 2 && x > 3.54 && y < 2.3 && b.ride.lift > 0.03) {
      q.cycles++;
      q.phase = 0;
    }
    if (
      b.action === "Rolling volley" &&
      Math.hypot(b.vx, b.vy) > 0.5 &&
      x > 4.4
    )
      q.rolling++;
  }
}
console.log(m.auton);
assert.deepEqual(m.auton.errors, []);
assert.deepEqual(m.auton.holds, []);
assert.equal(m.auton.contacts, 0);
for (const { b, cycles, rolling } of leads) {
  console.log(
    b.team,
    b.m.id,
    cycles,
    "cycles",
    rolling,
    "rolling ticks",
    b.hits,
    "hits",
  );
  assert(cycles >= 2 && rolling > 0 && b.hits > 0);
}
m.dispose();
const tall = fixture(["remy", "darwin", "dumper"]);
assert(tall.bots.filter((b) => b.remy).every((b) => b.autoLane === 0));
tall.dispose();
