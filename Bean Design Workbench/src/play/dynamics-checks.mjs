import assert from "node:assert/strict";
import { Match, lineup, library } from "./engine.mjs";
import { syncPayload } from "./drive.mjs";
const results = [];
for (const model of Object.values(library)) {
  const slots = lineup(model.game);
  slots[0].id = model.id;
  const m = new Match(model.game, slots),
    b = m.bots[0];
  for (const q of m.pieces) m.physics.remove(q);
  for (const w of m.bots.slice(1)) w.body.setEnabled(false);
  m.pieces = [];
  m.bots = [b];
  m.ticks = 2400;
  Object.assign(b, {
    x: 0,
    y: 1.8,
    a: 0,
    vx: 0,
    vy: 0,
    load: 0,
    panelReserve: false,
    cargo: [],
    deploy: 0,
  });
  b.body.setTranslation({ x: 0, y: 1.8, z: 0.134 }, true);
  b.body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
  syncPayload(b);
  b.body.applyTorqueImpulse({ x: 0, y: 0, z: b.inertia * 2.1 }, true);
  const L = b.body.angvel().z * b.inertia;
  assert(Math.abs(b.body.angvel().z - 2.1) < 0.0001, model.id);
  // Rev G has a separate pickup and a rear-only pitch axis.
  const deployment = b.type === "seed" ? "mouth" : "deploy";
  b[deployment] = 1;
  syncPayload(b);
  assert(
    Math.abs(L - b.body.angvel().z * b.inertia) < 0.0001 &&
      b.body.angvel().z < 2.1,
    model.id + " conserve spin",
  );
  b[deployment] = 0;
  syncPayload(b);
  if (b.type === "seed") {
    assert(Math.abs(b.body.angvel().z - 2.1) < 0.0001);
    // BioTurret turns its launcher. BioBean tilts it.
    b[b.r2 ? "turretYaw" : "deploy"] = 1;
    syncPayload(b);
    // Tilting may raise or lower inertia as the mass table changes.
    assert(
      Math.abs(L - b.body.angvel().z * b.inertia) < 0.0001 &&
        Math.abs(b.body.angvel().z - 2.1) > 0.0001,
      model.id + " launcher motion conserves spin",
    );
  }
  b.deploy = 0;
  b.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
  syncPayload(b);
  const goal = Math.PI / 2;
  let peak = 0,
    settled = 0,
    overshoot = 0;
  for (let i = 0; i < 90; i++) {
    b.requestYaw = goal - b.a;
    m.physics.tick(false);
    if (!i)
      assert(
        Math.abs(b.measuredAlpha - b.angularAccel) < 0.25,
        model.id + " torque " + b.measuredAlpha + " vs " + b.angularAccel,
      );
    peak = Math.max(peak, b.omega);
    overshoot = Math.max(overshoot, b.a - goal);
    if (Math.abs(goal - b.a) > 0.026 || Math.abs(b.omega) > 0.13)
      settled = i + 1;
  }
  assert(
    overshoot < 0.012 && settled < 43 && peak > 0.6 * b.turnRate,
    model.id + " yaw " + [overshoot, settled, peak],
  );
  results.push([
    model.id,
    b.angularAccel.toFixed(2),
    peak.toFixed(2),
    settled,
    overshoot.toFixed(4),
  ]);
  m.dispose();
}
assert.equal(new Set(results.map((r) => r[1])).size, results.length);
console.log(results);
console.log(
  "Max overshoot",
  (Math.max(...results.map((r) => Number(r[4]))) * 180) / Math.PI,
  "degrees. Slowest settle",
  Math.max(...results.map((r) => r[3])),
  "frames",
);
console.log(
  results.length,
  "loaded inertia / momentum / unloaded turn tests passed",
);
