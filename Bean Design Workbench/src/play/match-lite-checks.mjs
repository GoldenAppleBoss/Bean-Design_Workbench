import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { Match } from "./engine.mjs";
import { robot } from "./models.mjs";
import { liveF3 } from "./dumper-live.mjs";
const read = (p) =>
  readFileSync(new URL("../../dist/play/" + p, import.meta.url));
const urls = [];
globalThis.fetch = async (url) => {
  urls.push(url);
  return new Response(read(url.split("?")[0]));
};
import { moveSystems } from "./flow.mjs";
import { f3 } from "./dumper-f3.mjs";
const m = new Match("rebuilt");
const b = m.bots.find((b) => b.f3);
await robot(b);
assert(!liveF3(b));
assert.equal(m.physics.world.numSolverIterations, 3);
for (let i = 0; i < 120; i++) m.step();
assert.equal(m.physics.steps, 240);
for (const first of [undefined, true, false]) {
  const fixture = new Match("rebuilt"),
    car = fixture.bots[0],
    h = car.hopper;
  assert.equal(h.hopperFirst, false);
  Object.assign(h, { angle: 0, front: f3.deploy });
  if (first !== undefined) h.hopperFirst = first;
  car.x = car.y = 0;
  car.transit = false;
  car.wantFire = fixture.goals[0];
  moveSystems(car, fixture);
  if (first) {
    assert.equal(h.angle, 0);
    assert(h.front < f3.deploy);
  } else assert(h.angle > 0);
  fixture.dispose();
}
m.dispose();
const c = new Match("crystal");
assert.equal(c.physics.world.numSolverIterations, 5);
const a = c.bots[0];
const preview = await robot(a, null, true);
assert(urls.at(-1).startsWith("onyx-match.bin?"));
let faces = 0,
  parts = 0;
preview.traverse((o) => {
  if (!o.isMesh) return;
  parts += o.userData.records.length;
  faces += o.geometry.index.count / 3;
});
assert.equal(parts, 3597);
assert(faces < 300000);
for (let i = 0; i < 30; i++) {
  c.step();
  preview.tick(a);
}
preview.updateMatrixWorld(true);
preview.traverse((o) => {
  assert(o.matrixWorld.elements.every(Number.isFinite));
  if (o.isMesh)
    assert(o.geometry.attributes.position.array.every(Number.isFinite));
});
const full = JSON.parse(gunzipSync(read("../assets/robots/onyx-r9.bin")));
const proxy = JSON.parse(gunzipSync(read("onyx-match.bin")));
for (const k of ["items", "links", "followers", "chain25", "home"])
  assert.deepEqual(proxy[k], full[k]);
for (const [v, f] of proxy.mesh) {
  assert(
    v.length > 0 && f.length > 0 && v.length % 3 === 0 && f.length % 3 === 0,
  );
  assert(f.every((i) => Number.isInteger(i) && i >= 0 && 3 * i < v.length));
}
console.log(
  "F3 batch physics, Crystal Caverns match geometry and rig OK",
  parts,
  faces,
);
c.dispose();
