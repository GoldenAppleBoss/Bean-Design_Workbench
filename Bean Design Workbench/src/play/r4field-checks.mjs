// Adverse drive input and six-robot BeforeCore play. Run with Node 22+.
import { Match, lineup } from "./engine.mjs";
import { lane } from "./r4practice.mjs";
import assert from "node:assert/strict";
const slots = lineup("beforecore");
slots[0].id = "bioturret-r4";
function reverseAfterCommit() {
  const m = new Match("beforecore", slots, 1833, [], 1);
  try {
    const { b, r, ids, control } = lane(m);
    const seen = new Set();
    for (let n = 0; n < 850; n++) {
      const u = control();
      if (r.h.fire) u.x = -u.x;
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
      if (seen.size === 2) break;
    }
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
reverseAfterCommit();
match();
match(true);
