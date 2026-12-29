import assert from "node:assert/strict";
import { Match, lineup, library } from "./engine.mjs";
import { cargoPos } from "./mechanisms.mjs";
const seen = new Set();
for (const key of ["reef", "rebuilt"]) {
  const all = Object.values(library).filter(
    (m) => m.game === key && m.teamModel,
  );
  assert.equal(all.length, 10);
  for (let j = 0; j < 2; j++) {
    const slots = lineup(key).map((s, i) => ({
      ...s,
      id: all[(j * 6 + i) % 10].id,
      level: 3,
    }));
    const m = new Match(key, slots, 1840 + j, [], j);
    assert(!m.auton.errors.length && !m.auton.holds.length);
    let fired = new Set(),
      raised = new Set();
    for (let i = 0; i < m.g.auto * 60; i++) {
      m.step();
      for (const b of m.bots) {
        assert(Number.isFinite(b.a + b.vx + b.vy + b.inertia + b.rpm));
        assert(b.load <= b.m.cap && b.load >= 0);
        if (b.teamFuel && b.autoLane === -1) assert(b.load <= 19);
        if (b.elevator > 1.5) raised.add(b.i);
        if (b.feeding) fired.add(b.i);
        if (b.teamFuel)
          for (const c of b.cargo)
            assert(cargoPos(b, c).every(Number.isFinite));
      }
    }
    assert.equal(m.auton.contacts, 0);
    assert.equal(m.penalties.length, 0);
    for (const b of m.bots) {
      assert(b.hits > 0 && b.tries > 0, b.m.name + " score");
      assert(b.m.teamModel.source.cad || b.m.teamModel.source.binder);
      assert((key === "reef" ? raised : fired).has(b.i), b.m.name + " action");
      if (b.turret) assert.equal(b.hopper.widest, 1);
      if (b.teamFuel?.style === "twin") assert.equal(b.hopper.widest, 2);
      if (b.teamFuel?.style === "drum") assert(b.hopper.widest >= 3);
      if (b.m.id === "omega26") assert.equal(b.hopper.widest, 3);
      seen.add(b.m.id);
    }
    console.log(
      key,
      j,
      m.bots
        .map((b) => [b.m.id, b.hits, b.tries, b.hopper?.widest].join("/"))
        .join(" "),
    );
    m.dispose();
  }
}
assert.equal(seen.size, 20);
console.log("20 new models exercised in six-station lineups");
