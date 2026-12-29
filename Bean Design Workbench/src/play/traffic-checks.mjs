import assert from "node:assert/strict";
import { Match } from "./engine.mjs";
import { intakeSpeed2910 } from "./beforecore.mjs";
import { shareLanes } from "./traffic.mjs";
const { hypot, abs } = Math;
function put(b, x, y, a = 0) {
  Object.assign(b, {
    x,
    y,
    a,
    vx: 0,
    vy: 0,
    omega: 0,
    requestX: 0,
    requestY: 0,
  });
  b.body.setTranslation({ x, y, z: 0.134 }, true);
  b.body.setRotation(
    { x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) },
    true,
  );
}
function setup(i) {
  const m = new Match("beforecore"),
    driver = m.bots[i],
    other = m.bots[i - (i % 3) + ((i + 1) % 3)];
  m.ticks = 1080;
  m.t = 15;
  m.human = () => {};
  for (const b of m.bots)
    if (b !== driver && b !== other) b.body.setEnabled(false);
  put(driver, -2.6, 0);
  put(other, 0, 0, Math.PI);
  return { m, driver, other };
}
for (const intake of [false, true])
  for (let i = 0; i < 6; i++) {
    // High-speed head-on encounter. Give AI an opposing request every
    // tick, verify it moves aside and never modifies the driver's request.
    const { m, driver: b, other: o } = setup(i);
    b.live = true;
    let nearest = 100,
      sidestep = 0,
      impacts = 0;
    for (let n = 0; n < 97; n++) {
      m.drive(b, { x: 1, intake });
      const requested =
        intake && b.m.id === "biobean"
          ? Math.min(b.speed, intakeSpeed2910)
          : b.speed;
      assert.equal(b.requestX, requested);
      o.requestX = -2.1;
      o.requestY = 0;
      shareLanes(m);
      assert.equal(b.requestX, requested);
      assert.equal(b.requestY, 0);
      m.physics.tick(false);
      m.t += 1 / 60;
      nearest = Math.min(nearest, hypot(b.x - o.x, b.y - o.y));
      sidestep = Math.max(sidestep, abs(o.y));
      impacts += m.physics.impacts.size;
    }
    console.log(
      i,
      "closest",
      nearest.toFixed(2),
      "side travel",
      sidestep.toFixed(2),
      "impact ticks",
      impacts,
    );
    assert(sidestep > 0.65 && b.x > o.x && impacts === 0);
    m.dispose();
  }
for (let i = 0; i < 6; i++) {
  const { m, driver: b, other: o } = setup(i);
  const driverSeed = m.drop(-1.2, 0, 0.074),
    otherSeed = m.drop(-0.74, 1.45, 0.074);
  o.seek = driverSeed;
  m.drive(b, { x: 1, intake: true });
  m.take(o);
  assert.equal(o.seek, otherSeed);
  assert.equal(
    b.requestX,
    b.m.id === "biobean" ? Math.min(b.speed, intakeSpeed2910) : b.speed,
  );
  b.scoreDoor = true;
  const g = m.goal(b, true, true).g;
  o.alternateDoor = g.side;
  m.drive(b, { score: true });
  m.score(o, true, false);
  assert.equal(b.goal, g);
  assert.equal(o.action, "Yield at Door");
  assert(!o.indexing && !o.shotSpot);
  m.dispose();
}
{
  const { m, driver: a, other: b } = setup(0);
  const shared = m.drop(-1, 0, 0.074);
  m.drop(-1, 0.2, 0.074);
  const far = m.drop(-3.1, 1.6, 0.074);
  a.seek = shared;
  a.pickSpot = { x: -1.73, y: 0 };
  m.take(b);
  assert.equal(b.seek, far);
  m.dispose();
}
console.log(
  "All six drive stations retain priority at pickup and scoring. Adjacent pieces use separate approach space.",
);
