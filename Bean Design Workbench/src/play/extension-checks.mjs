import assert from "node:assert/strict";
import { Match, lineup, library } from "./engine.mjs";
import { pickupFootprint } from "./nose.mjs";
import { bore, loadCargo } from "./mechanisms.mjs";
import { f3 } from "./dumper-f3.mjs";
function solo(id) {
  const slots = lineup("rebuilt");
  slots[0].id = id;
  const m = new Match("rebuilt", slots),
    b = m.bots[0];
  for (const p of m.pieces) m.physics.remove(p);
  for (const w of m.bots.slice(1)) w.body.setEnabled(false);
  m.bots = [b];
  m.pieces = [];
  m.t = 30;
  m.ticks = 1980;
  Object.assign(b, {
    load: 0,
    cargo: [],
    live: true,
    stickRate: 0,
    intaking: true,
  });
  const move = (x, y, a = 0) => {
    Object.assign(b, {
      x,
      y,
      a,
      vx: 0,
      vy: 0,
      omega: 0,
      ride: null,
      requestX: 0,
      requestY: 0,
    });
    b.body.setTranslation({ x, y, z: 0.134 }, true);
    b.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    b.body.setRotation(
      { x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) },
      true,
    );
    b.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
  };
  const step = (x, y = 0) => {
    m.t += 1 / 60;
    m.ticks++;
    b.requestX = x;
    b.requestY = y;
    m.physics.tick(false);
  };
  return { b, m, move, step };
}
for (const model of Object.values(library).filter(
  (m) => m.game === "rebuilt",
)) {
  const { b, m, move, step } = solo(model.id);
  move(0, 1.54, Math.PI / 2);
  for (let i = 0; i < 90; i++) step(0, 3.8);
  const wall = m.g.y - b.y - b.nose;
  assert(wall > -0.012 && wall < 0.045, model.id + " wall " + wall);
  assert(b.nose > b.hx + 0.084, model.id + " did not extend");
  const y = b.y;
  for (let i = 0; i < 25; i++) step(0, -2);
  assert(b.y < y - 0.31);
  move(-5.6, -2.692);
  for (let i = 0; i < 90; i++) step(3.2);
  const gap = -3.645 - 0.095 - b.x - b.nose;
  assert(gap > -0.018 && gap < 0.047, model.id + " post " + gap);
  move(-5.67, -1.8);
  let rise = 0,
    lift = 0;
  for (let i = 0; i < 118; i++) {
    step(3);
    rise = Math.max(rise, b.skid);
    lift = Math.max(lift, b.ride?.lift || 0);
  }
  assert(b.x > -2.5 && lift > 0.1, model.id + " bump lift " + lift);
  // The Dumper pitches little enough for its pickup to clear the bump.
  if (model.id !== "dumper") assert(rise > 0.008, model.id + " bump " + rise);
  if (b.hopper) {
    const count = b.m.cap;
    for (let i = 0; i < count; i++) {
      loadCargo(b, true);
      b.load++;
      const q = b.cargo.at(-1).ball;
      Object.assign(q, {
        x: -0.06 + 0.15 * (Math.floor(i / 4) % 4),
        y: ((i % 4) - 1.5) * 0.15,
        z: 0.28 + 0.148 * Math.floor(i / 16),
      });
    }
    for (let i = 0; i < 75; i++) step(0);
    const limit =
      { citrus26: 0.733, dumper: f3.rim + f3.stroke + 0.001 }[b.m.id] ?? 0.65;
    assert(
      b.hopper.crown < limit,
      model.id + " net " + b.hopper.crown + " over " + limit,
    );
    for (const c of b.cargo)
      assert(
        c.ball.z + 0.075 <=
          b.hopper.crown + (b.m.id === "citrus26" ? -0.025 : 0.001),
        model.id + " escaped",
      );
  }
  if (b.teamFuel?.assembly.pivotY) {
    b.turretYaw = 0;
    const y = bore(b).exit[1];
    assert(Math.abs(y) > 0.15 && y === b.teamFuel.assembly.pivotY);
    b.turretYaw = Math.PI;
    assert(Math.abs(bore(b).exit[1] - y) < 1e-6);
  }
  console.log(
    b.m.id,
    wall.toFixed(3),
    gap.toFixed(3),
    rise.toFixed(3),
    b.hopper?.crown.toFixed(3),
  );
  m.dispose();
}
// Deploy from a bumper resting against the glass. Check the current
// articulated geometry, including both tips at an oblique approach.
for (const model of Object.values(library).filter(
  (m) => m.game === "rebuilt",
)) {
  const { b, m, move, step } = solo(model.id);
  let intrusion = 0;
  for (const a of [Math.PI / 2, 1.12]) {
    b.intaking = false;
    move(0, 1.54, a);
    for (let j = 0; j < 55; j++) step(0);
    move(0, m.g.y - b.hx * Math.sin(a) - b.hy * Math.cos(a) - 0.009, a);
    b.intaking = true;
    for (let j = 0; j < 90; j++) {
      step(0, 1);
      const { front, half } = pickupFootprint(b);
      if (front > b.hx)
        intrusion = Math.max(
          intrusion,
          b.y + front * Math.sin(b.a) + half * Math.abs(Math.cos(b.a)) - m.g.y,
        );
    }
    assert(b.nose > b.hx + 0.084);
  }
  console.log(model.id, "maximum tip penetration", intrusion);
  assert(intrusion < 0.001, model.id);
  m.dispose();
}
// Intake against intake, with the fuel sensors active on both robots.
{
  const slots = lineup("rebuilt");
  slots[0].id = "op26";
  slots[3].id = "cyclone";
  const m = new Match("rebuilt", slots);
  for (const p of m.pieces) m.physics.remove(p);
  for (const w of m.bots) if (w.i !== 0 && w.i !== 3) w.body.setEnabled(false);
  m.bots = [m.bots[0], m.bots[3]];
  m.pieces = [];
  m.t = 30;
  m.ticks = 1980;
  for (const [i, b] of m.bots.entries()) {
    const d = i ? -1 : 1;
    Object.assign(b, {
      x: -1.6 * d,
      y: 0,
      a: i * Math.PI,
      load: 0,
      cargo: [],
      live: true,
      stickRate: 0,
      intaking: true,
    });
    b.body.setTranslation({ x: b.x, y: 0, z: 0.134 }, true);
    b.body.setRotation({ x: 0, y: 0, z: i, w: 1 - i }, true);
  }
  const [a, b] = m.bots;
  let minGap = 5;
  for (let i = 0; i < 68; i++) {
    m.t += 1 / 60;
    m.ticks++;
    a.requestX = 2.4;
    b.requestX = -2.4;
    m.physics.tick(false);
    minGap = Math.min(minGap, b.x - a.x - a.nose - b.nose);
  }
  console.log("Minimum collector gap", minGap);
  assert(minGap > -0.025 && minGap < 0.05 && a.nose > 0.6 && b.nose > 0.6);
  m.dispose();
}
