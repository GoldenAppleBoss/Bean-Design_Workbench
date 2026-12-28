// Cheap static coverage of swept route reservations. autocheck.mjs exercises
// the smaller matrix of complete, physically simulated autonomous periods.
import assert from "node:assert/strict";
import { Match, library } from "./engine.mjs";
import { plans } from "./auto.mjs";
import { dimensions } from "./physics.mjs";
for (const key of ["heist", "reef", "rebuilt"]) {
  const m = new Match(key),
    all = Object.values(library).filter((q) => q.game === key);
  let min = Infinity;
  for (let j = 0; j < 3600; j++) {
    let s = j;
    for (const [i, b] of m.bots.entries()) {
      if (i === 3) s = 3571 - j;
      const t = all[Math.abs(s % all.length)];
      s = Math.trunc(s / all.length);
      Object.assign(b, dimensions(t), {
        m: t,
        mode: t.type,
        type: t.type,
        darwin: t.id === "darwin",
        manta: t.id === "manta",
        remy: t.id === "remy",
        note: t.id === "note",
        dumper: ["remy", "darwin", "dumper"].includes(t.id),
      });
    }
    m.seed = j * 35599;
    plans(m, j % 4 === 3 ? "random" : j % 4);
    assert.deepEqual(m.auton.errors, []);
    assert.deepEqual(m.auton.holds, []);
    assert(m.auton.margin > 0 && m.bots.every((b) => b.plan.length > 1));
    min = Math.min(min, m.auton.margin);
  }
  const start = m.bots[0].plan[0];
  plans(m, 0, [{ ...start, r: 0.12 }]);
  assert(m.auton.errors.length > 0, "Reject blocked imported starts");
  console.log(
    key,
    3600,
    "route sets, smallest planned gap",
    min.toFixed(4),
    "m",
  );
  m.dispose();
}
