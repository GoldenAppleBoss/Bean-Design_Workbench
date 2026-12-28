import assert from "node:assert/strict";
import { Match, lineup } from "./engine.mjs";
import { inputs } from "./input.mjs";
const { PI, cos, sin, hypot } = Math;
const press = (game, ...keys) =>
  inputs(game, new Set(), {
    buttons: Array.from({ length: 17 }, (_, i) => ({
      value: +keys.includes(i),
    })),
    axes: [0, 0, 0, 0],
  });
function solo(game, id) {
  const slots = lineup(game);
  slots[0].id = id;
  const m = new Match(game, slots),
    b = m.bots[0];
  for (const w of m.bots.slice(1)) w.body.setEnabled(false);
  m.bots = [b];
  if (game === "heist") {
    for (const q of m.pieces) m.physics.remove(q);
    m.pieces = [];
  }
  b.live = true;
  m.ticks = 2400;
  m.t = 37;
  const move = (x, y, a) => {
    Object.assign(b, {
      x,
      y,
      a,
      vx: 0,
      vy: 0,
      omega: 0,
      brake: null,
      stuck: 0,
    });
    b.body.setTranslation({ x, y, z: 0.134 }, true);
    b.body.setRotation({ x: 0, y: 0, z: sin(a / 2), w: cos(a / 2) }, true);
  };
  const step = (u) => {
    m.ticks++;
    m.t += 1 / 60;
    m.drive(b, u);
    b.intaking = !!u?.intake;
    m.physics.tick(false);
  };
  return { m, b, move, step };
}
import { loadCargo } from "./mechanisms.mjs";
import { mouthSign } from "./reef-play.mjs";
import { library } from "./engine.mjs";
function barge(id, angle = 0, range = 2.5, ticks = 120) {
  const { b, m, step, move } = solo("reef", id);
  move(-range, 2.14, angle);
  b.load = 1;
  b.type = b.mode = "algae";
  b.cargo = [];
  b.set = 4;
  b.cool = 0;
  loadCargo(b, true);
  m.physics.normal = () => 0;
  for (let i = 0; i < ticks; i++) step(press("reef", 7));
  const pose = [b.elevator, b.launchReady, b.rpm, b.a, b.load, b.wristAngle];
  let apex = 0;
  for (let i = 0; i < 180; i++) {
    step(press("reef"));
    if (m.flights[0]) apex = Math.max(apex, m.flights[0].z);
  }
  console.log(
    "net",
    id,
    angle,
    range,
    pose.map((v) => Number(v).toFixed(2)).join(" "),
    apex.toFixed(2),
    m.netBalls.length,
    b.load,
    b.misses,
  );
  if (ticks === 120) {
    assert(
      pose[0] > 1.65 && pose[1] && pose[4] === 1 && apex > 2.5 && b.load === 0,
      id,
    );
  } else assert(b.load === 1 && !b.feeding && apex === 0);
  const result = m.netBalls.length;
  m.dispose();
  return result;
}
for (const id of Object.keys(library).filter(
  (i) => library[i].game === "reef" && i !== "kit25",
))
  assert.equal(barge(id), 1, id);
assert.equal(barge("undertow", 1.1), 0);
assert.equal(barge("manta", 0, 3.9), 0);
assert.equal(barge("spectre", 0, 2.5, 7), 0);
for (const id of ["op25", "undertow", "manta", "baja25", "kit25"])
  for (const ground of [false, true]) {
    const { m, b, move, step } = solo("reef", id);
    const nx = -0.614,
      ny = 0.7893187;
    b.load = 0;
    b.mode = b.type = "coral";
    b.ground = ground;
    b.cool = 0;
    move(
      -7.92 - nx * 0.86,
      3.39 - ny * 0.86,
      Math.atan2(ny, nx) + (mouthSign(b) === -1 ? PI : 0),
    );
    const n = m.supply[0],
      next = m.next;
    for (let i = 0; i < 65; i++) step(press("reef", 6));
    const q = m.pieces.find((p) => p.id === next);
    assert.equal(n - m.supply[0], 1);
    assert(ground ? q && q.z < 0.16 && !b.load : !q && b.load === 1);
    console.log(
      "chute",
      id,
      ground,
      b.load,
      n - m.supply[0],
      q?.x.toFixed(2),
      q?.y.toFixed(2),
      q?.z.toFixed(2),
      b.action,
    );
    m.dispose();
  }
{
  const { m, b, move, step } = solo("reef", "kit25");
  move(-2.71, 0.16, 0);
  b.set = 1;
  for (let j = 0; j < 6; j++) {
    b.load = 1;
    b.cool = 0;
    for (let i = 0; i < 105; i++) step(press("reef", 7));
    assert.equal(m.points[0], 2 * m.placed.length);
    for (const p of m.placed)
      for (const v of m.placed)
        if (v !== p) assert(hypot(p.x - v.x, p.y - v.y, p.z - v.z) > 0.099);
    console.log(
      "L1",
      j,
      b.hits,
      b.misses,
      m.placed.length,
      m.points[0],
      m.pieces
        .filter((p) => p.pending)
        .map((p) => [p.x, p.y, p.z].map((x) => x.toFixed(2)).join("/"))
        .join(" "),
    );
  }
  assert(m.placed.length > 0 && m.placed.length < 6 && b.misses > 0);
  m.dispose();
}
{
  const { m, step } = solo("reef", "manta");
  const ball = m.drop(-2, -1, "algae", 0, 0.6, 0, 1.63);
  let height = 0,
    up = false;
  for (let i = 0; i < 90; i++) {
    step(press("reef"));
    if (ball.vz > 1) up = true;
    if (up) height = Math.max(height, ball.z);
  }
  console.log("First rebound", height);
  assert(height > 0.63 && height < 1.42);
  m.dispose();
}
