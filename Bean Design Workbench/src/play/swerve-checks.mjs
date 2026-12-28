import assert from "node:assert/strict";
import { Match, library, lineup } from "./engine.mjs";
import { syncPayload, brakeGrip } from "./drive.mjs";
import { physicsHz, SUBSTEPS } from "./physics.mjs";
const { abs, hypot, max, min, PI } = Math;
const v = (x = 0, y = 0, z = 0) => ({ x, y, z });
let recoil = 0,
  settle = 0,
  worst = 0,
  worstSpin = 0,
  run = 0;
for (const model of Object.values(library)) {
  const slots = lineup(model.game);
  slots[0].id = model.id;
  const m = new Match(model.game, slots),
    b = m.bots[0],
    h = m.physics;
  assert(SUBSTEPS >= 2 && abs(h.world.timestep - 1 / physicsHz) < 1e-7);
  for (const p of m.pieces) h.remove(p);
  for (const w of m.bots.slice(1)) w.body.setEnabled(false);
  m.bots = [b];
  m.pieces = [];
  m.ticks = 2400;
  m.t = 37;
  Object.assign(b, {
    x: 0,
    y: 1.83,
    a: 0,
    vx: 3.2,
    vy: 0,
    load: 0,
    cargo: [],
    stickRate: 0,
    live: true,
  });
  b.body.setTranslation(v(0, 1.83, 0.134), true);
  b.body.setRotation({ ...v(), w: 1 }, true);
  syncPayload(b);
  b.body.setLinvel(v(3.2), true);
  let far = 0,
    last = 0,
    spin = 0;
  for (let i = 0; i < 60; i++) {
    h.tick(false);
    far = max(far, b.x);
    if (abs(b.vx) > 0.05) last = i + 1;
  }
  assert.equal(h.steps, physicsHz);
  // Each velocity impulse is applied at the start of a 120 Hz step.
  // Bound the ideal stop by the resulting half-step quadrature error.
  const minimum =
    3.2 ** 2 / (2 * 9.81 * brakeGrip(b.mu)) - 3.2 / (2 * physicsHz);
  assert(
    far < 0.43 && far >= minimum - 0.0005 && far - b.x < 0.001 && last <= 16,
    model.id + " braking " + [far, far - b.x, last],
  );
  settle = max(settle, last);
  worst = max(worst, far);
  recoil = max(recoil, far - b.x);
  b.body.setAngvel(v(0, 0, 4), true);
  b.omega = 4;
  for (let i = 0; i < 42; i++) {
    h.tick(false);
    spin = max(spin, b.a);
  }
  assert(abs(b.omega) < 0.001 && spin < 0.29, model.id + " turn stop " + spin);
  worstSpin = max(worstSpin, spin);
  // Strafe at full command, then reverse with the same pod angles. Opposite
  // input must first bring the chassis to rest, not flip wheel direction instantly.
  b.requestY = 3.2;
  for (let i = 0; i < 14; i++) h.tick(false);
  const angle = b.pods.map((p) => p.angle);
  assert(b.vy > 1 && abs(b.vx) < 0.02, model.id + " sideways " + [b.vy, b.vx]);
  b.requestY = -3.2;
  h.tick(false);
  assert(b.vy > 0);
  for (let i = 0; i < 30; i++) h.tick(false);
  assert(b.vy < -0.7, model.id + " reversal");
  b.requestY = 0;
  for (let i = 0; i < 10; i++) h.tick(false);
  assert(
    b.pods.every((p, j) => abs(p.angle - angle[j]) < 0.06),
    model.id + " idle azimuth",
  );
  if (["dumper", "captain", "manta", "darwin"].includes(model.id))
    console.log(
      model.id,
      "stop",
      far.toFixed(3),
      "m, settled in",
      (last / 60).toFixed(3),
      "s, spin",
      ((spin * 180) / PI).toFixed(2),
      "degrees",
    );
  m.dispose();
  run++;
}
console.log(
  run,
  "models at",
  physicsHz,
  "Hz. Worst stopping distance, time, rollback, turn",
  worst,
  settle / 60,
  recoil,
  (worstSpin * 180) / PI,
);
