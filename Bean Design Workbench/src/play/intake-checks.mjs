import { Match, lineup } from "./engine.mjs";
import assert from "node:assert/strict";
// Reproducible driver-controlled pass. Hold LT to deploy, then enter the same
// 4-wide, 7-deep bank at 1.25 m/s from rest. End count uses a sliding second.
for (const id of ["dumper", "darwin", "remy"]) {
  const slots = lineup("rebuilt");
  slots[0].id = id;
  const m = new Match("rebuilt", slots),
    b = m.bots[0];
  for (const p of m.pieces) m.physics.remove(p);
  m.pieces = [];
  m.ticks = 23 * 60;
  m.t = 20;
  b.cargo = [];
  b.load = 0;
  b.a = 0;
  b.x = -1.61;
  b.y = 0;
  b.body.setTranslation({ x: b.x, y: b.y, z: 0.134 }, true);
  b.body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
  for (let i = 0; i < 50; i++) m.step(0, { intake: true });
  assert(b.deploy > 0.81);
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 4; j++)
      m.drop(b.x + 0.74 + i * 0.154, b.y + (j - 1.5) * 0.153, "fuel", -1);
  const behind = m.drop(b.x - 0.56, b.y, "fuel", -1);
  for (let i = 0; i < 72; i++) m.step(0, { intake: true, x: 1.25 / b.speed });
  console.log(id, b.inlet.peak, "peak BPS,", b.load, "of 28 collected");
  assert(b.inlet.peak >= 16 && b.load === b.inlet.total && b.load <= 28);
  assert(m.pieces.includes(behind));
  for (let i = 0; i < 61; i++) m.step(0, {});
  assert.equal(b.inlet.recent.length, 0);
  m.dispose();
}
