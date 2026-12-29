import assert from "node:assert/strict";
import { Match } from "./engine.mjs";
import { bioLayout, intakeSpeed2910 } from "./beforecore.mjs";
import { seated, rail, rollerReach } from "./bio-pick.mjs";
import { moveSystems } from "./flow.mjs";
import { sweep } from "./pickup.mjs";
import { inputs } from "./input.mjs";
const { PI, cos, sin, abs, hypot } = Math;
const cases = [];
const template = new Match("beforecore");
for (const s of [-1, 1]) {
  cases.push(
    ["rail", 0, s * template.g.y, (-s * PI) / 2],
    ["ramp", s * bioLayout.toe(s), 0, s > 0 ? PI : 0],
  );
  const silo = template.faces.find(
    (w) => s * w.x > 0 && w.u > 0.99 && w.u < 1.04,
  );
  cases.push(["Silo face", silo.x, silo.y - s * silo.v, (-s * PI) / 2]);
  for (const dir of [-1, 1])
    cases.push([
      "Silo side",
      silo.x + dir * silo.u,
      silo.y,
      dir === 1 ? 0 : PI,
    ]);
}
for (const d of bioLayout.doors) cases.push(["Door", d.x, d.y, d.normal]);
template.dispose();
const failures = [];
function isolated() {
  const m = new Match("beforecore"),
    b = m.bots[1];
  m.ticks = 1080;
  m.t = 15;
  m.human = () => {};
  const drive = m.drive.bind(m);
  m.drive = (o, u) => {
    if (o === b) drive(o, u);
  };
  for (const o of m.bots) if (o !== b) o.body.setEnabled(false);
  return { m, b };
}
function place(b, x, y, a) {
  b.x = x;
  b.y = y;
  b.a = a;
  b.body.setTranslation({ x, y, z: 0.134 }, true);
  b.body.setRotation({ x: 0, y: 0, z: sin(a / 2), w: cos(a / 2) }, true);
}
function drop(m, x, y, a) {
  const p = m.drop(x, y, 0.07366);
  m.supply[0]--;
  p.q = { x: 0, y: 0, z: sin(a / 2), w: cos(a / 2) };
  p.body.setRotation(p.q, true);
  return p;
}
function trial([tag, x, y, a], range, yaw, shift = 0, delay = 0) {
  const { m, b } = isolated(),
    r = 0.074 + 0.05334 * abs(sin(yaw));
  const px = x + r * cos(a),
    py = y + r * sin(a);
  place(
    b,
    px + range * cos(a) - shift * sin(a),
    py + range * sin(a) + shift * cos(a),
    a + PI,
  );
  const p = drop(m, px, py, b.a - yaw);
  // Use the installed roller. Even an end-on Seed at 710 mm sits
  // beyond the 2910 nose, though the previous roller could touch it.
  // Prove that the wall alone cannot pull the Seed in. Approach the
  // remaining distance at low speed and require the same Seed to seat.
  const short =
    range <= 0.75 &&
    range > rollerReach(yaw, p.z, p.r, b.m.id === "biobean") + 0.002;
  const moving = range > 0.75;
  let seen,
    fail,
    arc = 0,
    retry = false;
  for (let tick = 0; tick < 180; tick++) {
    if (b.action === "Back up to deploy") {
      assert(p.body && !b.acquiring && b.load === 1 && b.mouth < 1);
      retry = true;
    }
    // The driver clears the blocked deployment and rolls in again.
    // Keep the same Seed, duration and physics world throughout.
    const command = retry
      ? b.mouth < 1
        ? -0.18
        : 0.28
      : moving
        ? 1
        : short && tick >= 90
          ? 0.2
          : 0;
    if (short && tick === 90)
      assert(
        p.body && !b.acquiring && b.load === 1,
        "stationary pickup beyond the roller",
      );
    m.step(1, {
      x: -cos(a) * command,
      y: -sin(a) * command,
      intake: tick >= delay,
    });
    assert.equal(m.inventory(), 60);
    assert.equal(b.seedCenters[0], rail.rear);
    if (b.action === "Clear intake arc") arc++;
    if (b.acquiring) {
      seen ??= b.acquiring.initial;
      fail ||= b.acquiring.fault;
    }
    if (b.load === 2 && seated(b)) {
      assert(!short || tick > 90);
      break;
    }
  }
  if (b.load !== 2 || !seated(b))
    failures.push([
      tag,
      x.toFixed(2),
      range,
      yaw.toFixed(2),
      b.action,
      arc,
      fail,
      seen && [seen.speed, seen.forward],
      p.z.toFixed(3),
      hypot(p.x - b.x, p.y - b.y).toFixed(3),
    ]);
  m.dispose();
}
for (const c of cases)
  for (const d of [0.54, 0.64, 0.71, 1.2, 1.8, 3.2])
    for (const yaw of [0, PI / 4, PI / 2]) trial(c, d, yaw);
console.log(
  cases.length * 18,
  "boundary starts, failures",
  failures.length,
  JSON.stringify(failures.slice(0, 18)),
);
assert.equal(failures.length, 0);
for (const gear of [0.42, 0.74, 1])
  for (const controller of [false, true]) {
    const { m, b } = isolated();
    const u = inputs(
      "beforecore",
      new Set(controller ? [] : ["KeyW", "KeyF"]),
      controller
        ? {
            axes: [0, -1, 0, 0],
            buttons: Array.from({ length: 17 }, (_, i) => ({
              value: +(i === 6),
            })),
          }
        : null,
      -PI / 2,
    );
    place(b, -4, 0, 0);
    const minSpeed = Math.min(b.speed * gear, intakeSpeed2910);
    for (let i = 0; i < 68; i++) {
      m.step(1, { ...u, speed: gear });
      assert(abs(b.requestX - minSpeed) < 1e-6 && abs(b.requestY) < 1e-6);
    }
    assert(b.mouth === 1 && b.vx > minSpeed * 0.96 && b.vx < minSpeed * 1.02);
    m.step(1, { ...u, intake: false, speed: gear });
    assert(abs(b.requestX - b.speed * gear) < 1e-6);
    m.dispose();
  }
console.log(
  "Three keyboard and controller gears respect the pickup limit and recover on release.",
);
// Late activation with a wall already supporting the Seed. Include a
// short run-up, both offsets and pieces lying obliquely against a rail.
for (const side of [-0.035, 0, 0.035])
  for (let yaw = -90; yaw <= 90; yaw += 15) {
    for (const range of [1.2, 1.8])
      trial(cases[0], range, (yaw * PI) / 180, side, 60);
  }
for (const c of cases) for (const a of [0, PI / 2]) trial(c, 1.8, a, 0, 55);
console.log(
  "Late intake failures",
  failures.length,
  JSON.stringify(failures.slice(0, 5)),
);
assert.equal(failures.length, 0);
{
  const { m, b } = isolated();
  const p = drop(m, 0, m.g.y - 0.074, PI / 2);
  place(b, 0, p.y - 0.518, PI / 2);
  for (let i = 0; i < 12; i++) m.step(b.i, { y: 1 });
  assert(p.pinned);
  for (let i = 0; i < 40; i++) m.step(b.i, { y: -1 });
  assert(!p.pinned && p.body.isDynamic() && m.pieces.includes(p));
  assert(hypot(p.x, p.y - (m.g.y - 0.074)) < 0.01 && p.z > 0.07 && p.z < 0.08);
  assert.equal(m.inventory(), 60);
  m.dispose();
}
{
  const { m, b } = isolated();
  b.mouth = 1;
  b.vx = 1;
  place(b, -0.73, 0, 0);
  b.vx = 1;
  const q = drop(m, 0, 0, 0);
  m.faces.push({ x: -0.15, y: 0, u: 0.025, v: 1, c: 1, s: 0 });
  m.pickup(b);
  assert(!b.acquiring && q.body, "Solid wall must prevent pickup across it");
  m.dispose();
}
// A nearer object outside the mouth cannot mask the one in front of
// the roller. Include both the standard bubble intake and fuel sweep.
for (const [game, type, r] of [
  ["heist", "bubble", 0.0889],
  ["rebuilt", "fuel", 0.075],
]) {
  const m = new Match(game),
    b = m.bots[0];
  for (const p of m.pieces) m.physics.remove(p);
  m.pieces = [];
  m.t = 35;
  m.ticks = 38 * 60;
  b.load = 0;
  b.cargo = [];
  b.live = true;
  b.fold = false;
  if (b.f3) {
    // Let the roller reach its actual floor position before checking contact.
    b.intaking = true;
    for (let i = 0; i < 40; i++) moveSystems(b, m);
    assert.equal(b.deploy, 1);
  } else b.deploy = 1;
  place(b, 1.4, m.g.y - r - 0.62, PI / 2);
  const behind = m.drop(b.x, b.y - 0.53, type, b.team);
  const edge = m.drop(b.x, m.g.y - r, type, b.team);
  m.player(b, { intake: true });
  if (b.inlet) sweep(m, b);
  assert(
    b.load === 1 && !m.pieces.includes(edge) && m.pieces.includes(behind),
    game + " reachable wall pickup",
  );
  m.dispose();
}
console.log(
  "The closest unreachable piece does not mask a wall pickup in Heist or Rebuilt.",
);
