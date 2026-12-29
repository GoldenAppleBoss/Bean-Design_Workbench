// Rebuild the independent test readings with node bench.mjs.
// Starts from rest, match motor/traction limits enabled. No driver handicap.
import { Match, lineup, library } from "./engine.mjs";
import { cadPaths } from "./paths.mjs";
import { loadCargo } from "./mechanisms.mjs";
import { syncPayload } from "./drive.mjs";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const v = (x = 0, y = 0, z = 0) => ({ x, y, z }),
  data = {};
function fixture(model) {
  const key = model.game,
    slots = lineup(key);
  slots[0] = { id: model.id, level: 3, role: "Cycle" };
  const m = new Match(key, slots, 1833),
    b = m.bots[0];
  for (const q of m.pieces) m.physics.remove(q);
  for (const w of m.bots.slice(1)) w.body.setEnabled(false);
  m.bots = [b];
  m.pieces = [];
  m.ticks = 2400;
  m.t = 37;
  m.physics.normal = () => 0;
  b.live = true;
  const move = (x, y, a = 0) => {
    Object.assign(b, {
      x,
      y,
      a,
      vx: 0,
      vy: 0,
      ax: 0,
      ay: 0,
      omega: 0,
      brake: null,
      pods: null,
    });
    b.body.setTranslation(v(x, y, 0.134), true);
    b.body.setRotation(
      { x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) },
      true,
    );
    b.body.setLinvel(v(), true);
    b.body.setAngvel(v(), true);
  };
  const step = () => {
    m.ticks++;
    m.t += 1 / 60;
    m.physics.tick(false);
  };
  return { b, m, move, step };
}
for (const model of Object.values(library)) {
  if (!["rebuilt", "reef"].includes(model.game) && model.id !== "chopshop")
    continue;
  const { b, m, move, step } = fixture(model);
  move(0, 1.84);
  Object.assign(b, { load: 0, cargo: [], panelReserve: false, deploy: 0 });
  syncPayload(b);
  step();
  const d = (data[model.id] = {});
  for (let i = 1; i <= 60; i++) {
    b.requestX = model.speed;
    b.requestY = b.requestYaw = 0;
    step();
    if (i === 15) d.acc = +(b.vx * 4).toFixed(2);
    if (b.vx >= 2 && !d.ms) d.ms = Math.round((1000 * i) / 60);
    if (d.acc && d.ms) break;
  }
  assert(d.acc > 0 && d.ms, model.id);
  m.dispose();
  if (model.game === "rebuilt" && model.id !== "note") {
    const { b, m, move, step } = fixture(model),
      target = m.goals[0];
    move(-6.4, -1.9);
    if (model.id === "dumper") {
      b.load = 0;
      b.cargo = [];
      b.intaking = true;
      for (let i = 0; i < 85; i++) step();
      for (const [x, y, z] of cadPaths.fuel) {
        loadCargo(b, true);
        b.load++;
        Object.assign(b.cargo.at(-1).ball, { x, y, z });
      }
      for (let i = 0; i < 65; i++) step();
      b.intaking = false;
    }
    b.goal = target;
    const count = b.teamFuel ? 24 : b.load;
    for (let i = b.load; i < count; i++) {
      loadCargo(b, true);
      b.load++;
      Object.assign(b.cargo.at(-1).ball, {
        x: -0.113 + 0.153 * (Math.floor(i / 4) % 4),
        y: ((i % 4) - 1.5) * 0.151,
        z:
          0.276 +
          0.153 * Math.floor(i / 16) +
          0.153 * (Math.floor(i / 4) % 4) * b.teamFuel.assembly.slope,
      });
    }
    const shots = [];
    for (let i = 0; i < 360 && b.load; i++) {
      b.cool -= 1 / 60;
      if (!b.turret) move(-6.4, -1.9, m.aim(b, target));
      const load = b.load;
      m.fire(b, target, true);
      step();
      if (b.load < load) shots.push([i, load - b.load]);
    }
    if (shots.length > 1) {
      d.n = count - b.load;
      d.bps = +(
        ((d.n - shots[0][1]) * 60) /
        (shots.at(-1)[0] - shots[0][0])
      ).toFixed(1);
      d.first = Math.round(((shots[0][0] + 1) * 1000) / 60);
      // First two intervals of a four-wide drum illustrate the full-width burst.
      if (shots.length >= 3 && shots.slice(0, 3).every((s) => s[1] === 4))
        d.burst = +(480 / (shots[2][0] - shots[0][0])).toFixed(1);
    }
    if (model.teamModel || model.id === "dumper")
      assert.equal(d.n, count, model.id + " stalled");
    console.log(
      model.id,
      d.bps,
      d.burst,
      shots.map((s) => s.join("/")).join(" "),
    );
    m.dispose();
  }
}
writeFileSync(
  "readings.mjs",
  "export const readings=" + JSON.stringify(data, null, 1) + "\n",
);
