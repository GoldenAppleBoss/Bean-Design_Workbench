// Adverse drive input and six-robot BeforeCore play. Run with Node 22+.
import { Match, lineup } from "./engine.mjs";
import { lane } from "./r4practice.mjs";
import assert from "node:assert/strict";
const slots = lineup("beforecore");
slots[0].id = "bioturret-r4";
function afterCommit(mode) {
  const m = new Match("beforecore", slots, 1833, [], 1);
  try {
    const { b, r, ids, control } = lane(m);
    const seen = new Set();
    let start,
      backward = 0,
      held = 0;
    const committed = new Set();
    for (let n = 0; n < 850; n++) {
      const u = control();
      // The driver controls velocity. No changes to bodies or measured speed.
      if (r.h.fire) {
        start ??= r.h.clock;
        committed.add(r.h.fire.fieldId);
        if (mode === "step") u.x = -u.x;
        if (mode === "ramp") {
          // Move the stick toward reverse at 3.8 m/s^2 of commanded velocity.
          const dt = r.h.clock - start + 1 / 60;
          u.x = Math.max(-u.x, u.x - (3.8 * dt) / b.speed);
        }
        if (u.x < 0) backward++;
      } else start = undefined;
      m.step(0, u);
      assert.equal(m.inventory(), 60);
      for (const id of ids) {
        const free = m.pieces.find((p) => p.id === id);
        assert.equal(
          +!!free +
            r.seeds.filter((p) => p.fieldId === id).length +
            m.flights.filter((f) => f.id === id).length +
            r.shots.filter((s) => s.id === id && s.result === "hit").length,
          1,
        );
        if (
          free &&
          r.shots.some((s) => s.id === id && s.result === "miss") &&
          !seen.has(id)
        ) {
          const v = free.body.angvel();
          assert(Math.hypot(v.x, v.y, v.z) > 0);
          seen.add(id);
        }
      }
      assert(b.load >= 0 && b.load <= 2);
      assert.notEqual(r.h.phase, "Fault", r.h.reason);
      if (mode === "step" && r.h.fire?.brakeAt != null) {
        assert(r.h.p.mask & 8, "interrupted upper transfer lost grip");
        assert(!r.h.p.entry && !r.h.p.contactBits);
        assert(Math.abs(b.requestX + 0.62) < 1e-7);
        held++;
      }
      if (seen.size === 2 || b.hits === 2) break;
    }
    if (mode === "step") {
      assert(held > 0);
      assert(
        r.shots.every((q) => q.bits === 7 && q.bore > 0 && q.exitSpeed > 0.55),
      );
      console.log(
        "Bore clearance during abrupt reversals in metres",
        r.shots.map((q) => q.bore),
      );
    }
    assert.deepEqual([...committed], ids);
    assert.deepEqual(
      r.shots.map((s) => s.id),
      ids,
    );
    assert.equal(b.tries, 2);
    assert.equal(b.load, 0);
    if (mode === "steady") {
      assert.equal(backward, 0);
      assert.equal(b.hits, 2);
      assert.equal(b.misses, 0);
      assert.equal(seen.size, 0);
      assert(
        r.shots.every(
          (s) => s.result === "hit" && s.rim > 0 && s.exitSpeed > 0.55,
        ),
      );
      console.log(
        "Steady drive cleared the aperture twice",
        r.shots.map((s) => s.rim),
      );
      return;
    }
    assert(mode === "ramp" || mode === "step");
    assert(backward > 0);
    assert.equal(b.misses, 2);
    assert(r.shots.every((s) => s.result === "miss" && s.rim < 0));
    assert.equal(b.hits, 0);
    assert.equal(seen.size, 2);
    console.log(
      "Both disturbed releases missed and returned to play with their own IDs and spin",
    );
  } finally {
    m.dispose();
  }
}
function match(duel = false) {
  if (duel) slots[5].id = "bioturret-r4";
  const m = new Match("beforecore", slots, 1833, [], 1);
  try {
    for (let i = 0; i < 9360 && !m.done; i++) {
      m.step();
      assert.equal(m.inventory(), 60);
      for (const b of m.r4Bots) {
        assert.notEqual(b.r4.h.phase, "Fault", i + " " + b.r4.h.reason);
        assert(b.load <= 2);
      }
    }
    assert.equal(m.ticks, 9360);
    assert.equal(m.r4Bots.length, duel ? 2 : 1);
    for (const b of m.r4Bots) {
      assert(b.hits >= 2);
      console.log(
        "Six robots",
        b.i,
        m.ticks,
        "ticks",
        b.hits,
        "hits",
        b.misses,
        "misses",
        b.action,
      );
    }
  } finally {
    m.dispose();
  }
}
afterCommit("step");
afterCommit("ramp");
afterCommit("steady");
match();
match(true);
