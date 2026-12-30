import { Match, lineup } from "./engine.mjs";
import { sprint } from "./r4practice.mjs";
import { createPickup } from "./r4pickup.mjs";
import { pieceKg } from "./drive.mjs";
import { recordLane } from "./r4review.mjs";
import assert from "node:assert/strict";
function run(slot, yaw, offset, mass, extended) {
  const slots = lineup("beforecore");
  slots[slot].id = "bioturret-r4";
  const old = pieceKg.seed;
  pieceKg.seed = mass;
  const m = new Match("beforecore", slots, 1833, [], 1);
  try {
    const { b, r, ids, control, result } = sprint(m, slot, yaw, offset);
    assert.equal(b.m.speed, 4.35);
    r.pickup = createPickup({ mass });
    r.h.s.mass = mass;
    for (const id of ids) {
      const body = m.pieces.find((p) => p.id === id).body;
      if (Math.abs(body.mass() - mass) > 1e-5) {
        assert.equal(body.numColliders(), 1);
        body.collider(0).setMass(mass);
        body.recomputeMassPropertiesFromColliders();
      }
      assert.ok(Math.abs(body.mass() - mass) < 1e-5);
    }
    let min = Infinity, clearance=Infinity;
    const contactSpeed=new Map();
    for (let i = 0; i < 360 && !result().done; i++) {
      const u = control();
      // Test both coasting after the two beam breaks and holding full
      // stick for 134 ticks on the same finite field before coasting.
      if (extended && i < 134) u.x = slot === 0 ? 1 : -1;
      m.step(slot, u);
      assert.equal(b.requestX, u.x * b.m.speed);
      assert.equal(b.requestY, 0);
      for (const e of r.pickup.events)
        if(e.what==="roller"&&!contactSpeed.has(e.id)) contactSpeed.set(e.id,Math.hypot(b.vx,b.vy));
      if (r.seeds.length===2) {
        // Ellipsoid support on the line joining the centers. Positive
        // separation here proves non-overlap at this field sample.
        const [a,b]=r.seeds, x=a.x-b.x, y=a.y-b.y, z=a.z-b.z, d=Math.hypot(x,y,z);
        function support(p){
          const phi=p.pitch||0, u=(Math.cos(phi)*(y*Math.cos(p.yaw)-x*Math.sin(p.yaw))+z*Math.sin(phi))/d;
          return Math.sqrt(.07366**2+(.127**2-.07366**2)*u*u);
        }
        clearance=Math.min(clearance,d-support(a)-support(b));
      }
      if (r.events.some((e) => e.what === "mouth") && u.x)
        min = Math.min(min, Math.hypot(b.vx, b.vy));
    }
    const q = result();
    return {
      slot,
      extended,
      yaw,
      offset,
      mass,
      ok: q.ok && min > 4.3 && ids.length === 2 &&
        ids.every(id => contactSpeed.get(id) > 4.3) &&
        (r.pickup.pairCompression || 0) < 0.02,
      minSpeed: min,pinch:r.pickup.pairCompression||0,pairForce:r.pickup.pairForce||0,clearance,contactSpeed:ids.map(id=>contactSpeed.get(id)),
      load: b.load,
      phase: r.h.phase,
      reason: r.h.reason,
      events: r.events.map((e) => [e.what, e.id, e.speed, e.x]),
      held: r.pickup.seeds.map((p) => [p.x, p.z, p.yaw]),
    };
  } finally {
    m.dispose();
    pieceKg.seed = old;
  }
}
let rows = [];
for (const extended of [false, true])
for (const slot of [0, 3])
  for (const mass of [0.17, 0.2])
    for (const yaw of [0, 0.79, Math.PI / 2])
      for (const offset of [0, -0.018, 0.018]) {
        const q = run(slot, yaw, offset, mass, extended);
        console.log(JSON.stringify(q));
        rows.push(q);
      }
const review = recordLane("sprint");
console.log(
  JSON.stringify({
    cases: rows.length,
    passes: rows.filter((q) => q.ok).length,
    inspector: review.phases.at(-1).note,
  }),
);
assert.equal(rows.length, 72);
assert(rows.every((q) => q.ok));
assert.match(review.phases.at(-1).note, /2\/2 queued/);
