import assert from "node:assert/strict";
import { Match, lineup } from "./engine.mjs";
import { bore } from "./mechanisms.mjs";
import { moveSystems } from "./flow.mjs";
const slots = lineup("rebuilt");
slots[0].id = "cyclone";
slots[1].id = "op26";
const m = new Match("rebuilt", slots),
  [b, op] = m.bots;
assert.equal(b.teamFuel.assembly.pivotY, 0);
assert.equal(op.teamFuel.assembly.pivotY, -0.18415);
assert.equal(new Set(b.cargo.map((c) => c.station)).size, 8);
assert.equal(b.m.cap, 55);
for (const yaw of [0, 0.5, Math.PI, -1.4]) {
  b.turretYaw = yaw;
  const tube = bore(b);
  assert(Math.abs(tube.points[12][0] - b.teamFuel.x) < 1e-6);
  assert.equal(tube.points[12][1], 0);
  assert(
    Math.abs(
      (tube.exit[0] - b.teamFuel.x) * Math.sin(yaw) -
        tube.exit[1] * Math.cos(yaw),
    ) < 1e-6,
  );
}
const rotor = b.hopper.dye;
for (let j = 0; j < 24; j++) moveSystems(b, m);
assert.equal(rotor.angle, 0);
b.goal = m.goals[0];
for (let j = 0; j < 36; j++) moveSystems(b, m);
assert(rotor.angle < 0 && rotor.wheelSpeed === 95);
assert.equal(b.hopper.candidates.length, 1);
assert.equal(rotor.transfers, 1);
const shot = b.hopper.candidates[0];
assert.equal(shot.radial, 1);
assert.equal(shot.ball.x, b.teamFuel.x);
assert(Math.abs(shot.ball.y) < 1e-8);
console.log(
  "Eight positions, one staged ball, independent hook and wheels, coaxial bore",
);
m.dispose();
