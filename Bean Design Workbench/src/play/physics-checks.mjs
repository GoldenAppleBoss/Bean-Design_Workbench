import { Match, lineup, games, library } from "./engine.mjs";
import { cadPaths } from "./paths.mjs";
import {
  aligned,
  mailbox,
  bore,
  channels,
  cargoPos,
  worldPoint,
  insertPose,
  reach,
  panelRadius,
} from "./mechanisms.mjs";
import { strict as assert } from "node:assert";
const dt = 1 / 60,
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const move = (b, x, y, a = 0, vx = 0, vy = 0) => {
  b.body.setTranslation({ x, y, z: 0.134 }, true);
  b.body.setRotation(
    { x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) },
    true,
  );
  b.body.setLinvel({ x: vx, y: vy, z: 0 }, true);
  b.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
  Object.assign(b, {
    x,
    y,
    a,
    vx,
    vy,
    brake: null,
    ax: 0,
    ay: 0,
    omega: 0,
    requestX: 0,
    requestY: 0,
    requestYaw: 0,
  });
};
function spinUp(m, b, p) {
  let n = 0;
  while (!b.feeding && n++ < 120) {
    m.fire(b, p, true);
    if (!b.feeding) m.physics.tick(false);
  }
  assert(b.feeding && b.spin > 0.97, "release requires spin-up");
}
function empty() {
  let m = new Match("heist");
  for (let p of m.pieces) m.physics.remove(p);
  m.pieces = [];
  for (let b of m.bots) move(b, -6 + b.i * 2.1, 2.45);
  return m;
}
for (let key of Object.keys(games)) {
  const m = new Match(key);
  m.ticks = m.g.auto * 60 - 1;
  m.step(0, { x: 1, score: true });
  assert(m.disabled);
  assert.equal(m.remainingDelay, 3);
  const snapshot = () =>
    m.bots.map((b) => [b.x, b.y, b.a, b.load, b.tries, b.meters, b.lift]);
  const frozen = snapshot(),
    left = m.left;
  // Keep the disabled-motion probe clear of the stationary outside starter.
  let ball = m.drop(0, -0.75, "bubble", 0, 1.7, 0, 0.85, 1.7);
  for (let i = 0; i < 180; i++) {
    assert(m.disabled);
    m.step(0, { x: 1, turn: 1, score: true, intake: true, climb: true });
    assert.equal(m.left, left);
    assert.deepEqual(snapshot(), frozen);
    assert(m.bots.every((b) => !b.vx && !b.vy && !b.omega));
  }
  assert(ball.x > 0.2);
  assert(!m.disabled);
  m.step(0, { x: 1 });
  assert(m.left < left);
  assert(m.bots[0].live && m.bots[0].vx > 0);
  m.dispose();
  console.log(
    key,
    "180 locked steps. Ball continued. Player enabled next tick.",
  );
}
{
  let m = empty(),
    a = m.bots[0],
    b = m.bots[3],
    min = 10;
  move(a, -1.2, 0, 0, 5.2);
  move(b, 1.2, 0, Math.PI, -5.2);
  for (let i = 0; i < 120; i++) {
    a.requestX = 4.8;
    b.requestX = -4.8;
    m.physics.tick(false);
    min = Math.min(min, b.x - a.x);
    assert(a.x < b.x);
  }
  assert(min >= a.hx + b.hx - 0.022);
  assert(a.contacts && b.contacts);
  console.log("Head on + opposed drive, minimum spacing", min.toFixed(3), "m");
  m.dispose();
}
{
  let m = empty(),
    a = m.bots[0],
    b = m.bots[3],
    c = m.bots[1];
  move(a, 3.4, -0.7, 0, 4.7);
  move(b, 5.1, -0.7);
  move(c, 6.3, -0.7);
  for (let i = 0; i < 260; i++) {
    a.requestX = 4.8;
    m.physics.tick(false);
    assert(a.x < b.x && b.x < c.x);
    assert(c.x + c.hx < m.g.x + 0.02);
  }
  console.log(
    "One drive versus two braking chassis",
    a.x.toFixed(2),
    b.x.toFixed(2),
    c.x.toFixed(2),
  );
  assert(
    c.x < 6.8 && a.contacts > 0,
    "A single drive must not plow two braking robots to the wall",
  );
  m.dispose();
}
{
  let m = empty(),
    a = m.bots[0],
    b = m.bots[3];
  move(a, -1, 0.52, 0, 4.8);
  move(b, 0, 0);
  let spin = 0;
  for (let i = 0; i < 30; i++) {
    a.requestX = 4.8;
    m.physics.tick(false);
    spin = Math.max(spin, Math.abs(b.omega));
  }
  assert(spin > 0.2);
  console.log("Offset impact induced rotation", spin.toFixed(2), "rad/s");
  m.dispose();
}
{
  let m = empty(),
    a = m.bots[0];
  move(a, -1, 0, 0, 4);
  let row = [
    m.drop(0, 0, "bubble", 0),
    m.drop(0.28, 0.083, "bubble", 0),
    m.drop(0.28, -0.103, "bubble", 0),
  ];
  let max = 0;
  for (let i = 0; i < 40; i++) {
    a.requestX = i < 9 ? 4 : 0;
    m.physics.tick(false);
    max = Math.max(max, row[0].vx);
  }
  assert(max > 1 && row[1].y > 0.2 && row[2].y < -0.2);
  let p = m.drop(-3, -2, "bubble", 0, 0, 0, 1, -0.2),
    bounce = 0;
  for (let i = 0; i < 50; i++) {
    m.physics.tick(false);
    bounce = Math.max(bounce, p.vz);
  }
  assert(bounce > 0.5);
  console.log(
    "Scattered lateral positions",
    row.map((p) => p.y.toFixed(2)),
    "bounce",
    bounce.toFixed(1),
    "m/s",
  );
  m.dispose();
}
{
  let m = empty(),
    b = m.bots[0],
    target = m.goals[3];
  m.physics.normal = () => 0;
  move(b, target.x, 0.94, -Math.PI / 2);
  b.cool = 0;
  m.fire(b, target, true);
  assert(!b.feeding, "Wrong-end fire");
  const a = m.aim(b, target);
  move(b, b.x, b.y, a);
  const held = b.load,
    tracks = channels(b);
  spinUp(m, b, target);
  assert(b.feeding && !m.flights.length && b.load === held);
  const row = b.feeding.summitRow;
  assert.deepEqual(
    row.map((c) => c.lane),
    [0, 1],
  );
  let last = row.map((c) => cargoPos(b, c)[0]),
    frames = 0;
  while (b.feeding && frames++ < 60) {
    m.physics.tick(false);
    if (b.feeding)
      row.forEach((c, i) => {
        const x = cargoPos(b, c)[0];
        assert(x < last[i]);
        last[i] = x;
      });
  }
  assert(frames >= 3 && frames < 60);
  assert.equal(b.load, held - 2);
  assert.equal(m.flights.length, 2);
  for (let lane = 0; lane < 2; lane++) {
    const f = m.flights[lane],
      t = tracks[lane],
      exit = worldPoint(b, t.exit);
    assert.equal(f.lane, lane);
    assert(!("hit" in f));
    assert(f.origin.every((n, i) => Math.abs(n - exit[i]) < 0.0001));
    assert(
      Math.abs(f.vz / Math.hypot(f.vx, f.vy) - Math.tan(t.pitch)) < 0.0001,
    );
    assert(f.vx * Math.cos(a) + f.vy * Math.sin(a) < 0);
    if (lane) f.body.applyImpulse({ x: 0, y: 0, z: -0.8 }, true);
  }
  const f = m.flights[0],
    old = f.vz;
  m.physics.tick(false);
  assert(f.vz < old && f.vz > old - 0.26);
  for (let i = 0; i < 190; i++) m.physics.tick(false);
  assert.equal(b.hits, 1);
  assert.equal(b.misses, 1);
  assert(tracks[0].exit[1] * tracks[1].exit[1] < 0);
  console.log(
    "Both lanes leave on the CAD tangent. Wrong end blocked. Nominal score and deflected miss verified.",
  );
  m.dispose();
}
// Every BEAN working pose must release exactly where that study stops guiding the ball.
for (let id of Object.keys(cadPaths).filter((k) => k !== "fuel")) {
  const key = library[id].game,
    slots = lineup(key);
  slots[0].id = id;
  let m = new Match(key, slots),
    b = m.bots[0],
    p = m.goals[key === "heist" ? 3 : 0];
  m.physics.normal = () => 0;
  for (let i = 0; i < cadPaths[id].length; i++) {
    move(b, key === "heist" ? p.x : -6.28, key === "heist" ? 1 : 1.73);
    move(b, b.x, b.y, m.aim(b, p));
    b.cool = 0;
    const path = cadPaths[id][i];

    spinUp(m, b, p);
    assert(b.feeding, id + " ready");
    m.physics.tick(false);
    let held = b.cargo[0].s;
    for (let n = 0; n < 20; n++) m.physics.tick(true);
    assert.equal(b.cargo[0].s, held);
    for (let n = 0; n < 30 && b.feeding; n++) m.physics.tick(false);
    if (id === "summit") {
      assert.equal(m.flights.length, 2);
      for (const [k, f] of m.flights.entries()) {
        const out = worldPoint(b, cadPaths[id][k].at(-2));
        assert(
          f.origin.every((v, d) => Math.abs(v - out[d]) < 0.0001),
          "summit lane " + k,
        );
      }
      break;
    }
    let f = m.flights.at(-1);
    let local = path.at(key === "heist" ? -2 : -1).slice();
    if (b.dumper) {
      assert.deepEqual(
        m.flights.map((f) => f.lane),
        [0, 1, 2, 3],
      );
      local[1] = (f.lane - 1.5) * 0.153162;
    }
    const out = worldPoint(b, local);
    assert(
      f && f.origin.every((v, i) => Math.abs(v - out[i]) < 0.0001),
      id + " exit",
    );
    for (let n = 0; n < 150; n++) m.physics.tick(false);
  }
  m.dispose();
}
console.log(
  "All nine BEAN studies release on the correct channel. Disabled holds the staged ball.",
);
{
  let m = empty(),
    b = m.bots[0],
    p = m.goals[3];
  m.physics.normal = () => 0;
  move(b, 0, 0, Math.PI / 2, 0.8, 0.4);
  b.omega = 1.1;
  let f = { b, p, type: b.type };
  m.physics.launch(f);
  let [x, y] = f.origin;
  assert(Math.abs(f.vx - (b.vx - b.omega * (y - b.y))) < 0.0001);
  assert(
    Math.abs(
      f.vy - b.vy - b.omega * (x - b.x) + f.vz / Math.tan(bore(b).pitch),
    ) < 0.0001,
  );
  assert(f.body.isCcdEnabled());
  m.dispose();
  console.log(
    "Launch inherits chassis velocity and angular velocity at the offset mouth.",
  );
}
{
  const m = new Match("heist"),
    panel = m.pieces.find((p) => p.type === "panel");
  assert(Math.abs(panel.body.mass() - 1.24738) < 0.00001);
  assert(panel.z < 0.007 && panel.body.numColliders() >= 24);
  const q = m.drop(0, 2, "panel", 0, 0.72, 0.24, 0.81);
  q.body.setAngvel({ x: 2.3, y: -2.4, z: 2 }, true);
  for (let k = 0; k < 90; k++) m.step();
  assert(q.q && q.z < 0.33 && q.z > 0);
  m.dispose();
  console.log("Full-mass Story Panel tips and settles on the carpet.");
}
for (let j of [3, 12, 16, 18]) {
  let m = empty(),
    b = m.bots[1],
    p = m.goals[j],
    spot = m.approach(b, p);
  for (let [off, rot] of [
    [0.06, 0],
    [0, 0.15],
    [0, Math.PI],
  ]) {
    move(
      b,
      spot.x - off * Math.sin(p.a),
      spot.y + off * Math.cos(p.a),
      p.a + rot,
    );
    m.fire(b, p, true);
    assert(!b.placing);
  }
  move(b, spot.x, spot.y, p.a);
  m.fire(b, p, true);
  assert(b.placing && aligned(b, p));
  for (let n = 0; n < 35; n++) m.physics.tick(false);
  move(b, spot.x + 0.085, spot.y + 0.08, p.a);
  m.physics.tick(false);
  assert(!b.placing && !p.own && b.load === 1 && b.returning.held);
  for (let n = 0; n < 23; n++) m.physics.tick(false);
  assert(!b.returning);
  b.cool = 0;
  move(b, spot.x, spot.y, p.a);
  m.fire(b, p, true);
  let f = b.placing;
  for (let n = 0; n < 63; n++) m.physics.tick(false);
  assert(!f.captured && !p.own && b.load === 1);
  let [x, , z] = insertPose(b, { p, age: 1.07 }),
    box = mailbox(p);
  const measured =
    panelRadius +
    (x - box.stand + box.face) * Math.cos(box.pitch) +
    (box.z - z - 0.017) * Math.sin(box.pitch);
  assert(Math.abs(measured - reach) < 0.00001);
  for (let n = 0; n < 27; n++) m.physics.tick(false);
  assert.equal(b.hits, 1);
  assert.equal(p.own, 2);
  assert.equal(b.load, 0);
  console.log(
    "Mailbox",
    j,
    "wrong pose rejected, interrupted insertion rejected, clean insertion at",
    measured.toFixed(4),
    "m",
  );
  m.dispose();
}
{
  let slots = lineup("heist");
  slots[1].role = "Defend";
  let m = new Match("heist", slots);
  while (m.t < 46) m.step();
  let b = m.bots[1];
  assert(b.defended > 0 && b.contacts > 0);
  console.log("Marked-opponent contact", b.defended.toFixed(2), "s");
  m.dispose();
}
