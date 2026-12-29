import { Match } from "./engine.mjs";
import { cadPaths } from "./paths.mjs";
import { loadCargo } from "./mechanisms.mjs";
import { room, desiredWall } from "./flow.mjs";
import { f3 } from "./dumper-f3.mjs";
import { strict as assert } from "node:assert";
const m = new Match("rebuilt"),
  b = m.bots[0],
  target = m.goals[0],
  h = b.hopper;
for (let p of m.pieces) m.physics.remove(p);
m.pieces = [];
m.physics.normal = () => 0;
function move(x, y, a = 0) {
  Object.assign(b, { x, y, a });
  b.body.setTranslation({ x, y, z: 0.134 }, true);
  b.body.setRotation(
    { x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) },
    true,
  );
}
move(-6.4, -1.9);
move(b.x, b.y, m.aim(b, target));
b.goal = target;
let shots = [];
for (let i = 0; i < 100; i++) {
  b.cool -= 1 / 60;
  m.fire(b, target);
  m.physics.tick(false);
  const row = m.flights.filter((f) => f.b === b && !f.age);
  if (row.length) shots.push([i, row.length]);
}
console.log("Preloaded releases", shots);
assert.deepEqual(
  shots.map((q) => q[1]),
  [4, 4],
);
assert(shots[0][0] >= 20 && shots[1][0] - shots[0][0] >= Math.ceil(0.113 * 60));
assert.equal(b.load, 0);
b.goal = null;
b.intaking = true;
for (let i = 0; i < 85; i++) m.physics.tick(false);
assert(b.deploy > 0.99);
for (const pos of cadPaths.fuel) {
  loadCargo(b, true);
  b.load++;
  const [x, y, z] = pos;
  Object.assign(b.cargo.at(-1).ball, { x, y, z });
}
let worst = 0;
for (let i = 0; i < 65; i++) m.physics.tick(false);
for (const c of b.cargo)
  for (const d of b.cargo)
    if (c !== d) {
      let p = c.ball,
        q = d.ball;
      worst = Math.max(
        worst,
        0.150114 - Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z),
      );
    }
console.log(
  "Settled",
  b.load,
  "net",
  h.crown.toFixed(3),
  "m. Worst foam overlap",
  (worst * 1000).toFixed(2),
  "mm",
);
assert.equal(room(b), f3.capacity);
// The review load is below capacity, so the net is only partly raised.
const fill = (f3.reviewLoad - 13) / (f3.capacity - 13);
assert(
  Math.abs(h.crown - f3.rim - f3.stroke * fill * (2 - fill)) < 1e-9,
  "net " + h.crown,
);
b.intaking = false;
b.goal = target;
let bursts = 0,
  pieces = 0,
  finish = 0,
  shortest = 1;
for (let t = 0; t < 660 && b.load; t++) {
  b.cool -= 1 / 60;
  if (!b.feeding) m.fire(b, target, true);
  m.physics.tick(false);
  let row = m.flights.filter((f) => !f.age && f.b === b);
  if (row.length) {
    assert.equal(h.front, desiredWall(h.angle));
    shortest = Math.min(shortest, h.front);
    bursts++;
    pieces += row.length;
    finish = t;
  }
  for (const c of b.cargo)
    assert(Number.isFinite(c.ball.x + c.ball.y + c.ball.z));
  if (t % 120 === 0)
    console.log(
      t / 60,
      "s",
      b.load,
      "held",
      Math.round((h.angle * 180) / Math.PI),
      "°",
      h.front.toFixed(3),
      h.pressure.toFixed(2),
    );
}
console.log(
  "Unloaded",
  pieces,
  "in",
  bursts,
  "bursts, peak",
  h.widest,
  "remaining",
  b.load,
);
assert.equal(pieces, f3.reviewLoad);
assert(h.widest === 4);
assert(shortest < 0.35 && finish < 212, "Full-load coupled clearance time");
for (let i = 0; h.angle < f3.fold && i < 120; i++) m.physics.tick(false);
assert(
  h.angle === f3.fold && Math.abs(h.front - f3.stow) < 1e-7,
  "Slide must stow with the arm",
);
move(-3.65, -3.37);
for (let t = 0; t < 50; t++) m.physics.tick(false);
assert.equal(room(b), 20);
assert(h.crown + 0.004 < 0.5652);
console.log("Transit clearance checked");
// Drive at the same trench twice. Exercise the actual vehicle controller and
// overhead CCD contact mask instead of inferring passage from net height.
move(-5.9, -3.387);
b.goal = b.wantFire = null;
b.live = true;
b.intaking = true;
for (let t = 0; t < 75; t++) m.physics.tick(false);
for (const [x, y, z] of cadPaths.fuel) {
  loadCargo(b, true);
  b.load++;
  Object.assign(b.cargo.at(-1).ball, { x, y, z });
}
for (let t = 0; t < 130; t++) {
  b.requestX = 3.85;
  m.physics.tick(false);
  if (t === 26) assert(b.roof.collisionGroups() !== 0);
  assert(b.x < -4.33, "The raised roof crossed the trench");
}
const stop = b.x;
b.load = 0;
b.intaking = false;
b.cargo = [];
for (let t = 0; t < 100 && b.x < -2.32; t++) {
  b.requestX = 3.85;
  m.physics.tick(false);
}
assert(
  b.x > -2.45 && b.roof.collisionGroups() === 0,
  "The stowed roof is still obstructing travel",
);
console.log(
  "Raised net stopped at",
  stop.toFixed(3),
  "m. Lowered net drove through to",
  b.x.toFixed(3),
  "m",
);
m.dispose();
