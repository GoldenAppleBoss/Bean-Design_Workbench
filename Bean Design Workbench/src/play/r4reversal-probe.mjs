// Diagnostic beyond the immediate reversal regression. Delay the driver's
// first response after feed commitment by 0 to 8 input frames. Preserve faults.
import { Match, lineup } from "./engine.mjs";
import { lane } from "./r4practice.mjs";
import assert from "node:assert/strict";

function probe(mode, frames) {
  const slots = lineup("beforecore");
  slots[0].id = "bioturret-r4";
  const m = new Match("beforecore", slots, 1833, [], 1);
  try {
    const { b, r, control, ids } = lane(m);
    const h = r.h;
    let start;
    for (let i = 0; i < 850; ++i) {
      const u = control();
      if (h.fire) {
        start ??= h.clock;
        const elapsed = h.clock - start - frames / 60;
        if (elapsed >= -1e-9)
          u.x = mode === "step" ? -u.x
            : Math.max(-u.x, u.x - 3.8 * (elapsed + 1 / 60) / b.speed);
      } else start = undefined;
      m.step(0, u);
      assert.equal(m.inventory(), 60);
      if (h.phase === "Fault" || (r.shots.length >= 2 && !m.flights.length)) break;
    }
    if (h.phase !== "Fault" && r.shots.length === 2) {
      assert.deepEqual(r.shots.map(s => s.id), ids);
      assert(r.shots.every(s => s.bits === 7 && s.bore > 0));
    }
    return {
      mode, frames, fault: h.phase === "Fault" ? h.reason : null,
      stoppedAt: h.fault?.id, gapAtFault: h.phase === "Fault" ? h.p?.bore : undefined,
      shots: r.shots.map(({ id, result, bore, rim }) => ({ id, result, bore, rim })),
    };
  } finally {
    m.dispose();
  }
}

const rows = ["step", "ramp"].flatMap(mode =>
  Array.from({ length: 9 }, (_, n) => probe(mode, n)));
console.log(JSON.stringify(rows, null, 2));
if (rows.some(q => q.fault || q.shots.length !== 2)) process.exitCode = 1;
