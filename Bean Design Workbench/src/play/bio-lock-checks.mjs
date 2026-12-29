import assert from "node:assert/strict";
import fs from "node:fs";
import { Match } from "./engine.mjs";
import {
  barnPose,
  climbDuration,
  dogStroke,
  seatedLocks,
} from "./bio-barn.mjs";
import { barnTrack } from "./bio-motion.mjs";

const route = JSON.parse(
  fs.readFileSync(
    new URL("../bio/check-data/v5.4-route.json", import.meta.url),
  ),
).run.path;
assert.deepEqual(barnTrack, route);
assert.equal(climbDuration, 6.25);
assert.equal(barnPose(6.1, false).done, true);
assert.equal(barnPose(6.1, false).locked, false);
assert.equal(barnPose(6.1).done, false);
for (let i = 0; i <= 6250; i++) {
  const p = barnPose(i / 1000);
  assert.equal(p.locked, i >= 6070);
  if (p.locked) assert(seatedLocks(p.leg, p.tread));
  assert(dogStroke(true, p.leg, p.tread) < 2.2);
  assert(dogStroke(false, p.leg, p.tread) < 3.8);
}
assert(!seatedLocks(1, 0.886));
assert(!seatedLocks(0.99, 0.8875));
assert(seatedLocks(1, 0.8875));
// Run the real endgame to the disabled interval and check both alliances.
// Breaking seating or the no-power condition must withhold the climb bonus.
for (const [i, perturb] of [
  [1, ""],
  [4, ""],
  [1, "tread"],
  [4, "leg"],
  [1, "power"],
]) {
  const m = new Match("beforecore"),
    b = m.bots[i];
  m.ticks = 8750;
  m.t = (m.ticks - 180) / 60;
  Object.assign(b, b.dock);
  m.climb(b);
  assert(b.engaged && b.barnPower && !b.barnLocked);
  while (m.ticks < 9180) {
    m.drive(b, { intake: true, score: true });
    m.ticks++;
  }
  assert(
    b.barnLocked && !b.barnPower && b.lift && seatedLocks(b.leg, b.trackTravel),
  );
  const pose = () => [b.x, b.y, b.gradeZ, b.grade, b.leg, b.trackTravel];
  const entry = pose();
  m.t = 150;
  while (m.ticks < 9359) {
    m.step();
    assert(pose().every((x, i) => Math.abs(x - entry[i]) < 1e-6));
  }
  if (perturb === "leg") b.leg -= 0.01;
  if (perturb === "tread") b.trackTravel -= 0.001;
  if (perturb === "power") b.barnPower = true;
  m.step();
  assert.equal(b.end === 10, !perturb);
  assert(m.done);
  m.dispose();
}
console.log(
  "BioBean · 6,251 sampled lock states, archived route, disabled hold on both sides and three failed-hold cases passed",
);
