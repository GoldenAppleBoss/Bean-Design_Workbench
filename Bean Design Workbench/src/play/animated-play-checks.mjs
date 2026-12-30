import assert from "node:assert/strict";
import { Match, lineup } from "./engine.mjs";
import { inputs } from "./input.mjs";
import { preparePractice, practiceOpening } from "./practice.mjs";
import { displayBot } from "./cameras.mjs";
import { startLane } from "./r4ui.mjs";
import { liveF3 } from "./dumper-live.mjs";

const options = { physics: false };
const { seed, selection } = practiceOpening;
const game = new Match("rebuilt", undefined, seed, [], selection, options);
try {
  const b = game.bots[0];
  assert(!liveF3(b));
  assert.equal(game.physics.ballBodies.size, 0);
  const drill = await preparePractice(game, () => {});
  const drive = (frames, ...keys) => {
    const u = inputs("rebuilt", new Set(keys), null, b.s * Math.PI / 2);
    for (let frame = 0; frame < frames; frame++) {
      game.step(0, { ...u, speed: 1 });
      drill.step();
    }
  };
  drive(90, "KeyW", "KeyF");
  assert(b.live && b.load >= 5 && b.deploy > 0.8);
  assert.equal(b.hopper.peak, 0, "No pile solver pressure");
  drive(105, "KeyS", "KeyF");
  assert(game.zone(b));
  drive(360, "Space");
  assert(drill.pickups > 0 && drill.scored >= 5 && drill.first < 10);
  drive(1245);
  assert.equal(drill.remaining, 0);
  assert.equal(game.physics.ballBodies.size, 0, "No solver bodies for fuel");
  console.log("Animated drill", drill.pickups, drill.scored, drill.first);
} finally {
  game.dispose();
}

const slots = lineup("beforecore");
slots[0].id = "bioturret-r4";
slots[1].id = "bioturret-fixed";
slots[2].id = "bioturret";
const lane = new Match("beforecore", slots, 1833, [], 1, options);
try {
  startLane(lane, 0);
  for (let i = 0; i < 900 && !lane.done; i++) lane.step();
  assert(lane.done);
  const { r4 } = lane.bots[0];
  assert.equal(r4.shots.length, 2);
  assert(r4.shots.every((s) => s.animated && s.result));
  assert.equal(r4.h.s.time, 0, "No launcher contact solve");
  console.log("Two-Seed drill", lane.r4Lane.result());
} finally {
  lane.dispose();
}

for (const key of ["beforecore", "reef", "crystal", "heist", "rebuilt"]) {
  const m = new Match(key, key === "beforecore" ? slots : undefined,
    1833, [], 1, options);
  try {
    let active = 0;
    const b = m.bots[0];
    for (let i = 0; i < 11000 && !m.done; i++) {
      // Take over one station after auto. Let the AI play the opposing
      // alliance and the other two seats through the endgame.
      m.step(0, { x: 0.45, y: (i % 180 < 90 ? 1 : -1) * 0.4, speed: 1 });
      if (b.live && Math.hypot(b.vx, b.vy) > 0.1) active++;
      if (i % 60 === 0) {
        for (const car of m.bots) {
          const { x, y, a } = displayBot(car, 0.25);
          assert([x, y, a].every(Number.isFinite), key + " follow camera");
          assert(car.load >= 0);
        }
      }
    }
    assert(m.done && m.t >= m.g.time, key + " final whistle");
    assert(active > 60, key + " manual drive");
    assert.equal(m.physics.steps, m.ticks, key + " one field pass per tick");
    assert(m.total(0) > 0 && m.total(1) > 0, key + " alliance scoring");
    if (key === "heist") {
      assert(m.bots.some((bot) => bot.m.type === "bubble" && bot.hits > 0),
        "Animated shots can pass through recessed sensors");
    }
    if (key === "beforecore") {
      assert.equal(b.r4.h.s.time, 0);
      assert.equal(m.bots[2].r2.time, 0);
    }
    console.log(key, m.ticks, active, m.total(0), m.total(1));
  } finally {
    m.dispose();
  }
}
