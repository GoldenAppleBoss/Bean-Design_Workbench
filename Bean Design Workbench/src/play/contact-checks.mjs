import assert from "node:assert/strict";
import { Match, lineup } from "./engine.mjs";
import { loadCargo } from "./mechanisms.mjs";
import { syncPayload } from "./drive.mjs";
function rig(ids) {
  const slots = lineup("rebuilt");
  ids.forEach((id, i) => (slots[i * 3].id = id));
  const m = new Match("rebuilt", slots);
  for (const p of m.pieces) m.physics.remove(p);
  m.pieces = [];
  for (const b of m.bots)
    if (b.i % 3 || b.i / 3 >= ids.length) b.body.setEnabled(false);
  m.bots = m.bots.filter((b) => b.body.isEnabled());
  m.ticks = 2400;
  m.t = 37;
  return m;
}
function place(b, x, y, load = 0) {
  Object.assign(b, {
    x,
    y,
    a: 0,
    live: true,
    stickRate: 0,
    load: 0,
    cargo: [],
    vx: 0,
    vy: 0,
    omega: 0,
  });
  while (b.load < load) {
    loadCargo(b, true);
    b.load++;
  }
  syncPayload(b);
  b.body.setTranslation({ x, y, z: 0.134 }, true);
  b.body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
}
function slide(normal) {
  const m = rig(["dumper"]),
    b = m.bots[0];
  place(b, -1.5, m.g.y - b.hy - 0.01);
  for (let i = 0; i < 66; i++) {
    b.requestX = 2.7;
    b.requestY = normal;
    m.physics.tick(false);
  }
  const d = b.x + 1.5;
  console.log("Wall", normal, d, b.vx);
  assert(b.y < m.g.y - b.hy + 0.01);
  m.dispose();
  return d;
}
function contest(left, right, n = 0, oppose = true) {
  const m = rig([left, right]),
    [a, b] = m.bots;
  place(a, -a.hx - 0.01, 0, n);
  place(b, b.hx + 0.01, 0);
  for (let i = 0; i < 90; i++) {
    a.requestX = 4;
    b.requestX = oppose ? -4 : 0;
    m.physics.tick(false);
  }
  const d = b.x - b.hx - 0.01;
  console.log(left, n, right, oppose, d, a.pushN, b.pushN, a.mass);
  m.dispose();
  return d;
}
const free = slide(0),
  wall = slide(2.7);
const even = contest("dumper", "dumper"),
  heavy = contest("dumper", "dumper", 24);
const light = contest("kit26", "reblitz"),
  parked = contest("reblitz", "kit26", 0, false);
assert(wall > 0.85 * free);
assert(
  Math.abs(even) < 0.015 &&
    heavy > even + 0.014 &&
    light < -0.018 &&
    parked < 0.09,
);
