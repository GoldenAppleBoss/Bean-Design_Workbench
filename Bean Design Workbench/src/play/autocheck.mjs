import { Match, lineup, library } from "./engine.mjs";
import assert from "node:assert/strict";
let count = 0,
  closest = 99;
for (let key of process.argv.slice(3).length
  ? process.argv.slice(3)
  : ["heist", "reef", "rebuilt"]) {
  const all = Object.values(library).filter((q) => q.game === key);
  for (let j = 0; j < Number(process.argv[2] || 3); j++) {
    const slots = lineup(key);
    if (j >= 3)
      slots.forEach((s, i) =>
        Object.assign(s, {
          id: all[(i * 7 + j * 3) % all.length].id,
          level: (i + j) % 4,
        }),
      );
    if (j === 15 || j === 16 || j === 17)
      slots.forEach((b, i) => {
        b.id = {
          heist: ["captain", "summit", "mystic"],
          reef: ["kit25", "manta", "flex"],
          rebuilt: ["remy", "dumper", "darwin"],
        }[key][j - 15];
        b.level = j === 15 ? i % 4 : 3;
      });
    if (j === 18 && key === "heist")
      slots.forEach((b, i) => (b.id = ["mystic", "captain", "captain"][i % 3]));
    const m = new Match(key, slots, 1833 + j, [], j < 3 ? j : "random");
    assert(!m.auton.errors.length);
    assert.deepEqual(m.auton.holds, [], key + " " + j + " incomplete route");
    for (let b of m.bots) {
      assert.equal(b.deploy || 0, 0);
      if (key === "heist") assert(Math.abs(b.x - b.s * 4.14) + b.hx <= 0.47);
      if (key === "reef") assert(Math.abs(Math.abs(b.x) - 1.2) < b.hx);
      if (key === "rebuilt")
        assert(Math.abs(b.x) - b.hx > 4.212 && Math.abs(b.x) - b.hx < 4.25);
    }
    let clearance = Infinity,
      off = 0,
      entered = false,
      returned = false;
    for (let i = 0; i < m.g.auto * 60; i++) {
      m.step();
      const lead = m.bots[0];
      if (key === "rebuilt" && j === 1) {
        if (Math.abs(lead.x) < 2.45 && Math.abs(lead.y) > 2.97) entered = true;
        if (entered && Math.abs(lead.x) > 4.98 && lead.load > 0)
          returned = true;
      }
      for (let b of m.bots) {
        assert(
          !/^(Hold|Blocked route)$/.test(b.action),
          key + " " + b.i + " stopped at " + m.t,
        );
        if (j >= 15) {
          const stationary =
            Math.hypot(b.vx, b.vy) < 0.08 && Math.abs(b.omega) < 0.12;
          b.idle =
            stationary &&
            b.previousLoad === b.load &&
            !b.placing &&
            !b.feeding &&
            !b.pickup &&
            !b.returning &&
            !b.ma?.transfer
              ? (b.idle || 0) + 1
              : 0;
          b.previousLoad = b.load;
          assert(
            b.idle < 210,
            key + " " + j + " " + b.i + " idle in " + b.action + " at " + m.t,
          );
        }
        if (b.x * b.s < 0.65 || Math.abs(b.y) > m.g.y - b.hy + 0.002) off++;
        for (let w of m.bots)
          if (w.i > b.i)
            clearance = Math.min(
              clearance,
              Math.hypot(b.x - w.x, b.y - w.y) -
                Math.hypot(b.hx, b.hy) -
                Math.hypot(w.hx, w.hy),
            );
      }
    }
    if (j < 3 || m.auton.holds.length || m.auton.contacts || off)
      console.log(
        key,
        j,
        m.auton.styles,
        m.auton.holds,
        clearance.toFixed(3),
        m.auton.contacts,
        off,
        m.bots
          .map((b) => [b.tries, b.hits, b.stage, b.load].join("/"))
          .join(" "),
      );
    assert(m.bots.every((b) => b.autoTicks === m.g.auto * 60));
    assert(!m.auton.contacts && !off && clearance > 0);
    if (key === "rebuilt" && j === 1)
      assert(
        entered && returned && m.bots[0].tries > 8 && m.bots[0].hits > 8,
        "Trench relay must collect, return and score",
      );
    assert(m.bots.every((b) => b.tries > 0 || m.auton.holds.includes(b.i)));
    m.dispose();
    closest = Math.min(closest, clearance);
    count++;
  }
}
console.log(count, "autons, min bumper circle gap", closest.toFixed(3));
