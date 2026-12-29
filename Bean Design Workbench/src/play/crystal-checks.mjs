import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { Match, games, lineup } from "./engine.mjs";
import layout from "./crystal-layout.json" with { type: "json" };
const unpack = (f) => gunzipSync(readFileSync(new URL(f, import.meta.url)));
const source = unpack("Crystal Caverns Field.step.gz");
const data = JSON.parse(unpack("../../dist/play/crystal.bin"));
assert.equal(createHash("sha256").update(source).digest("hex"), layout.sha256);
assert.equal(data.source, layout.sha256);
assert.equal(data.parts.length, 1036);
assert.equal(layout.bodies, data.parts.length);
for (const [i, p] of data.parts.entries()) {
  assert.equal(p.name, "step-" + i);
  assert(
    p.positions.length > 0 &&
      p.positions.length % 3 === 0 &&
      p.positions.every(Number.isFinite),
  );
  assert(
    p.indices.length > 0 &&
      p.indices.length % 3 === 0 &&
      p.indices.every(
        (j) => Number.isInteger(j) && j >= 0 && j * 3 < p.positions.length,
      ),
  );
}
function bounds(id, k) {
  const values = data.parts[id].positions.filter((_, i) => i % 3 === k);
  return [Math.min(...values), Math.max(...values)];
}
assert.equal(bounds(6, 2)[1], 0);
assert.equal(bounds(7, 2)[1], 0);
assert.equal(games.crystal.y, bounds(452, 1)[0] / 1000);
assert.equal(games.crystal.x, bounds(147, 0)[0] / 1000);
for (const [i, h] of [
  [646, 29],
  [644, 42],
  [1033, 44.125],
])
  assert(Math.abs(bounds(i, 2)[1] - 25.4 * h) <= 1);
assert.equal(lineup("crystal").filter((s) => s.id === "strata").length, 6);
assert(unpack("../../dist/play/strata.bin").length > 100000);
const sprint = new Match("crystal", undefined, 1833, [], 0);
// Check the actual Rapier contacts, not the displayed torus.
{
  const body = sprint.pieces[0].body,
    center = body.translation();
  assert(Math.abs(body.mass() - 3.851 * 0.45359237) < 1e-5);
  for (const a of [0, Math.PI / 20, Math.PI / 2]) {
    for (const [radius, expected] of [
      [0, false],
      [0.088, false],
      [0.1143, true],
      [0.141, false],
    ]) {
      const test = {
        x: center.x + radius * Math.cos(a),
        y: center.y + radius * Math.sin(a),
        z: center.z,
      };
      let hit = false;
      for (let i = 0; i < body.numColliders(); i++)
        hit ||= body.collider(i).containsPoint(test);
      assert.equal(hit, expected, "CRYSTAL bore or edge at radius " + radius);
    }
  }
}
for (let i = 0; i < 1080; i++) sprint.step();
const driver = sprint.bots[1],
  startX = driver.x;
let frames = 0;
while (startX - driver.x < 6.4 * 0.3048 && frames < 120) {
  sprint.step(1, { x: -1 });
  frames++;
}
assert.equal(driver.m.name, "Onyx v27 · Preview");
console.log("Sprint", frames);
assert(frames >= 32 && frames <= 42);
sprint.dispose();
// Exercise the original no-scoring line explicitly.
const m = new Match("crystal", undefined, 1833, [], 0);
assert.deepEqual(m.auton.errors, []);
assert.deepEqual(m.auton.holds, []);
for (let i = 0; i < 1080; i++) m.step();
assert.deepEqual(m.auto, [6, 6]);
assert(!m.disabled);
const b = m.bots[1];
const first = m.bots[0];
const saved = { x: first.x, y: first.y, a: first.a };
for (let i = 0; i < 180; i++) m.step(1, { y: 1 });
const touching = (bot) => {
  let contact = false;
  m.physics.world.contactPairsWith(bot.col, (other) => {
    if (!other.parent()) contact = true;
  });
  return contact;
};
assert(touching(b) && b.y > -1.7 && b.y < 0, "Cave contact");
// Red 1 now keeps playing while Red 2 is controlled, so reset its wall approach.
const outside = m.bots[0];
outside.job = null;
outside.body.setTranslation({ ...saved, z: 0.134 }, true);
outside.body.setRotation(
  { x: 0, y: 0, z: Math.sin(saved.a / 2), w: Math.cos(saved.a / 2) },
  true,
);
outside.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
Object.assign(outside, saved);
for (let i = 0; i < 120; i++) m.step(0, { y: -1 });
assert(
  touching(outside) && Math.abs(outside.y + m.g.y - outside.hy) < 0.03,
  "Guardrail contact",
);
assert(m.bots.every((r) => Number.isFinite(r.a + r.x + r.y + r.mass)));
m.dispose();
console.log(
  "Crystal Caverns STEP, all field meshes, six starts, driver takeover, Cave and guardrail contacts verified.",
);
// The higher targets must be outward, one level up from each center bar.
for (const [low, high, dir] of [
  [332, 344, -1],
  [326, 327, 1],
  [55, 47, 1],
  [68, 63, -1],
]) {
  const center = (i, k) => bounds(i, k).reduce((a, b) => a + b) / 2;
  assert(Math.abs(center(high, 0) - center(low, 0) - dir * 24.56 * 25.4) < 1);
  assert.equal(center(high, 1), center(low, 1));
  assert(Math.abs(center(high, 2) - 55.68 * 25.4) < 1);
}
