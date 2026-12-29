import assert from "node:assert/strict";
import { Match } from "./engine.mjs";
import { intakeSpeed2910 } from "./beforecore.mjs";
import {
  approach,
  mouth,
  opening,
  rollerReach,
  passiveLimits,
  pickPose,
  pickTime,
  moveMouth,
  movePitch,
  rail,
  slot,
  seedPose,
  seedShape,
} from "./bio-pick.mjs";
// Both directions must match the CAD acceleration profile. Reversal and
// disabled holding must keep the same physical angle.
for (const [move, time] of [
  [moveMouth, mouth.time],
  [movePitch, rail.pitchTime],
])
  for (const end of [1, 0]) {
    const ticks = Math.ceil(time * 60);
    let f = 1 - end;
    for (let i = 1; i <= ticks; i++) {
      f = move(f, end, 1 / 60);
      const t = Math.min(1, i / (time * 60)),
        a = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2;
      assert(Math.abs(f - (end ? a : 1 - a)) < 1e-9);
      assert(Math.abs(move(f, end, 0) - f) < 1e-9);
    }
    assert.equal(f, end);
  }
for (const j of [0, 1])
  for (const side of [-passiveLimits.feedY, 0, passiveLimits.feedY]) {
    let previous;
    for (let i = 0; i <= Math.ceil(pickTime(j) * 1000); i++) {
      const xyz = pickPose({
        j,
        age: i * 0.001,
        side,
        z: 0.07366,
        forward: mouth.face,
      });
      if (previous)
        assert(Math.hypot(...xyz.map((v, k) => previous[k] - v)) < 0.004);
      else
        assert(
          Math.hypot(xyz[0] - mouth.face, xyz[1] - side, xyz[2] - 0.07366) <
            1e-7,
        );
      assert(Math.abs(xyz[1] - side) < 1e-9);
      previous = xyz;
    }
    assert(
      Math.hypot(...previous.map((v, k) => v - seedPose(slot(j), 0, side)[k])) <
        1e-7,
    );
  }
// Check travel time by arc length, including points between CAD stations.
function travelTo(x) {
  let distance = 0;
  for (let i = 1; i < approach.length; i++) {
    const [a, , h] = approach[i - 1],
      [b, , z] = approach[i];
    const span = Math.min(a, mouth.face * 1000) - Math.max(b, x * 1000);
    if (span > 0) distance += span * Math.hypot(1, (h - z) / (a - b));
  }
  return distance;
}
for (const x of [mouth.x, 0.585, 0.52, 0.47, 0.39, 0.345, 0.302259471]) {
  const age = (mouth.over * travelTo(x)) / travelTo(0);
  const pose = pickPose({
    j: 0,
    age,
    side: 0,
    z: 0.07366,
    forward: mouth.face,
  });
  assert(Math.abs(pose[0] - x) < 1e-6);
}
for (const [x, gap] of [
  [mouth.x, 129.2],
  [0.158610248, 129.186],
  [seedPose(rail.silo, 0)[0], 130],
]) {
  assert(Math.abs(seedShape(x, 0)[1] * 147.32 - gap) < 0.05);
}
// Do not drop the intake onto a Seed, even if a driver holds intake
// without commanding translation. Resume after the obstruction clears.
{
  const game = new Match("beforecore"),
    r = game.bots[1];
  const q = game.drop(r.x + mouth.x, r.y, 0.07366);
  for (let i = 0; i < 60; i++) {
    game.t = 15;
    game.drive(r, { intake: true });
  }
  assert.equal(r.action, "Clear intake arc");
  assert(r.mouth > 0 && r.mouth < mouth.guard && !r.acquiring);
  game.physics.remove(q);
  game.pieces = [];
  for (let i = 0; i < 60; i++) game.drive(r, { intake: true });
  assert.equal(r.mouth, 1);
  game.dispose();
}
// Both lateral boundaries must hold for either direction of rotation.
for (const sign of [-1, 1])
  for (const yaw of [-90, -45, 0, 45, 90])
    for (const delta of [-0.001, 0.001]) {
      const gate = new Match("beforecore"),
        r = gate.bots[1];
      r.mouth = 1;
      const y = sign * (opening((yaw * Math.PI) / 180) + delta);
      r.vx = 1;
      const ball = gate.drop(
          r.x +
            rollerReach(
              (yaw * Math.PI) / 180,
              0.07366,
              0.07366,
              r.m.id === "biobean",
            ),
          r.y + y,
          0.07366,
        ),
        half = (yaw * Math.PI) / 360;
      gate.supply[0]--;
      ball.q = { x: 0, y: 0, z: Math.sin(half), w: Math.cos(half) };
      gate.pickup(r);
      assert.equal(!!r.acquiring, delta < 0);
      assert.equal(gate.inventory(), 60);
      gate.dispose();
    }

// No seeking, straightening commands or override on any stick axis.
for (const [x, y, turn] of [
  [-1, 0, 0],
  [0, 1, 0],
  [1, 0, 0.55],
  [0.8, -0.5, -0.5],
  [0, 0, 0],
]) {
  const m = new Match("beforecore"),
    b = m.bots[1];
  m.ticks = 1080;
  m.t = 15;
  const p = m.drop(b.x + 1.45, b.y + 0.18, 0.07366);
  m.supply[0]--;
  for (let i = 0; i < 9; i++) m.drive(b, { x: 1, y: 0, turn: 0, intake: true });
  assert(b.mouth > 0 && b.mouth < 1);
  const angle = b.mouth;
  m.drive(b, { x, y, turn, intake: true });
  assert(!b.acquiring && b.mouthTo === 1);
  const speed = Math.min(b.speed, intakeSpeed2910 / Math.hypot(x, y));
  assert(Math.abs(b.requestX - x * speed) < 1e-9);
  assert(Math.abs(b.requestY - y * speed) < 1e-9);
  assert.equal(b.requestYaw, 0);
  assert.equal(b.stickRate, turn);
  m.drive(b, { fold: true });
  assert(Math.abs(b.mouth - angle) < 1e-8);
  for (let i = 0; i < 9; i++) m.drive(b, { fold: true });
  assert.equal(b.mouth, 0);
  assert.equal(m.inventory(), 60);
  m.dispose();
}
console.log(
  "Deployment, arc clearance, curved feed timing, both side limits and direct stick authority passed.",
);
