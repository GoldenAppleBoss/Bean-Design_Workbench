import assert from "node:assert/strict";
import { Match, lineup } from "./engine.mjs";
import { inputs } from "./input.mjs";
import { shotPose } from "./assist.mjs";
import { syncPayload } from "./drive.mjs";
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
for (const id of ["manta", "coral"])
  for (const level of [1, 2, 3, 4])
    for (const button of [4, 5]) {
      const { m, b, move, step } = solo("reef", id);
      move(-2, 0.05, 0);
      step(press("reef", level - 1));
      for (let i = 0; i < 110; i++) step(press("reef", button));
      const p = b.goal;
      assert.equal(p.p, button === 4 ? -1 : 1);
      assert.equal(b.set, level);
      assert(
        !b.tries &&
          hypot(m.approach(b, p).x - b.x, m.approach(b, p).y - b.y) < 0.055,
        "align without dispensing",
      );
      if (level !== 1) {
        p.slots[level] = 2;
        step(press("reef", 7));
        assert(
          !b.tries && b.goal === p && b.set === level,
          "occupied branch changed selection",
        );
        p.slots[level] = 0;
      }
      for (let i = 0; i < 136 && !b.hits; i++) step(press("reef", 7));
      assert(
        m.placed.some((f) => f.p === p && f.set === level),
        id + " " + level + " " + button + " " + b.action,
      );
      m.dispose();
    }
console.log(
  "16 driver placements. Both poles, L1 through L4, occupied branches, independent RT",
);
for (const id of ["manta", "flex"])
  for (const level of [2, 3]) {
    const { m, b, move, step } = solo("reef", id);
    b.load = 0;
    b.cargo = [];
    syncPayload(b);
    const p = m.pieces.find(
      (p) =>
        p.team === 0 &&
        p.type === "algae" &&
        (level === 3 ? p.z > 1.25 : p.z > 0.85 && p.z < 1.1),
    );
    const a = Math.atan2(p.y, p.x + 4.28);
    move(-4.28 + 2.09 * cos(a), 2.09 * sin(a), a + PI);
    for (let n = 0; n < 50; n++) step(press("reef", 6, 4 - level));
    assert(b.load === 0 && m.pieces.includes(p));
    for (let n = 0; n < 135; n++) step(press("reef", 6, level - 1));
    assert(
      !m.pieces.includes(p) &&
        b.type === "algae" &&
        b.load === 1 &&
        b.set === level,
      id + " L" + level,
    );
    m.dispose();
  }
console.log(
  "Low and high reef algae. LT works without a mode toggle and rejects the other level",
);
for (let i = 0; i < 20; i++) {
  const { m, b, move, step } = solo("heist", "mystic");
  const p = m.goals[i];
  move(p.x - 1.49 * cos(p.a), p.y - 1.49 * sin(p.a), 0);
  m.physics.normal = () => 0;
  // Stacked goals can share their approach. Test each trajectory from a
  // specified lock, then verify nearest-target acquisition independently.
  b.goal = p;
  b.manualLock = true;
  const pose = shotPose(m, b, p);
  assert(pose && m.zone({ ...b, ...pose }));
  const u = press("heist", 7);
  for (let n = 0; n < 425 && !b.hits; n++) {
    step(u);
    if (b.feeding)
      assert(hypot(b.x - pose.x, b.y - pose.y) < 0.09 && m.zone(b));
  }
  assert(b.hits && p.own > 0, "district " + i + " " + b.action);
  m.dispose();
}
{
  const { m, b, move, step } = solo("heist", "mystic");
  move(0.6, -2.23, 0);
  step(press("heist", 7));
  const p = b.goal;
  assert.equal(p, m.goals[3]);
  assert(b.requestY > 0);
  step({ ...press("heist", 7), x: 1 });
  assert.equal(b.goal, p);
  step({});
  assert(!b.goal && !b.shotSpot && !b.requestY);
  m.dispose();
}
console.log(
  "20 Mystic locks, movement, legal range, physical crossing with spread off, override and cancellation",
);
for (const s of [1, -1]) {
  const { m, b, move, step } = solo("heist", "captain");
  move(s * 3.9, -3.66, 0);
  b.live = false;
  b.start = true;
  b.load = 3;
  const p = m.goals[s > 0 ? 5 : 0];
  b.goal = p;
  b.targetSince = m.t;
  b.seek = m.approach(b, p);
  for (let i = 0; i < 450 && !b.hits; i++) step();
  assert(b.hits > 0 && b.y > -3, "trapped at end of mailboxes");
  m.dispose();
}
console.log(
  "Commander escaped and delivered from both ends of the mailbox row",
);
{
  const slots = lineup("heist");
  slots.forEach((q, i) => (q.id = ["mystic", "captain", "captain"][i % 3]));
  const m = new Match("heist", slots, 1834),
    b = m.bots[1];
  let prior,
    change = 0,
    max = 0;
  while (m.t < 117) {
    m.step();
    if (m.t < 28 || b.hits !== prior) {
      prior = b.hits;
      change = m.t;
    }
    max = Math.max(max, m.t - change);
  }
  assert(
    max < 18 && b.hits >= 8,
    "Red 2 deliveries " + b.hits + ", longest gap " + max,
  );
  console.log(
    "Seed 1834 · Red 2 deliveries",
    b.hits,
    "longest gap from 28–117 s",
    max.toFixed(2),
  );
  m.dispose();
}
