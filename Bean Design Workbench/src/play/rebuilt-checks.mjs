import { Match, lineup, library } from "./engine.mjs";
import { cargoPos } from "./mechanisms.mjs";
import { hasSpace } from "./pickup.mjs";
import assert from "node:assert/strict";
const ids = Object.values(library)
  .filter((t) => t.game === "rebuilt")
  .map((m) => m.id);
for (let k = 0; k < 4; k++) {
  const slots = lineup("rebuilt");
  slots.forEach((s, i) =>
    Object.assign(s, {
      id:
        k === 0
          ? ["dumper", "darwin", "remy", "darwin", "remy", "note"][i]
          : k === 1
            ? "remy"
            : k === 2
              ? "note"
              : ids[(i + 2) % ids.length],
      level: k === 0 ? 3 : (i + k) % 4,
    }),
  );
  const m = new Match("rebuilt", slots, 1833 + k, [], k % 3);
  assert.deepEqual(m.auton.holds, []);
  const used = new Set();
  for (let i = 0; i < 1200; i++) {
    m.step();
    for (const b of m.bots) {
      assert(b.load >= 0 && b.load <= b.m.cap && b.cargo.length === b.load);
      if (b.remy || b.note)
        for (const c of b.cargo) assert(cargoPos(b, c).every(Number.isFinite));
      assert(
        !hasSpace(b, -0.55, 0, 0.075, i),
        "never pick up through the rear",
      );
      const f = m.flights.find((f) => f.b === b);
      if (f && f.age < 0.023 && !used.has(b)) {
        const vx =
          f.velocity[0] * Math.cos(b.a) + f.velocity[1] * Math.sin(b.a);
        if (b.remy) assert(vx > 0 && f.origin[2] > 0.48);
        if (b.note) assert(vx < 0 && f.origin[2] > 0.54);
        used.add(b);
      }
    }
  }
  console.log(
    k,
    "robot / floor intake / peak BPS / shots / made / remaining / travel in m",
    m.bots
      .map((b) =>
        [
          b.m.id,
          b.inlet.total,
          b.inlet.peak,
          b.tries,
          b.hits,
          b.load,
          b.meters.toFixed(1),
        ].join("/"),
      )
      .join(" "),
  );
  assert(!m.auton.contacts && used.size === 6);
  if (!k)
    for (let b of m.bots.slice(0, 3))
      assert(b.inlet.peak > 10 && b.tries > 8 && b.hits > 8, b.m.name);
  m.dispose();
}
