// Full stick, no heading assist. Repeat across the measured opening in both directions.
import assert from "node:assert/strict";
import { Match } from "./engine.mjs";
import { strata as robot } from "./cavern-view.mjs";
const m = new Match("crystal", undefined, 1833, [], 0);
const b = m.bots[0];
for (const o of m.bots.slice(1)) o.body.setEnabled(false);
m.bots = [b];
b.live = true;
for (const p of m.pieces) m.physics.remove(p);
m.pieces = [];
m.ticks = 1081;
m.t = 15.0167;
const rig = robot(b, undefined, [0xff0000, 0x0000ff]);
let count = 0,
  low = 10,
  high = 0,
  roll = 0;
for (const side of [-1, 1])
  for (const offset of [-9, -8, -6.5, -6, -3, 0, 3, 6, 6.5, 8, 9])
    for (const speed of [0.42, 0.74, 1]) {
      const x = side * 2.33,
        y = -1.88,
        a = side > 0 ? 0 : Math.PI;
      Object.assign(b, {
        x,
        y,
        a,
        vx: 0,
        vy: 0,
        omega: 0,
        brake: null,
        load: 0,
        rollerDown: 0,
        roll: 0,
        job: null,
      });
      b.body.setTranslation({ x, y, z: 0.134 }, true);
      b.body.setRotation(
        { x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) },
        true,
      );
      b.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      b.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      const p = m.drop(0, y + 0.0254 * offset, "crystal", 0, 0, 0, 0.0258);
      p.color = 0;
      let grip = 0,
        complete = false,
        down = 0,
        latest;
      for (let i = 0; i < 195; i++) {
        m.ticks++;
        m.t += 1 / 60;
        m.drive(b, { x: -side, y: 0, speed, intake: true, turn: 0 });
        assert(Math.abs(b.requestX + side * speed * b.m.speed) < 1e-5);
        m.physics.tick(false);
        if (b.job && !grip) {
          grip = i;
          low = Math.min(low, Math.abs(b.vx));
          high = Math.max(high, Math.abs(b.vx));
          assert(b.job.from > 0.96);
        }
        if (count === 0) {
          rig.tick(b);
          down = Math.max(down, rig.pose.deploy);
          if (rig.pose.ring) latest = rig.pose.ring;
          roll = Math.max(roll, Math.abs(rig.pose.spin));
        }
        if (grip && !b.job && b.load) {
          complete = true;
          break;
        }
      }
      assert(complete, "Miss at " + [side, offset, speed]);
      assert(!m.pieces.length);
      if (!count) {
        assert(down === 1 && roll > 25);
        assert.deepEqual(latest, [6.65, 0, 11]);
      }
      count++;
    }
console.log({ passes: count, low, high, roll });
m.dispose();
// A 3 inch side displacement before descent cancels placement.
const hit = new Match("crystal", undefined, 1833, [], 0);
const car = hit.bots[0],
  g = hit.goals[10];
hit.ticks = 1200;
hit.t = 17;
Object.assign(car, {
  ...g.dock,
  live: true,
  load: 1,
  job: { mode: "high", target: g, t: 0.4, auto: false },
});
car.y += 0.0762;
for (let i = 0; i < 90; i++) hit.drive(car, {});
assert.equal(car.load, 1);
assert.equal(g.stack.length, 0);
assert.equal(car.job, null);
hit.dispose();
console.log("Disturbed placement returned with ring");
