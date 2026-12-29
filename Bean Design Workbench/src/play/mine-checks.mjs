import assert from "node:assert/strict";
import { Match } from "./engine.mjs";
const normal = Math.sqrt(0.75),
  limit = 6.754,
  r = 0.1397;
let worst = -Infinity,
  failures = {},
  runs = 0;
function setup(side, offset) {
  const m = new Match("crystal", undefined, 1833, [], 0);
  const b = m.bots[0];
  for (const w of m.bots) if (w !== b) w.body.setEnabled(false);
  m.bots = [b];
  m.ticks = 1200;
  m.t = 17;
  for (const p of m.pieces) m.physics.remove(p);
  m.pieces = [];
  const nx = side * 0.5,
    ny = -normal;
  const loc = (depth) => ({
    x: side * (7.35 + offset * normal) - depth * nx,
    y: (3.675 - limit) / normal + offset * 0.5 - depth * ny,
  });
  function position(depth, face = 1) {
    const { x, y } = loc(depth),
      a = Math.atan2(face * ny, face * nx);
    Object.assign(b, { x, y, a, live: true, load: 0 });
    b.body.setTranslation({ x, y, z: 0.134 }, true);
    b.body.setRotation(
      { x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) },
      true,
    );
  }
  const ring = (depth, z, speed, slide = 0) => {
    const { x, y } = loc(depth);
    const p = m.drop(
      x,
      y,
      "crystal",
      0,
      nx * speed + normal * side * slide,
      ny * speed + slide * 0.5,
      z,
    );
    p.color = 0;
    return p;
  };
  function run(mode, frames, action) {
    let max = -Infinity;
    for (let j = 0; j < frames; j++) {
      m.ticks++;
      m.t += 1 / 60;
      m.drive(b, action);
      m.physics.tick(false);
      for (const p of m.pieces) {
        const pos = p.body.translation();
        max = Math.max(max, side * 0.5 * pos.x - normal * pos.y + r - limit);
      }
    }
    runs++;
    if (max > 0.003) failures[mode] = (failures[mode] || 0) + 1;
    worst = Math.max(worst, max);
  }
  return { m, b, loc, position, ring, run, nx, ny };
}
for (const side of [-1, 1])
  for (const offset of [-0.8, -0.48, 0, 0.48, 0.8]) {
    for (const mode of ["floor", "air", "push", "pack", "eject"]) {
      const { m, b, position, ring, run, nx, ny } = setup(side, offset);
      if (mode === "eject") {
        position(0.64, -1);
        b.load = 1;
        b.color = 0;
        run(mode, 6, { eject: true });
        if (!b.load) failures.badEject = (failures.badEject || 0) + 1;
      } else if (mode === "push" || mode === "pack") {
        position(2.12);
        const a = ring(0.22, 0.0258, 0);
        if (mode === "pack") ring(0.53, 0.0258, 0);
        run(mode, 110, { x: nx, y: ny });
        if (!m.pieces.includes(a) || b.load)
          failures.lostPush = (failures.lostPush || 0) + 1;
      } else {
        position(2.6);
        const p = ring(
          0.5,
          mode === "air" ? 0.76 : 0.0258,
          7.5,
          offset > 0 ? -1 : 1,
        );
        run(mode, 42, {});
        if (!m.pieces.includes(p)) failures.lost = (failures.lost || 0) + 1;
      }
      m.dispose();
    }
  }
console.log({ runs, failures, worst });
assert.deepEqual(failures, {});
