import assert from "node:assert/strict";
import { Match, lineup } from "./engine.mjs";
import { pieceKg, syncPayload, transfer, ratings } from "./drive.mjs";
function trial(id, load) {
  const slots = lineup("rebuilt");
  slots[0].id = id;
  const m = new Match("rebuilt", slots),
    b = m.bots[0];
  for (const q of m.pieces) m.physics.remove(q);
  m.pieces = [];
  for (const w of m.bots.slice(1)) w.body.setEnabled(false);
  m.bots = [b];
  Object.assign(b, { x: 0, y: 1.8, a: 0, vx: 0, vy: 0, load });
  b.body.setTranslation({ x: 0, y: 1.8, z: 0.134 }, true);
  b.body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
  syncPayload(b);
  assert.equal(pieceKg.fuel, 0.2164);
  assert(Math.abs(b.body.mass() - b.empty - load * pieceKg.fuel) < 0.001);
  b.requestX = 4;
  for (let i = 0; i < 15; i++) m.physics.tick(false);
  const accel = b.vx * 4;
  b.body.setLinvel({ x: 3.2, y: 0, z: 0 }, true);
  b.vx = 3.2;
  b.requestX = 0;
  const start = b.x;
  let stop = 0;
  for (let i = 0; i < 58; i++) {
    m.physics.tick(false);
    stop = Math.max(stop, b.x - start);
  }
  // On flat carpet, braking distance cannot beat v² / 2µg beyond half
  // a solver step. Guard against both instant stops and excess coast.
  const shortest = 3.2 ** 2 / (2 * b.mu * 9.81);
  assert(
    stop >= shortest - 3.2 / 120 && stop < 0.6 && Math.abs(b.vx) < 0.05,
    id + " stop " + [stop, shortest],
  );
  console.log(
    id,
    load,
    "fuel",
    b.mass.toFixed(2),
    "kg",
    accel.toFixed(2),
    "m/s²",
    stop.toFixed(3),
    "m to stop",
  );
  m.dispose();
  return { accel, stop };
}
const empty = trial("dumper", 0),
  full = trial("dumper", 36),
  kit = trial("kit26", 0);
assert(
  full.accel < empty.accel && full.stop > empty.stop && kit.accel < empty.accel,
);
for (const game of ["reef", "heist", "rebuilt"]) {
  const m = new Match(game),
    b = m.bots[0];
  for (const type of game === "reef"
    ? ["algae", "coral"]
    : game === "heist"
      ? ["panel", "bubble"]
      : ["fuel"]) {
    b.type = type;
    b.load = 0;
    syncPayload(b);
    b.body.setLinvel({ x: 2.8, y: 0, z: 0 }, true);
    const part = { x: b.x + 0.4, y: b.y, type, vx: -1.1, vy: 0.4 };
    const total = b.body.mass() * 2.8 - 1.1 * pieceKg[type];
    b.load++;
    syncPayload(b);
    transfer(b, part, true);
    assert(Math.abs(b.body.mass() * b.body.linvel().x - total) < 1e-4, type);
    b.load--;
    syncPayload(b);
    transfer(b, part, false);
    assert(Math.abs(b.body.linvel().x - 2.8) < 1e-5);
    assert(Math.abs(b.body.mass() - ratings(b.m).empty) < 0.001);
  }
  m.dispose();
}
console.log("All five game pieces transfer mass and momentum");
function impact(driver, receiver, speed, frames) {
  const slots = lineup("heist");
  slots[0].id = driver;
  slots[3].id = receiver;
  const m = new Match("heist", slots),
    a = m.bots[0],
    b = m.bots[3];
  for (const q of m.pieces) m.physics.remove(q);
  for (const w of m.bots) if (w !== a && w !== b) w.body.setEnabled(false);
  m.bots = [a, b];
  m.pieces = [];
  for (const w of [a, b]) {
    const x = w === b ? 0 : -(a.hx + b.hx + 0.025);
    Object.assign(w, {
      x,
      y: 0,
      a: 0,
      vx: w === a ? speed : 0,
      vy: 0,
      omega: 0,
      load: 0,
      requestX: w === a ? 4 : 0,
    });
    w.body.setTranslation({ x, y: 0, z: 0.134 }, true);
    w.body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
    w.body.setLinvel({ x: w.vx, y: 0, z: 0 }, true);
  }
  for (let n = 0; n < frames; n++) m.physics.tick(false);
  const result = b.x;
  m.dispose();
  return result;
}
const crawl = impact("mystic", "captain", 0.3, 12),
  ram = impact("mystic", "captain", 4, 12);
const small = impact("mystic", "captain", 0, 120),
  large = impact("captain", "mystic", 0, 120);
console.log(
  "Impact displacement at 0.3 vs 4 m/s",
  crawl.toFixed(3),
  ram.toFixed(3),
);
console.log(
  "Sustained push against brakes, each direction",
  small.toFixed(3),
  large.toFixed(3),
);
assert(ram > crawl + 0.12 && small < 0.13 && large > small);
