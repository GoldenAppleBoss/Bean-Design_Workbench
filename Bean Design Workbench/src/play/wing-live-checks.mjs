import assert from "node:assert/strict";
import { Match, lineup } from "./engine.mjs";
import { intakeSpeed2910 } from "./beforecore.mjs";
import { seated, opening } from "./bio-pick.mjs";
const misses = [];
let total = 0,
  min = 10,
  max = 0;
for (const slot of [0, 1])
  for (const offset of [-125, -95, -74, -60, -40, 0, 40, 60, 74, 95, 125])
    for (let deg = -90; deg <= 90; deg += 15) {
      // Only a Seed whose projected width clears the 404 mm entry can pass.
      if (Math.abs(offset) > 1000 * opening((deg * Math.PI) / 180)) continue;
      const slots = lineup("beforecore");
      slots[1].level = 3;
      const m = new Match("beforecore", slots),
        b = m.bots[1];
      m.ticks = 1080;
      m.t = 15;
      m.human = () => {};
      const drive = m.drive.bind(m);
      m.drive = (bot, u) => {
        if (bot === b) drive(bot, u);
      };
      for (const other of m.bots) if (other !== b) other.body.setEnabled(false);
      if (!slot) {
        m.supply[0]++;
        b.load = 0;
        b.seedCenters = [];
        b.seedSides = [];
        b.seedYaws = [];
      }
      b.a = 0;
      b.body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
      const p = m.drop(b.x + 4.3, b.y + offset / 1000, 0.07366),
        a = (-deg * Math.PI) / 360;
      m.supply[0]--;
      p.q = { x: 0, y: 0, z: Math.sin(a), w: Math.cos(a) };
      p.body.setRotation(p.q, true);
      let f;
      for (let tick = 0; tick < 160; tick++) {
        m.step(b.i, { x: 1, y: 0, speed: 1, intake: true });
        assert.equal(m.inventory(), 60);
        f ??= b.acquiring;
        if (f && !b.acquiring) break;
      }
      total++;
      if (!f || !seated(b) || b.load !== slot + 1 || f.fault)
        misses.push([
          offset,
          deg,
          f?.fault || b.action,
          p.x,
          b.x,
          b.speed,
          f?.initial,
        ]);
      if (f) {
        assert.equal(intakeSpeed2910, 3.3);
        assert(
          Math.abs(f.initial.speed - Math.min(b.speed, intakeSpeed2910)) < 0.01,
        );
        assert(Math.abs(f.initial.side - offset / 1000) < 0.001);
        assert(
          !f.passive.freeTicks &&
            !f.passive.unopposed &&
            f.passive.rollerLoad > 0 &&
            f.passive.firstRoller < f.passive.firstTransfer &&
            f.passive.firstTransfer < f.passive.firstRear &&
            f.passive.lowerLoad > 0 &&
            f.passive.minimum > 0 &&
            f.passive.indexContact,
          JSON.stringify({ offset, deg, slot }),
        );
        assert(f.passive.firstRoller != null && f.entered && !f.reverse);
        assert(
          f.passive.seedCompression < 0.02 && f.passive.peakClosure < 0.02,
        );
        min = Math.min(min, f.initial.speed);
        max = Math.max(max, f.initial.speed);
      }
      m.dispose();
    }
console.log({ total, min, max, misses: misses.length }, misses.slice(0, 1));
// 182 at ≤74 mm, 32 at 95 mm (45–90°), eight at 125 mm (90°).
assert.equal(total, 182 + 32 + 8);
assert.equal(misses.length, 0);
