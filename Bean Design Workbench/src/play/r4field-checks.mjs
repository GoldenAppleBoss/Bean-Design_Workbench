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
      if (mode === "step" && r.h.phase === "Fault") {
        held++;
        assert.equal(r.h.reason, "Bore collision");
        assert.equal(r.h.fault.id, ids[0]);
        assert(r.h.p.bore < 0);
        assert.deepEqual(
          r.seeds.map((p) => p.fieldId),
          ids,
        );
        assert.equal(b.load, 2);
        assert.equal(r.shots.length, 0);
        assert.equal(m.flights.length, 0);
        if (held >= 60) break;
      } else assert.notEqual(r.h.phase, "Fault", r.h.reason);
      if (seen.size === 2 || b.hits === 2) break;
    }
    if (mode === "step") {
      assert(backward > 0);
      assert.deepEqual([...committed], [ids[0]]);
      assert.equal(held, 60);
      assert.equal(r.h.phase, "Fault");
      assert.equal(seen.size, 0);
      assert.equal(b.tries, 0);
      assert.equal(b.hits, 0);
      assert.equal(b.misses, 0);
      console.log(
        "Immediate reversal retained both Seeds after bore contact",
        r.h.p.bore,
      );
      return;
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
    assert.equal(mode, "ramp");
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
