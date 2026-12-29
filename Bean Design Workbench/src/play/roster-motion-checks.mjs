import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Match, lineup, library } from "./engine.mjs";
import { bore } from "./mechanisms.mjs";
import { robot } from "./models.mjs";
import { moveSystems } from "./flow.mjs";

const root = new URL("../../dist/play/", import.meta.url);
globalThis.fetch = async (url) =>
  new Response(readFileSync(new URL(url, root)));
const changed = (a, b) => a.some((v, i) => Math.abs(v - b[i]) > 1e-5);
function snapshot(model, b) {
  model.tick(b);
  model.updateMatrixWorld(true);
  const result = new Map();
  model.traverseVisible((node) => {
    if (!node.isMesh) return;
    const mat = node.matrixWorld.elements.slice();
    assert(mat.every(Number.isFinite), b.m.id + " invalid transform");
    result.set(node, mat);
  });
  return result;
}
function differences(start, after) {
  const actions = { motion: 0, rotation: 0 };
  for (const [part, pose] of after) {
    const from = start.get(part);
    if (!from) continue;
    if (changed(from.slice(12), pose.slice(12))) actions.motion++;
    if (changed(from.slice(0, 12), pose.slice(0, 12))) actions.rotation++;
  }
  return actions;
}
const passed = new Set(),
  failures = [];
for (const key of ["reef", "rebuilt"]) {
  const entries = Object.values(library).filter((m) => m.game === key);
  for (let j = 0; j < entries.length; j += 6) {
    const slots = lineup(key).map((s, i) => ({
      ...s,
      id: entries[(j + i) % entries.length].id,
      level: 3,
    }));
    const m = new Match(key, slots, 1840 + j, [], j / 6);
    const scored = new Set(),
      released = new Set();
    for (let i = 0; i < m.g.auto * 60; i++) {
      m.step();
      for (const b of m.bots) {
        if (b.hits > 0) scored.add(b.m.id);
        if (key === "rebuilt" && b.feeding) {
          assert(b.rpm > 0 && b.rotor > 0, b.m.id + " stationary shooter");
          released.add(b.m.id);
        }
        if (key === "reef" && (b.placing || b.feeding)) released.add(b.m.id);
      }
    }
    m.dispose();
    const test = new Match(key, slots, 1840 + j);
    for (const b of test.bots) {
      if (passed.has(b.m.id)) continue;
      const model = await robot(b);
      b.live = true;
      b.mode = b.type;
      b.intaking = true;
      const stowed = snapshot(model, b);
      for (let n = 0; n < 65; n++) moveSystems(b, test);
      const deployed = snapshot(model, b);
      const extension = differences(stowed, deployed).motion;
      assert(b.deploy > 0.8, b.m.id + " incomplete intake");
      const prev = b.roller;
      moveSystems(b, test);
      assert(b.roller !== prev, b.m.id + " stopped roller");
      const turning = snapshot(model, b);
      const rollers = differences(deployed, turning).rotation;
      if (key === "rebuilt") b.rotor += 1.4;
      else if (b.ma) b.ma.tunnel += 1.4;
      else b.belt += 1.4;
      const output = differences(turning, snapshot(model, b)).rotation;
      if (b.turret) {
        b.turretYaw = 0.79;
        model.tick(b);
        const head = model.getObjectByName("Turret");
        assert.equal(head.rotation.z, b.turretYaw);
        assert(
          Math.cos(bore(b).offset - head.rotation.z) < -0.999,
          b.m.id + " turret tangent",
        );
      }
      const score = scored.has(b.m.id) && released.has(b.m.id);
      console.log(b.m.id, extension, rollers, output, score);
      if (!extension || !rollers || !output || !score) failures.push(b.m.id);
      passed.add(b.m.id);
    }
    test.dispose();
  }
}
assert.deepEqual(failures, []);
assert.equal(
  passed.size,
  Object.values(library).filter((m) => ["reef", "rebuilt"].includes(m.game))
    .length,
);
console.log(
  passed.size,
  "roster models deployed, turned their rollers and scored",
);
