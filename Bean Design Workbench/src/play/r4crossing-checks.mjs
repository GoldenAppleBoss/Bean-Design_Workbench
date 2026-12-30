// Two-Seed translation and steering regression. Run next to engine.mjs.
// The initial lane places the robot and two loose Seeds before play. A
// driver command trace supplies the entire crossing. No shot feedback,
// forced release, set velocity, target change or pose update during play.
import assert from "node:assert/strict";
import { Match, lineup } from "./engine.mjs";
import { crossing } from "./r4practice.mjs";
import { createPickup } from "./r4pickup.mjs";
import { pieceKg } from "./drive.mjs";

const rad = Math.PI / 180;
function run(slot, grams, weave) {
  const slots = lineup("beforecore");
  slots[slot].id = "bioturret-r4";
  const mass = grams / 1000,
    old = pieceKg.seed;
  pieceKg.seed = mass;
  let m;
  try {
    m = new Match("beforecore", slots, 1833, [], 1);
    const side = m.bots[slot].team === 1 ? -1 : 1;
    const { b, r, ids, control } = crossing(m, slot, weave);
    const speed = b.m.speed / 2;
    assert.equal(speed, 2.175);
    const h = r.h;
    // Match the floor bodies, payload, pickup inertia/damping and
    // launcher to this trial mass, leaving the two-mass planner alone.
    r.pickup = createPickup({ mass });
    h.s.mass = mass;
    for (const id of ids) {
      const body = m.pieces.find((p) => p.id === id).body;
      if (Math.abs(body.mass() - mass) > 1e-5) {
        assert.equal(body.numColliders(), 1);
        body.collider(0).setMass(mass);
        body.recomputeMassPropertiesFromColliders();
      }
      assert.ok(Math.abs(body.mass() - mass) < 1e-5);
    }
    let minimumGap = Infinity;
    let trigger,
      minimum = Infinity,
      peak = 0,
      peakSteering = 0;
    for (let i = 0; i < 470; i++) {
      const u = control();
      if (u.score) {
        trigger ??= h.clock;
        const steer = Math.atan2(side * u.y, side * u.x) / rad - 20;
        peakSteering = Math.max(peakSteering, Math.abs(steer));
        assert(Math.abs(Math.hypot(u.x, u.y) - 0.5) < 1e-8);
      }
      m.step(slot, u);
      assert.equal(m.inventory(), 60);
      if (u.score) {
        assert(Math.abs(b.requestX - u.x * b.m.speed) < 1e-8);
        assert(Math.abs(b.requestY - u.y * b.m.speed) < 1e-8);
      }
      assert.notEqual(h.phase, "Fault", h.reason);
      assert.ok(Math.max(...h.twist) <= Math.PI + 1e-6);
      peak = Math.max(peak, b.load);
      // Sample the returning receiver against the queued Seed at each
      // field tick. Positive separation on either X or Z is sufficient.
      const p = r.pickup.seeds[0];
      if (
        r.shots.length === 1 &&
        !h.canLoad &&
        !h.p &&
        !r.pickup.activeGrip &&
        p
      ) {
        const reach =
          p.x +
          0.194 -
          Math.hypot(0.127 * Math.sin(p.yaw), r.pickup.b * Math.cos(p.yaw));
        const top = p.z + r.pickup.b;
        const wall = Math.min(
          Math.hypot(0.146, 0.053),
          0.146 * Math.abs(Math.sin(h.grip.q)) + 0.053,
        );
        const rollerGap = Math.max(reach - 0.152, 0.3459 - top);
        const jawGap = Math.max(reach - wall, 0.325 - top);
        minimumGap = Math.min(minimumGap, rollerGap, jawGap);
      }
      if (r.shots.length === 1) {
        minimum = Math.min(minimum, Math.hypot(b.vx, b.vy));
        assert.ok(!r.park);
        assert.ok(h.s.motors.every((motor) => motor.w > 0));
      }
      for (const f of m.flights)
        if (ids.includes(f.id)) assert.equal(f.mass, mass);
      if (r.shots.length === 2 && !m.flights.length) break;
    }
    const context = JSON.stringify({
      slot,
      grams,
      weave,
      minimum,
      reason: h.reason,
    });
    assert.equal(peak, 2, context);
    assert.ok(weave ? peakSteering > 44 : peakSteering < 1e-6, context);
    assert.ok(
      Number.isFinite(minimum) && minimum > (weave ? 2.1 : speed * 0.995),
      context,
    );
    assert.equal(b.load, 0, context);
    assert.equal(b.tries, 2, context);
    assert.equal(b.hits, 2, context);
    assert.equal(r.shots.length, 2, context);
    const shots = r.shots.map((shot, i) => {
      assert.equal(shot.id, ids[i]);
      const flow = r.pickup.events.filter((e) => e.id === shot.id);
      for (const k of ["admit", "roller", "index", "bend", "receiver"])
        assert.ok(flow.some((e) => e.what === k));
      assert.equal(shot.port, side);
      assert.equal(shot.bits, 7);
      assert.equal(shot.result, "hit");
      assert.ok(shot.rim > 0 && shot.bore > 0);
      // The simulator records chassis speed at commitment and at release.
      for (const v of [shot.speed, shot.exitSpeed])
        assert.ok(Math.abs(v - speed) < 0.0005, context);
      return {
        id: shot.id,
        exit: shot.time - trigger,
        rim: shot.rim,
        feedSpeed: shot.speed,
        exitSpeed: shot.exitSpeed,
        port: shot.port,
      };
    });
    assert(Number.isFinite(minimumGap) && minimumGap > 0, context);
    return { slot, grams, weave, minimum, minimumGap, shots };
  } finally {
    m?.dispose();
    pieceKg.seed = old;
  }
}

const rows = [];
for (const slot of [0, 3]) {
  for (let grams = 170; grams <= 200; grams++) {
    const straight = run(slot, grams, false);
    rows.push(straight);
    console.log(JSON.stringify(straight));
  }
  for (let grams = 170; grams <= 200; grams++) {
    const row = run(slot, grams, true);
    rows.push(row);
    console.log(JSON.stringify(row));
  }
}
const shots = rows.flatMap((r) => r.shots);
console.log(
  JSON.stringify({
    pairs: rows.length,
    hits: shots.length,
    minimumGap: Math.min(...rows.map((q) => q.minimumGap)),
    minimumRim: Math.min(...shots.map((s) => s.rim)),
    minimumSpeedBetweenShots: Math.min(...rows.map((r) => r.minimum)),
    maximumTimeBetweenExits: Math.max(
      ...rows.map((r) => r.shots[1].exit - r.shots[0].exit),
    ),
  }),
);
